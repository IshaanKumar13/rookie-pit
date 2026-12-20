"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { lessons } from "@/data/curriculum";
import { pathFor } from "@/data/types";
import { initial, type Settings } from "@/data/simulation";
import { systems } from "@/data/systems";
import { slug, trials, sources } from "@/data/faults";
import { useStaff } from "./accounts/Accounts";
import { canInspect, faultLessons, latest, postReady, unique } from "@/data/progress";
import { useCourse, LessonLink, Terms } from "./Shell";
import { Button, Card, ProgressBar, Skeleton, Table, TextLink as Link } from "./ui/Primitives";
import { StatusIcon } from "./ui/Icon";
import styles from "./Robot.module.css";

const Explorer = dynamic(() => import("./Explorer").then((m) => m.Explorer), {
  ssr: false,
  loading: () => <Skeleton label="Loading robot" />,
});
const Simulation = dynamic(() => import("./Explorer").then((m) => m.Simulation), { ssr: false });
const related = systems.map((_, i) => lessons.filter((l) => l.system === i));

function Diagnostic({ i, fix }: { i: number; fix: () => void }) {
  const t = trials[i],
    { p, update } = useCourse();
  const [choice, pick] = useState<number>(),
    [show, reveal] = useState(false);
  const ok = choice === t.correct,
    done = p.pitCleared.includes(slug[i]);
  function answer(j: number) {
    pick(j);
    const key = "pit-" + slug[i];
    update((p) => ({
      ...p,
      attempts: { ...p.attempts, [key]: (p.attempts[key] || 0) + 1 },
      pitCleared: j === t.correct ? unique(p.pitCleared, slug[i]) : p.pitCleared,
    }));
    if (j === t.correct) fix();
  }
  const staff = useStaff();
  const pending = slug.find((s) => !p.pitCleared.includes(s) && canInspect(p, s, staff));
  const complete = p.pitCleared.length === slug.length;
  const toPost = complete && (staff || postReady(p));
  return (
    <>
      <small>
        Fault {i + 1} of {trials.length} · About 3 min {done && "· Cleared"}
      </small>
      <h2>{t.title}</h2>
      <p>{t.evidence}</p>
      <div className="answers" role="group" aria-label="Select a repair">
        {t.answers.map((a, j) => (
          <Button
            key={j}
            aria-pressed={choice === j}
            disabled={choice !== undefined}
            onClick={() => answer(j)}
          >
            {a}
          </Button>
        ))}
      </div>
      {choice !== undefined && (
        <section className={styles.feedback}>
          <div role="status">
            <strong className={ok ? "success" : "error"}>
              {ok ? "Fault cleared" : "Fault still present"}
            </strong>
            <p>{ok ? t.fixed : "Check the highlighted subsystem and try a different repair."}</p>
          </div>
          <Button variant="tertiary" aria-expanded={show} onClick={() => reveal(!show)}>
            {show ? "Hide" : "Reveal"} explanation
          </Button>
          {show && (
            <p>
              {t.why} <a href={sources[i]}>Source</a>
            </p>
          )}
          {ok ? (
            <Link
              variant="primary"
              href={pending ? "/pit/" + pending : toPost ? "/test/post" : complete ? "/learn" : "/pit"}
            >
              {pending
                ? "Next fault"
                : toPost
                  ? "All clear · Post-test"
                  : complete
                    ? "Continue course"
                    : "See remaining faults"}
            </Link>
          ) : (
            <Button
              variant="primary"
              onClick={() => {
                pick(undefined);
                reveal(false);
              }}
            >
              Retry
            </Button>
          )}
        </section>
      )}
    </>
  );
}

export function Gate() {
  const { p } = useCourse();
  const staff = useStaff();
  const remaining = slug.find((id) => canInspect(p, id, staff) && !p.pitCleared.includes(id));
  const complete = p.pitCleared.length === slug.length;
  const started = p.pitCleared.length > 0 || slug.some((id) => p.attempts["pit-" + id]);
  return (
    <div className={styles.gate}>
      <section>
        <h1>Pit challenge</h1>
        <p className="lead">
          Inspect a virtual robot before a match. Use the evidence to diagnose each fault and choose a repair.
        </p>
        <div className={styles.listHeader}>
          <h2>Faults</h2>
          <small>
            {trials.length} faults · About {trials.length * 3} min
          </small>
        </div>
        {trials.map((trial, i) => {
          const id = slug[i],
            done = p.pitCleared.includes(id);
          const unlocked = canInspect(p, id, staff);
          const required = lessons.find((l) => l.id === faultLessons[i])!;
          const state = !unlocked
            ? "Locked"
            : done
              ? "Complete"
              : p.attempts["pit-" + id]
                ? "In progress"
                : "Not started";
          const row = (
            <>
              <StatusIcon state={state} />
              <span>
                <strong>{trial.title}</strong>
                <small>{systems[trial.system].name}</small>
              </span>
              <small>{unlocked ? (done ? "Cleared" : "Inspect") : "Locked"}</small>
              {unlocked && <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />}
            </>
          );
          return unlocked ? (
            <Link key={id} className={styles.fault} href={"/pit/" + id}>
              {row}
            </Link>
          ) : (
            <Link key={id} href={pathFor(required)} className={styles.fault}>
              <StatusIcon state="Locked" />
              <span>
                <strong>{trial.title}</strong>
                <small>Finish {required.title}</small>
              </span>
              <span className="text-action">Lesson</span>
            </Link>
          );
        })}
      </section>
      <Card className={styles.entry}>
        <h2>{complete ? "All faults cleared" : "Challenge progress"}</h2>
        <p>
          {p.pitCleared.length} of {trials.length} faults cleared
        </p>
        <ProgressBar label="Faults cleared" value={p.pitCleared.length} max={trials.length} />
        {staff ? (
          <p>Staff preview · All faults and the post-test are available.</p>
        ) : (
          !complete && (
            <p>
              Finish a linked lesson to open its fault. Completing 12 lessons and 3 coding labs opens the full
              challenge.
            </p>
          )
        )}
        {remaining ? (
          <Link variant="primary" href={"/pit/" + remaining}>
            {started ? "Continue pit challenge" : "Start pit challenge"}
          </Link>
        ) : complete && (staff || postReady(p)) ? (
          <Link variant="primary" href="/test/post">
            {latest(p, "post") ? "View post-test results" : "Take post-test"}
          </Link>
        ) : (
          <Link href="/learn" variant="primary">
            Open course
          </Link>
        )}
        {staff && !complete && <Link href="/test/post">Preview post-test</Link>}
      </Card>
    </div>
  );
}

