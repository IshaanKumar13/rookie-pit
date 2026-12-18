"use client";
import { Button, CodeBlock, Table } from "@/components/ui/Primitives";
import { Tabs } from "@/components/ui/Controls";
import { StatusIcon } from "@/components/ui/Icon";
import { CircleX, FileCode2, Play, RotateCcw } from "lucide-react";
import styles from "./Java.module.css";
import { useState, useEffect, useRef, type ReactNode } from "react";
import DrivePlot from "./DrivePlot";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { editorSetup } from "./editorSetup";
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
  initialCode,
  onCodeChange,
  renderLab,
  onResult,
}: {
  ex: Exercise;
  debug?: boolean;
  assessment?: boolean;
  initialCode?: string;
  onCodeChange?: (code: string) => void;
  renderLab?: (panes: {
    method: ReactNode;
    hints: ReactNode;
    solution: ReactNode;
    editor: ReactNode;
  }) => ReactNode;
  onResult: (pass: boolean, finished?: boolean) => void;
}) {
  const host = useRef<HTMLDivElement>(null),
    editor = useRef<EditorView | null>(null),
    worker = useRef<Worker | null>(null);
  const { p, update } = useCourse();
  const [out, show] = useState<Result>(),
    [mounted, setMounted] = useState(false),
    [busy, run] = useState(false),
    [hint, reveal] = useState(0);
  // The capstone removes the scaffold after students have practiced individual methods.
  const starter = debug ? ex.broken : ex.id === "capstone" ? "" : ex.starter;
  // Restore a draft once. A parent saving each edit must not remount CodeMirror.
  const draft = useRef(initialCode);
  const live = useRef({ onResult, onCodeChange });
  live.current = { onResult, onCodeChange };
  useEffect(() => {
    const view = new EditorView({
      doc: draft.current ?? starter,
      parent: host.current!,
      extensions: [
        editorSetup,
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
            live.current.onResult(false);
            live.current.onCodeChange?.(v.state.doc.toString());
          }
        }),
      ],
    });
    editor.current = view;
    setMounted(true);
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
    if (!editor.current || busy) return;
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
  const attempts = p.attempts[ex.id] ?? 0;
  const hintCount = renderLab
    ? Math.min(p.hintsUsed[ex.id] ?? 0, ex.hints.length)
    : Math.min(hint, ex.hints.length);
  const ready = hintCount === ex.hints.length && (!renderLab || attempts >= 2);
  const shown = hint > ex.hints.length;

  function help() {
    const solution = hintCount === ex.hints.length;
    reveal(hintCount + 1);
    if (solution) replace(ex.solution);
    update((p) => ({
      ...p,
      hintsUsed: { ...p.hintsUsed, [ex.id]: (p.hintsUsed[ex.id] || 0) + 1 },
      ...(solution
        ? { assisted: unique(p.assisted, ex.id), review: { ...p.review, [ex.id]: Date.now() + 86400000 } }
        : {}),
    }));
  }

  const hints = (
    <>
      <p>
        <strong>
          {hintCount} of {ex.hints.length} hints revealed
        </strong>
      </p>
      {ex.hints.slice(0, hintCount).map((h, i) => (
        <p key={i}>
          <strong>Hint {i + 1}</strong>
          <br />
          {h}
        </p>
      ))}
      {hintCount < ex.hints.length && (
        <Button disabled={busy} onClick={help}>
          Show hint {hintCount + 1}
        </Button>
      )}
    </>
  );
  const solution = shown ? (
    <>
      <p role="status">Assisted · Practice again tomorrow.</p>
      {renderLab && <CodeBlock>{ex.solution}</CodeBlock>}
    </>
  ) : (
    <>
      {!ready && (
        <>
          <p className={styles.lock}>
            <StatusIcon state="Locked" />
            Run the tests twice and reveal both hints to unlock the solution.
          </p>
          <p>
            {Math.min(attempts, 2)} of 2 runs · {hintCount} of 2 hints
          </p>
        </>
      )}
      <p>
        Showing the solution replaces your code, marks this exercise as assisted and adds it to tomorrow’s
        review.
      </p>
      <Button disabled={busy || !ready} onClick={help}>
        Show solution
      </Button>
    </>
  );
  const method = (
    <>
      <CodeBlock>{ex.signature}</CodeBlock>
      {ex.params.length > 0 && (
        <Table aria-label="Method parameters">
          <thead>
            <tr>
              <th scope="col">Parameter</th>
              <th scope="col">Meaning / units</th>
            </tr>
          </thead>
          <tbody>
            {ex.params.map((s) => {
              const [k, val] = s.split(" · ");
              return (
                <tr key={s}>
                  <th scope="row">
                    <code>{k}</code>
                  </th>
                  <td>{val}</td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </>
  );

  const editorPane = (
    <div
      className={styles.workspace}
      onKeyDownCapture={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          execute();
        }
      }}
    >
      <small className="phone">A desktop keyboard is recommended for editing Java.</small>
      <div className={styles.file}>
        <strong>
          <FileCode2 {...icon} />
          Solution.java
        </strong>
        <small>
          Java {versions.java} · WPILib {versions.web} teaching subset
        </small>
      </div>
      <div className={"editor " + styles.editor} ref={host} />
      <div className={styles.toolbar}>
        <Button
          variant="primary"
          disabled={!mounted || busy}
          onClick={execute}
          aria-keyshortcuts="Control+Enter Meta+Enter"
        >
          <Play {...icon} />
          {busy ? "Running…" : "Run tests"}
        </Button>
        <Button disabled={!mounted || busy} onClick={() => replace(starter)} title="Restore starter code">
          <RotateCcw {...icon} />
          Reset
        </Button>
        <small>Ctrl / ⌘ + Enter</small>
        {!assessment && (
          <small>
            {attempts} {attempts === 1 ? "attempt" : "attempts"}
          </small>
        )}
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
      <Tabs
        label="Console"
        tabs={[
          { label: "Test results", panel: <Cases ex={ex} result={out?.result} /> },
          {
            label: "Output",
            panel: out?.result ? (
              <>
                <CodeBlock>
                  {ex.tests.map((t, i) => `solve(${t.input}) = ${out.result![i] ?? "No output"}`).join("\n")}
                </CodeBlock>
                <Visual ex={ex} result={out.result} />
              </>
            ) : (
              <p>
                {out?.errors.length
                  ? "Resolve the error above and run the tests again."
                  : "Run the tests to see the returned values and simulation."}
              </p>
            ),
          },
        ]}
      />
    </div>
  );

  if (renderLab) return renderLab({ method, hints, solution, editor: editorPane });
  return (
    <>
      {method}
      {editorPane}
      {!assessment && (
        <div className={styles.help}>
          {hints}
          {ready && solution}
        </div>
      )}
    </>
  );
}

const icon = { size: 20, strokeWidth: 1.5, "aria-hidden": true } as const;

function mismatch(actual: string | undefined, expected: number) {
  if (actual === undefined) return "The method returned no value.";
  if (actual === "error") return "The method threw an exception.";
  const value = Number(actual);
  if (!Number.isFinite(value)) return "The result must be a finite number.";
  if (value * expected < 0) return "The result has the opposite sign.";
  if (value === 0) return "This input needs a nonzero result.";
  return value > expected ? "The result is above the target." : "The result is below the target.";
}

function Cases({ ex, result }: { ex: Exercise; result?: string[] }) {
  return (
    <Table className={styles.results} aria-label="Test cases">
      <thead>
        <tr>
          <th scope="col">Inputs</th>
          <th scope="col">Expected</th>
          <th scope="col">Actual</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {ex.tests.map((t, i) => {
          if (t.hidden && !result)
            return (
              <tr key={i}>
                <td colSpan={4}>Run the tests to reveal this case.</td>
              </tr>
            );
          const actual = result?.[i];
          const ok = passes(actual, t.expected);
          return (
            <tr key={i}>
              <td>
                <code>{t.input || "()"}</code>
              </td>
              <td>
                <code>{t.expected}</code>
              </td>
              <td>
                <code>{actual ?? "—"}</code>
              </td>
              <td>
                {!result ? (
                  <StatusIcon state="Not started" />
                ) : ok ? (
                  <StatusIcon state="Complete" />
                ) : (
                  <span className={"error " + styles.failure}>
                    <CircleX {...icon} />
                    {mismatch(actual, t.expected)}
                  </span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
