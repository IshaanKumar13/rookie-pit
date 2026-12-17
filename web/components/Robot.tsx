"use client";
import dynamic from "next/dynamic";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { lessons } from "@/data/curriculum";
import { pathFor } from "@/data/types";
import { initial, type Settings } from "@/data/simulation";
import { systems } from "@/data/systems";
import { slug, trials, sources } from "@/data/faults";
import { eligible, next, unique } from "@/data/progress";
import { useCourse, LessonLink, Terms } from "./Shell";
const Explorer = dynamic(() => import("./Explorer").then((m) => m.Explorer), {
  ssr: false,
  loading: () => <p>Loading robot…</p>,
});
const Simulation = dynamic(() => import("./Explorer").then((m) => m.Simulation), { ssr: false });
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
  const pending = slug.find((s) => !p.pitCleared.includes(s));
  return (
    <>
      <small>
        Fault {i + 1} of 4 · 3 min {done && "· Cleared"}
      </small>
      <h2>{t.title}</h2>
      <p>{t.evidence}</p>
      <div className="answers">
        {t.answers.map((a, j) => (
          <button key={j} disabled={choice !== undefined} onClick={() => answer(j)}>
            {a}
          </button>
        ))}
      </div>
      {choice !== undefined && (
        <div className="note">
          <p role="status">{ok ? t.fixed : "The fault persists. Check the highlighted subsystem."}</p>
          <button onClick={() => reveal(!show)}>{show ? "Hide" : "Reveal"} explanation</button>
          {show && (
            <p>
              {t.why} <a href={sources[i]}>Source</a>
            </p>
          )}
          {ok ? (
            <Link className="btn primary" href={pending ? "/pit/" + pending : "/test/post"}>
              {pending ? "Next fault" : "All clear · Post-test"}
            </Link>
          ) : (
            <button
              onClick={() => {
                pick(undefined);
                reveal(false);
              }}
            >
              Retry
            </button>
          )}
        </div>
      )}
      <Link href="/pit">All faults</Link>
    </>
  );
}
export function Gate() {
  const { p } = useCourse();
  return (
    <section className="sheet narrow">
      <h1>Pit challenge</h1>
      <p>Inspect four faults before a match. Allow 12 minutes.</p>
      {!eligible(p) && (
        <p>
          Unlock by completing 12 lessons and 3 coding labs. You have {p.lessonsCompleted.length} lessons
          and {p.labsPassed.length} labs.
        </p>
      )}
      {trials.map((t, i) =>
        eligible(p) ? (
          <Link className="line" key={i} href={"/pit/" + slug[i]}>
            {t.title}
            <small>{p.pitCleared.includes(slug[i]) ? "✓ Cleared" : "Inspect →"}</small>
          </Link>
        ) : (
          <div className="line" key={i}>
            {t.title} · Locked
          </div>
        ),
      )}
      <div className="row">
        <Link href="/learn">Course</Link>
        <Link href="/lab">Coding lab</Link>
        {p.pitCleared.length === 4 && <Link href="/test/post">Post-test</Link>}
      </div>
    </section>
  );
}
export default function Robot({ fault }: { fault?: string }) {
  const i = slug.indexOf(fault || ""),
    pit = i >= 0;
  const { p } = useCourse(),
    n = next(p),
    router = useRouter();
  const [s, set] = useState({ ...initial, focus: pit ? trials[i].system : -1, diagnostic: i });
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
  if (pit && !eligible(p)) return <Gate />;
  const selected = systems[s.focus];
  return (
    <>
      <div className="between">
        <h1>{pit ? "Pit challenge" : "Robot explorer"}</h1>
        {!pit && <Link href={n.href}>Continue · {n.title} →</Link>}
      </div>
      <div className="sr" aria-live="polite">
        {selected?.name || "Full robot"}
      </div>
      <Explorer settings={s} change={change} inspect={inspect} challenge={pit}>
        {pit ? (
          <Diagnostic i={i} fix={() => change({ diagnostic: -1 })} />
        ) : s.mode !== "Inspect" ? (
          <Simulation settings={s} change={change} learn={(id) => router.push(pathFor(lessons[id]))} />
        ) : (
          <>
            <div className="between">
              <b>Alliance · 6324</b>
              <div className="row">
                {["Blue", "Red"].map((c, i) => (
                  <button
                    key={c}
                    aria-label={c + " alliance"}
                    aria-pressed={s.red === !!i}
                    onClick={() => change({ red: !!i })}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            {selected ? (
              <>
                <button onClick={() => inspect(-1)}>← All subsystems</button>
                <h2>{selected.name}</h2>
                <p>
                  <Terms text={selected.about} />
                </p>
                <small>Example robot configuration</small>
                {Object.entries(selected.specs).map(([k, v]) => (
                  <div className="line" key={k}>
                    {k}
                    <b>{v}</b>
                  </div>
                ))}
                {s.focus === 3 && (
                  <label>
                    Intake extension{" "}
                    <input
                      aria-label="Intake extension"
                      type="range"
                      min="0"
                      max="1"
                      step=".01"
                      value={s.intake}
                      onChange={(e) => change({ intake: +e.target.value })}
                    />
                  </label>
                )}
                {s.focus === 4 && (
                  <label>
                    Lift height{" "}
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step=".01"
                      value={s.lift}
                      onChange={(e) => change({ lift: +e.target.value })}
                    />
                  </label>
                )}
                <h3>Related lessons</h3>
                {lessons
                  .filter((l) => l.system === s.focus)
                  .map((l) => (
                    <LessonLink key={l.id} id={l.id} />
                  ))}
              </>
            ) : (
              systems.map((sys, j) => {
                const ls = lessons.filter((l) => l.system === j),
                  todo = ls.filter((l) => !p.lessonsCompleted.includes(l.id));
                return (
                  <div className="system" key={j}>
                    <button onClick={() => inspect(j)}>{sys.name}</button>
                    <small>{Object.entries(sys.specs)[0].join(" · ")}</small>
                    <div className="between">
                      <small>
                        {ls.length - todo.length}/{ls.length} lessons complete
                      </small>
                      <Link href={pathFor(todo[0] || ls[0])}>Learn →</Link>
                    </div>
                  </div>
                );
              })
            )}
          </>
        )}
      </Explorer>
    </>
  );
}
