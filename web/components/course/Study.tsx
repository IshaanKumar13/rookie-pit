"use client";
import { ProgressBar, Button, CodeBlock, Breadcrumb, Accordion } from "@/components/ui/Primitives";
import { useState, useEffect, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { type Lesson, steps, tracks, pathFor, total } from "@/data/types";
import { latest, score, unique } from "@/data/progress";
import { systems } from "@/data/systems";
import { Terms, useCourse } from "../Shell";
import Project from "./Project";
import { versions } from "@/data/versions";
const Java = dynamic(() => import("./Java"), { ssr: false, loading: () => <p>Loading editor…</p> });
const PID = dynamic(() => import("./Java").then((m) => m.PID), { ssr: false });
function Split({ children }: { children: ReactNode[] }) {
  const [pos, set] = useState(47),
    box = useRef<HTMLDivElement>(null);
  function move(n: number) {
    set(Math.max(30, Math.min(70, n)));
  }
  return (
    <div
      className="split"
      ref={box}
      style={{ gridTemplateColumns: pos + "% var(--control) minmax(0, 1fr)" }}
    >
      <article>{children[0]}</article>
      <div
        role="separator"
        tabIndex={0}
        aria-label="Resize panes"
        aria-orientation="vertical"
        aria-valuemin={30}
        aria-valuemax={70}
        aria-valuenow={pos}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const rect = box.current!.getBoundingClientRect();
            move(Math.round(((e.clientX - rect.left) * 100) / rect.width));
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(pos + 5);
          if (e.key === "ArrowLeft") move(pos - 5);
        }}
      />
      <section className="work">{children[1]}</section>
    </div>
  );
}
export function Lab({ id }: { id: string }) {
  const { p, update } = useCourse(),
    i = labs.findIndex((l) => l.id === id),
    ex = labs[i],
    passed = p.labsPassed.includes(id);
  const related = lessons.find(
    (l) =>
      l.id ===
      [
        "wheel-speed",
        "wheel-speed",
        "bang",
        "wheel-speed",
        "sampling",
        "odometry",
        "intake",
        "subsystem",
        "lifecycle",
        "bang",
        "groups",
        "chooser",
      ][i],
  )!;
  return (
    <>
      <Breadcrumb items={[{ label: "Coding lab", href: "/lab" }]} current={"Challenge " + (i + 1)} />
      <Split>
        <>
          <h1>{ex.title}</h1>
          <p>
            <Terms text={ex.goal} />
          </p>
          <small>About 12 min · {ex.skill}</small>
          {passed && (
            <section className="note">
              <h2>Passed</h2>
              <p>{ex.diagnostic}</p>
              {labs[i + 1] ? (
                <Link className="btn primary" href={"/lab/" + labs[i + 1].id}>
                  Next · {labs[i + 1].title}
                </Link>
              ) : (
                <Link href="/lab">View lab summary</Link>
              )}
            </section>
          )}
          <Accordion heading="Related lesson and downloads">
            <Link href={pathFor(related)}>{related.title}</Link>
            <p>
              <a href={ex.source[0]}>Java reference</a>
            </p>
            <Link href="/download">Download desktop exercises</Link>
          </Accordion>
        </>
        <Java
          key={id}
          ex={ex}
          onResult={(ok) => {
            if (ok) update((p) => ({ ...p, labsPassed: unique(p.labsPassed, id) }));
          }}
        />
      </Split>
    </>
  );
}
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
  const done = p.lessonsCompleted.includes(l.id),
    i = lessons.indexOf(l),
    after = lessons[i + 1];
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
        <div className="note">
          ✓ Checkpoint passed <br />
          {after?.track === l.track ? (
            <Link className="btn primary" href={pathFor(after)}>
              Next · {after.title}
            </Link>
          ) : (
            <Link className="btn primary" href={"/test/track-" + (l.track + 1)}>
              Take track checkpoint
            </Link>
          )}
        </div>
      )}
    </>
  );
}
export function Study({ id }: { id: string }) {
  const { p, update, focus, toggle } = useCourse(),
    [outline, open] = useState(false),
    [passed, pass] = useState(false);
  const l = lessons.find((v) => v.id === id)!,
    ex = l.exercise,
    list = steps(l),
    answers = latest(p, "pre")?.answers.filter((a) => a.skill === l.skill);
  const short = !!(ex && answers && score(answers) >= 80),
    step = p.steps[id] ?? (short ? 1 : 0),
    mode = list[step],
    before = lessons[lessons.indexOf(l) - 1];
  const locked = !!ex && (step === 2 || step === 3) && !passed;
  function go(i: number) {
    pass(false);
    update((p) => ({ ...p, steps: { ...p.steps, [id]: i } }));
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!e.altKey || document.querySelector("dialog:modal") || e.target instanceof HTMLInputElement)
        return;
      if (e.key === "ArrowLeft" && step > 0) {
        e.preventDefault();
        go(step - 1);
      }
      if (e.key === "ArrowRight" && !locked && step < list.length - 1) {
        e.preventDefault();
        go(step + 1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <>
      <div className="between">
        <Breadcrumb items={[{ label: "Course", href: "/learn" }]} current={tracks[l.track].title} />
        <div className="row">
          <button onClick={() => open(!outline)} aria-expanded={outline}>
            Outline
          </button>
          <button onClick={toggle}>{focus ? "Exit focus" : "Focus mode"}</button>
        </div>
      </div>
      <div className="steps">
        <ProgressBar label="Lesson step" value={step + 1} max={list.length} />
        <small>
          Step {step + 1} of {list.length} · {mode} · {l.minutes[step]} min
        </small>
      </div>
      <div className={outline ? "withOutline" : ""}>
        {outline && (
          <aside className="sheet outline">
            {tracks.map((t, i) => (
              <details open={i === l.track} key={i}>
                <summary>{t.title}</summary>
                {lessons
                  .filter((a) => a.track === i)
                  .map((a) => (
                    <div key={a.id}>
                      <Link href={pathFor(a)}>
                        {p.lessonsCompleted.includes(a.id) ? "✓ " : ""}
                        {a.title} ·{" "}
                        {total(a) - a.minutes.slice(0, p.steps[a.id] || 0).reduce((x, y) => x + y, 0)} min
                      </Link>
                      {a === l &&
                        list.map((s, k) => (
                          <button
                            key={s}
                            onClick={() => go(k)}
                            disabled={k > step}
                            aria-current={step === k ? "step" : undefined}
                          >
                            {k < step ? "✓ " : k > step ? "Locked · " : ""}
                            {s}
                          </button>
                        ))}
                    </div>
                  ))}
              </details>
            ))}
            <small>Use Next step to unlock the next activity.</small>
          </aside>
        )}
        <Split>
          <>
            <h1>{l.title}</h1>
            <p className="lead">
              <Terms text={l.goal} />
            </p>
            {step === 0 && (
              <>
                <p>
                  <Terms text={l.concept} />
                </p>
                <h3>What to watch for</h3>
                <p>{l.mistake}</p>
              </>
            )}
            {mode === "Predict" && <Predict l={l} />}
            {mode === "Modify" && (
              <p>
                {l.annotate}{" "}
                {l.id === "capstone"
                  ? "Declare public class Solution. Inside it, define public static class Intake, public Command collect(boolean blocked), public double read() and the solve method below. Use explicit imports from edu.wpi.first.wpilibj2.command."
                  : "Write your version in the editor."}
              </p>
            )}
            {mode === "Debug" && (
              <p>The starter has a bug. Run the tests, trace a failing input and fix the implementation.</p>
            )}
            {mode === "Try" && <p>{l.annotate}</p>}
            {mode === "Check" && <Check l={l} />}
            {ex && (
              <small>
                Java {versions.java} · WPILib {versions.web} · Teaching subset
              </small>
            )}
            <div className="row">
              {step > 0 ? (
                <button onClick={() => go(step - 1)}>Previous</button>
              ) : before ? (
                <Link href={pathFor(before)}>Previous lesson</Link>
              ) : null}
              {step < list.length - 1 && (
                <Button variant="primary" disabled={locked} onClick={() => go(step + 1)}>
                  Next step
                </Button>
              )}
            </div>
            {locked && <p>Pass the Java tests to continue.</p>}
            <div className="row">
              <Link href={"/explorer/?part=" + l.system}>View {systems[l.system].name} in 3D</Link>
              {l.source.map((url, i) => (
                <a key={url} href={url}>
                  Source {i + 1}
                </a>
              ))}
            </div>
          </>
          <div key={mode}>
            {mode === "Modify" || mode === "Debug" ? (
              <Java ex={ex!} debug={mode === "Debug"} onResult={(ok) => pass(ok)} />
            ) : mode === "Try" || (!ex && step === 0) ? (
              <>
                <h2>In the pit</h2>
                <p>{l.annotate}</p>
                {mode === "Try" && <Arrange l={l} />}
              </>
            ) : mode === "Check" ? (
              <>
                <h2>Review</h2>
                <p>{l.concept}</p>
                <Link href="/lab">Practice in the lab</Link>
              </>
            ) : (
              <>
                <h2>Worked example</h2>
                <CodeBlock>{ex?.solution}</CodeBlock>
                <p>{l.annotate}</p>
                {l.track === 3 && <Project />}
                {l.order && <Arrange l={l} />}
              </>
            )}
            {id === "pid" && <PID />}
          </div>
        </Split>
      </div>
    </>
  );
}
