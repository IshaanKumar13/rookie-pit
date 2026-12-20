import { Button, Table, TextLink } from "./ui/Primitives";
import { lessons } from "@/data/curriculum";
import { pathFor } from "@/data/types";
import styles from "./Robot.module.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, Tool } from "./ui/Icon";
import { studio } from "./three/studio";
import { systems } from "@/data/systems";
import {
  corners,
  faults,
  initial,
  swerve,
  views,
  type Drive,
  type Fault,
  type Mode,
  type Settings,
} from "@/data/simulation";

type Change = (part: Partial<Settings>) => void;
type Props = {
  settings: Settings;
  change: Change;
  inspect: (id: number) => void;
  children: ReactNode;
  challenge: boolean;
};

export function Slider({
  name,
  value,
  set,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
}: {
  name: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}) {
  return (
    <label className="slider">
      <span>{name}</span>
      <input
        type="range"
        aria-label={name}
        aria-valuetext={value + unit}
        min={min}
        max={max}
        value={value}
        step={step}
        onChange={(e) => set(e.currentTarget.valueAsNumber)}
      />
      <output>
        {value}
        {unit}
      </output>
    </label>
  );
}

function Toggle({ name, on, set }: { name: string; on: boolean; set: () => void }) {
  return (
    <button className="switch" role="switch" aria-checked={on} onClick={set}>
      <span />
      {name}
    </button>
  );
}

