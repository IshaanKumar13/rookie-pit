"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Accordion, TextLink as Link } from "./ui/Primitives";
import { Menu, X } from "lucide-react";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { tests } from "@/data/bank";
import { latest, next, percent, type Progress } from "@/data/progress";
import { docs, pathFor } from "@/data/types";
import { base, repo, versions } from "@/data/versions";
import { Dialog } from "./ui/Controls";
import Search from "./Search";
import styles from "./Shell.module.css";

const practice = [
  { label: "Coding lab", href: "/lab" },
  { label: "Pit challenge", href: "/pit" },
];

// Only known routes have an active parent. A missing lesson should not highlight Course.
const parents = new Map<string, string>([
  ["/settings", "/progress"],
  ["/download", "/help"],
  ...lessons.map((l) => [pathFor(l), "/learn"] as const),
  ...tests.map((t) => ["/test/" + t, "/learn"] as const),
  ...labs.map((l) => ["/lab/" + l.id, "/lab"] as const),
  ...slug.map((id) => ["/pit/" + id, "/pit"] as const),
]);

function current(path: string, href: string) {
  if (path === href) return "page";
  if (parents.get(path) === href) return "location";
}

function courseAction(p: Progress) {
  const suggested = next(p);
  if (!percent(p)) return { label: "Start course", href: suggested.href };
  if (p.pitCleared.length === slug.length && !latest(p, "post"))
    return { label: "Take post-test", href: "/test/post" };
  if (suggested.href === "/progress") return { label: "View results", href: suggested.href };

  // Only resume an unfinished activity. Completed checkpoints stay available from the course.
  const last =
    lessons.find((l) => pathFor(l) === p.lastVisited && !p.lessonsCompleted.includes(l.id)) ??
    labs.find((l) => "/lab/" + l.id === p.lastVisited && !p.labsPassed.includes(l.id));
  const item = last && p.lastVisited ? { title: last.title, href: p.lastVisited } : suggested;
  return { label: "Continue: " + item.title, href: item.href };
}

function Practice({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const active = practice.some((item) => current(path, item.href));

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const jump = event.key === "ArrowDown" ? 1 : -1;
      setOpen(true);
      requestAnimationFrame(() => {
        const links = Array.from(box.current?.querySelectorAll("a") || []);
        if (!links.length) return;
        const i = links.findIndex((link) => link === document.activeElement);
        const start = i < 0 && jump < 0 ? 0 : i;
        links[(start + jump + links.length) % links.length].focus();
      });
    }
  }

  return (
    <div
      ref={box}
      className={styles.practice}
      onKeyDown={keys}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="practice-links"
        aria-current={active && !open ? "location" : undefined}
        onClick={() => setOpen(!open)}
      >
        Practice
      </button>
      <div id="practice-links" data-dropdown className={styles.practiceLinks} hidden={!open}>
        {practice.map(({ label, href }) => (
          <Link
            key={href}
            prefetch={false}
            href={href}
            aria-current={open ? current(path, href) : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}

type HeaderProps = { path: string; progress: Progress };

export function Header({ path, progress }: HeaderProps) {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  const action = courseAction(progress);
  const cta = (
    <Link
      href={action.href}
      prefetch={false}
      data-course-action
      variant="primary"
      className={styles.cta}
      title={action.label}
      onClick={close}
    >
      <span>{action.label}</span>
    </Link>
  );
  const navLink = (href: string, label: string) => (
    <Link key={href} href={href} prefetch={false} onClick={close} aria-current={current(path, href)}>
      {label}
    </Link>
  );

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link className={styles.wordmark} href="/" aria-current={current(path, "/")}>
          Rookie Pit
        </Link>
        <nav className={styles.nav} data-primary-nav aria-label="Main">
          {navLink("/learn", "Course")}
          <Practice path={path} />
          {navLink("/explorer", "Robot explorer")}
          {navLink("/help", "Help")}
        </nav>
        <Search />
        <div className={styles.actions}>
          {navLink("/progress", "My learning")}
          {cta}
        </div>
        <button
          className={styles.menuTrigger}
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <Dialog ref={drawer} aria-label="Main menu" className={styles.drawer}>
        <div className={styles.dialogHeading}>
          <h2>Main menu</h2>
          <button type="button" aria-label="Close menu" onClick={close}>
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Main">
          {navLink("/learn", "Course")}
          <h3>Practice</h3>
          {practice.map((item) => navLink(item.href, item.label))}
          {navLink("/explorer", "Robot explorer")}
          {navLink("/help", "Help")}
          {navLink("/progress", "My learning")}
        </nav>
        {cta}
      </Dialog>
    </header>
  );
}

const licenses = [
  ["WPILib", "WPILib-LICENSE.txt"],
  ["Source Sans 3", "Source-Sans-3-OFL.txt"],
  ["Source Code Pro", "Source-Code-Pro-OFL.txt"],
  ["Lucide", "Lucide.txt"],
];
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <section>
          <h2>Course</h2>
          <Link href="/learn" prefetch={false}>
            Course content
          </Link>
          <Link href="/test/pre" prefetch={false}>
            Pre-test
          </Link>
          <Link href="/progress" prefetch={false}>
            My learning
          </Link>
        </section>
        <section>
          <h2>Practice</h2>
          {practice.map(({ href, label }) => (
            <Link key={href} href={href} prefetch={false}>
              {label}
            </Link>
          ))}
          <Link href="/explorer" prefetch={false}>
            Robot explorer
          </Link>
        </section>
        <section>
          <h2>Resources</h2>
          <Link href="/help" prefetch={false}>
            Help and glossary
          </Link>
          <a href={docs}>WPILib documentation</a>
          <Link href="/download" prefetch={false}>
            Desktop download
          </Link>
        </section>
        <section>
          <h2>About</h2>
          <a href={repo}>Source on GitHub</a>
          <Link href="/settings" prefetch={false}>
            Settings &amp; data
          </Link>
          <Accordion heading="Dependency licenses">
            {licenses.map(([label, file]) => (
              <a href={base + "/licenses/" + file} key={file}>
                {label}
              </a>
            ))}
          </Accordion>
        </section>
        <div className={styles.versions}>
          Rookie Pit · Java {versions.java} · WPILib {versions.web}
        </div>
      </div>
    </footer>
  );
}
