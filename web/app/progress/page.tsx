"use client";
import { useStaff } from "@/components/accounts/Accounts";

import { useRef, useState } from "react";
import { ChevronRight, Printer } from "lucide-react";
import { useCourse } from "@/components/Shell";
import { courseAction } from "@/components/course/action";
import Comparison from "@/components/assessment/Comparison";
import { Misses, title } from "@/components/Assessment";
import { StatusIcon } from "@/components/ui/Icon";
import { Accordion, Button, Card, ProgressBar, TextLink as Link } from "@/components/ui/Primitives";
import { completedCore, courseComplete, latest, needsPre, percent, postReady, score } from "@/data/progress";
import { tests } from "@/data/bank";
import { pathFor, total } from "@/data/types";
import { lessons, coreLessons, intro, optionalLessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug, trials } from "@/data/faults";
import styles from "./Progress.module.css";

function Review() {
  const { p, update } = useCourse();
  const [choice, pick] = useState<number>(),
    [cursor, advance] = useState(0);
  const [queue] = useState(() =>
    Object.keys(p.review)
      .filter((id) => lessons.some((l) => l.id === id))
      .sort((a, b) => p.review[a] - p.review[b]),
  );
  const l = lessons.find((l) => l.id === queue[cursor]);
  if (!l) return queue.length ? <p>Review complete. Your next practice dates are below.</p> : null;
  function answer(i: number) {
    pick(i);
    const id = "review-" + l!.id;
    update((p) => ({
      ...p,
      attempts: { ...p.attempts, [id]: (p.attempts[id] || 0) + 1 },
      review: {
        ...p.review,
        [l!.id]: Date.now() + (l!.answer === i ? 3 : 1) * 86400000,
      },
    }));
  }
  return (
    <details>
      <summary>
        Practice {queue.length} review {queue.length === 1 ? "question" : "questions"}
      </summary>
      <p>
        {cursor + 1} of {queue.length} · {l.question}
      </p>
      <div className="answers">
        {l.options.map((o, i) => (
          <button key={o} onClick={() => answer(i)} aria-pressed={choice === i}>
            {o}
          </button>
        ))}
      </div>
      {choice !== undefined && (
        <div role="status">
          <p>
            {choice === l.answer ? "Correct. " : "Review this idea. "}
            {l.why}
          </p>
          <div className="row">
            <Link href={pathFor(l)}>Open lesson</Link>
            <button
              onClick={() => {
                pick(undefined);
                advance(cursor + 1);
              }}
            >
              {cursor + 1 < queue.length ? "Next question" : "Finish review"}
            </button>
          </div>
        </div>
      )}
    </details>
  );
}
function Overview() {
  const { p, drafts } = useCourse();
  const action = courseAction(p, drafts.pending);
  const value = percent(p);
  return (
    <Card className={styles.overview}>
      <div className="between">
        <h2>Overview</h2>
        <strong>{value}% core complete</strong>
      </div>
      <ProgressBar label="Core progress" value={value} />
      <div className={styles.counts}>
        <Link href="/learn">
          <strong>
            {completedCore(p)} / {coreLessons.length}
          </strong>{" "}
          Core lessons
        </Link>
        <Link href="/lab">
          <strong>
            {p.labsPassed.length} / {labs.length}
          </strong>{" "}
          Labs
        </Link>
        <Link href="/pit">
          <strong>
            {p.pitCleared.length} / {slug.length}
          </strong>{" "}
          Pit faults
        </Link>
      </div>
      <div className={styles.optionalLinks}>
        <Link href={pathFor(intro)}>
          FRC introduction ·{" "}
          {p.lessonsCompleted.includes(intro.id)
            ? "Complete"
            : p.introSkipped
              ? "Skipped"
              : total(intro) + " min"}
        </Link>
        <Link href="/learn/#deeper">
          Optional · Go Deeper · {optionalLessons.filter((l) => p.lessonsCompleted.includes(l.id)).length} of{" "}
          {optionalLessons.length} lessons
        </Link>
      </div>
      <Link variant="primary" href={action.href === "/progress" ? "#results" : action.href}>
        {action.label}
      </Link>
    </Card>
  );
}

function activityTitle(path: string) {
  const lesson = lessons.find((l) => pathFor(l) === path);
  const lab = labs.find((l) => "/lab/" + l.id === path);
  const test = tests.find((t) => "/test/" + t === path);
  const fault = slug.findIndex((s) => "/pit/" + s === path);
  if (test) return title(test);
  return (
    lesson?.title ??
    lab?.title ??
    trials[fault]?.title ??
    (path === "/pit" ? "Pit challenge" : path === "/lab" ? "Coding lab" : "Course")
  );
}