const modes: Mode[] = ["Inspect", "Swerve", "Power & CAN"];
export function Explorer({ settings: s, change, inspect, children, challenge }: Props) {
  const stage = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null),
    engine = useRef<ReturnType<typeof studio>>(undefined);
  const click = useRef(inspect);
  const [full, expand] = useState(false),
    [error, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const node = host.current!;
    const instance = studio(node, s, (id) => click.current(id));
    engine.current = instance;
    fail(!instance);
    function lost(event: Event) {
      event.preventDefault();
      expand(false);
      fail(true);
      engine.current = undefined;
    }
    const canvas = node.querySelector("canvas");
    canvas?.addEventListener("webglcontextlost", lost);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      canvas?.removeEventListener("webglcontextlost", lost);
      instance?.dispose();
      window.removeEventListener("keydown", escape);
    };
  }, [attempt]);
  useEffect(() => {
    expand(false);
  }, [challenge]);
  function pick(id: number) {
    expand(false);
    inspect(id);
  }
  useEffect(() => {
    click.current = pick;
    engine.current?.refresh(s);
  }, [s, inspect]);

  useEffect(() => {
    if (!full) return;
    const element = stage.current!;
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const items = element.querySelectorAll<HTMLElement>(
        'button:not([hidden], [tabindex="-1"]), input, select, canvas',
      );
      const first = items[0],
        last = items[items.length - 1];
      if (document.activeElement === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    element.addEventListener("keydown", trap);
    return () => element.removeEventListener("keydown", trap);
  }, [full]);
  const pins = !challenge && s.mode === "Inspect" && s.focus < 0;
  // Changing tabs resets the instruments but keeps the same WebGL canvas and camera controls.
  function setMode(mode: Mode) {
    change({ ...initial, mode, red: s.red, reset: s.reset + 1 });
  }
  return (
    <div className={"workspace" + (full ? " immersive" : "")}>
      <section
        ref={stage}
        className={"lab " + styles.stage}
        role={full ? "dialog" : undefined}
        aria-modal={full || undefined}
        aria-label="3D robot studio"
      >
        <div className="topbar">
          {!challenge ? (
            <div className={"tabs " + styles.modes} role="tablist" aria-label="Simulator mode">
              {modes.map((mode, i) => (
                <button
                  key={mode}
                  role="tab"
                  aria-selected={s.mode === mode}
                  tabIndex={s.mode === mode ? 0 : -1}
                  id={"mode-" + i}
                  aria-controls="mode-details"
                  onClick={() => setMode(mode)}
                  onKeyDown={(e) => {
                    const next = {
                      ArrowRight: (i + 1) % modes.length,
                      ArrowLeft: (i + modes.length - 1) % modes.length,
                      Home: 0,
                      End: modes.length - 1,
                    }[e.key];
                    if (next === undefined) return;
                    e.preventDefault();
                    document.getElementById("mode-" + next)?.focus();
                    setMode(modes[next]);
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          ) : null}
          {!error && (
            <div className="row camera-tools">
              <label className="preset">
                <Icon name="camera" />
                <select
                  aria-label="Camera view"
                  value={s.view}
                  onChange={(e) => change({ view: +e.target.value })}
                >
                  {views.map((v, i) => (
                    <option key={v} value={i}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <Tool
                icon={full ? "exit" : "full"}
                label={full ? "Exit expanded view" : "Expand robot view"}
                onClick={() => expand(!full)}
              />
            </div>
          )}
        </div>
        <div className="world">
          <div className="viewport" ref={host}>
            {systems.map(({ name }, i) => (
              <button
                className="pin"
                data-pin
                key={name}
                hidden={!pins || error}
                onClick={() => pick(i)}
                aria-label={"Inspect " + name}
              >
                <i />
                <span>{name}</span>
              </button>
            ))}
            {error && (
              <div className={styles.noCanvas} role="status">
                <p>
                  The 3D view needs WebGL 2. Enable hardware acceleration or use another browser. You can
                  still read the subsystem details and use the simulator.
                </p>
                <Button onClick={() => retry((n) => n + 1)}>Retry 3D view</Button>
              </div>
            )}
          </div>
          {!error && (
            <div className={"tools " + styles.zoom}>
              <Tool icon="zoom" label="Zoom in" onClick={() => engine.current?.zoom(0.83)} />
              <Tool icon="minus" label="Zoom out" onClick={() => engine.current?.zoom(1.21)} />
              <Tool
                icon="reset"
                label="Reset camera"
                onClick={() => change({ view: 0, reset: s.reset + 1 })}
              />
            </div>
          )}
          {!error && s.mode === "Power & CAN" && (
            <div className="legend">
              <i />
              12 V power
              <i />
              CAN data
            </div>
          )}
        </div>
        {!error && (
          <>
            <div className="hint">
              <span className="mouse">Drag to orbit · Scroll to zoom</span>
              <span className="touch">Swipe to orbit · Pinch to zoom</span>
            </div>
            <div className="toolbar">
              <Slider
                name="Exploded view"
                value={Math.round(s.explosion * 100)}
                set={(v) => change({ explosion: v / 100 })}
              />
              <div className="row">
                <Toggle name="X-ray" on={s.xray} set={() => change({ xray: !s.xray })} />
                <Toggle name="Field of view" on={s.fov} set={() => change({ fov: !s.fov })} />
              </div>
            </div>
          </>
        )}
      </section>
      <div
        className={"inspector " + styles.panel}
        id="mode-details"
        role={challenge ? undefined : "tabpanel"}
        tabIndex={challenge ? undefined : 0}
        aria-labelledby={challenge ? undefined : "mode-" + modes.indexOf(s.mode)}
      >
        {children}
      </div>
    </div>
  );
}

export function Simulation({ settings: s, change }: { settings: Settings; change: Change }) {
  const driving = s.mode === "Swerve";
  const lesson = lessons.find((l) => l.id === (driving ? "swerve" : "can"))!;
  const [voltage, status, note] = faults[s.fault];
  return (
    <div className="readings">
      <h2>{driving ? "Swerve kinematics" : "Power diagnostics"}</h2>
      {driving ? (
        <>
          <p>
            Set a robot-relative velocity. The motor covers are hidden so you can follow each wheel and its
            velocity arrow.
          </p>
          {["Forward", "Left", "Rotation"].map((name, i) => (
            <Slider
              key={name}
              name={name}
              value={s.drive[i]}
              min={-2}
              max={2}
              step={0.1}
              unit={i === 2 ? " rad/s" : " m/s"}
              set={(value) => {
                const drive: Drive = [...s.drive];
                drive[i] = value;
                change({ drive });
              }}
            />
          ))}
          <Button className="wide" onClick={() => change({ drive: [0, 0, 0] })}>
            Stop wheels
          </Button>
          <Table>
            <thead>
              <tr>
                <th>Module</th>
                <th>Speed</th>
                <th>Angle</th>
              </tr>
            </thead>
            <tbody>
              {swerve(s.drive).map(({ speed, angle }, i) => (
                <tr key={i}>
                  <td>{corners[i].label}</td>
                  <td>{speed.toFixed(2)} m/s</td>
                  <td>{Math.round((angle * 180) / Math.PI)}°</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      ) : (
        <>
          <p>Follow the orange supply branches and green CAN pair. A broken link is marked in red.</p>
          <dl className={styles.flow}>
            <dt>12 V power</dt>
            <dd>
              The battery feeds the PDH through a 120 A breaker. Branches supply the motors, radio and
              roboRIO.
            </dd>
            <dt>CAN data</dt>
            <dd>
              Trace the bus from the roboRIO through the PDH, controllers, encoders and gyro to the
              terminator.
            </dd>
          </dl>
          <h3>Inject a fault</h3>
          <div className={styles.choices}>
            {(Object.keys(faults) as Fault[]).map((f) => (
              <Button key={f} aria-pressed={f === s.fault} onClick={() => change({ fault: f })}>
                {f === "None" ? "No fault" : f}
              </Button>
            ))}
          </div>
          <div className="note" role="status">
            <b>
              {voltage} · {status}
            </b>
            <p>{note}</p>
          </div>
        </>
      )}
      <TextLink variant="primary" className="wide" href={pathFor(lesson)}>
        <Icon name="book" />
        Open related lesson
      </TextLink>
    </div>
  );
}
