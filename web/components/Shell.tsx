"use client";
import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import { useSession, useStaff, useStorageKey } from "./accounts/Accounts";
import { configured } from "./accounts/config";
import { useActivity, clearLocalActivity } from "./accounts/activity";
import { usePathname } from "next/navigation";
import { Banner, TextLink as Link } from "./ui/Primitives";
import { StatusIcon } from "./ui/Icon";
import { useDrafts } from "./assessment/useDrafts";
import { notesKey } from "./course/notes";
import { Header, Footer } from "./Navigation";
import { lessons } from "@/data/curriculum";
import { glossary } from "@/data/glossary";
import { base } from "@/data/versions";
import { pathFor, total } from "@/data/types";
import { empty, key, migrate, legacy, schema, needsPre, type Progress } from "@/data/progress";
type Context = {
  drafts: ReturnType<typeof useDrafts>;
  p: Progress;
  update: (f: (old: Progress) => Progress) => void;
  replace: (p: Progress) => void;
  clear: () => void;
  ready: boolean;
  error: string;
};
const State = createContext<Context | null>(null);
export function useCourse() {
  return useContext(State)!;
}
const fresh = () => (crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? "A" : "B");
export function Terms({ text }: { text: string }) {
  return (
    <>
      {text}
      <GlossaryLinks text={text} />
    </>
  );
}

export function GlossaryLinks({ text }: { text: string }) {
  const terms = Object.keys(glossary).filter((term) =>
    new RegExp("\\b" + term + "\\b", term === "CAN" ? "" : "i").test(text),
  );
  return terms.length > 0 ? (
    <span className="term-list" role="group" aria-label="Glossary">
      {terms.map((term) => (
        <a
          key={term}
          title={glossary[term]}
          className="term"
          href={base + "/help/#" + encodeURIComponent(term)}
        >
          {term}
        </a>
      ))}
    </span>
  ) : null;
}

export function isLessonPath(route: string) {
  return lessons.some((l) => pathFor(l) === route.replace(/\/$/, ""));
}

export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname() || "/";
  const [p, set] = useState(() => empty()),
    [ready, start] = useState(false),
    [error, warn] = useState("");
  const session = useSession();
  const storageKey = useStorageKey(key),
    notebook = useStorageKey(notesKey);
  const drafts = useDrafts(p, useStorageKey("rookie-pit-assessments"));
  const resetting = useRef(false);
  const [syncError, syncFailed] = useState(false);
  const route = path.replace(/\/$/, "") || "/";
  const staff = useStaff();
  const protectedPath =
    isLessonPath(route) ||
    /^\/(lab|pit)(\/|$)/.test(route) ||
    (route.startsWith("/test/") && route !== "/test/pre");
  const locked = protectedPath && !staff && (!ready || needsPre(p));
  const timingError = useActivity(route, ready && !locked);
  const player = isLessonPath(route) && !locked;
  // Leave a damaged save untouched until the student explicitly imports or clears data.
  const writable = useRef(false);
  useEffect(() => {
    try {
      if (session) set(session.initial ?? empty(fresh()));
      else if (!configured) set(migrate(localStorage, fresh()));
      writable.current = !!session || !configured;
    } catch {
      warn(
        "Could not load saved data. Changes stay in this tab until you import a valid backup or clear data in Settings.",
      );
    }
    start(true);
  }, [session]);
  useEffect(() => {
    if (!ready || !writable.current) return;
    if (session) {
      session
        .save(p, resetting.current)
        .then(() => syncFailed(false))
        .catch(() => syncFailed(true));
      resetting.current = false;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(schema.parse(p)));
    } catch {
      warn("Progress could not be saved. Export a backup before leaving.");
    }
  }, [ready, p, storageKey, session]);
  useEffect(() => {
    const url = path.replace(/\/$/, "");
    if (ready && !locked && /^\/(learn|lab|pit|test)\//.test(url))
      set((old) =>
        schema.safeParse({ ...old, lastVisited: url }).success ? { ...old, lastVisited: url } : old,
      );
  }, [path, ready, locked]);
  function replace(value: Progress) {
    const valid = schema.parse(value);
    localStorage.setItem(storageKey, JSON.stringify(valid));
    resetting.current = true;
    writable.current = true;
    warn("");
    set(valid);
  }
  function clear() {
    if (!session) {
      [...legacy, "rp-team"].forEach((k) => localStorage.removeItem(k));
      clearLocalActivity();
    }
    localStorage.removeItem(notebook);
    replace(empty(fresh()));
  }
  return (
    <State.Provider value={{ p, drafts, update: set, replace, clear, ready, error }}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {syncError && (
        <Banner tone="error">Changes haven’t synced. Export a backup in Settings before leaving.</Banner>
      )}
      {timingError && <Banner tone="error">Could not record active time.</Banner>}
      {player ? (
        children
      ) : (
        <>
          <Header key={path} path={route} progress={p} pending={drafts.pending} />
          <PageFrame>
            {locked ? (
              ready ? (
                <>
                  <h1>Start with the pre-test</h1>
                  <p>
                    Submit the pre-test to unlock lessons, labs and the pit challenge. Any score counts. Your
                    previous work stays saved.
                  </p>
                  <div className="row">
                    <Link href="/test/pre" variant="primary">
                      {drafts.pending("pre") ? "Resume pre-test" : "Start pre-test"}
                    </Link>
                    <Link href="/learn">View course plan</Link>
                  </div>
                </>
              ) : (
                <>
                  <p role="status">Loading course…</p>
                  {route.startsWith("/lab/") && <noscript>{children}</noscript>}
                </>
              )
            ) : (
              children
            )}
          </PageFrame>
          <Footer />
        </>
      )}
    </State.Provider>
  );
}

export function PageFrame({ children, className }: { children: ReactNode; className?: string }) {
  const { error } = useCourse();
  return (
    <main id="main" tabIndex={-1} data-page-frame className={className}>
      {error && (
        <Banner tone="error">
          {error} <Link href="/settings">Settings</Link>
        </Banner>
      )}
      {children}
    </main>
  );
}
export function LessonLink({ id }: { id: string }) {
  const l = lessons.find((x) => x.id === id)!;
  const { p } = useCourse();
  return (
    <Link className="line" prefetch={false} href={pathFor(l)}>
      <span className="item-title">
        <StatusIcon
          state={p.lessonsCompleted.includes(id) ? "Complete" : p.steps[id] ? "In progress" : "Not started"}
        />
        {l.title}
      </span>
      <small>{total(l)} min</small>
    </Link>
  );
}
