"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState, useRef } from "react";
import { bank, matches, type Item, type Test } from "@/data/bank";
import { latest, score, type Answer, next } from "@/data/progress";
import { lessons } from "@/data/curriculum";
import { pathFor } from "@/data/types";
import { Dialog } from "./ui/Controls";
import { Breadcrumb, CodeBlock } from "./ui/Primitives";
import { useCourse } from "./Shell";
const Java = dynamic(() => import("./course/Java"), { ssr: false });
export const title = (test: Test) =>
  test === "pre" ? "Pre-test" : test === "post" ? "Post-test" : "Track " + test.slice(-1) + " checkpoint";
function Question({ item, send }: { item: Item; send: (answer: Answer) => void }) {
  const [answer, set] = useState(""),
    [confidence, rate] = useState(0),
    [started] = useState(() => performance.now());
  const { p } = useCourse(),
    kind = item.type;
  const choices = answer && answer !== "unknown" ? answer.split(",") : [];
  function choose(k: string) {
    if (kind === "order") set([...choices, k].join(","));
    else if (kind === "multi")
      set((choices.includes(k) ? choices.filter((v) => v !== k) : [...choices, k]).sort().join(","));
    else set(k);
  }
  return (
    <>
      <h2>{item.stem}</h2>
      {kind === "diagram" ? (
        <div className="note">
          {item.code
            ?.split("|")
            .map((k) => (k === "?" ? "[ " + (item.options[Number(answer || -1)] || "?") + " ]" : k))
            .join(" → ")}
        </div>
      ) : (
        item.code && <CodeBlock>{item.code}</CodeBlock>
      )}
      {kind === "write" && (
        <Java
          ex={item.exercise!}
          assessment
          onResult={(pass, finished) => set(finished ? (pass ? "pass" : "fail") : "")}
        />
      )}
      {["number", "read"].includes(kind) && (
        <input
          type="number"
          aria-label="Numeric answer"
          value={answer === "unknown" ? "" : answer}
          onChange={(e) => set(e.target.value)}
        />
      )}
      <div className="answers">
        {item.options.map((text, i) => (
          <button
            key={i}
            disabled={kind === "order" && choices.includes(String(i))}
            onClick={() => choose(String(i))}
            aria-pressed={choices.includes(String(i))}
          >
            {kind === "bug" ? (
              <code>
                {i + 1}. {text}
              </code>
            ) : (
              text
            )}
          </button>
        ))}
      </div>
      {kind === "order" && (
        <div className="note">
          {choices.map((i) => item.options[+i]).join(" → ")}{" "}
          <button onClick={() => set("")}>Reset order</button>
        </div>
      )}
      <button aria-pressed={answer === "unknown"} onClick={() => set("unknown")}>
        I don’t know
      </button>
      <fieldset>
        <legend>Confidence · 1 guessing, 4 certain</legend>
        <div className="row">
          {[1, 2, 3, 4].map((v) => (
            <button aria-pressed={confidence === v} key={v} onClick={() => rate(v)}>
              {v}
            </button>
          ))}
        </div>
      </fieldset>
      <button
        className="primary"
        disabled={
          !confidence ||
          !answer ||
          (kind === "order" && answer !== "unknown" && choices.length !== item.options.length)
        }
        onClick={() =>
          send({
            item: item.id,
            skill: item.skill,
            choice:
              answer === "unknown"
                ? answer
                : kind === "number" || kind === "read"
                  ? String(+answer)
                  : answer,
            ok: matches(item, answer),
            confidence,
            ms: Math.round(performance.now() - started),
            attempt: (p.attempts[item.id] || 0) + 1,
          })
        }
      >
        Submit answer
      </button>
    </>
  );
}
export function Misses({ test, answers }: { test: Test; answers: Answer[] }) {
  const { p } = useCourse();
  return (
    <>
      {bank(test, p.form).map((item, i) =>
        answers[i]?.ok ? null : (
          <div className="note" key={item.id}>
            <b>{item.stem}</b>
            <p>{item.explanation}</p>
            <Link href={pathFor(lessons.find((l) => l.id === item.lesson)!)}>
              Review {item.skill}
            </Link> · <a href={item.source}>Source</a>
          </div>
        ),
      )}
    </>
  );
}
export default function Assessment({ test }: { test: Test }) {
  const { p, update, ready } = useCourse(),
    [active, start] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const items = bank(test, p.form),
    saved = p.pending[test] || [],
    result = latest(p, test),
    n = next(p);
  function send(answer: Answer) {
    const answers = [...saved, answer],
      finished = answers.length === items.length;
    update((old) => {
      const pending = { ...old.pending, [test]: answers },
        review = { ...old.review };
      if (!answer.ok) review[items[saved.length].lesson] = Date.now();
      if (finished) delete pending[test];
      return {
        ...old,
        pending,
        review,
        attempts: { ...old.attempts, [answer.item]: answer.attempt },
        history: finished ? [...old.history, { test, answers, at: Date.now() }] : old.history,
      };
    });
    if (finished) start(false);
    window.scrollTo(0, 0);
  }
  const blocked = test === "post" && p.pitCleared.length < 4;
  return (
    <section className="sheet narrow">
      <Breadcrumb items={[{ label: "Course", href: "/learn" }]} current="Assessments" />
      <h1>{title(test)}</h1>
      {!ready ? null : blocked ? (
        <p>
          Clear all four faults to unlock the post-test. <Link href="/pit">Pit challenge</Link>
        </p>
      ) : active ? (
        <>
          <p>
            Item {saved.length + 1} of {items.length} · {items[saved.length].skill}
          </p>
          <Question item={items[saved.length]} key={saved.length} send={send} />
        </>
      ) : (
        <>
          {result ? (
            <>
              <h2>
                {score(result.answers)}% · {result.answers.filter((a) => a.ok).length} of {items.length}{" "}
                correct
              </h2>
              <p>
                {test === "pre"
                  ? "Your study plan is ready."
                  : "Review the skills you missed or continue your course."}
              </p>
              <div className="row">
                <Link
                  className="btn primary"
                  href={test === "pre" ? "/learn" : test === "post" ? "/progress" : n.href}
                >
                  {test === "pre"
                    ? "View study plan"
                    : test === "post"
                      ? "Compare results"
                      : "Continue · " + n.title}
                </Link>
                <Link href="/progress">Skill breakdown</Link>
              </div>
              {test !== "pre" && <Misses test={test} answers={result.answers} />}
            </>
          ) : (
            <>
              {test === "pre" && (
                <p>
                  This is to find your starting point. It does not affect any grade. Guessing is fine;
                  choose 'I don't know' when you do not know.
                </p>
              )}
              <p>
                {items.length} items · {items.length > 5 ? "20–25" : "5–8"} minutes. Rate your confidence
                for each answer. Submitted answers stay on this device.
              </p>
            </>
          )}
          <div className="row">
            <button className={result ? "" : "primary"} onClick={() => start(true)}>
              {saved.length ? "Resume test" : result ? "Retake for practice" : "Begin"}
            </button>
            {test === "pre" && !result && (
              <button onClick={() => dialog.current?.showModal()}>Skip pre-test</button>
            )}
          </div>
          <Dialog ref={dialog} aria-label="Skip pre-test">
            <h2>Skip your starting score?</h2>
            <p>You will lose a baseline for measuring improvement and get the standard course order.</p>
            <div className="row">
              <button onClick={() => dialog.current?.close()}>Go back</button>
              <Link
                className="btn primary"
                href="/learn"
                onClick={() => update((p) => ({ ...p, skipped: true }))}
              >
                Skip and start course
              </Link>
            </div>
          </Dialog>
        </>
      )}
    </section>
  );
}
