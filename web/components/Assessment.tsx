"use client";
import { useRef, useState } from "react";
import { ClipboardList, Clock, ChevronRight, Printer } from "lucide-react";
import { bank, type Item, type Test } from "@/data/bank";
import { latest, score, type Answer, next } from "@/data/progress";
import { lessons } from "@/data/curriculum";
import { pathFor, tracks } from "@/data/types";
import { Dialog } from "./ui/Controls";
import { Accordion, Button, Breadcrumb, ProgressBar, Skeleton, TextLink as Link } from "./ui/Primitives";
import { useCourse } from "./Shell";
import Comparison from "./assessment/Comparison";
import Session from "./assessment/Session";
import styles from "./assessment/Assessment.module.css";

const icon = { size: 20, strokeWidth: 1.5, "aria-hidden": true } as const;
export const title = (test: Test) =>
  test === "pre"
    ? "Pre-test"
    : test === "post"
      ? "Post-test"
      : tracks[Number(test.slice(-1)) - 1].title + " checkpoint";

export function Misses({ test, answers }: { test: Test; answers: Answer[] }) {
  const { p } = useCourse();
  return (
    <>
      {bank(test, p.form).map((item, i) =>
        answers[i]?.ok ? null : (
          <Accordion
            key={item.id}
            data-question={i + 1}
            className={styles.miss}
            heading={`${i + 1}. ${item.stem}`}
          >
            <p>{item.explanation}</p>
            <div className={styles.between}>
              <Link href={pathFor(lessons.find((l) => l.id === item.lesson)!)}>
                Review {item.skill}
                <ChevronRight {...icon} />
              </Link>
              <a href={item.source}>Source</a>
            </div>
          </Accordion>
        ),
      )}
    </>
  );
}

function Topics({ items, answers }: { items: Item[]; answers?: Answer[] }) {
  const skills = Array.from(new Set(items.map((i) => i.skill)));
  return (
    <section className={styles.topics}>
      <h2>{answers ? "Checkpoint scores" : "What it measures"}</h2>
      <dl>
        {skills.map((skill) => {
          const count = items.filter((q) => q.skill === skill).length;
          const rows = answers?.filter((a) => a.skill === skill);
          return (
            <div key={skill}>
              <dt>{skill}</dt>
              <dd>
                {rows
                  ? rows.filter((a) => a.ok).length + " of " + count + " correct"
                  : count + (count === 1 ? " question" : " questions")}
              </dd>
              {rows && <ProgressBar label={skill + " score"} value={score(rows)} />}
            </div>
          );
        })}
      </dl>
    </section>
  );
}

function Intro({ test, begin }: { test: Test; begin: () => void }) {
  const { p, drafts, update } = useCourse();
  const dialog = useRef<HTMLDialogElement>(null);
  const items = bank(test, p.form);
  const resume = drafts.pending(test);
  const track = tracks[Number(test.slice(-1)) - 1];
  const description =
    test === "pre"
      ? "Find your starting point in Java and FRC programming. Your answers help choose which lessons to practice first."
      : test === "post"
        ? "Compare your skills with your pre-test results using a different set of questions."
        : "Check what you learned in " + track.title + " and see which lessons to revisit.";
  return (
    <div className={styles.grid}>
      <section className={styles.intro}>
        <h1>{title(test)}</h1>
        <p className="lead">{description}</p>
        <div className={styles.meta}>
          <span>
            <ClipboardList {...icon} />
            {items.length} questions
          </span>
          <span>
            <Clock {...icon} />
            {items.length > 5 ? "20–25" : "5–8"} minutes
          </span>
        </div>
        <h2>Before you start</h2>
        <ul>
          <li>This practice assessment won’t affect your grade.</li>
          <li>Rate your confidence for each answer. Choose “I don’t know” if you’re unsure.</li>
          <li>Flag questions to revisit before you submit. Your draft stays in this browser.</li>
        </ul>
        <div className="row">
          <Button variant="primary" onClick={begin}>
            {resume ? "Resume test" : "Begin"}
          </Button>
          {test === "pre" && !resume ? (
            <Button variant="tertiary" onClick={() => dialog.current?.showModal()}>
              Skip pre-test
            </Button>
          ) : (
            <Link href="/learn">Back to course</Link>
          )}
        </div>
        <Dialog ref={dialog} aria-label="Skip pre-test">
          <h2>Skip your starting score?</h2>
          <p>You will lose a baseline for measuring improvement and get the standard course order.</p>
          <div className="row">
            <Button onClick={() => dialog.current?.close()}>Go back</Button>
            <Link variant="primary" href="/learn" onClick={() => update((p) => ({ ...p, skipped: true }))}>
              Skip and start course
            </Link>
          </div>
        </Dialog>
      </section>
      <Topics items={items} />
    </div>
  );
}

