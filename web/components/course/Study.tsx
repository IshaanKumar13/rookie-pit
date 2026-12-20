"use client";
import { Button, CodeBlock, ProgressBar, TextLink } from "../ui/Primitives";
import { Tabs } from "../ui/Controls";
import { LessonTypeIcon, StatusIcon } from "../ui/Icon";
import { Player } from "./Player";
import LessonNotes from "./LessonNotes";
import styles from "./Player.module.css";
import { Fragment, useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";

import { intro, lessons, sectionFor } from "@/data/curriculum";
import { introQuestions } from "@/data/lessons/workflow";
import { manual, safety, type Lesson, steps, total } from "@/data/types";
import { lessonPosition, next, unique } from "@/data/progress";
import { systems } from "@/data/systems";
import { GlossaryLinks, useCourse } from "../Shell";
import Project from "./Project";
import { LessonDiagram } from "./LessonDiagram";
import InspectionDiagram from "./InspectionDiagram";
import { ChevronUp, ChevronDown } from "lucide-react";
import { versions } from "@/data/versions";
const Java = dynamic(() => import("./Java"), {
  ssr: false,
  loading: () => <p>Loading editor…</p>,
});
const PartView = dynamic(() => import("./PartView"), {
  ssr: false,
  loading: () => <p role="status">Loading robot…</p>,
});
const PID = dynamic(() => import("./Java").then((m) => m.PID), { ssr: false });
function Arrange({ l, pass }: { l: Lesson; pass?: (ok: boolean) => void }) {
  const { p, update } = useCourse();
  const list = l.order!;
  const { step, unlocked } = lessonPosition(p, l);
  const [items, set] = useState<string[]>(pass && unlocked > step ? list : []);
  const wire = ["power", "can"].includes(l.id);
  // Drag, touch and keyboard actions all update the same sequence.
  function place(item: string, index: number) {
    if (!list.includes(item)) return;
    const sequence = items.filter((value) => value !== item);
    sequence.splice(index, 0, item);
    set(sequence);
    const correct = sequence.length === list.length && sequence.every((value, i) => value === list[i]);
    pass?.(correct);
    // A correct sequence earns access to Check even if the student reloads before pressing Next.
    if (pass && correct && unlocked === step) {
      update((old) => ({
        ...old,
        unlocked: { ...old.unlocked, [l.id]: step + 1 },
      }));
    }
  }
  const wrong = items.findIndex((v, i) => v !== list[i]);
  return (
    <>
      <h2>{wire ? "Trace the circuit" : "Arrange the steps"}</h2>
      <p>Tap or drag each item into the sequence. Use the arrows to change the order.</p>
      <div className="row">
        {[...list].reverse().map((t) => (
          <button
            key={t}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", t)}
            disabled={items.includes(t)}
            onClick={() => place(t, items.length)}
          >
            {t}
          </button>
        ))}
      </div>
      <ol
        aria-label="Your sequence"
        className={styles.sequence}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const row = (e.target as Element).closest("li");
          place(e.dataTransfer.getData("text/plain"), row ? Number(row.dataset.position) : items.length);
        }}
      >
        {!items.length && <li>Drop here</li>}
        {items.map((item, i) => (
          <li
            key={item}
            draggable
            data-position={i}
            onDragStart={(event) => event.dataTransfer.setData("text/plain", item)}
          >
            <span>
              {i + 1}. {item}
            </span>
            <button aria-label={"Move up: " + item} disabled={i === 0} onClick={() => place(item, i - 1)}>
              <ChevronUp size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              aria-label={"Move down: " + item}
              disabled={i === items.length - 1}
              onClick={() => place(item, i + 1)}
            >
              <ChevronDown size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <p role="status">
        {wrong >= 0
          ? "Check step " + (wrong + 1) + ". Try placing “" + list[wrong] + "” here."
          : items.length === list.length
            ? "Sequence complete."
            : ""}
      </p>
      {items.length > 0 && (
        <button
          onClick={() => {
            set([]);
            pass?.(false);
          }}
        >
          Try again
        </button>
      )}
    </>
  );
}
function Predict({ l, pass }: { l: Lesson; pass: (ok: boolean) => void }) {
  const [answer, set] = useState(""),
    [revealed, show] = useState(false);
  const t = l.exercise!.tests[0];
  return (
    <>
      <h2>Predict the return value</h2>
      <p>
        <code>
          Solution.{l.exercise!.method}({t.input})
        </code>
      </p>
      {l.exercise!.returnsBoolean ? (
        <select
          aria-label="Prediction"
          value={answer}
          onChange={(e) => {
            set(e.target.value);
            show(false);
            pass(false);
          }}
        >
          <option value="">Choose a result</option>
          <option value="1">true</option>
          <option value="0">false</option>
        </select>
      ) : (
        <input
          aria-label="Prediction"
          type="number"
          value={answer}
          onChange={(e) => {
            set(e.target.value);
            show(false);
            pass(false);
          }}
        />
      )}
      <button
        disabled={!answer}
        onClick={() => {
          show(true);
          pass(true);
        }}
      >
        Reveal result
      </button>
      {revealed && (
        <p role="status">
          {Math.abs(+answer - t.expected) < 1e-5 ? "Correct. " : "Trace the method again. "}
          It returns {l.exercise!.returnsBoolean ? String(!!t.expected) : t.expected}. {l.annotate}
        </p>
      )}
    </>
  );
}
function Check({ l, practice }: { l: Lesson; practice?: (correct: boolean) => void }) {
  const { p, update } = useCourse(),
    [choice, pick] = useState<number>();
  const done = p.lessonsCompleted.includes(l.id);
  function answer(n: number) {
    pick(n);
    const ok = n === l.answer;
    if (practice) return practice(ok);
    update((p) => ({
      ...p,
      lessonsCompleted: ok ? unique(p.lessonsCompleted, l.id) : p.lessonsCompleted,
      ...(ok && l.id === intro.id ? { introSkipped: false } : {}),
      attempts: {
        ...p.attempts,
        ["check-" + l.id]: (p.attempts["check-" + l.id] || 0) + 1,
      },
      review: {
        ...p.review,
        [l.id]: Date.now() + (ok && !p.assisted.includes(l.id) ? 3 : 1) * 86400000,
      },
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
        {choice !== undefined &&
          (choice === l.answer ? (practice ? "Correct. " : "Lesson complete. ") : "Try again. ")}
        {choice !== undefined && l.why}
      </p>
      {l.id !== intro.id && choice !== undefined && choice !== l.answer && (
        <a href={l.source[0]}>Review the concept</a>
      )}
      {done && !practice && (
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

function RuleText({ text }: { text: string }) {
  return text
    .split(/(R(?:101|104|103|408|405|621|622)\b|event location tags|backed bumper padding)/gi)
    .map((part, i) => {
      if (i % 2 === 0) return part;
      const rule = part.startsWith("R") ? part : part.toLowerCase().startsWith("event") ? "R103" : "R405";
      return (
        <a key={i} className={styles.rule} href={manual + "#" + rule}>
          {part}
        </a>
      );
    });
}

function StepPreview({ lesson }: { lesson: Lesson }) {
  return (
    <details className={styles.reference}>
      <summary>Preview Try and Check</summary>
      <p>Use Next to practice these steps and record your progress.</p>
      <strong>Try</strong>
      <p>{lesson.activity}</p>
      <ul>
        {lesson.order
          ?.slice()
          .sort()
          .map((item) => (
            <li key={item}>{item}</li>
          ))}
      </ul>
      <strong>Check</strong>
      <p>{lesson.question}</p>
      <ul>
        {lesson.options.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ul>
    </details>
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
          ...(ex
            ? [
                {
                  label: "Code",
                  panel: (
                    <>
                      <h3>Starter code</h3>
                      <CodeBlock>{ex.starter}</CodeBlock>
                      {l.id === "periodic" ? (
                        <Project />
                      ) : (
                        <>
                          <h3>Worked example</h3>
                          <CodeBlock>{ex.solution}</CodeBlock>
                        </>
                      )}
                      <TextLink className={styles.practiceLink} href="/lab">
                        Practice in the coding lab
                      </TextLink>
                    </>
                  ),
                },
              ]
            : []),
          {
            label: "Resources",
            panel: (
              <div className={styles.references}>
                {l.source.map((url, i) => (
                  <a key={url} href={url}>
                    {url === manual
                      ? "2026 FRC Game Manual (FIRST)"
                      : url === safety
                        ? "FIRST Safety Manual"
                        : "Source " + (i + 1) + " · " + new URL(url).hostname}
                  </a>
                ))}
                <TextLink href={"/explorer/?part=" + l.system}>
                  Open {systems[l.system].name} in the robot explorer
                </TextLink>
                <TextLink className={styles.practiceLink} href="/lab">
                  Practice in the lab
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

function Activity({ lesson: l, mode, pass }: { lesson: Lesson; mode: string; pass: (ok: boolean) => void }) {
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
          <p>
            <RuleText text={l.concept} />
          </p>
        </details>
        <TextLink className={styles.practiceLink} href="/lab">
          Practice in the lab
        </TextLink>
      </>
    );
  if (mode === "Try")
    return (
      <>
        <p>{l.activity}</p>
        <Arrange l={l} pass={pass} />
      </>
    );
  const reading = l.reading?.map(({ heading, text }) => (
    <Fragment key={heading}>
      {heading && (
        <h2>
          <RuleText text={heading} />
        </h2>
      )}
      <p>
        {text
          .split("**")
          .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <RuleText key={i} text={part} />))}
      </p>
    </Fragment>
  ));
  if (l === intro) {
    if (mode !== "Read") {
      const first = mode === "Question 1";
      return <Check l={{ ...l, ...introQuestions[first ? 0 : 1] }} practice={first ? pass : undefined} />;
    }
    return (
      <>
        {reading}
        <LessonDiagram id={l.id} />
        <details className={styles.reference}>
          <summary>Match timing and pit handoff checklist</summary>
          <p>
            In 2026 REBUILT, auto lasts 20 seconds. After a short scoring delay, drivers have 2 minutes and 20
            seconds of teleop. During both parts, your code checks sensors and decides which commands can use
            each mechanism.
          </p>
          <p>
            Record what changed and ask the driver to repeat the expected result. If a physical repair is
            needed, pause testing and bring in a mentor.
          </p>
          <p>
            <RuleText text={l.concept} />
          </p>
          <ol>
            {l.order?.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <p>
            <RuleText text={l.annotate} />
          </p>
          <p>
            <a href={l.source[0]}>FIRST safety manual</a> · <a href={l.source[1]}>2026 game manual</a>
          </p>
        </details>
      </>
    );
  }
  if (l.id === "inspection")
    return (
      <>
        {reading}
        <InspectionDiagram />
        <StepPreview lesson={l} />
      </>
    );
  return (
    <>
      {mode === "Read" ? (
        <>
          {reading}
          <LessonDiagram id={l.id} />
          <p>
            <RuleText text={l.concept} />
          </p>
          <h2>What to watch for</h2>
          <p>{l.mistake}</p>
        </>
      ) : (
        <Predict l={l} pass={pass} />
      )}
      <h2>{ex ? "Worked example" : "In the pit"}</h2>
      {ex && <CodeBlock>{ex.solution}</CodeBlock>}
      <p>
        <RuleText text={l.annotate} />
      </p>
      {ex && l.order && <Arrange l={l} />}
      {!ex && <StepPreview lesson={l} />}
    </>
  );
}

export function Study({ id }: { id: string }) {
  const { p, update, ready } = useCourse();
  const [passed, pass] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const lesson = lessons.find((l) => l.id === id)!;
  const list = steps(lesson);
  const section = sectionFor(lesson);
  const { step, unlocked } = lessonPosition(p, lesson);
  const mode = list[step];
  const done = p.lessonsCompleted.includes(id);
  const check = mode === "Check" || mode === "Question 2";
  const gates: Record<string, string> = {
    Try: "Put all the steps in order to continue.",
    Predict: "Enter a prediction and reveal the result to continue.",
    Modify: "Pass the Java tests to continue.",
    Debug: "Pass the Java tests to continue.",
    "Question 1": "Choose the correct answer to continue.",
  };
  const lockReason = !ready
    ? "Loading progress…"
    : check && !done
      ? "Choose the correct answer to finish this lesson."
      : step < unlocked || passed
        ? ""
        : (gates[mode] ?? "");
  const available = passed ? Math.max(unlocked, step + 1) : unlocked;

  // All controls share this gate. Only the existing checkpoint handler awards lesson credit.
  function go(index: number) {
    if (
      !ready ||
      index === step ||
      index < 0 ||
      index >= list.length ||
      (index > available && (index !== step + 1 || lockReason))
    )
      return;
    pass(false);
    update((old) => ({
      ...old,
      steps: { ...old.steps, [id]: index },
      unlocked: { ...old.unlocked, [id]: Math.max(available, index) },
    }));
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
    <Player lesson={lesson} step={step} unlocked={available} go={go} lockReason={lockReason}>
      <div className={styles.step}>
        <span>
          {section.label} · {section.title}
        </span>
        <span>
          Step {step + 1} of {list.length} · <strong>{mode}</strong> · {lesson.minutes[step]} min
        </span>
      </div>
      <ProgressBar value={step + 1} max={list.length} label="Lesson step" />
      <h1 tabIndex={-1} ref={heading}>
        {lesson.title}
      </h1>
      {lesson === intro && ready && !p.lessonsCompleted.includes(id) && (
        <div className={styles.skipIntro}>
          <span>Already know the basic FRC rules?</span>
          <TextLink
            variant="secondary"
            href={next({ ...p, introSkipped: true }).href}
            onClick={() =>
              update((old) => ({
                ...old,
                introSkipped: true,
                steps: { ...old.steps, [id]: 0 },
              }))
            }
          >
            Skip module
          </TextLink>
        </div>
      )}
      {(lesson !== intro || step === 0) && <p className="lead">{lesson.goal}</p>}
      <div key={mode} className={styles.activity}>
        <Activity lesson={lesson} mode={mode} pass={pass} />
        {id === "pid" && <PID />}
      </div>
      {lesson === intro ? (
        <details className={styles.reference}>
          <summary>My notes</summary>
          <LessonNotes id={id} />
        </details>
      ) : (
        <LessonTabs lesson={lesson} />
      )}
    </Player>
  );
}
