"use client";

import { Fragment, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { bank, tests } from "@/data/bank";
import { lessons } from "@/data/curriculum";
import { latest } from "@/data/progress";
import { type Lesson, pathFor, steps, total, tracks } from "@/data/types";
import { useCourse } from "../Shell";
import { LessonTypeIcon, StatusIcon } from "../ui/Icon";
import { Accordion, Button, TextLink } from "../ui/Primitives";
import { courseAction } from "./action";
import styles from "./Curriculum.module.css";

type Player = {
  id: string;
  step: number;
  go: (step: number) => void;
  close?: () => void;
};

export function duration(minutes: number) {
  if (minutes < 60) return minutes + " min";
  const remainder = minutes % 60;
  return Math.floor(minutes / 60) + " h" + (remainder ? " " + remainder + " min" : "");
}

function status(complete: boolean, started: boolean) {
  return complete ? "Complete" : started ? "In progress" : "Not started";
}

const sections = tracks.map((track, i) => {
  const items = lessons.filter((lesson) => lesson.track === i);
  const checkpoint = tests.find((test) => test === "track-" + (i + 1))!;
  return {
    ...track,
    items,
    time: duration(items.reduce((sum, lesson) => sum + total(lesson), 0)),
    checkpoint,
    questions: bank(checkpoint, "A").length,
  };
});

function LessonSteps({ lesson, player }: { lesson: Lesson; player: Player }) {
  return (
    <div className={styles.steps} role="group" aria-label="Lesson steps">
      {steps(lesson).map((name, index) => {
        const current = index === player.step;
        const locked = index > player.step;
        return (
          <Button
            key={name}
            variant="tertiary"
            aria-current={current ? "step" : undefined}
            disabled={locked || (current && !player.close)}
            onClick={() => {
              if (index < player.step) player.go(index);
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
  const suggested = player ? null : courseAction(p).href;
  const currentTrack =
    lessons.find((l) => (player ? l.id === player.id : pathFor(l) === suggested))?.track ?? 0;

  useEffect(() => {
    if (player || !ready) return;
    // A direct link can point to a collapsed track below the default section.
    function revealTrack() {
      const slug = window.location.hash.slice(1);
      if (!tracks.some((track) => track.slug === slug)) return;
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
      {sections.map(({ slug, title, items, time, checkpoint, questions }, track) => {
        const finished = items.filter((l) => p.lessonsCompleted.includes(l.id)).length;
        return (
          <Accordion
            key={slug}
            id={player ? undefined : slug}
            className={styles.section}
            open={track === currentTrack}
            heading={
              <>
                <ChevronDown size={20} strokeWidth={1.5} aria-hidden="true" />
                <span>
                  Track {track + 1} · {title}
                </span>
                <small>
                  {finished ? finished + " of " + items.length + " complete" : items.length + " lessons"} ·{" "}
                  {time}
                </small>
              </>
            }
          >
            {items.map((lesson) => {
              const active = player?.id === lesson.id;
              const href = pathFor(lesson);
              const started = active || p.lastVisited === href || Object.hasOwn(p.steps, lesson.id);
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
                    <StatusIcon state={status(p.lessonsCompleted.includes(lesson.id), started)} />
                    {!player && <LessonTypeIcon type={lesson.exercise ? "Code" : "Reading"} />}
                    <span>{lesson.title}</span>
                    <small>{duration(total(lesson))}</small>
                  </TextLink>
                  {active && <LessonSteps lesson={lesson} player={player} />}
                </Fragment>
              );
            })}
            <TextLink
              className={styles.row}
              href={"/test/" + checkpoint}
              prefetch={false}
              onClick={player?.close}
            >
              <StatusIcon
                state={drafts.pending(checkpoint) ? "In progress" : status(!!latest(p, checkpoint), false)}
              />
              {!player && <LessonTypeIcon type="Quiz" />}
              <span>Track {track + 1} checkpoint</span>
              <small>{questions} questions</small>
            </TextLink>
          </Accordion>
        );
      })}
    </div>
  );
}
