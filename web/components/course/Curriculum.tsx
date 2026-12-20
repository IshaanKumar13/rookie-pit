"use client";
import { duration } from "./duration";

import { Fragment, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { bank, type Test } from "@/data/bank";
import { intro, lessons, sectionFor, sections } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug as faults } from "@/data/faults";
import { useStaff } from "../accounts/Accounts";
import { latest, needsPre, postReady } from "@/data/progress";
import { type Lesson, pathFor, steps, total, checkpointLabels } from "@/data/types";
import { useCourse } from "../Shell";
import { LessonTypeIcon, StatusIcon } from "../ui/Icon";
import { Accordion, Button, TextLink } from "../ui/Primitives";
import { courseAction } from "./action";
import styles from "./Curriculum.module.css";

type Player = {
  id: string;
  step: number;
  unlocked: number;
  go: (step: number) => void;
  close?: () => void;
};

function status(complete: boolean, started: boolean) {
  return complete ? "Complete" : started ? "In progress" : "Not started";
}

function LessonSteps({ lesson, player }: { lesson: Lesson; player: Player }) {
  return (
    <div className={styles.steps} role="group" aria-label="Lesson steps">
      {steps(lesson).map((name, index) => {
        const current = index === player.step;
        const locked = index > player.unlocked;
        return (
          <Button
            key={name}
            variant="tertiary"
            aria-current={current ? "step" : undefined}
            disabled={locked || (current && !player.close)}
            onClick={() => {
              if (!current) player.go(index);
              player.close?.();
            }}
          >
            <span>
              {index + 1}. {name}
            </span>
            {locked && <StatusIcon state="Locked" />}
            <small>{duration(lesson.minutes[index])}</small>
          </Button>
        );
      })}
    </div>
  );
}

export function Curriculum({ player }: { player?: Player }) {
  const { p, ready, drafts } = useCourse();
  const staff = useStaff();
  const locked = !staff && needsPre(p);
  const suggested = player ? null : courseAction(p).href;
  const currentLesson = lessons.find((l) => (player ? l.id === player.id : pathFor(l) === suggested));
  const currentTrack = currentLesson ? sectionFor(currentLesson) : sections[0];

  useEffect(() => {
    if (player || !ready) return;
    // A direct link can point to a collapsed track below the default section.
    function revealTrack() {
      const hash = window.location.hash.slice(1);
      const slug = hash === "electrical" ? "mechanical" : hash;
      if (!sections.some((track) => track.slug === slug)) return;
      const target = document.getElementById(slug);
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
    revealTrack();
    window.addEventListener("hashchange", revealTrack);
    return () => window.removeEventListener("hashchange", revealTrack);
  }, [player, ready]);

  return (
    <div className={player ? styles.player : styles.course}>
      <RequiredTest test="pre" player={player} />
      {sections.map((section) => {
        const { slug, title, items, counted, minutes, label, checks } = section;
        const finished = counted.filter((l) => p.lessonsCompleted.includes(l.id)).length;
        return (
          <Fragment key={slug}>
            {slug === "deeper" && (
              <>
                {[
                  {
                    href: "/lab",
                    label: "Coding labs",
                    type: "Code",
                    done: p.labsPassed.length,
                    total: labs.length,
                  },
                  {
                    href: "/pit",
                    label: "Pit faults",
                    type: "3D",
                    done: p.pitCleared.length,
                    total: faults.length,
                  },
                ].map((item) => (
                  <TextLink className={styles.row} key={item.href} href={item.href} onClick={player?.close}>
                    <StatusIcon state={locked ? "Locked" : status(item.done === item.total, item.done > 0)} />
                    {!player && <LessonTypeIcon type={item.type === "3D" ? "3D" : "Code"} />}
                    <span>{item.label}</span>
                    <small>
                      {item.done} of {item.total}
                    </small>
                  </TextLink>
                ))}
                <RequiredTest test="post" player={player} />
              </>
            )}
            <Accordion
              id={player ? undefined : slug}
              className={styles.section}
              open={section === currentTrack}
              heading={
                <>
                  <ChevronDown size={20} strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    {label} · {title}
                  </span>
                  <small>
                    {finished
                      ? finished + " of " + counted.length + " complete"
                      : counted.length + " lessons"}{" "}
                    · {duration(minutes)}
                    {items.includes(intro) && " + optional intro"}
                  </small>
                </>
              }
            >
              {items.map((lesson) => {
                const active = player?.id === lesson.id;
                const href = pathFor(lesson);
                const started =
                  active ||
                  (!(lesson === intro && p.introSkipped) &&
                    (p.lastVisited === href || Object.hasOwn(p.steps, lesson.id)));
                return (
                  <Fragment key={lesson.id}>
                    <TextLink
                      href={href}
                      prefetch={false}
                      onClick={player?.close}
                      data-lesson-id={lesson.id}
                      data-current-lesson={active || undefined}
                      aria-current={active ? "page" : undefined}
                      className={styles.row}
                    >
                      <StatusIcon
                        state={
                          locked && !p.lessonsCompleted.includes(lesson.id)
                            ? "Locked"
                            : status(p.lessonsCompleted.includes(lesson.id), started)
                        }
                      />
                      {!player && <LessonTypeIcon type={lesson.exercise ? "Code" : "Reading"} />}
                      <span>
                        {lesson.title}
                        {lesson === intro && (
                          <small>
                            {" "}
                            ·{" "}
                            {p.introSkipped && !p.lessonsCompleted.includes(lesson.id)
                              ? "Skipped"
                              : "Optional"}
                          </small>
                        )}
                      </span>
                      <small>{duration(total(lesson))}</small>
                    </TextLink>
                    {active && <LessonSteps lesson={lesson} player={player} />}
                  </Fragment>
                );
              })}
              {checks.map((index) => {
                const checkpoint = ("track-" + (index + 1)) as Test;
                return (
                  <TextLink
                    key={checkpoint}
                    className={styles.row}
                    href={"/test/" + checkpoint}
                    prefetch={false}
                    onClick={player?.close}
                  >
                    <StatusIcon
                      state={
                        locked
                          ? "Locked"
                          : drafts.pending(checkpoint)
                            ? "In progress"
                            : status(!!latest(p, checkpoint), false)
                      }
                    />
                    {!player && <LessonTypeIcon type="Quiz" />}
                    <span>{checkpointLabels[index]}</span>
                    <small>{bank(checkpoint, "A").length} questions</small>
                  </TextLink>
                );
              })}
            </Accordion>
          </Fragment>
        );
      })}
    </div>
  );
}

function RequiredTest({ test, player }: { test: "pre" | "post"; player?: Player }) {
  const { p, drafts } = useCourse();
  const staff = useStaff();
  const result = latest(p, test);
  const locked = test === "post" && !staff && !postReady(p) && !result;
  const pending = drafts.pending(test);
  const label = test === "pre" ? "Pre-test" : "Post-test";
  return (
    <TextLink className={styles.row + " " + styles.exam} href={"/test/" + test} onClick={player?.close}>
      <StatusIcon state={locked ? "Locked" : pending ? "In progress" : status(!!result, false)} />
      {!player && <LessonTypeIcon type="Quiz" />}
      <span>{label} · Required</span>
      <small>{locked ? "Locked" : pending ? "Resume" : result ? "Results" : "20–25 min"}</small>
    </TextLink>
  );
}
