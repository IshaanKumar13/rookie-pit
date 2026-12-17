"use client";
import { useEffect, useState } from "react";
import { Icon, Logo } from "@/components/ui/Icon";
import { Explorer, Simulation, SystemList, Slider } from "@/components/Explorer";
import { Pathway, LessonPanel, Challenge } from "@/components/pathway/Learning";
import { useProgress } from "@/components/pathway/progress";
import { lessons, trials } from "@/data/curriculum";
import { systems } from "@/data/systems";
import { initial, type Settings } from "@/data/simulation";

type Page = "explorer" | "path" | "challenge";
const tabs = [
  ["explorer", "cube", "Robot explorer"],
  ["path", "book", "Learning path"],
  ["challenge", "flag", "Pit challenge"],
] as const;

export default function Page() {
  const [page, show] = useState<Page>("explorer");
  const [settings, set] = useState(initial),
    [lesson, read] = useState(-1),
    [trial, select] = useState(0);
  const { passed, repairs, finish, retry, warning } = useProgress();
  const completed = repairs.length === trials.length;
  const percent = (100 * passed.length) / lessons.length;
  const change = (s: Partial<Settings>) => set((old) => ({ ...old, ...s }));
  function navigate(next: Page, id = -1) {
    const s = { ...initial, red: settings.red, reset: settings.reset + 1 };
    if (next === "path" && id >= 0) {
      s.focus = lessons[id].system;
      s.fov = id === 15;
      if (id === 4 || id === 14) {
        s.mode = "Swerve";
        s.focus = -1;
        s.drive = [1, 0, 0];
      }
      if (id === 12) s.intake = 1;
      if (id === 13) s.lift = 0.2;
    }
    if (next === "challenge") {
      const n = trials.findIndex((_, i) => !repairs.includes(i));
      select(Math.max(0, n));
      s.fov = n === 3;
    }
    set(s);
    read(id);
    show(next);
  }
  function inspect(id: number) {
    if (page === "path" && lesson >= 0 && lessons[lesson].system === id) return;
    if (page === "challenge") {
      const n = trials.findIndex((t) => t.system === id);
      if (n >= 0) {
        select(n);
        change({ view: 0, fov: n === 3 });
      }
      return;
    }
    show("explorer");
    read(-1);
    change({
      mode: "Inspect",
      focus: id,
      view: 0,
      reset: settings.reset + 1,
      drive: initial.drive,
      fov: id === 5 && settings.fov,
    });
  }
  const open = (id: number) => navigate("path", id);
  const challenge = () => navigate("challenge");
  const system = systems[settings.focus];
  function lessonView(id: number, embedded = false) {
    return (
      <LessonPanel
        key={id}
        id={id}
        passed={passed.includes(id)}
        finish={() => finish("passed", id)}
        open={open}
        back={() => navigate("path")}
        change={change}
        settings={settings}
        challenge={challenge}
        embedded={embedded}
      />
    );
  }
  const diagnostic = page === "challenge" && !repairs.includes(trial);
  const panelKey = [page, lesson, trial, settings.focus, system ? "part" : settings.mode].join("-");
  useEffect(() => {
    document.querySelector(".inspector")?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [panelKey]);
  let scene = settings;
  if (page === "explorer" && settings.focus === 0 && settings.mode === "Swerve") {
    scene = { ...settings, focus: -1 };
  }
  if (page === "challenge") {
    const network = trial === 1;
    scene = {
      ...settings,
      focus: network ? -1 : trials[trial].system,
      diagnostic: diagnostic ? trial : -1,
      mode: network ? "Power & CAN" : "Inspect",
      fault: network && diagnostic ? "Unplugged CAN" : "None",
    };
  }
  return (
    <>
      <header>
        <button className="brand" onClick={() => navigate("explorer")}>
          <Logo />
          Rookie Pit
        </button>
        <nav aria-label="Main navigation">
          {tabs.map(([key, icon, name]) => (
            <button key={key} aria-current={page === key ? "page" : undefined} onClick={() => navigate(key)}>
              <Icon name={icon} />
              {name}
            </button>
          ))}
        </nav>
        <button className="progress" onClick={() => navigate("path")} title="View lesson progress">
          <span
            className="ring"
            style={{ background: "conic-gradient(var(--accent) " + percent + "%, #e6e4f5 0)" }}
          />
          {passed.length} / {lessons.length} lessons
        </button>
      </header>
      {warning && (
        <div className="warning" role="alert">
          Browser storage is unavailable. Progress will last for this visit only.
        </div>
      )}
      {page === "path" && lesson === -1 ? (
        <Pathway passed={passed} open={open} challenge={challenge} complete={completed} />
      ) : (
        <Explorer
          settings={scene}
          change={change}
          inspect={inspect}
          challenge={page === "challenge"}
          lesson={lesson >= 0}
        >
          {page === "challenge" ? (
            <Challenge
              key={trial}
              active={trial}
              repairs={repairs}
              select={(i) => {
                select(i);
                change({ view: 0, fov: i === 3, reset: settings.reset + 1 });
              }}
              finish={() => finish("repairs", trial)}
              retry={() => {
                retry();
                set({ ...initial, red: settings.red });
                select(0);
              }}
            />
          ) : lesson >= 0 ? (
            lessonView(lesson)
          ) : !system && settings.mode !== "Inspect" ? (
            <Simulation settings={settings} change={change} learn={open} />
          ) : !system ? (
            <SystemList
              red={settings.red}
              change={change}
              inspect={inspect}
              started={passed.length > 0}
              learn={() => {
                const next = lessons.findIndex((_, i) => !passed.includes(i));
                if (next < 0) challenge();
                else open(next);
              }}
            />
          ) : (
            <article className="lesson">
              <button className="back" onClick={() => inspect(-1)}>
                <Icon name="back" size={16} />
                All subsystems
              </button>
              <span className={"tile " + system.tone}>
                <Icon name={system.icon} size={24} />
              </span>
              <h1>{system.name}</h1>
              <p>{system.about}</p>
              {settings.focus === 3 && (
                <Slider
                  name="Stow intake"
                  value={Math.round(settings.intake * 100)}
                  set={(v) => change({ intake: v / 100 })}
                />
              )}
              {settings.focus === 4 && (
                <Slider
                  name="Lift travel"
                  max={10}
                  unit=" in"
                  step={0.5}
                  value={settings.lift * 10}
                  set={(v) => change({ lift: v / 10 })}
                />
              )}
              <h2>Model specifications</h2>
              <dl>
                {Object.entries(system.specs).map(([key, val]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{val}</dd>
                  </div>
                ))}
              </dl>
              {lessonView(system.lesson, true)}
            </article>
          )}
        </Explorer>
      )}
    </>
  );
}
