"use client";
import { ProgressBar } from "@/components/ui/Primitives";
import { useState } from "react";
import Link from "next/link";
import { useCourse } from "@/components/Shell";
import { Misses, title } from "@/components/Assessment";
import { percent, score, next } from "@/data/progress";
import { tests } from "@/data/bank";
import { pathFor, skills } from "@/data/types";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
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
      <summary>Practice {queue.length} review questions</summary>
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
export default function Progress() {
  const { p, ready } = useCourse(),
    n = next(p);
  const rows = skills.map((skill) => {
    const values = (test: string) =>
      p.history.find((h) => h.test === test)?.answers.filter((a) => a.skill === skill) || [];
    const first = values("pre"),
      last = values("post"),
      pre = score(first),
      post = score(last);
    return { skill, first, last, pre, post, delta: post - pre };
  });
  const best = [...rows].sort((a, b) => b.delta - a.delta)[0],
    weak = [...rows].sort((a, b) => a.post - b.post || a.pre - b.pre)[0];
  const due = Object.entries(p.review).sort((a, b) => a[1] - b[1]);
  return (
    <div className="medium">
      <h1>Progress</h1>
      <section className="sheet">
        <h2>{percent(p)}% complete</h2>
        <p>
          {p.lessonsCompleted.length}/36 lessons · {p.labsPassed.length}/12 labs · {p.pitCleared.length}/4
          faults
        </p>
        <Link className="btn primary" href={n.href}>
          Continue · {n.title}
        </Link>
      </section>
      <section className="sheet">
        <h2>Skill comparison</h2>
        <p>
          First attempts only. Normalized gain divides the change by the room to improve. A perfect starting
          score has no defined gain.
        </p>
        {rows.map((r) => (
          <div key={r.skill} className="skill">
            <b>{r.skill}</b>
            {[r.first, r.last].map((a, i) => (
              <div key={i}>
                {i ? "Post" : "Pre"} {a.length ? score(a) + "%" : "—"}
                <ProgressBar label={r.skill + (i ? " post" : " pre")} max={100} value={score(a)} />
              </div>
            ))}
            <small>
              Gain{" "}
              {r.first.length && r.last.length && r.pre < 100 ? (r.delta / (100 - r.pre)).toFixed(2) : "—"}
            </small>
          </div>
        ))}
        {weak.first.length > 0 && (
          <p>
            {best.last.length > 0 && best.delta > 0 && "You improved most in " + best.skill + ". "}Review{" "}
            {weak.skill} next.
          </p>
        )}
        <p>
          Each form samples just two questions per skill. These are practice estimates from a small,
          unnormed bank. Form difficulty has not been calibrated. Scores cannot certify robot safety or
          competition readiness.
        </p>
      </section>
      <section className="sheet">
        <h2>Targeted review</h2>
        {ready && <Review />}
        {!due.length && <p>Missed, assisted and completed topics appear here.</p>}
        {due.map(([id, time]) => {
          const l = lessons.find((a) => a.id === id),
            lab = labs.find((a) => a.id === id);
          return l || lab ? (
            <Link className="line" key={id} href={l ? pathFor(l) : "/lab/" + id}>
              {l?.title || lab?.title}{" "}
              <small>
                {p.assisted.includes(id) ? "Assisted · " : ""}
                {time <= Date.now() ? "Due now" : new Date(time).toLocaleDateString()}
              </small>
            </Link>
          ) : null;
        })}
      </section>
      <section className="sheet">
        <h2>Test history</h2>
        {p.history.map(({ test, at, answers }, i) => (
          <details key={i}>
            <summary>
              {title(test)} · {score(answers)}% · {new Date(at).toLocaleDateString()}
            </summary>
            <p>
              {answers.filter((a) => !a.ok && a.confidence >= 3).length} confident misses ·{" "}
              {answers.filter((a) => a.ok && a.confidence < 3).length} low-confidence successes
            </p>
            <Misses test={test} answers={answers} />
          </details>
        ))}
        <div className="row">
          {tests.map((t) => (
            <Link href={"/test/" + t} key={t}>
              {title(t)}
            </Link>
          ))}
        </div>
      </section>
      <Link href="/settings">Mentor view &amp; backups</Link>
      {percent(p) === 100 && p.history.some((h) => h.test === "post") && (
        <section className="sheet certificate">
          <h2>Rookie Pit · Certificate of completion</h2>
          <p>Completed all 36 lessons, 12 labs, four pit repairs and the post-test.</p>
          <button onClick={() => window.print()}>Print certificate</button>
        </section>
      )}
    </div>
  );
}
