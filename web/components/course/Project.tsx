import { CodeBlock } from "../ui/Primitives";
import { useState } from "react";
import { files, projectSources } from "@/data/project";
const titles = [
  "WPILib · Structuring a command-based project",
  "WPILib · Command scheduler",
  "WPILib · Unit testing",
  "WPILib · RobotBase",
  "WPILib · Subsystem",
  "WPILib · CommandXboxController",
  "WPILib · Trigger",
  "JUnit 5 · Assertions",
];
export default function Project() {
  const [file, select] = useState("Robot.java"),
    [held, press] = useState(false),
    [beam, block] = useState(false),
    [previous, save] = useState(false),
    [history, record] = useState<string[]>([]);
  function step() {
    const phase = held ? (previous ? "execute" : "initialize → execute") : previous ? "end(true)" : "idle";
    record([
      ...history,
      history.length + 1 + " · " + phase + " · " + (held && !beam ? "0.6" : "0") + " duty",
    ]);
    save(held);
  }
  return (
    <details>
      <summary>Follow a complete robot project</summary>
      <p>
        Open the source files in order. Find who owns the intake, which input starts the command and which
        line stops the roller. This project uses a simulated beam and output. The desktop pack includes its
        JUnit tests.
      </p>
      <div className="row">
        {Object.keys(files).map((f) => (
          <button key={f} aria-pressed={file === f} onClick={() => select(f)}>
            {f}
          </button>
        ))}
      </div>
      <CodeBlock>{files[file]}</CodeBlock>
      <h3>Trace one scheduler cycle</h3>
      <p>
        Hold A, advance one cycle, block the beam, advance again, then release A. Predict the output before
        each tick.
      </p>
      <div className="row">
        <button aria-pressed={held} onClick={() => press(!held)}>
          A {held ? "held" : "released"}
        </button>
        <button aria-pressed={beam} onClick={() => block(!beam)}>
          Beam {beam ? "blocked" : "clear"}
        </button>
        <button onClick={step}>Advance 20 ms</button>
      </div>
      <div role="status">
        {history.slice(-5).map((s) => (
          <div key={s}>{s}</div>
        ))}
      </div>
      <p>
        Illustrative trace of the code above. The scheduler cancels the command on release. The cleanup lambda
        resets the last request.
      </p>
      <div className="row">
        {projectSources.map((url, i) => (
          <a key={url} href={url}>
            {titles[i]}
          </a>
        ))}
      </div>
    </details>
  );
}
