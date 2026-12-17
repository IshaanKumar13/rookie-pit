import { useState } from "react";
import { lessons, tracks, trials } from "@/data/curriculum";
import { systems } from "@/data/systems";
import type { Settings } from "@/data/simulation";
import { Icon } from "../ui/Icon";
import { Slider } from "../Explorer";

type Open = (index: number) => void;
export function Pathway({
  passed,
  open,
  challenge,
  complete,
}: {
  passed: number[];
  open: Open;
  challenge: () => void;
  complete: boolean;
}) {
  return (
    <main className="pathway">
      <div className="path-heading">
        <div>
          <h1>Learning path</h1>
          <p>Work through the four tracks in order, or revisit a subsystem in the lab.</p>
        </div>
        <b>
          {passed.length} of {lessons.length} lessons complete
        </b>
      </div>
      <div className="tracks">
        {tracks.map(({ title, icon, tone }, i) => {
          const group = lessons.slice(i * 4, i * 4 + 4);
          return (
            <section key={title} className="track">
              <div className="row">
                <span className={"tile " + tone}>
                  <Icon name={icon} size={24} />
                </span>
                <div>
                  <div className="season">
                    Track {i + 1} · {group.reduce((a, l) => a + l.min, 0)} min
                  </div>
                  <h2>{title}</h2>
                </div>
              </div>
              <p>{i ? "Prerequisite: Track " + i + " · " + tracks[i - 1].title : "No prerequisites"}</p>
              {group.map((l, j) => {
                const n = i * 4 + j,
                  done = passed.includes(n);
                return (
                  <button key={l.title} onClick={() => open(n)}>
                    <span className={done ? "done" : "number"}>
                      {done ? <Icon name="check" size={17} /> : j + 1}
                    </span>
                    <span>
                      {l.title}
                      {done && <span className="sr-only"> completed</span>}
                    </span>
                    <small>{l.min} min</small>
                    <Icon name="next" size={15} />
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>
      <section className="end-track">
        <Icon name="flag" size={26} />
        <div>
          <h2>Pit inspection & robot diagnostics</h2>
          <p>Capstone · 12 min · Recommended after all four tracks</p>
        </div>
        <button className="primary" onClick={challenge}>
          {complete ? "Review challenge" : "Open challenge"}
        </button>
      </section>
    </main>
  );
}

export function LessonPanel({
  id,
  passed,
  finish,
  open,
  back,
  change,
  settings,
  challenge,
  embedded = false,
}: {
  id: number;
  passed: boolean;
  settings: Settings;
  embedded?: boolean;
  finish: () => void;
  open: Open;
  back: () => void;
  change: (s: Partial<Settings>) => void;
  challenge: () => void;
}) {
  const l = lessons[id],
    system = systems[l.system];
  const { lab } = l;
  const [local, set] = useState(lab.range[3]),
    [line, step] = useState(0),
    [answer, choose] = useState(-1);
  const [checked, check] = useState<number[]>([]);
  const value =
    id === 6 ? Math.round(settings.intake * 100) : id === 7 || id === 13 ? settings.lift * 10 : local;
  const correct = l.correct === answer;
  const ready = checked.length === (l.checks?.length ?? 0);
  function experiment(v: number) {
    set(v);
    if (id === 4) change({ mode: "Swerve", drive: [1, 0, v] });
    if (id === 6) change({ intake: v / 100 });
    if (id === 7 || id === 13) change({ lift: v / 10 });
    if (id === 12) change({ intake: v === 1 ? 0 : 1 });
    if (id === 14) change({ drive: [v, 0, 0] });
    if (id === 15) change({ fov: true });
  }
  return (
    <article className="lesson">
      {!embedded && (
        <button className="back" onClick={back}>
          <Icon name="back" size={16} />
          Learning path
        </button>
      )}
      <div className="season">
        Track {Math.floor(id / 4) + 1} · Lesson {(id % 4) + 1} · {l.min} min
      </div>
      {embedded ? <h2>{l.title}</h2> : <h1>{l.title}</h1>}
      <p>{l.intro}</p>
      <p>{l.detail}</p>
      {l.code && (
        <>
          <h2>Java walkthrough</h2>
          <p>Select a line to follow the code on the {system.name.toLowerCase()}.</p>
          <div className="codeblock">
            {l.code.map(([code], i) => (
              <button
                key={i}
                aria-pressed={line === i}
                onClick={() => {
                  step(i);
                  if (id === 12) experiment(i === 2 || i === 5 ? 1 : i === 3 ? 2 : 0);
                  if (id === 13) experiment([2, 4, 5, 6][i]);
                  if (id === 14) experiment([0, 0.5, 1, 0][i]);
                  if (id === 15) change({ fov: i === 1 || i === 2 });
                }}
              >
                <code>{code}</code>
              </button>
            ))}
          </div>
          <div className="note" aria-live="polite">
            {l.code[line][1]}
          </div>
        </>
      )}
      <h2>Try it</h2>
      <p>{l.tryIt}</p>
      <div className="diagram">
        <div className="flow">
          <div>{lab.input}</div>
          <Icon name="arrow" />
          <div>
            {lab.output}
            <strong>{lab.result(value)}</strong>
          </div>
        </div>
        <Slider
          name={lab.label}
          unit={lab.unit}
          min={lab.range[0]}
          max={lab.range[1]}
          step={lab.range[2]}
          value={value}
          set={experiment}
        />
      </div>
      {l.checks && (
        <>
          <h2>Inspection checklist</h2>
          {l.checks.map((text, i) => (
            <label className="check" key={text}>
              <input
                type="checkbox"
                checked={checked.includes(i)}
                onChange={(e) => check(e.target.checked ? [...checked, i] : checked.filter((v) => v !== i))}
              />
              {text}
            </label>
          ))}
        </>
      )}
      <h2>Knowledge check</h2>
      <p>{l.question}</p>
      {!ready && <p>Complete the checklist to answer.</p>}
      <div className="answers">
        {l.answers.map((a, i) => (
          <button
            key={a}
            disabled={!ready}
            aria-pressed={i === answer}
            onClick={() => {
              choose(i);
              if (i === l.correct) finish();
            }}
          >
            {a}
          </button>
        ))}
      </div>
      {answer !== -1 && (
        <div className="note" role="status">
          <b>{correct ? "Correct. " : "Try again. "}</b>
          {l.why}
        </div>
      )}
      <a className="source" href={l.source} target="_blank" rel="noreferrer">
        Read the{" "}
        {l.source.includes("wpilib")
          ? "WPILib guide"
          : l.source.includes("safety")
            ? "FIRST safety manual"
            : "2026 game manual"}{" "}
        ↗
      </a>
      {(passed || correct) && (
        <button
          className="primary wide"
          onClick={() => (id + 1 < lessons.length ? open(id + 1) : challenge())}
        >
          {id + 1 < lessons.length ? "Next lesson" : "Pit challenge"}
        </button>
      )}
    </article>
  );
}

export function Challenge({
  repairs,
  active,
  select,
  finish,
  retry,
}: {
  repairs: number[];
  active: number;
  select: Open;
  finish: () => void;
  retry: () => void;
}) {
  const [choice, choose] = useState(-1);
  const trial = trials[active];
  const done = repairs.length === trials.length,
    fixed = repairs.includes(active);
  return (
    <div className="lesson">
      <div className="season">
        Capstone · {repairs.length} of {trials.length} cleared
      </div>
      <h1>{done ? "Competition ready" : "Pit inspection"}</h1>
      <p>
        {done
          ? "All four checks passed in this simulation. Review a repair below or start another inspection."
          : "Inspect the robot and clear all four faults before the next match."}
      </p>
      <div className="checks">
        {trials.map((t, i) => (
          <button key={i} aria-pressed={active === i} onClick={() => select(i)}>
            <Icon name={repairs.includes(i) ? "check" : systems[t.system].icon} size={18} />
            {t.title}
            <Icon name="next" size={16} />
          </button>
        ))}
      </div>
      <h2>{trial.title}</h2>
      <p>{fixed ? trial.fixed : trial.evidence}</p>
      {active === 2 && (
        <div className="diagram">
          <div className="flow">
            <div>
              Motor turns<strong>27</strong>
            </div>
            <Icon name="arrow" />
            <div>
              Code reports<strong>{(27 / (fixed ? 6.75 : 5.14)).toFixed(2)} turns</strong>
            </div>
          </div>
          <div>Measured wheel travel · 4.00 turns</div>
        </div>
      )}
      {!fixed && (
        <>
          <div className="answers">
            {trial.answers.map((a, i) => (
              <button
                key={i}
                aria-pressed={choice === i}
                onClick={() => {
                  choose(i);
                  if (i === trial.correct) finish();
                }}
              >
                {a}
              </button>
            ))}
          </div>
          {choice >= 0 && (
            <div className="note" role="status">
              {trial.why}
            </div>
          )}
        </>
      )}
      {fixed && (
        <div className="note" role="status">
          <b>Cleared. </b>
          {trial.answers[trial.correct]}.
        </div>
      )}
      {done ? (
        <button className="secondary wide" onClick={retry}>
          Restart challenge
        </button>
      ) : (
        fixed && (
          <button
            className="primary wide"
            onClick={() => select(trials.findIndex((_, i) => !repairs.includes(i)))}
          >
            Next fault
          </button>
        )
      )}
    </div>
  );
}
