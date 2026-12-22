"use client";

import { configured } from "./accounts/config";
import { useRef, useState } from "react";
import { Accordion, TextLink as Link } from "./ui/Primitives";
import { ChevronDown, Menu, X } from "lucide-react";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { tests } from "@/data/bank";
import type { Progress } from "@/data/progress";
import { courseAction } from "./course/action";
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
  ["/stats", "/progress"],
  ["/dashboard", "/progress"],
  ["/settings", "/progress"],
  ["/explorer", "/lab"],
  ["/pit", "/lab"],
  ...lessons.map((l) => [pathFor(l), "/learn"] as const),
  ...tests.map((t) => ["/test/" + t, "/learn"] as const),
  ...labs.map((l) => ["/lab/" + l.id, "/lab"] as const),
  ...slug.map((id) => ["/pit/" + id, "/lab"] as const),
]);

function current(path: string, href: string) {
  if (path === href) return "page";
  if (parents.get(path) === href) return "location";
}

type HeaderProps = { path: string; progress: Progress; pending: (test: "pre" | "post") => boolean };

export function Header({ path, progress, pending }: HeaderProps) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [menuOpen, showMenu] = useState(false);
  const close = () => drawer.current?.close();
  const action = courseAction(
    path.startsWith("/lab") ? { ...progress, lastVisited: null } : progress,
    pending,
  );
  const cta = (
    <Link
      href={action.href}
      prefetch={false}
      data-course-action
      variant="primary"
      className={styles.cta}
      title={action.title ?? action.label}
      onClick={close}
    >
      <span>{action.label}</span>
    </Link>
  );
  const links = (mobile: boolean) =>
    [
      ["/learn", "Core tracks"],
      ["/lab", "Lab"],
      ["/progress", "Progress"],
      ["/help", "Help"],
    ].map(([href, label]) => (
      <Link
        key={href}
        href={href}
        prefetch={false}
        onClick={close}
        aria-current={menuOpen === mobile ? current(path, href) : undefined}
      >
        {label}
      </Link>
    ));

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link className={styles.wordmark} href="/" aria-current={current(path, "/")}>
          <img src={base + "/icon-mark.svg"} width="28" height="28" alt="" />
          Rookie Pit
        </Link>
        <nav className={styles.nav} data-primary-nav aria-label="Main">
          {links(false)}
        </nav>
        <Search />
        <div className={styles.actions}>{cta}</div>
        <button
          className={styles.menuTrigger}
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => {
            showMenu(true);
            drawer.current?.showModal();
          }}
        >
          <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <Dialog ref={drawer} onClose={() => showMenu(false)} aria-label="Main menu" className={styles.drawer}>
        <div className={styles.dialogHeading}>
          <h2>Main menu</h2>
          <button type="button" aria-label="Close menu" onClick={close}>
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mobile menu">
          {links(true)}
          <h3>Robot practice</h3>
          <Link href="/pit" onClick={close}>
            Pit challenge
          </Link>
          <Link href="/explorer" onClick={close}>
            Robot explorer
          </Link>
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
            Progress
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
          <Accordion
            heading={
              <>
                Dependency licenses <ChevronDown size={16} aria-hidden="true" />
              </>
            }
          >
            {licenses.map(([label, file]) => (
              <a href={base + "/licenses/" + file} key={file}>
                {label}
              </a>
            ))}
          </Accordion>
        </section>
        <section>
          <h2>About</h2>
          <Accordion
            className={styles.team}
            heading={
              <>
                BlackSwan Robotics <ChevronDown size={16} aria-hidden="true" />
              </>
            }
          >
            <div className={styles.credits}>
              <p>The FRC team behind Rookie Pit</p>
              <dl>
                <div>
                  <dt>Kishore Narayan</dt>
                  <dd>Lead Coder</dd>
                </div>
                <div>
                  <dt>Ishaan Kumar</dt>
                  <dd>Outreach</dd>
                </div>
              </dl>
            </div>
          </Accordion>
          <a href={repo}>Source on GitHub</a>
          <Link href="/settings" prefetch={false}>
            Settings &amp; data
          </Link>
          {!configured && (
            <Link href="/stats" prefetch={false}>
              Statistics
            </Link>
          )}
        </section>
        <div className={styles.versions}>
          Rookie Pit · {!configured && "Local preview mode · "}Java {versions.java} · WPILib {versions.web}
        </div>
      </div>
    </footer>
  );
}
