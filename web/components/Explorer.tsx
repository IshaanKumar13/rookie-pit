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
  lesson: boolean;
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
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <label className="slider">
      <span>{name}</span>
      <input
        type="range"
        style={{
          background: "linear-gradient(to right, var(--accent) " + fill + "%, #deddf1 " + fill + "%)",
        }}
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
export function Explorer({ settings: s, change, inspect, children, challenge, lesson }: Props) {
  const host = useRef<HTMLDivElement>(null),
    engine = useRef<ReturnType<typeof studio>>(undefined);
  const click = useRef(inspect);
  const [full, expand] = useState(false),
    [error, fail] = useState(false);
  useEffect(() => {
    const instance = studio(host.current!, s, (id) => click.current(id));
    engine.current = instance;
    fail(!instance);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      instance?.dispose();
      window.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    expand(false);
  }, [challenge, lesson]);
  function pick(id: number) {
    if (lesson && s.focus === id) return;
    expand(false);
    inspect(id);
  }
  useEffect(() => {
    click.current = pick;
    engine.current?.refresh(s);
  }, [s, inspect]);
  const pins = !lesson && !challenge && s.mode === "Inspect" && s.focus < 0;
  function setMode(mode: Mode) {
    change({ ...initial, mode, red: s.red, reset: s.reset + 1 });
  }
  return (
    <main className={"workspace" + (full ? " immersive" : "")}>
      <section className="lab" aria-label="3D robot studio">
        <div className="topbar">
          {!challenge && !lesson ? (
            <div className="segmented glass" aria-label="Simulator mode">
              {modes.map((mode, i) => (
                <button key={mode} aria-pressed={s.mode === mode} onClick={() => setMode(mode)}>
                  <Icon name={["pointer", "steer", "bolt"][i]} size={18} />
                  {mode}
                </button>
              ))}
            </div>
          ) : (
            <div className="badge glass">
              <Icon name={challenge ? "flag" : "book"} />
              {challenge ? "Pit challenge" : s.mode === "Inspect" ? "Lesson view" : s.mode + " lab"}
            </div>
          )}
          <div className="row camera-tools">
            <label className="preset glass">
              <Icon name="camera" size={19} />
              <span>{views[s.view]}</span>
              <Icon name="down" size={15} />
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
        </div>
        <div className="world">
          <div className="ground">
            <div />
          </div>
          <div
            className="viewport"
            ref={host}
            aria-label="Team 6324 robot. Drag to orbit or select a subsystem."
          >
            {systems.map(({ name }, i) => (
              <button
                className="pin"
                data-pin
                key={name}
                hidden={!pins || error}
                onClick={() => pick(i)}
                aria-label={"Inspect " + name}
              >
                <span>{name}</span>
              </button>
            ))}
            {error && (
              <p className="warning">
                The 3D view needs WebGL 2. Enable hardware acceleration and reload. Lessons and simulator
                readings are still available.
              </p>
            )}
          </div>
          <div className="tools">
            <Tool icon="zoom" label="Zoom in" onClick={() => engine.current?.zoom(0.83)} />
            <Tool icon="minus" label="Zoom out" onClick={() => engine.current?.zoom(1.21)} />
            <Tool icon="reset" label="Reset camera" onClick={() => change({ view: 0, reset: s.reset + 1 })} />
          </div>
          {s.mode === "Power & CAN" && (
            <div className="legend glass">
              <i />
              12 V power
              <i />
              CAN data
            </div>
          )}
        </div>
        <div className="hint">
          <Icon name="mouse" size={16} />
          Drag to rotate<span>·</span>Scroll to zoom
        </div>
        <div className="toolbar glass">
          <Icon name="layers" size={21} />
          <Slider
            name="Exploded view"
            value={Math.round(s.explosion * 100)}
            set={(v) => change({ explosion: v / 100 })}
          />
          <div className="divider" />
          <Toggle name="X-ray" on={s.xray} set={() => change({ xray: !s.xray })} />
          <Toggle name="Field of view" on={s.fov} set={() => change({ fov: !s.fov })} />
        </div>
      </section>
      <aside className="inspector">{children}</aside>
    </main>
  );
}

export function SystemList({
  red,
  change,
  inspect,
  learn,
  started,
}: {
  red: boolean;
  change: Change;
  inspect: (id: number) => void;
  learn: () => void;
  started: boolean;
}) {
  return (
    <>
      <div className="team row">
        <div>
          <div className="season">2026 REBUILT</div>
          <h1>Team 6324</h1>
        </div>
        <div className="colors" aria-label="Alliance">
          {[false, true].map((r) => (
            <button
              key={String(r)}
              aria-label={r ? "Red alliance" : "Blue alliance"}
              title={r ? "Red alliance" : "Blue alliance"}
              onClick={() => change({ red: r })}
              aria-pressed={red === r}
            >
              {red === r && <Icon name="check" size={17} />}
            </button>
          ))}
        </div>
      </div>
      <div className="system-title">
        <h2>Subsystems</h2>
        <p>Select a part on the robot or in the list.</p>
      </div>
      <div className="systems">
        {systems.map(({ name, detail, icon, tone }, i) => (
          <button key={name} onClick={() => inspect(i)}>
            <span className={"tile " + tone}>
              <Icon name={icon} size={23} />
            </span>
            <span className="text">
              {name}
              <small>{detail}</small>
            </span>
            <Icon name="next" size={17} />
          </button>
        ))}
      </div>
      <button className="primary wide" onClick={learn}>
        <Icon name="book" />
        {started ? "Continue learning" : "Start learning"}
      </button>
    </>
  );
}

export function Simulation({
  settings: s,
  change,
  learn,
}: {
  settings: Settings;
  change: Change;
  learn: (id: number) => void;
}) {
  const driving = s.mode === "Swerve";
  const [voltage, status, note] = faults[s.fault];
  return (
    <div className="readings">
      <div className="season">Live simulation</div>
      <h1>{driving ? "Swerve kinematics" : "Power & CAN"}</h1>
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
          <button className="secondary wide" onClick={() => change({ drive: [0, 0, 0] })}>
            Stop wheels
          </button>
          <table>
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
          </table>
        </>
      ) : (
        <>
          <p>Follow the orange supply branches and green CAN pair. A broken link is marked in red.</p>
          <div className="diagram">
            <div>Battery → 120 A breaker → PDH</div>
            <div>↳ Motors, radio & roboRIO</div>
            <hr />
            <div>roboRIO → PDH → controllers</div>
            <div>↳ Encoders → gyro → terminator</div>
          </div>
          <h2>Inject a fault</h2>
          <div className="answers">
            {(Object.keys(faults) as Fault[]).map((f) => (
              <button key={f} aria-pressed={f === s.fault} onClick={() => change({ fault: f })}>
                {f === "None" ? "No fault" : f}
              </button>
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
      <button className="primary wide" onClick={() => learn(driving ? 14 : 9)}>
        <Icon name="book" />
        Open related lesson
      </button>
    </div>
  );
}
