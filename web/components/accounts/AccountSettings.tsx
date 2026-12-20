import { useState, type FormEvent } from "react";
import { useSession } from "./Accounts";
import { useCourse } from "../Shell";
import { key } from "@/data/progress";
import { base } from "@/data/versions";
import { notesKey } from "../course/notes";
import { Button } from "../ui/Primitives";
import styles from "./Accounts.module.css";

export default function AccountSettings() {
  const session = useSession();
  const { drafts } = useCourse();
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  if (!session) return null;
  const { user_id, role, team_id } = session.profile;
  async function submit(event: FormEvent<HTMLFormElement>, remove: boolean) {
    event.preventDefault();
    if (busy || !session) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const password = String(values.get("password") ?? "");
    if (password.length < 8 || values.get("confirm") !== (remove ? "DELETE" : password)) {
      say(
        remove
          ? "Enter your current password and type DELETE to confirm."
          : "Enter the same password in both fields, at least 8 characters long.",
      );
      return;
    }
    wait(true);
    try {
      const api = await import("./supabase");
      if (remove) {
        await session.flush();
        await api.deleteAccount(user_id, password);
        try {
          for (const prefix of [key, notesKey]) localStorage.removeItem(prefix + ":" + user_id);
          await drafts.clearDrafts();
        } finally {
          location.replace(base + "/?signedOut=deleted");
        }
      } else {
        await api.updatePassword(password);
        form.reset();
        say("Password updated.");
      }
    } catch {
      say(
        remove
          ? "Deletion could not be confirmed. Check your password and connection before trying again."
          : "Could not update the password. Sign in again or use Reset password.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <section className={styles.settings}>
      <h2>Account</h2>
      <p>
        Team {team_id} · {role} · Internal ID <code>{user_id}</code>
      </p>
      <details>
        <summary>Change password</summary>
        <form noValidate onSubmit={(e) => submit(e, false)}>
          <label>
            New password (8 or more characters)
            <input type="password" name="password" autoComplete="new-password" />
          </label>
          <label>
            Confirm new password
            <input type="password" name="confirm" autoComplete="new-password" />
          </label>
          <Button type="submit" disabled={busy}>
            Update password
          </Button>
        </form>
      </details>
      <details>
        <summary>Delete account</summary>
        <p>
          This permanently removes your sign-in, profile, synced progress and results. Notes and drafts on
          this browser will be cleared. Other devices and downloaded backups keep their own copies. Anonymous
          visit counts remain.
        </p>
        <form noValidate onSubmit={(e) => submit(e, true)}>
          <label>
            Current password
            <input type="password" name="password" autoComplete="current-password" />
          </label>
          <label>
            Type DELETE to confirm
            <input name="confirm" autoComplete="off" />
          </label>
          <Button variant="destructive" type="submit" disabled={busy}>
            Permanently delete my account
          </Button>
        </form>
      </details>
      <p role="status">{message}</p>
    </section>
  );
}
