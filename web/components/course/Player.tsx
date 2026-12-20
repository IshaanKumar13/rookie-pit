"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, PanelRightClose, PanelRightOpen, X } from "lucide-react";
import { coreLessons, courseLessons, intro, optionalLessons } from "@/data/curriculum";
import { completedCore, next } from "@/data/progress";
import { pathFor, steps, type Lesson } from "@/data/types";
import { PageFrame, useCourse } from "../Shell";
import { Dialog } from "../ui/Controls";
import { Button, ProgressRing, TextLink } from "../ui/Primitives";
import { Curriculum } from "./Curriculum";
import styles from "./Player.module.css";

type Position = {
  lesson: Lesson;
  step: number;
  unlocked: number;
  go: (index: number) => void;
};
const icon = { size: 20, strokeWidth: 1.5, "aria-hidden": true } as const;

function Contents({ lesson, step, unlocked, go, close }: { close?: () => void } & Position) {
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scroll.current;
    const active = box?.querySelector("[aria-current=step]");
    if (!box || !active) return;
    const frame = box.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    // Scroll the outline on its own. The reading column should stay in place.
    const row = box.querySelector("[data-current-lesson]")?.getBoundingClientRect() ?? item;
    const group = active.closest("[role=group]")?.getBoundingClientRect() ?? item;
    if (row.top < frame.top || group.bottom > frame.bottom) {
      const room = frame.height - (group.bottom - row.top);
      box.scrollTop += room >= 0 ? row.top - frame.top - room / 2 : item.top - frame.top - frame.height / 2;
    }
  }, [lesson, step]);
  return (
    <div
      ref={scroll}
      className={styles.outline}
      role="navigation"
      tabIndex={0}
      aria-label="Lessons and steps"
    >
      <Curriculum player={{ id: lesson.id, step, unlocked, go, close }} />
    </div>
  );
}

type Props = Position & { lockReason: string; children: ReactNode };
export function Player({ lesson, step, unlocked, go, lockReason, children }: Props) {
  const { p } = useCourse();
  const [collapsed, collapse] = useState(false);
  const [drawerOpen, showDrawer] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const position = { lesson, step, unlocked, go };
  const sequence = courseLessons.includes(lesson) ? courseLessons : optionalLessons;
  const index = sequence.indexOf(lesson);
  const following = sequence[index + 1];
  const previous = sequence[index - 1];
  const list = steps(lesson);
  const atEnd = step === list.length - 1;
  const completed = p.lessonsCompleted.includes(lesson.id);
  const count = completedCore(p);
  const remaining =
    sequence === courseLessons && completed ? next(p) : { href: "/progress", title: "Progress" };
  const destination = following ? pathFor(following) : remaining.href;
  const nextName = atEnd ? (following?.title ?? remaining.title) : list[step + 1];

  function advance(top: boolean) {
    const label =
      top || completed
        ? "Next"
        : lesson === intro
          ? step === 0
            ? "Start questions"
            : atEnd
              ? "Continue"
              : "Next question"
          : "Mark complete and continue";
    const style = top ? styles.topNext : styles.forward;
    if (atEnd && completed)
      return (
        <TextLink className={style} variant={top ? "secondary" : "primary"} href={destination}>
          {label}
        </TextLink>
      );
    return (
      <Button
        className={style}
        variant={top ? "secondary" : "primary"}
        disabled={!!lockReason}
        aria-describedby={lockReason ? "unlock-step" : undefined}
        onClick={() => go(step + 1)}
      >
        {label}
      </Button>
    );
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 961px)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <>
      <header className={styles.bar} data-player-bar>
        <div className={styles.frame}>
          <TextLink className={styles.course} href="/learn">
            <ChevronLeft {...icon} />
            Java for FRC
          </TextLink>
          <span className={styles.title}>{lesson.title}</span>
          <TextLink
            className={styles.progress}
            href="/progress"
            title="Progress"
            aria-label={`Progress, ${count} of ${coreLessons.length} core complete`}
          >
            <ProgressRing completed={count} total={coreLessons.length} />
          </TextLink>
          {advance(true)}
          <button
            ref={openButton}
            className={styles.expand}
            type="button"
            hidden={!collapsed}
            onClick={() => {
              collapse(false);
              requestAnimationFrame(() => closeButton.current?.focus());
            }}
            aria-controls="course-sidebar"
            aria-expanded={false}
          >
            <PanelRightOpen {...icon} />
            Course content
          </button>
          <button
            className={styles.menu}
            type="button"
            aria-label="Open course content"
            aria-haspopup="dialog"
            onClick={() => {
              showDrawer(true);
              drawer.current?.showModal();
            }}
          >
            <PanelRightOpen {...icon} />
          </button>
        </div>
      </header>
      <PageFrame className={styles.main}>
        <div className={styles.layout} data-collapsed={collapsed}>
          <article className={styles.article}>{children}</article>
          <aside
            className={styles.sidebar}
            id="course-sidebar"
            aria-label="Course content"
            hidden={collapsed}
          >
            <div className={styles.heading}>
              <h2>Course content</h2>
              <button
                type="button"
                ref={closeButton}
                aria-label="Collapse course content"
                aria-expanded={true}
                aria-controls="course-sidebar"
                onClick={() => {
                  collapse(true);
                  requestAnimationFrame(() => openButton.current?.focus());
                }}
              >
                <PanelRightClose {...icon} />
              </button>
            </div>
            {!collapsed && <Contents {...position} />}
          </aside>
        </div>
      </PageFrame>
      <Dialog
        className={styles.drawer}
        ref={drawer}
        aria-label="Course content"
        onClose={() => showDrawer(false)}
      >
        <div className={styles.heading}>
          <strong>Course content</strong>
          <button type="button" aria-label="Close course content" onClick={() => drawer.current?.close()}>
            <X {...icon} />
          </button>
        </div>
        {drawerOpen && <Contents {...position} close={() => drawer.current?.close()} />}
      </Dialog>
      <footer className={styles.bottom} data-lesson-footer>
        <div className={styles.frame}>
          {step === 0 && previous ? (
            <TextLink variant="secondary" href={pathFor(previous)}>
              Previous
            </TextLink>
          ) : (
            <Button disabled={step === 0} onClick={() => go(step - 1)}>
              Previous
            </Button>
          )}
          <div className={styles.hint} id="unlock-step" role="status">
            {lockReason || (
              <>
                Up next · <strong>{nextName}</strong>
              </>
            )}
          </div>
          {advance(false)}
        </div>
      </footer>
    </>
  );
}
