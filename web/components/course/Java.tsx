"use client";
import { Table } from "@/components/ui/Primitives";
import { useState, useEffect, useRef } from "react";
import DrivePlot from "./DrivePlot";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { EditorView } from "@codemirror/view";
import { java } from "@codemirror/lang-java";
import { setDiagnostics } from "@codemirror/lint";
import { sourceFiles, type Exercise } from "@/data/types";
import { base, versions } from "@/data/versions";
import { stubs } from "@/data/stubs";
import { useCourse } from "../Shell";
import { unique } from "@/data/progress";
const javaColors = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.typeName], color: "var(--primary)", fontWeight: "600" },
    { tag: [tags.string, tags.number, tags.bool], color: "var(--success)" },
    { tag: tags.comment, color: "var(--secondary)" },
    { tag: tags.invalid, color: "var(--error)" },
  ]),
);

type ErrorInfo = { message: string; line?: number; column?: number };
type Result = { errors: ErrorInfo[]; result?: string[] };
const passes = (actual: string | undefined, expected: number) =>
  actual !== undefined && Math.abs(Number(actual) - expected) < 1e-5;
function Visual({ ex, result }: { ex: Exercise; result: string[] }) {
  const [index, select] = useState(0),
    [tick, step] = useState(0);
  const target = ex.tests[index].expected,
    x = Number(result[index]) || 0;
  const scale = 126 / Math.max(1, Math.abs(x), Math.abs(target));
  const phases = [
    "initialize() — reserve the subsystem",
    "execute() — write the output",
    "isFinished() — test the stop condition",
    "end(false) — release ownership",
  ];
  return (
    <>
      <label>
        Plot case{" "}
        <select value={index} onChange={(e) => select(+e.target.value)}>
          {ex.tests.map((t, i) => (
            <option key={i} value={i}>
              {i + 1}
            </option>
          ))}
        </select>
      </label>
      {["match", "turn", "drift"].includes(ex.id) && (
        <DrivePlot left={Number(ex.tests[index].input)} right={ex.id === "drift" ? x * 0.8 : x} />
      )}
      <svg viewBox="0 0 340 80" role="img" aria-label={"Output " + x + " versus expected " + target}>
        <path d="M10 40H330 M170 8v60" stroke="var(--strong)" />
        <path
          d={"M" + (170 + scale * target) + " 6v65"}
          stroke="var(--success)"
          strokeWidth="3"
          strokeDasharray="4 3"
        />
        <g style={{ transform: "translate(" + (170 + x * scale) + "px,40px)" }}>
          <rect x="-14" y="-11" width="28" height="22" fill="var(--primary)" />
          <path d="M-12 -12h9m6 0h9m-24 24h9m6 0h9" stroke="var(--ink)" strokeWidth="5" />
        </g>
      </svg>
      <small>Blue robot = output on a scaled number line. Green = target. Center = zero.</small>
      {ex.skill === "Commands" && (
        <div className="note">
          <b>Scheduler walkthrough · normal completion</b>
          <p>{phases[tick]}</p>
          <button onClick={() => step((tick + 1) % 4)}>{tick === 3 ? "Restart" : "Step forward"}</button>
        </div>
      )}
    </>
  );
}
export function PID() {
  const [kp, gain] = useState(2),
    [ki, integral] = useState(0),
    [kd, derivative] = useState(0);
  let x = 0,
    v = 0,
    sum = 0;
  const points = Array.from({ length: 201 }, (_, i) => {
    sum += (1 - x) * 0.02;
    const u = Math.min(8, Math.max(-8, kp * (1 - x) + ki * sum - kd * v));
    v += (u - 1.8 * v) * 0.02;
    x += v * 0.02;
    return i * 1.7 + "," + (170 - 78 * x);
  });
  return (
    <div className="note">
      <h3>Lift simulation</h3>
      <p>Settle at 1 m in four simulated seconds. Try raising P, then add damping with D.</p>
      {(
        [
          ["P", kp, gain],
          ["I", ki, integral],
          ["D", kd, derivative],
        ] as const
      ).map(([k, value, set]) => (
        <label className="line" key={k}>
          {k}{" "}
          <input
            type="range"
            min={0}
            max={k === "P" ? 24 : 6}
            step=".1"
            value={value}
            onChange={(e) => set(+e.target.value)}
          />
          {value}
        </label>
      ))}
      <svg role="img" aria-label="Setpoint at one meter and simulated lift height" viewBox="0 0 340 180">
        <path d="M0 92H340" stroke="var(--success)" strokeDasharray="5 3" />
        <polyline points={points.join(" ")} fill="none" stroke="var(--primary)" strokeWidth={2} />
      </svg>
      <small>
        Green target · Blue height · Final {x.toFixed(2)} m. Simplified damped mass with capped input.
      </small>
    </div>
  );
}
export default function Java({
  ex,
  debug = false,
  assessment = false,
  onResult,
}: {
  ex: Exercise;
  debug?: boolean;
  assessment?: boolean;
  onResult: (pass: boolean, finished?: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    editor = useRef<EditorView | null>(null),
    worker = useRef<Worker | null>(null);
  const { p, update } = useCourse();
  const [out, show] = useState<Result>(),
    [busy, run] = useState(false),
    [hint, reveal] = useState(0);
  // The capstone removes the scaffold after students have practiced individual methods.
  const starter = debug ? ex.broken : ex.id === "capstone" ? "" : ex.starter;
  const live = useRef(onResult);
  live.current = onResult;
  useEffect(() => {
    const view = new EditorView({
      doc: starter,
      parent: host.current!,
      extensions: [
        basicSetup,
        java(),
        javaColors,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": "Java source",
          spellcheck: "false",
          autocapitalize: "off",
        }),
        EditorView.updateListener.of((v) => {
          if (v.docChanged) {
            show(undefined);
            live.current(false);
          }
        }),
      ],
    });
    editor.current = view;
    return () => {
      worker.current?.terminate();
      worker.current = null;
      view.destroy();
    };
  }, [starter]);
  function replace(value: string) {
    const v = editor.current!;
    v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
    v.focus();
  }
  function execute() {
    if (busy) return;
    const v = editor.current!,
      code = v.state.doc.toString();
    const w = new Worker(base + "/runner.js", { type: "module" });
    worker.current = w;
    run(true);
    show(undefined);
    onResult(false);
    const timer = setTimeout(
      () =>
        finish({
          errors: [
            { message: "Run timed out. Check loop conditions or retry after the compiler downloads." },
          ],
        }),
      30000,
    );
    function finish(data: Result) {
      w.terminate();
      clearTimeout(timer);
      if (worker.current !== w || v.state.doc.toString() !== code) {
        if (worker.current === w) run(false);
        return;
      }
      run(false);
      show(data);
      v.dispatch(
        setDiagnostics(
          v.state,
          data.errors.map((e) => {
            const line = v.state.doc.line(Math.max(1, Math.min(v.state.doc.lines, e.line || 1)));
            const from = Math.min(line.to, line.from + Math.max(0, (e.column || 1) - 1));
            return { from, to: Math.min(from + 1, line.to), severity: "error", message: e.message };
          }),
        ),
      );
      if (!assessment)
        update((p) => ({ ...p, attempts: { ...p.attempts, [ex.id]: (p.attempts[ex.id] || 0) + 1 } }));
      onResult(
        ex.tests.every((t, i) => passes(data.result?.[i], t.expected)),
        true,
      );
    }
    w.onmessage = (e) => finish(e.data);
    w.onerror = () =>
      finish({
        errors: [
          {
            message:
              "This browser could not load the Java compiler. Try a current browser with WebAssembly GC or use the desktop pack.",
          },
        ],
      });
    w.postMessage({ ...stubs(code), ...sourceFiles(ex, code) });
  }
  const pass = ex.tests.every((t, i) => passes(out?.result?.[i], t.expected));
  function help() {
    reveal(hint + 1);
    if (hint === 2) replace(ex.solution);
    update((p) => ({
      ...p,
      hintsUsed: { ...p.hintsUsed, [ex.id]: (p.hintsUsed[ex.id] || 0) + 1 },
      ...(hint === 2
        ? { assisted: unique(p.assisted, ex.id), review: { ...p.review, [ex.id]: Date.now() + 86400000 } }
        : {}),
    }));
  }
  return (
    <div
      className="java"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          execute();
        }
      }}
    >
      <small>
        Java {versions.java} · WPILib {versions.web} teaching subset · Local WebAssembly
      </small>
      <p>
        <code>{ex.signature}</code>
      </p>
      {ex.params.length > 0 && (
        <Table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Meaning / units</th>
            </tr>
          </thead>
          <tbody>
            {ex.params.map((s) => {
              const [k, val] = s.split(" · ");
              return (
                <tr key={s}>
                  <td>{k}</td>
                  <td>{val}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
      <small className="phone">A desktop keyboard is recommended for editing Java.</small>
      <div className="between">
        <b>Solution.java</b>
        <button disabled={busy} onClick={() => replace(starter)}>
          Restore starter
        </button>
      </div>
      <div className="editor" ref={host} />
      <div className="row">
        <button className="primary" disabled={busy} onClick={execute}>
          {busy ? "Running…" : "Run"}
        </button>
        <small>Ctrl / ⌘ + Enter</small>
        {!assessment && <small>{p.attempts[ex.id] || 0} attempts</small>}
      </div>
      <div role="status">
        {busy && "Compiling in this browser…"}
        {out?.errors.map((e, i) => (
          <p key={i} className="error">
            {e.line ? "Line " + e.line + " · " : ""}
            {e.message}
          </p>
        ))}
        {out?.result && (
          <p className={pass ? "success" : "error"}>
            {pass ? "All cases passed." : "Check the failing rows. " + (assessment ? "" : ex.diagnostic)}
          </p>
        )}
      </div>
      <Table>
        <thead>
          <tr>
            <th>Inputs</th>
            <th>Expected</th>
            <th>Actual</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {ex.tests.map((t, i) =>
            t.hidden && !out?.result ? (
              <tr key={i}>
                <td colSpan={4}>One more case revealed on run</td>
              </tr>
            ) : (
              <tr key={i}>
                <td>{t.input || "()"}</td>
                <td>{t.expected}</td>
                <td>{out?.result?.[i] ?? "—"}</td>
                <td>{!out?.result ? "—" : passes(out.result[i], t.expected) ? "Pass" : "Fail"}</td>
              </tr>
            ),
          )}
        </tbody>
      </Table>
      {out?.result && <Visual ex={ex} result={out.result} />}
      {!assessment && (
        <div>
          {hint < 3 && (
            <button disabled={busy} onClick={help}>
              {["Hint 1", "Hint 2", "Show solution · add to review"][hint]}
            </button>
          )}
          {ex.hints.slice(0, hint).map((h) => (
            <p key={h}>{h}</p>
          ))}
          {hint === 3 && <p>Assisted · Practice again tomorrow.</p>}
        </div>
      )}
    </div>
  );
}
