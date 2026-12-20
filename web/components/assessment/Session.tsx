import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Flag } from "lucide-react";
import { bank, type Test } from "@/data/bank";
import { useCourse } from "../Shell";
import { Button, ProgressBar, Banner } from "../ui/Primitives";
import { answered, initialDraft, submitAttempt, type Response } from "./attempt";
import Question from "./Question";
import styles from "./Assessment.module.css";

const icon = { size: 20, strokeWidth: 1.5, "aria-hidden": true } as const;

export default function Session({ test, name, finish }: { test: Test; name: string; finish: () => void }) {
  const router = useRouter();
  const { p, update, drafts } = useCourse();
  const { save } = drafts;
  const [draft, set] = useState(() => drafts.get(test) ?? initialDraft(p, test));
  const [leaving, leave] = useState(false);
  const items = bank(test, p.form);
  const { index, rows } = draft;
  const review = index === items.length;
  const row = rows[index];
  const complete = items.map((item, i) => answered(item, rows[i]));
  const count = complete.filter(Boolean).length;
  const missing = items.length - count;
  const flagged = rows.filter((r) => r.flagged).length;
  const started = useRef(0);

  useEffect(() => {
    started.current = performance.now();
    window.scrollTo(0, 0);
    document.getElementById("prompt")?.focus({ preventScroll: true });
  }, [index]);
  useEffect(() => {
    // Coalesce source edits while typing. Moving to a new question or saving explicitly writes immediately.
    if (row?.code !== undefined && !row.choice) {
      const timer = setTimeout(() => void save(test, draft), 250);
      return () => clearTimeout(timer);
    }
    void save(test, draft);
  }, [save, test, draft, row]);

  function change(patch: Partial<Response>) {
    set((old) => ({ ...old, rows: old.rows.map((r, i) => (i === index ? { ...r, ...patch } : r)) }));
  }
  // Time each visit to the question, excluding review and time away from the test.
  function snapshot(next: number) {
    const elapsed = Math.max(0, Math.round(performance.now() - started.current));
    return {
      ...draft,
      index: next,
      rows: rows.map((r, i) => (i === index ? { ...r, ms: r.ms + elapsed } : r)),
    };
  }
  function move(next: number) {
    if (next !== index) set(snapshot(next));
  }
  async function exit() {
    leave(true);
    if (await save(test, snapshot(index))) router.push("/progress#assessments");
    else leave(false);
  }
  function submit() {
    if (missing || !review) return;
    const now = Date.now();
    update((old) => submitAttempt(old, draft, now));
    void save(test);
    finish();
  }

  return (
    <>
      <div className={styles.pageTitle}>
        <h1>{name}</h1>
        <Button disabled={leaving} onClick={exit}>
          {leaving ? "Saving…" : "Save and exit"}
        </Button>
      </div>
      {drafts.failed && (
        <Banner tone="error">
          This browser couldn’t save the draft. Keep the test open while you work.
        </Banner>
      )}
      <div className={styles.grid}>
        <section className={styles.workspace}>
          {review ? (
            <>
              <h2 tabIndex={-1} id="prompt">
                Review answers
              </h2>
              <p>
                {missing
                  ? "Answer each question and rate your confidence before submitting."
                  : "All questions have an answer and a confidence rating. You can still make changes."}
              </p>
              <div className={styles.totals}>
                {count} answered · {missing} unanswered · {flagged} flagged
              </div>
              <ol className={styles.review}>
                {items.map((item, i) => (
                  <li key={item.id}>
                    <button onClick={() => move(i)}>
                      <strong>{i + 1}.</strong>
                      <span>
                        {item.stem}
                        <small>
                          {!complete[i]
                            ? rows[i].choice && !rows[i].confidence
                              ? "Confidence needed"
                              : "Unanswered"
                            : "Answered · Confidence " + rows[i].confidence + " of 4"}
                        </small>
                      </span>
                      {rows[i].flagged ? (
                        <Flag {...icon} aria-hidden={false} role="img" aria-label="Flagged" />
                      ) : (
                        complete[i] && <Check {...icon} className="success" />
                      )}
                    </button>
                  </li>
                ))}
              </ol>
              <div className={styles.actions}>
                <Button onClick={() => move(missing ? complete.indexOf(false) : items.length - 1)}>
                  {missing ? "First unanswered" : "Back to questions"}
                </Button>
                <Button variant="primary" disabled={!!missing || leaving} onClick={submit}>
                  Submit {name.toLowerCase()}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className={styles.questionTop}>
                <span>
                  Question {index + 1} of {items.length} · {items[index].skill}
                </span>
                <Button
                  variant="tertiary"
                  aria-pressed={row.flagged}
                  onClick={() => change({ flagged: !row.flagged })}
                >
                  <Flag {...icon} />
                  {row.flagged ? "Remove flag" : "Flag for review"}
                </Button>
              </div>
              <Question key={items[index].id} item={items[index]} row={row} change={change} />
              <div className={styles.actions}>
                <Button disabled={!index} onClick={() => move(index - 1)}>
                  Previous
                </Button>
                <Button variant="primary" onClick={() => move(index + 1)}>
                  {index === items.length - 1 ? "Review answers" : "Next question"}
                </Button>
              </div>
            </>
          )}
        </section>
        <nav className={styles.navigator} aria-label="Question navigator">
          <div className={styles.between}>
            <h2>Questions</h2>
            <small>
              {count} of {items.length} answered
            </small>
          </div>
          <ProgressBar label="Questions answered" value={count} max={items.length} />
          <div className={styles.squares}>
            {items.map((item, i) => (
              <button
                type="button"
                key={item.id}
                onClick={() => move(i)}
                aria-current={index === i ? "step" : undefined}
                data-answered={complete[i]}
                aria-label={`Question ${i + 1}, ${complete[i] ? "answered" : "unanswered"}${rows[i].flagged ? ", flagged" : ""}`}
              >
                {i + 1}
                {complete[i] && <Check {...icon} />}
                {rows[i].flagged && <Flag {...icon} />}
              </button>
            ))}
          </div>
          <div className={styles.legend}>
            <span>
              <Check {...icon} />
              Answered
            </span>
            <span>
              <Flag {...icon} />
              Flagged
            </span>
          </div>
          {!review && index !== items.length - 1 && (
            <Button onClick={() => move(items.length)}>Review answers</Button>
          )}
          <small>
            Choose an answer and a confidence level for each question. You can return to any question before
            submitting.
          </small>
        </nav>
      </div>
    </>
  );
}
