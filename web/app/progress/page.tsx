"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useCourse } from "@/components/Shell";
import { courseAction } from "@/components/course/action";
import { Misses, title } from "@/components/Assessment";
import { StatusIcon } from "@/components/ui/Icon";
import { Accordion, Card, ProgressBar, Table, TextLink as Link } from "@/components/ui/Primitives";
import { latest, percent, score } from "@/data/progress";
import { tests } from "@/data/bank";
import { pathFor, skills } from "@/data/types";
import { lessons } from "@/data/curriculum";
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
      review: { ...p.review, [l!.id]: Date.now() + (l!.answer === i ? 3 : 1) * 86400000 },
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
  const { p } = useCourse();
  const action = courseAction(p);
  const value = percent(p);
  return (
    <Card className={styles.overview}>
      <div className="between">
        <h2>Overview</h2>
        <strong>{value}% complete</strong>
      </div>
      <ProgressBar label="Overall progress" value={value} />
      <div className={styles.counts}>
        <Link href="/learn">
          <strong>
            {p.lessonsCompleted.length} / {lessons.length}
          </strong>{" "}
          Lessons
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
    </section>
  );
}

function Comparison() {
  const { p } = useCourse();
  const firstPre = p.history.find((h) => h.test === "pre");
  const firstPost = p.history.find((h) => h.test === "post");
  const rows = skills.map((skill) => {
    const result = (attempt: typeof firstPre) => {
      const answers = attempt?.answers.filter((a) => a.skill === skill);
      return answers?.length ? score(answers) : null;
    };
    const pre = result(firstPre),
      post = result(firstPost);
    const delta = pre !== null && post !== null ? post - pre : 0;
    return { skill, pre, post, delta };
  });
  const best = [...rows].sort((a, b) => b.delta - a.delta)[0];
  const weak = [...rows].sort((a, b) => (a.post ?? 0) - (b.post ?? 0) || (a.pre ?? 0) - (b.pre ?? 0))[0];
  return (
    <section>
      <h2>Skill comparison</h2>
      <p>
        Scores come from your first attempt at each test. A dash means the score or gain is unavailable.
      </p>
      <Table className={styles.scores} aria-label="First test scores by skill">
        <thead>
          <tr>
            <th scope="col">Skill</th>
            <th scope="col">Pre-test</th>
            <th scope="col">Post-test</th>
            <th scope="col">Gain</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ skill, pre, post, delta }) => (
            <tr key={skill}>
              <th scope="row">{skill}</th>
              {[pre, post].map((value, i) => (
                <td key={i}>
                  {value === null ? "—" : value + "%"}
                  {value === null ? (
                    <span aria-hidden="true" className={styles.emptyBar} />
                  ) : (
                    <ProgressBar label={skill + (i ? " post-test" : " pre-test")} value={value} />
                  )}
                </td>
              ))}
              <td>{pre !== null && post !== null && pre < 100 ? (delta / (100 - pre)).toFixed(2) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      {weak.pre !== null && (
        <p>
          {best.delta > 0 && "You improved most in " + best.skill + ". "}
          Review {weak.skill} next.
        </p>
      )}
      <p className={styles.note}>
        Normalized gain divides your score change by the points you could still earn after the pre-test. A
        perfect pre-test score leaves no room for gain.
      </p>
      <Accordion heading="How to interpret the scores" className={styles.explanation}>
        <p>
          Each form samples just two questions per skill. These are practice estimates from a small,
          unnormed bank. Form difficulty has not been calibrated. Scores cannot certify robot safety or
          competition readiness.
        </p>
      </Accordion>
    </section>
  );
}

function TargetedReview() {
  const { p, ready } = useCourse();
  const due = Object.entries(p.review).sort((a, b) => a[1] - b[1]);
  return (
    <section>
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
  const { p } = useCourse();
  return (
    <section>
      <h2>Assessments</h2>
      {tests.map((test) => {
        const result = latest(p, test);
        const pending = p.pending[test]?.length;
        const locked = test === "post" && p.pitCleared.length < slug.length;
        const state = locked ? "Locked" : pending ? "In progress" : result ? "Complete" : "Not started";
        return (
          <Link key={test} className="line" prefetch={false} href={"/test/" + test}>
            <span className="item-title">
              <StatusIcon state={state} />
              {title(test)}
            </span>
            {state === "Complete" && result ? (
              <small>{score(result.answers)}%</small>
            ) : (
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            )}
          </Link>
        );
      })}
      {p.pitCleared.length < slug.length && (
        <p className={styles.note}>Clear all {slug.length} pit faults to unlock the post-test.</p>
      )}
    </section>
  );
}

export default function Progress() {
  const { p } = useCourse();
  return (
    <div className={styles.dashboard}>
      <h1>My learning</h1>
      <div className={styles.grid}>
        <Overview />
        <Activity />
        <div className={styles.stack}>
          <Comparison />
          <Results />
          <TargetedReview />
        </div>
        <div className={styles.stack}>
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
              Settings and mentor view
            </Link>
          </section>
        </div>
      </div>
      {percent(p) === 100 && p.history.some((h) => h.test === "post") && (
        <Card className="certificate">
          <h2>Rookie Pit · Certificate of completion</h2>
          <p>
            Completed all {lessons.length} lessons, {labs.length} labs, {slug.length} pit repairs and the
            post-test.
          </p>
          <button onClick={() => window.print()}>Print certificate</button>
        </Card>
      )}
    </div>
  );
}
