"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { base } from "@/data/versions";
import { usePathname } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { Button, TextLink } from "../ui/Primitives";
import type { Session } from "./supabase";
import { configured, viewKey } from "./config";
import styles from "./Accounts.module.css";

const SessionData = createContext<Session | null>(null);
export const useSession = () => useContext(SessionData);
export function useStaff() {
  const session = useSession();
  return session?.profile.role === "admin" || session?.profile.role === "supervisor";
}
export function useStorageKey(key: string) {
  const session = useSession();
  return session ? key + ":" + session.storageId : key;
}

export default function Accounts({ children }: { children: ReactNode }) {
  return configured ? <Gate>{children}</Gate> : children;
}

type Mode = "loading" | "login" | "create" | "team" | "verify" | "recovery" | "failed";
type Cloud = typeof import("./supabase");
function Gate({ children }: { children: ReactNode }) {
  const route = usePathname()?.replace(/\/$/, "") || "/";
  const publicPage = ["/help", "/privacy", "/preview"].includes(route);
  const [cloud, connect] = useState<Cloud>();
  const [session, setSession] = useState<Session | null>(null);
  const [mode, show] = useState<Mode>("loading");
  const [supervisor, choose] = useState(false);
  const [busy, setBusy] = useState(false);
  const [unsynced, allowExit] = useState(false);
  const [invalid, mark] = useState("");
  const [notice, confirm] = useState("");
  const [message, say] = useState("");
  const current = useRef<User | null>(null);
  const registration = useRef<{ team: string; code: string } | null>(null);
  const [visitError, visitFailed] = useState(false);
  const creating = mode === "create",
    verifying = mode === "verify",
    recovering = mode === "recovery";
  const withEmail = creating || mode === "login";
  const needsCode = verifying || ((creating || mode === "team") && supervisor);

  useEffect(() => {
    const url = new URL(location.href);
    if (url.searchParams.has("signedOut")) {
      confirm(
        url.searchParams.get("signedOut") === "deleted" ? "Your account was deleted." : "You’re signed out.",
      );
      url.searchParams.delete("signedOut");
      history.replaceState(history.state, "", url);
    }
    let live = true,
      stop: (() => void) | undefined;
    const fail = () => {
      if (live) show("failed");
    };
    import("./supabase")
      .then((api) => {
        if (!live) return;
        connect(api);
        stop = api.listen(
          async (user) => {
            current.current = user;
            setSession(null);
            allowExit(false);
            setBusy(false);
            say("");
            choose(false);
            if (!user) {
              show("login");
              api.visit().catch(() => visitFailed(true));
              return;
            }
            show("loading");
            const signup = registration.current;
            registration.current = null;
            try {
              if (signup) await api.enroll(signup.team);
              const profile = await api.account(user);
              if (!live || current.current !== user) return;
              if (!profile) {
                show("team");
                return;
              }
              if (signup?.code) {
                try {
                  await api.promote(profile.team_id, signup.code);
                  const promoted = await api.account(user);
                  if (promoted) profile.role = promoted.role;
                } catch (error) {
                  if (live && current.current === user) {
                    say(codeError(error));
                    show("verify");
                  }
                  return;
                }
              }
              const active = await api.openSession(profile);
              if (!live || current.current !== user) return;
              setSession(active);
              if (active.preview) return;
              api
                .visit()
                .then(() => visitFailed(false))
                .catch(() => visitFailed(true));
            } catch {
              if (current.current === user) fail();
            }
          },
          fail,
          () => {
            if (live) {
              current.current = null;
              setSession(null);
              show("recovery");
            }
          },
        );
      })
      .catch(fail);
    return () => {
      live = false;
      stop?.();
    };
  }, []);

  function codeError(error: unknown) {
    if (error instanceof Error && error.message === "Invalid or unavailable code")
      return "Invalid code or too many attempts. Try again later; your account still has student access.";
    return "Could not confirm supervisor access. Check your connection and try again.";
  }
  async function signOut() {
    setBusy(true);
    try {
      window.dispatchEvent(new Event("rookie-signout"));
      if (session && !unsynced) {
        await Promise.race([session.flush(), new Promise((_, reject) => setTimeout(reject, 6000))]);
      }
      if (session?.preview) sessionStorage.removeItem(viewKey(session.profile.user_id));
      await cloud?.signOut();
      location.replace(base + "/?signedOut=1");
    } catch {
      allowExit(true);
      say("Could not finish saving. Export a backup in Settings or sign out without syncing.");
      setBusy(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cloud || busy) return;
    say("");
    const form = e.currentTarget;
    const reject = (name: string, text: string) => {
      mark(name);
      say(text);
      (form.elements.namedItem(name) as HTMLInputElement)?.focus();
    };
    mark("");
    confirm("");
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "");
    const password = value("password"),
      code = value("code").trim(),
      team = value("team");
    if (withEmail && !(form.elements.namedItem("email") as HTMLInputElement).validity.valid)
      return reject("email", "Enter a valid email address.");
    if ((creating || mode === "team") && !/^[1-9]\d{0,5}$/.test(team))
      return reject("team", "Enter a team number from 1 to 999999.");
    if ((withEmail || recovering) && !password) return reject("password", "Enter your password.");
    if ((creating || recovering) && password.length < 8)
      return reject("password", "Use at least 8 characters.");
    if ((creating || recovering) && password !== value("confirmation")) {
      reject("confirmation", "Passwords don’t match.");
      return;
    }
    if (needsCode && !/^[a-z0-9]{6,8}$/i.test(code.replaceAll("-", ""))) {
      reject("code", "Enter the 6 to 8 character invite code from your team.");
      return;
    }
    setBusy(true);
    try {
      if (recovering) {
        await cloud.updatePassword(password);
        await cloud.signOut();
        show("login");
        say("Password updated. Sign in with your new password.");
        setBusy(false);
      } else if (withEmail) {
        registration.current = creating ? { team, code } : null;
        const signedIn = await cloud.login(value("email").trim(), password, creating);
        if (creating && !signedIn) {
          registration.current = null;
          show("login");
          say("Check your email to confirm your account, then sign in and choose your team.");
          setBusy(false);
        }
      } else if (current.current) {
        if (verifying) {
          const profile = await cloud.account(current.current);
          if (profile) await cloud.promote(profile.team_id, code);
        } else {
          await cloud.enroll(team);
          if (supervisor) {
            try {
              await cloud.promote(team, code);
            } catch (error) {
              say(codeError(error));
              show("verify");
              setBusy(false);
              return;
            }
          }
        }
        location.reload();
      }
    } catch (error) {
      registration.current = null;
      say(
        recovering
          ? "Could not update the password. Request a new reset link and try again."
          : verifying
            ? codeError(error)
            : creating
              ? "Could not create the account. Check the email and password or try signing in."
              : mode === "team"
                ? "Could not save the team. Try again."
                : "Sign-in failed. Check your email and password.",
      );
      setBusy(false);
    }
  }
  async function reset(email: string) {
    if (!cloud || !email) {
      say("Enter your email first.");
      return;
    }
    setBusy(true);
    try {
      await cloud.reset(email);
      say("If the account exists, check your email for a reset link.");
    } catch {
      say("Could not request a reset. Check the email and try again.");
    }
    setBusy(false);
  }
  async function changeView(role: string) {
    if (!session || busy || (!session.preview && session.profile.role !== "admin")) return;
    setBusy(true);
    try {
      await session.flush();
      const key = viewKey(session.profile.user_id);
      if (role === "admin") sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, role);
      // Reload to discard any cached team data and recheck the signed-in account.
      location.replace(base + (role === "student" ? "/" : "/dashboard/"));
    } catch {
      say("Could not switch views. Check your connection and browser storage, then try again.");
      setBusy(false);
    }
  }
  if (session) {
    const { profile } = session;
    return (
      <SessionData.Provider value={session} key={profile.user_id}>
        <div className={styles.strip} data-lesson={route.startsWith("/learn/") || undefined}>
          <div>
            <span>
              Team {profile.team_id} · {session.preview ? "Preview · Local progress only" : profile.role}
              <span className={styles.id}> · {profile.user_id.slice(0, 8)}</span>
            </span>
            {(session.preview || profile.role === "admin") && (
              <label className={styles.view}>
                View as
                <select value={profile.role} disabled={busy} onChange={(e) => changeView(e.target.value)}>
                  <option value="admin">Admin</option>
                  <option value="student">Student</option>
                  <option value="supervisor">Instructor</option>
                </select>
              </label>
            )}
            {profile.role !== "student" && <TextLink href="/dashboard">Progress dashboard</TextLink>}
            <Button variant="tertiary" disabled={busy} onClick={signOut}>
              {unsynced ? "Sign out without syncing" : "Sign out"}
            </Button>
            {visitError && <small role="status">Visit could not be recorded.</small>}
            {message && <span role="alert">{message}</span>}
          </div>
        </div>
        {children}
      </SessionData.Provider>
    );
  }
  if (mode === "loading")
    return (
      <main className={styles.main} aria-busy="true">
        <span className="sr" role="status">
          Checking sign-in
        </span>
        <div className={styles.loading} />
      </main>
    );
  if (publicPage) return children;
  const title = {
    login: "Sign in",
    create: "Create account",
    team: "Enter your team number",
    verify: "Verify supervisor access",
    recovery: "Set a new password",
    failed: "Account unavailable",
  }[mode];
  return (
    <main className={styles.main}>
      <div className={styles.brand}>
        <strong>Rookie Pit</strong>
        <TextLink href="/help">Help and glossary</TextLink>
      </div>
      <h1>{title}</h1>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}
      {mode === "failed" ? (
        <>
          <p>We couldn’t load your account. Check your connection and try again.</p>
          <Button onClick={() => location.reload()}>Retry</Button>
        </>
      ) : (
        <form noValidate onSubmit={submit} key={mode}>
          {withEmail && (
            <label>
              Email
              <input
                name="email"
                aria-invalid={invalid === "email"}
                aria-describedby={invalid === "email" ? "auth-feedback" : undefined}
                autoComplete="email"
                type="email"
                required
              />
            </label>
          )}
          {(creating || mode === "team") && (
            <label>
              FRC team number
              <input
                name="team"
                aria-invalid={invalid === "team"}
                aria-describedby={invalid === "team" ? "auth-feedback" : undefined}
                required
                inputMode="numeric"
                pattern="[1-9][0-9]{0,5}"
                maxLength={6}
              />
            </label>
          )}
          {(creating || mode === "team") && (
            <fieldset>
              <legend>Role</legend>
              <small>
                Supervisors need an invite code from their team. All new accounts start as students.
              </small>
              <div className={styles.roles}>
                {["Student", "Supervisor"].map((role, i) => (
                  <label key={role}>
                    <input
                      type="radio"
                      name="role"
                      checked={supervisor === !!i}
                      onChange={() => choose(!!i)}
                    />
                    {role}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {needsCode && (
            <label>
              Supervisor code
              <input
                name="code"
                aria-invalid={invalid === "code"}
                aria-describedby={invalid === "code" ? "auth-feedback" : undefined}
                type="password"
                autoComplete="off"
                required
                maxLength={9}
                minLength={6}
              />
            </label>
          )}
          {(withEmail || recovering) && (
            <label>
              Password
              <input
                type="password"
                name="password"
                aria-invalid={invalid === "password"}
                aria-describedby={invalid === "password" ? "auth-feedback" : undefined}
                required
                minLength={creating || recovering ? 8 : 1}
                autoComplete={creating || recovering ? "new-password" : "current-password"}
              />
              {(creating || recovering) && <small>Use at least 8 characters.</small>}
            </label>
          )}
          {(creating || recovering) && (
            <label>
              Confirm password
              <input
                name="confirmation"
                aria-invalid={invalid === "confirmation"}
                aria-describedby={invalid === "confirmation" ? "auth-feedback" : undefined}
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
          )}
          {message && (
            <p id="auth-feedback" role="alert">
              {message}
            </p>
          )}
          <Button type="submit" disabled={busy} variant="primary">
            {busy ? "Please wait…" : mode === "team" ? "Save team" : title}
          </Button>
          {verifying && (
            <Button disabled={busy} onClick={() => location.reload()}>
              Continue as student
            </Button>
          )}
          {withEmail && (
            <Button
              disabled={busy}
              onClick={() => {
                mark("");
                confirm("");
                show(creating ? "login" : "create");
                say("");
                choose(false);
              }}
            >
              {creating ? "Sign in instead" : "Create account"}
            </Button>
          )}
          {mode === "login" && (
            <Button
              disabled={busy}
              className="text-action"
              onClick={(e) => reset(String(new FormData(e.currentTarget.form!).get("email") ?? ""))}
            >
              Reset password
            </Button>
          )}
          {creating && (
            <small>
              Your email is used for sign-in and password resets. Reports use your internal ID and team
              number.
            </small>
          )}
        </form>
      )}
      {withEmail && (
        <p className={styles.guest}>
          <TextLink href="/preview">Preview two lessons</TextLink> ·{" "}
          <TextLink href="/privacy">Privacy</TextLink> · <TextLink href="/privacy/#terms">Terms</TextLink>
        </p>
      )}
      {current.current && (
        <Button variant="tertiary" onClick={signOut}>
          Sign out
        </Button>
      )}
    </main>
  );
}
