"use client";
import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Icon } from "./ui/Icon";
import { lessons } from "@/data/curriculum";
import { glossary } from "@/data/glossary";
import { base } from "@/data/versions";
import { pathFor, total } from "@/data/types";
import { labs } from "@/data/exercises";
import { empty, key, migrate, legacy, next, percent, schema, type Progress } from "@/data/progress";
type Context = {
  p: Progress;
  update: (f: (old: Progress) => Progress) => void;
  replace: (p: Progress) => void;
  clear: () => void;
  ready: boolean;
  focus: boolean;
  toggle: () => void;
};
const State = createContext<Context | null>(null);
export function useCourse() {
  return useContext(State)!;
}
const nav = [
  ["/", "Home", "home"],
  ["/learn", "Course", "book"],
  ["/lab", "Coding lab", "code"],
  ["/explorer", "Robot explorer", "drive"],
  ["/pit", "Pit challenge", "flag"],
  ["/progress", "Progress", "chart"],
  ["/help", "Help", "help"],
];
const fresh = () => (crypto.getRandomValues(new Uint8Array(1))[0] % 2 ? "A" : "B");
export function Terms({ text }: { text: string }) {
  return text.split(new RegExp("\\b(" + Object.keys(glossary).join("|") + ")\\b", "ig")).map((word, i) => {
    const key = Object.keys(glossary).find((t) => t.toLowerCase() === word.toLowerCase());
    return key ? (
      <a key={i} title={glossary[key]} className="term" href={base + "/help/#" + encodeURIComponent(key)}>
        {word}
      </a>
    ) : (
      word
    );
  });
}
function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, type] = useState("");
  const items = [
    ...lessons.map((l) => [l.title, pathFor(l), l.concept + " " + (l.exercise?.solution || ""), "Course"]),
    ...labs.map((l) => [l.title, "/lab/" + l.id, l.goal, "Lab"]),
    ...Object.entries(glossary).map(([k, v]) => [k, "/help/#" + encodeURIComponent(k), v, "Glossary"]),
  ];
  const hits = items.filter(([title, , body]) =>
    (title + " " + body).toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <button
        className="tool"
        aria-label="Search"
        title="Search"
        onClick={() => dialog.current?.showModal()}
      >
        <Icon name="search" />
      </button>
      <dialog ref={dialog} aria-label="Search">
        <div className="between">
          <h2>Search Rookie Pit</h2>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <input
          autoFocus
          type="search"
          aria-label="Search lessons, terms and APIs"
          placeholder="Lessons, terms and APIs"
          value={q}
          onChange={(e) => type(e.target.value)}
        />
        {hits.length === 0 && <p>Try a term like PID or a class like Pose2d.</p>}
        {hits.map(([title, url, , tag]) => (
          <Link className="line" href={url} key={url} onClick={() => dialog.current?.close()}>
            {title} <small>{tag}</small>
          </Link>
        ))}
      </dialog>
    </>
  );
}
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname() || "/";
  const [p, set] = useState(() => empty()),
    [ready, start] = useState(false),
    [error, warn] = useState(""),
    [focus, hide] = useState(false);
  // Leave a damaged save untouched until the student explicitly imports or clears data.
  const writable = useRef(false);
  useEffect(() => {
    try {
      set(migrate(localStorage, fresh()));
      writable.current = true;
    } catch {
      warn(
        "Could not load saved data. Changes stay in this tab until you import a valid backup or clear data in Settings.",
      );
    }
    start(true);
  }, []);
  useEffect(() => {
    if (ready && writable.current)
      try {
        localStorage.setItem(key, JSON.stringify(schema.parse(p)));
      } catch {
        warn("Progress could not be saved. Export a backup before leaving.");
      }
  }, [ready, p]);
  useEffect(() => {
    hide(false);
    const url = path.replace(/\/$/, "");
    if (ready && /^\/(learn|lab|pit|test)\//.test(url))
      set((old) =>
        schema.safeParse({ ...old, lastVisited: url }).success ? { ...old, lastVisited: url } : old,
      );
  }, [path, ready]);
  function replace(value: Progress) {
    const valid = schema.parse(value);
    writable.current = true;
    warn("");
    set(valid);
  }
  function clear() {
    try {
      [...legacy, key, "rp-team"].forEach((k) => localStorage.removeItem(k));
      replace(empty(fresh()));
    } catch {
      warn("Storage is unavailable.");
    }
  }
  const n = next(p),
    pct = percent(p),
    breakdown =
      p.lessonsCompleted.length +
      "/36 lessons · " +
      p.labsPassed.length +
      "/12 labs · " +
      p.pitCleared.length +
      "/4 faults";
  const active = path.startsWith("/test")
    ? "/progress"
    : path.startsWith("/download") || path.startsWith("/settings")
      ? "/help"
      : "/" + path.split("/")[1];
  return (
    <State.Provider value={{ p, update: set, replace, clear, ready, focus, toggle: () => hide(!focus) }}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {!focus && (
        <header>
          <div className="head">
            <Link href="/" className="brand">
              <img width="34" height="34" src={base + "/icon-mark.svg"} alt="" />
              Rookie Pit
            </Link>
            <nav aria-label="Main">
              {nav.map(([url, title, icon]) => (
                <Link
                  prefetch={false}
                  key={url}
                  href={url}
                  aria-current={active === url ? "page" : undefined}
                >
                  <Icon name={icon} size={18} />
                  {title}
                </Link>
              ))}
            </nav>
            <div className="row actions">
              <Search />
              <Link
                className="ring"
                href="/progress"
                title={breakdown}
                aria-label={pct + "% complete. " + breakdown}
                style={{ background: "conic-gradient(var(--accent) " + pct + "%,#dbe1ef 0)" }}
              >
                <span>{pct}%</span>
              </Link>
              <Link className="btn primary" prefetch={false} href={p.lastVisited || n.href}>
                Resume <Icon name="arrow" size={16} />
              </Link>
            </div>
          </div>
        </header>
      )}
      <main id="main" tabIndex={-1}>
        {error && (
          <p role="alert">
            {error} <Link href="/settings">Settings</Link>
          </p>
        )}
        {children}
      </main>
      {!focus && (
        <footer>
          <span>Rookie Pit · FRC student pathway</span>
          <Link href="/download">Desktop download</Link>
          <Link href="/settings">Settings &amp; data</Link>
        </footer>
      )}
    </State.Provider>
  );
}
export function LessonLink({ id }: { id: string }) {
  const l = lessons.find((x) => x.id === id)!;
  const { p } = useCourse();
  return (
    <Link className="line" prefetch={false} href={pathFor(l)}>
      <span>
        {p.lessonsCompleted.includes(id) ? "✓ " : ""}
        {l.title}
      </span>
      <small>{total(l)} min</small>
    </Link>
  );
}
