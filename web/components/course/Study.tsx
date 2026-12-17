"use client";
import { Button, CodeBlock, ProgressBar, TextLink } from "../ui/Primitives";
import { Tabs } from "../ui/Controls";
import { LessonTypeIcon, StatusIcon } from "../ui/Icon";
import { Player } from "./Player";
import LessonNotes from "./LessonNotes";
import styles from "./Player.module.css";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";

import { lessons } from "@/data/curriculum";
import { type Lesson, steps, tracks, total } from "@/data/types";
import { latest, score, unique } from "@/data/progress";
import { systems } from "@/data/systems";
import { GlossaryLinks, useCourse } from "../Shell";
import Project from "./Project";
import { versions } from "@/data/versions";
const Java = dynamic(() => import("./Java"), { ssr: false, loading: () => <p>Loading editor…</p> });
const PartView = dynamic(() => import("./PartView"), {
  ssr: false,
  loading: () => <p role="status">Loading robot…</p>,
});
const PID = dynamic(() => import("./Java").then((m) => m.PID), { ssr: false });
function Arrange({ l }: { l: Lesson }) {
  const [items, set] = useState<string[]>([]),
    list = l.order!;
  const wire = ["power", "can"].includes(l.id);
  const add = (s: string) => {
    if (list.includes(s) && !items.includes(s)) set([...items, s]);
  };
  const wrong = items.findIndex((v, i) => v !== list[i]);
  return (
    <>
      <h2>{wire ? "Wire the diagram" : "Arrange the steps"}</h2>
      <p>Tap or drag each item into the sequence{wire ? " from left to right" : ""}.</p>
      <div className="row">
        {[...list].reverse().map((t) => (
          <button
            key={t}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", t)}
            disabled={items.includes(t)}
            onClick={() => add(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div
        className="note"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          add(e.dataTransfer.getData("text/plain"));
        }}
      >
        {items.join(" → ") || "Drop here"}
      </div>
      <p role="status">
        {wrong >= 0
          ? "Check step " + (wrong + 1) + ". Our sequence uses “" + list[wrong] + "” here. " + l.annotate
          : items.length === list.length
            ? "Sequence complete. " + l.annotate
            : ""}
      </p>
      <button onClick={() => set([])}>Try again</button>
    </>
  );
}
function Predict({ l }: { l: Lesson }) {
  const [answer, set] = useState(""),
    [revealed, show] = useState(false);
  const t = l.exercise!.tests[0];
  return (
    <>
      <h2>Predict the return value</h2>
      <p>
        <code>Solution.solve({t.input})</code>
      </p>
      <input
        aria-label="Prediction"
        type="number"
        value={answer}
        onChange={(e) => {
          set(e.target.value);
          show(false);
        }}
      />
      <button disabled={!answer} onClick={() => show(true)}>
        Reveal result
      </button>
      {revealed && (
        <p role="status">
          {Math.abs(+answer - t.expected) < 1e-5 ? "Correct. " : "Trace the method again. "}It returns{" "}
          {t.expected}. {l.annotate}
        </p>
      )}
    </>
  );
}
function Check({ l }: { l: Lesson }) {
  const { p, update } = useCourse(),
    [choice, pick] = useState<number>();
  const done = p.lessonsCompleted.includes(l.id);
  function answer(n: number) {
    pick(n);
    const ok = n === l.answer;
    update((p) => ({
      ...p,
      lessonsCompleted: ok ? unique(p.lessonsCompleted, l.id) : p.lessonsCompleted,
      attempts: { ...p.attempts, ["check-" + l.id]: (p.attempts["check-" + l.id] || 0) + 1 },
      review: { ...p.review, [l.id]: Date.now() + (ok && !p.assisted.includes(l.id) ? 3 : 1) * 86400000 },
    }));
  }
  return (
    <>
      <h2>{l.question}</h2>
      <div className="answers">
        {l.options.map((s, i) => (
          <button key={s} onClick={() => answer(i)} aria-pressed={choice === i}>
            {s}
          </button>
        ))}
      </div>
      <p role="status">
        {choice !== undefined && (choice === l.answer ? "Lesson complete. " : "Try again. ")}
        {choice !== undefined && l.why}
      </p>
      {choice !== undefined && choice !== l.answer && <a href={l.source[0]}>Review the concept</a>}
      {done && (
        <p className={styles.passed}>
          <StatusIcon state="Complete" />
          Checkpoint passed
        </p>
      )}
    </>
  );
}

// Keep the model and the compiler off the reading path until a learner needs them.
function RobotPart({ part }: { part: number }) {
  const [open, show] = useState(false);
  return (
    <div>
      <Button onClick={() => show(!open)} aria-expanded={open}>
        <LessonTypeIcon type="3D" />
        {open ? "Close 3D view" : "View " + systems[part].name + " in 3D"}
      </Button>
      {open && <PartView part={part} />}
    </div>
  );
}

function LessonTabs({ lesson: l }: { lesson: Lesson }) {
  const ex = l.exercise;
  return (
    <section className={styles.tools} aria-label="Lesson materials">
      <Tabs
        label="Lesson materials"
        tabs={[
          {
            label: "Overview",
            panel: (
              <>
                <div className={styles.facts}>
                  <strong>{l.skill}</strong>
                  <span>{total(l)} min</span>
                  <span>{steps(l).length} steps</span>
                  {ex && (
                    <span>
                      Java {versions.java} · WPILib {versions.web} teaching subset
                    </span>
                  )}
                </div>
                <RobotPart part={l.system} />
              </>
            ),
          },
          {
            label: "Code",
            panel: (
              <>
                {ex ? (
                  <>
                    <h3>Starter code</h3>
                    <CodeBlock>{ex.starter}</CodeBlock>
                  </>
                ) : (
                  <p>
                    This lesson has no Java exercise. You can trace the intake command in the project below.
                  </p>
                )}
                <Project />
                <TextLink href="/lab">Practice in the coding lab</TextLink>
              </>
            ),
          },
          {
            label: "Resources",
            panel: (
              <div className={styles.references}>
                {l.source.map((url, i) => (
                  <a key={url} href={url}>
                    Source {i + 1} · {new URL(url).hostname}
                  </a>
                ))}
                <TextLink href={"/explorer/?part=" + l.system}>
                  Open {systems[l.system].name} in the robot explorer
                </TextLink>
                <TextLink href="/help">Help and glossary</TextLink>
                <GlossaryLinks text={[l.goal, l.concept, l.annotate].join(" ")} />
              </div>
            ),
          },
          { label: "Notes", panel: <LessonNotes id={l.id} /> },
        ]}
      />
    </section>
  );
}

function Activity({
  lesson: l,
  mode,
  pass,
}: {
  lesson: Lesson;
  mode: string;
  pass: (ok: boolean) => void;
}) {
  const ex = l.exercise;
  if (mode === "Modify" || mode === "Debug")
    return (
      <>
        {mode === "Debug" ? (
          <p>The starter has a bug. Run the tests, trace a failing input and fix the implementation.</p>
        ) : (
          <p>
            {l.annotate}{" "}
            {l.id === "capstone"
              ? "Declare public class Solution. Inside it, define public static class Intake, public Command collect(boolean blocked), public double read() and the solve method below. Use explicit imports from edu.wpi.first.wpilibj2.command."
              : "Write your version in the editor."}
          </p>
        )}
        <Java ex={ex!} debug={mode === "Debug"} onResult={pass} />
      </>
    );
  if (mode === "Check")
    return (
      <>
        <Check l={l} />
        <details>
          <summary>Review the concept</summary>
          <p>{l.concept}</p>
        </details>
        <TextLink href="/lab">Practice in the lab</TextLink>
      </>
    );
  if (mode === "Try")
    return (
      <>
        <p>{l.annotate}</p>
        <Arrange l={l} />
      </>
    );
  return (
    <>
      {mode === "Read" ? (
        <>
          <p>{l.concept}</p>
          <h2>What to watch for</h2>
          <p>{l.mistake}</p>
        </>
      ) : (
        <Predict l={l} />
      )}
      <h2>{ex ? "Worked example" : "In the pit"}</h2>
      {ex && <CodeBlock>{ex.solution}</CodeBlock>}
      <p>{l.annotate}</p>
      {ex && l.order && <Arrange l={l} />}
    </>
  );
}

export function Study({ id }: { id: string }) {
  const { p, update, ready } = useCourse();
  const [passed, pass] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const lesson = lessons.find((l) => l.id === id)!;
  const list = steps(lesson);
  const answers = latest(p, "pre")?.answers.filter((a) => a.skill === lesson.skill);
  const short = !!(lesson.exercise && answers && score(answers) >= 80);
  const step = p.steps[id] ?? (short ? 1 : 0);
  const mode = list[step];
  const programming = mode === "Modify" || mode === "Debug";
  const lockReason = !ready
    ? "Loading progress…"
    : programming && !passed
      ? "Pass the Java tests to continue."
      : mode === "Check" && !p.lessonsCompleted.includes(id)
        ? "Answer the checkpoint correctly to complete this lesson."
        : "";

  // All controls share this gate. Only the existing checkpoint handler awards lesson credit.
  function go(index: number) {
    if (
      !ready ||
      index === step ||
      index < 0 ||
      index >= list.length ||
      index > step + 1 ||
      (index > step && lockReason)
    )
      return;
    pass(false);
    update((old) => ({ ...old, steps: { ...old.steps, [id]: index } }));
    window.scrollTo(0, 0);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    function key(event: KeyboardEvent) {
      if (
        !event.altKey ||
        document.querySelector("dialog:modal") ||
        (event.target instanceof Element &&
          event.target.closest("input,textarea,select,[contenteditable],canvas"))
      )
        return;
      if (event.key === "ArrowLeft" && step > 0) {
        event.preventDefault();
        go(step - 1);
      }
      if (event.key === "ArrowRight" && step < list.length - 1) {
        event.preventDefault();
        go(step + 1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    <Player lesson={lesson} step={step} go={go} lockReason={lockReason}>
      <div className={styles.step}>
        <span>
          Track {lesson.track + 1} · {tracks[lesson.track].title}
        </span>
        <span>
          Step {step + 1} of {list.length} · <strong>{mode}</strong> · {lesson.minutes[step]} min
        </span>
      </div>
      <ProgressBar value={step + 1} max={list.length} label="Lesson step" />
      <h1 tabIndex={-1} ref={heading}>
        {lesson.title}
      </h1>
      <p className="lead">{lesson.goal}</p>
      <div key={mode} className={styles.activity}>
        <Activity lesson={lesson} mode={mode} pass={pass} />
        {id === "pid" && <PID />}
      </div>
      <LessonTabs lesson={lesson} />
    </Player>
  );
}
