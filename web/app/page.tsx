"use client";
import { TextLink as Link, Card } from "@/components/ui/Primitives";
import { LessonLink, useCourse } from "@/components/Shell";
import { base } from "@/data/versions";
import { next, percent, plan, latest, score } from "@/data/progress";
import { tracks, total } from "@/data/types";
import { lessons } from "@/data/curriculum";
import { Icon } from "@/components/ui/Icon";
export default function Home() {
  const { p, update } = useCourse(),
    n = next(p);
  const intro = !p.skipped && !latest(p, "pre") && !p.lessonsCompleted.length && !p.labsPassed.length;
  return (
    <>
      <div className="hero">
        <div>
          {intro ? (
            <>
              <h1>Learn to program an FRC robot in Java</h1>
              <p>
                Start with a FIRST Robotics Competition safety check, then write and test commands for a
                virtual robot.
              </p>
              <small>
                {lessons.length} lessons · About{" "}
                {Math.round(lessons.reduce((sum, lesson) => sum + total(lesson), 0) / 60)} hours of lesson
                time
              </small>
              <fieldset>
                <legend>Where are you starting?</legend>
                <div className="row">
                  {(["New to coding", "AP CSA", "Built robots before"] as const).map((level) => (
                    <button
                      key={level}
                      aria-pressed={(p.level ?? "AP CSA") === level}
                      onClick={() => update((p) => ({ ...p, level }))}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="row">
                <Link variant="primary" href={n.href}>
                  Start course
                </Link>
                <Link
                  variant="secondary"
                  href="/test/pre"
                  onClick={() => {
                    if (!p.level) update((p) => ({ ...p, level: "AP CSA" }));
                  }}
                >
                  Start pre-test
                </Link>
                <small>20–25 min · Optional</small>
              </div>
            </>
          ) : (
            <>
              <span className="meta">Your next step · {n.left} min left</span>
              <h1>{n.title}</h1>
              <p>
                {percent(p)}% complete · {p.lessonsCompleted.length} lessons · {p.labsPassed.length} labs ·{" "}
                {p.pitCleared.length} faults
              </p>
              <Link variant="primary" href={n.href}>
                Continue
              </Link>
            </>
          )}
        </div>
        <Link className="heroArt" prefetch={false} href="/explorer">
          <img
            fetchPriority="high"
            alt="Blue 6324 competition robot with elevator and intake"
            sizes="(max-width:740px) 280px, 510px"
            srcSet={base + "/robot-480.webp 480w, " + base + "/robot-820.webp 820w"}
            src={base + "/robot-820.webp"}
          />
          <span>
            <Icon name="cube" /> Explore in 3D
          </span>
        </Link>
      </div>
      {intro ? (
        <>
          <div className="between">
            <h2>Course overview</h2>
            <Link href="/learn">View course</Link>
          </div>
          <div className="grid4">
            {tracks.map((t, i) => {
              const list = lessons.filter((l) => l.track === i);
              return (
                <Link key={t.slug} className="sheet track" prefetch={false} href={"/learn/#" + t.slug}>
                  <small>Track {i + 1}</small>
                  <h3>{t.title}</h3>
                  <small>
                    {list.length} lessons · {list.reduce((s, l) => s + total(l), 0)} min
                  </small>
                </Link>
              );
            })}
          </div>
        </>
      ) : (
        <div className="pair">
          <Card>
            <h2>Up next</h2>
            {plan(p)
              .slice(1, 4)
              .map((l) => (
                <LessonLink id={l.id} key={l.id} />
              ))}
            <Link href="/learn">Your course plan</Link>
          </Card>
          <Card>
            <h2>Recent results</h2>
            {p.history
              .slice(-3)
              .reverse()
              .map((h, i) => (
                <div key={i} className="line">
                  {h.test} · {score(h.answers)}%
                </div>
              ))}
            {!p.history.length && <p>Take a checkpoint to see your score.</p>}
            <Link href="/progress">Progress and review</Link>
          </Card>
        </div>
      )}
    </>
  );
}