function Activity() {
  const { p } = useCourse();
  // Saved responses include question time. We don't track time on lessons or labs.
  const attempts = [...p.history.map((h) => h.answers), ...Object.values(p.pending)];
  const ms = attempts.flat().reduce((sum, answer) => sum + answer.ms, 0);
  const minutes = ms > 0 && ms < 60000 ? "Under 1 min" : Math.round(ms / 60000) + " min";
  return (
    <section className={styles.activity}>
      <h2>Activity</h2>
      <small>Last visited</small>
      {p.lastVisited ? (
        <Link href={p.lastVisited}>
          {activityTitle(p.lastVisited)}
          <ChevronRight aria-hidden="true" size={20} strokeWidth={1.5} />
        </Link>
      ) : (
        <p>Open a lesson or lab to see it here.</p>
      )}
      <small>Time answering assessment questions</small>
      <p>{minutes}</p>
      <small>Submitted answers only. Dashboard active time also includes reading, labs and practice.</small>
    </section>
  );
}

function TargetedReview() {
  const { p, ready } = useCourse();
  const due = Object.entries(p.review).sort((a, b) => a[1] - b[1]);
  return (
    <section className={styles.review}>
      <h2>Targeted review</h2>
      {ready && <Review />}
      {!due.length && <p>Complete a checkpoint or take an assessment to build your review list.</p>}
      {due.map(([id, time]) => {
        const lesson = lessons.find((a) => a.id === id),
          lab = labs.find((a) => a.id === id);
        return lesson || lab ? (
          <Link key={id} className="line" prefetch={false} href={lesson ? pathFor(lesson) : "/lab/" + id}>
            <span>{lesson?.title || lab?.title}</span>
            <small>
              {p.assisted.includes(id) ? "Assisted · " : ""}
              {time <= Date.now() ? "Due now" : new Date(time).toLocaleDateString()}
            </small>
          </Link>
        ) : null;
      })}
    </section>
  );
}

function Results() {
  const { p } = useCourse();
  return (
    <section id="results" className={styles.results}>
      <h2>Test history</h2>
      {!p.history.length && <p>Submit a test to see your score and review missed questions.</p>}
      {p.history
        .slice()
        .reverse()
        .map(({ test, at, answers }, i) => (
          <Accordion
            key={i}
            heading={title(test) + " · " + score(answers) + "% · " + new Date(at).toLocaleDateString()}
          >
            <p>
              {answers.filter((a) => !a.ok && a.confidence >= 3).length} confident misses ·{" "}
              {answers.filter((a) => a.ok && a.confidence < 3).length} low-confidence successes
            </p>
            <Misses test={test} answers={answers} />
          </Accordion>
        ))}
    </section>
  );
}

function Assessments() {
  const staff = useStaff();
  const { p, drafts } = useCourse();
  return (
    <section id="assessments">
      <h2>Assessments</h2>
      {tests.map((test) => {
        const result = latest(p, test);
        const pending = drafts.pending(test);
        const locked =
          !staff && test !== "pre" && (needsPre(p) || (test === "post" && !postReady(p) && !result));
        const state = locked ? "Locked" : pending ? "In progress" : result ? "Complete" : "Not started";
        return (
          <Link key={test} className="line" prefetch={false} href={"/test/" + test}>
            <span className="item-title">
              <StatusIcon state={state} />
              {title(test)}
              {(test === "pre" || test === "post") && " · Required"}
            </span>
            {state === "In progress" && <small>Resume</small>}
            {state === "Complete" && result ? (
              <small>{score(result.answers)}%</small>
            ) : (
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </Link>
        );
      })}
      {!staff && !postReady(p) && (
        <p className={styles.note}>
          Submit the pre-test, finish all core lessons and labs, and clear all {slug.length} pit faults to
          unlock the post-test.
        </p>
      )}
    </section>
  );
}

export default function Progress() {
  const { p } = useCourse();
  const dashboard = useRef<HTMLDivElement>(null);

  function printCertificate() {
    // Ordinary printing includes scores. Only this action isolates the certificate.
    const page = dashboard.current!;
    page.dataset.certificate = "";
    window.addEventListener("afterprint", () => delete page.dataset.certificate, { once: true });
    window.print();
  }
  return (
    <div className={styles.dashboard} ref={dashboard}>
      <div className={styles.heading}>
        <h1>Progress</h1>
        <Button onClick={() => window.print()}>
          <Printer size={20} strokeWidth={1.5} aria-hidden="true" />
          Print progress
        </Button>
      </div>
      <div className={styles.grid}>
        <Overview />
        <Activity />
        <div className={styles.stack}>
          <Comparison />
          <Results />
          <TargetedReview />
        </div>
        <div className={styles.stack + " " + styles.tools}>
          <Assessments />
          <section>
            <h2>Settings &amp; data</h2>
            <Link className="line" href="/settings/#backups">
              Export progress
            </Link>
            <Link className="line" href="/settings/#import">
              Import a backup
            </Link>
            <Link className="line" href="/settings/#clear">
              Clear saved data
            </Link>
            <Link className="line" href="/settings">
              Settings &amp; data
            </Link>
          </section>
        </div>
      </div>
      {courseComplete(p) && (
        <Card className="certificate">
          <h2>Rookie Pit · Certificate of completion</h2>
          <p>
            Completed all {coreLessons.length} core lessons, {labs.length} labs, {slug.length} pit faults and
            both required tests.
          </p>
          <Button onClick={printCertificate}>Print certificate</Button>
        </Card>
      )}
    </div>
  );
}