function Subsystems({ inspect }: { inspect: (index: number) => void }) {
  const { p } = useCourse();
  return (
    <>
      <h2 id="subsystems">Subsystems</h2>
      <p>Select a name to inspect the part. Learn opens the next lesson for that subsystem.</p>
      <Table className={styles.systems} aria-labelledby="subsystems">
        <thead>
          <tr>
            <th scope="col">Subsystem</th>
            <th scope="col">Progress</th>
            <th scope="col">Lesson</th>
          </tr>
        </thead>
        <tbody>
          {systems.map(({ name, detail }, j) => {
            const list = related[j],
              todo = list.filter((l) => !p.lessonsCompleted.includes(l.id));
            const next = todo[0] || list[0];
            const completed = list.length - todo.length;
            const started = completed > 0 || list.some((l) => p.steps[l.id] || p.lastVisited === pathFor(l));
            return (
              <tr key={name}>
                <th scope="row">
                  <Button variant="tertiary" onClick={() => inspect(j)}>
                    {name}
                  </Button>
                  <small>{detail}</small>
                </th>
                <td>
                  <StatusIcon state={!todo.length ? "Complete" : started ? "In progress" : "Not started"} />
                  <ProgressBar
                    label={completed + " of " + list.length + " " + name + " lessons complete"}
                    value={completed}
                    max={list.length}
                  />
                </td>
                <td>
                  <Link
                    prefetch={false}
                    href={pathFor(next)}
                    title={next.title}
                    aria-label={"Learn about " + name}
                  >
                    Learn
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}

function Details({
  settings: s,
  change,
  back,
}: {
  settings: Settings;
  change: (v: Partial<Settings>) => void;
  back: () => void;
}) {
  const selected = systems[s.focus];
  const motion = s.focus === 3 ? "intake" : s.focus === 4 ? "lift" : null;
  return (
    <>
      <Button variant="tertiary" onClick={back}>
        All subsystems
      </Button>
      <h2>{selected.name}</h2>
      <p>
        <Terms text={selected.about} />
      </p>
      {motion && (
        <label className="slider">
          {motion === "intake" ? "Intake extension" : "Lift height"}
          <input
            type="range"
            aria-label={motion === "intake" ? "Intake extension" : "Lift height"}
            min="0"
            max="1"
            step=".01"
            value={s[motion]}
            onChange={(e) => change({ [motion]: +e.target.value })}
          />
          <output>{Math.round(s[motion] * 100)}%</output>
        </label>
      )}
      <h3>Example robot configuration</h3>
      <dl className={styles.specs}>
        {Object.entries(selected.specs).map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3>Related lessons</h3>
      {related[s.focus].map((l) => (
        <LessonLink key={l.id} id={l.id} />
      ))}
    </>
  );
}

export default function Robot({ fault }: { fault?: string }) {
  const i = slug.indexOf(fault || ""),
    pit = i >= 0;
  const { p } = useCourse();
  const [s, set] = useState({
    ...initial,
    focus: pit ? trials[i].system : -1,
    diagnostic: i,
  });
  function change(v: Partial<Settings>) {
    set((old) => ({ ...old, ...v }));
  }
  function inspect(id: number) {
    if (!pit) change({ focus: id, view: 0, mode: "Inspect" });
  }
  useEffect(() => {
    if (pit) return;
    const q = new URLSearchParams(location.search).get("part");
    if (q && systems[+q]) inspect(+q);
  }, [pit]);
  const staff = useStaff();
  if (pit && !canInspect(p, slug[i], staff)) return <Gate />;
  return (
    <>
      <div className={styles.heading}>
        <h1>{pit ? "Pit challenge" : "Robot explorer"}</h1>
        {pit ? (
          <Link href="/pit">All faults</Link>
        ) : (
          <div className="row" role="group" aria-label="Alliance">
            <span>Sample · Team 6324</span>
            {["Blue", "Red"].map((c, i) => (
              <Button
                key={c}
                aria-label={c + " alliance"}
                aria-pressed={s.red === !!i}
                onClick={() => change({ red: !!i })}
              >
                {s.red === !!i && <Check aria-hidden="true" size={20} strokeWidth={1.5} />}
                {c}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="sr" aria-live="polite">
        {systems[s.focus]?.name || "Full robot"}
      </div>
      <Explorer settings={s} change={change} inspect={inspect} challenge={pit}>
        {pit ? (
          <Diagnostic i={i} fix={() => change({ diagnostic: -1 })} />
        ) : s.mode !== "Inspect" ? (
          <Simulation settings={s} change={change} />
        ) : s.focus >= 0 ? (
          <Details settings={s} change={change} back={() => inspect(-1)} />
        ) : (
          <Subsystems inspect={inspect} />
        )}
      </Explorer>
    </>
  );
}