function Results({
  test,
  answers,
  at,
  begin,
}: {
  test: Test;
  answers: Answer[];
  at: number;
  begin: () => void;
}) {
  const { p, drafts } = useCourse();
  const suggested = next(p);
  const correct = answers.filter((a) => a.ok).length;
  const checkpoint = test.startsWith("track-");
  const pending = drafts.pending(test);
  const review = useRef<HTMLElement>(null);

  function showQuestion(number: number) {
    const panel = review.current?.querySelector<HTMLDetailsElement>(`[data-question="${number}"]`);
    if (!panel) return;
    panel.open = true;
    panel.querySelector("summary")?.focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start" });
  }

  return (
    <div className={styles.report}>
      <div className={styles.printDate}>
        Rookie Pit · {new Date(at).toLocaleDateString(undefined, { dateStyle: "long" })}
      </div>
      <h1 tabIndex={-1} id="test-result">
        {title(test)} results
      </h1>
      <div className={styles.score}>
        <strong>{score(answers)}%</strong>
        <div>
          <h2>
            {correct} of {answers.length} correct
          </h2>
          <p>
            {test === "pre" ? "Your study plan is ready." : "Your latest attempt is saved in My learning."}
          </p>
        </div>
        {pending ? (
          <Button variant="primary" onClick={begin}>
            Resume test
          </Button>
        ) : (
          <Link
            variant="primary"
            href={test === "pre" ? "/learn" : test === "post" ? "/progress" : suggested.href}
          >
            {test === "pre" ? "View study plan" : test === "post" ? "Compare results" : "Continue"}
          </Link>
        )}
      </div>
      {correct < answers.length && (
        <nav className={styles.reviewNav} aria-label="Question navigator">
          <strong>Review missed questions</strong>
          {answers.map((answer, i) =>
            answer.ok ? null : (
              <button
                key={answer.item}
                type="button"
                aria-label={`Review question ${i + 1}`}
                onClick={() => showQuestion(i + 1)}
              >
                {i + 1}
              </button>
            ),
          )}
        </nav>
      )}
      <div className={styles.grid}>
        <div>
          {checkpoint ? <Topics items={bank(test, p.form)} answers={answers} /> : <Comparison />}
          <section ref={review} className={styles.missed}>
            <h2>Questions to review</h2>
            {correct === answers.length ? (
              <p>You answered every question correctly.</p>
            ) : (
              <Misses test={test} answers={answers} />
            )}
          </section>
        </div>
        <aside className={styles.follow}>
          <h2>Up next</h2>
          <Link className={styles.recommendation} href={suggested.href}>
            {suggested.title}
            <ChevronRight {...icon} />
          </Link>
          <Link href="/progress#results">View test history</Link>
          {!pending && <Button onClick={begin}>Retake for practice</Button>}
          <Button variant="tertiary" onClick={() => window.print()}>
            <Printer {...icon} />
            Print results
          </Button>
        </aside>
      </div>
    </div>
  );
}

export default function Assessment({ test }: { test: Test }) {
  const { p, ready, drafts } = useCourse();
  const [active, start] = useState(false);
  const result = latest(p, test);
  const name = title(test);
  function finish() {
    start(false);
    window.scrollTo(0, 0);
    // A quick keyboard user may already have opened a missed question.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) {
        document.getElementById("test-result")?.focus({ preventScroll: true });
      }
    });
  }
  return (
    <div className={styles.assessment}>
      <Breadcrumb items={[{ label: "Course", href: "/learn" }]} current={name} />
      {!ready || !drafts.ready ? (
        <>
          <h1>{name}</h1>
          <Skeleton label="Loading assessment" />
        </>
      ) : test === "post" && p.pitCleared.length < 4 ? (
        <>
          <h1>{name}</h1>
          <p>Clear all four faults in the pit challenge to unlock the post-test.</p>
          <Link href="/pit" variant="primary">
            Pit challenge
          </Link>
        </>
      ) : active ? (
        <Session test={test} name={name} finish={finish} />
      ) : result ? (
        <Results test={test} answers={result.answers} at={result.at} begin={() => start(true)} />
      ) : (
        <Intro test={test} begin={() => start(true)} />
      )}
    </div>
  );
}
