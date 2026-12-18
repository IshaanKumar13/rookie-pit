"use client";

import { Box, ChevronRight } from "lucide-react";
import { useCourse } from "@/components/Shell";
import { courseAction, hasActivity } from "@/components/course/action";
import { Card, CourseCard, ProgressBar, TextLink as Link } from "@/components/ui/Primitives";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { bank } from "@/data/bank";
import { latest, percent, plan, score } from "@/data/progress";
import { pathFor, skills, total, tracks } from "@/data/types";
import { base } from "@/data/versions";
import styles from "./Home.module.css";

const hours = Math.round(lessons.reduce((sum, lesson) => sum + total(lesson), 0) / 60);
const levels = ["New to coding", "AP CSA", "Built robots before"] as const;
const goals = [
  "Check the robot before a match.",
  "Calculate speed and gearing.",
  "Trace power and CAN faults.",
  "Write and test robot commands.",
];

function Start() {
  const { p, drafts, update } = useCourse();
  const level = p.level ?? "AP CSA";
  function choose(value: typeof level) {
    update((old) => ({ ...old, level: value }));
  }
  const saveDefault = () => {
    if (!p.level) choose(level);
  };
  return (
    <div className={styles.welcome}>
      <div>
        <h1>Learn to program an FRC robot in Java</h1>
        <p className="lead">
          Write Java commands, test them on a virtual FIRST Robotics Competition robot and diagnose faults in
          the pit.
        </p>
        <ul className={styles.facts}>
          <li>{lessons.length} lessons</li>
          <li>{labs.length} labs</li>
          <li>{slug.length} pit repairs</li>
          <li>About {hours} hours of lessons</li>
        </ul>
        <fieldset className={styles.levels}>
          <legend>Where are you starting?</legend>
          <div>
            {levels.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="experience"
                  value={value}
                  checked={value === level}
                  onChange={() => choose(value)}
                />
                {value}
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.buttons}>
          <Link variant="primary" href={courseAction(p).href} prefetch={false} onClick={saveDefault}>
            Start course
          </Link>
          <Link variant="secondary" href="/test/pre" prefetch={false} onClick={saveDefault}>
            {drafts.pending("pre")
              ? "Resume pre-test"
              : "Take the " + bank("pre", p.form).length + "-question pre-test"}
          </Link>
        </div>
        <small>Free · No account needed · Progress stays in this browser</small>
      </div>
      <Link href="/explorer" prefetch={false} className={styles.robot}>
        <img
          width="1080"
          height="973"
          fetchPriority="high"
          alt="Team 6324 robot with blue bumpers and a roller intake"
          sizes="(max-width: 740px) 240px, (max-width: 1024px) 38vw, 420px"
          srcSet={base + "/robot-480.webp 480w, " + base + "/robot-820.webp 820w"}
          src={base + "/robot-820.webp"}
        />
        <span>
          <Box size={20} strokeWidth={1.5} aria-hidden="true" />
          Explore the robot in 3D
        </span>
      </Link>
    </div>
  );
}

function activity(href: string) {
  const lesson = lessons.find((l) => pathFor(l) === href);
  if (lesson) return { lesson, title: lesson.title, type: tracks[lesson.track].title };
  const lab = labs.find((l) => "/lab/" + l.id === href);
  if (lab) return { title: lab.title, type: "Coding lab · About 12 min" };
  if (href === "/pit") return { title: "Pit challenge", type: "Practice · About 12 min" };
  if (href === "/test/post") return { title: "Post-test", type: "Assessment · 20–25 min" };
  return { title: "Your results", type: "My learning" };
}

function Continue() {
  const { p } = useCourse();
  const { href, label } = courseAction(p);
  const { lesson, title, type } = activity(href);
  const remaining = lesson?.minutes.slice(p.steps[lesson.id] ?? 0).reduce((sum, n) => sum + n, 0);
  const value = percent(p);
  const finished = href === "/progress";
  return (
    <>
      <h1>{finished ? "Course complete" : "Continue learning"}</h1>
      <Card className={styles.resume}>
        <img
          alt=""
          src={base + "/tracks/" + tracks[lesson?.track ?? 3].slug + ".webp"}
          width="640"
          height="360"
        />
        <div>
          <small>
            {type}
            {lesson && " · About " + remaining + " min left"}
          </small>
          <h2>{title}</h2>
          <ProgressBar label="Overall course progress" value={value} />
          <small>
            {value}% complete · {p.lessonsCompleted.length}/{lessons.length} lessons · {p.labsPassed.length}/
            {labs.length} labs · {p.pitCleared.length}/{slug.length} pit repairs
          </small>
        </div>
        <Link href={href} variant="primary" prefetch={false}>
          {finished || href === "/test/post" ? label : "Continue"}
        </Link>
      </Card>
    </>
  );
}

function Recommendations() {
  const { p, drafts } = useCourse();
  const pre = latest(p, "pre");
  const active = courseAction(p).href;
  const upcoming = plan(p).filter((l) => pathFor(l) !== active);
  // Use one unfinished lesson per skill and show the actual evidence behind its placement.
  const bySkill = skills
    .flatMap((skill) => {
      const answers = pre?.answers.filter((a) => a.skill === skill);
      const lesson = upcoming.find((l) => l.skill === skill);
      if (!lesson || !answers?.length || score(answers) >= 80) return [];
      return [
        {
          lesson,
          result: score(answers),
          reason: skill + " · " + answers.filter((a) => a.ok).length + " of " + answers.length + " correct",
        },
      ];
    })
    .sort((a, b) => a.result - b.result);
  const suggestions = (
    bySkill.length ? bySkill : upcoming.map((lesson) => ({ lesson, reason: tracks[lesson.track].title }))
  ).slice(0, 3);
  const resume = drafts.pending("pre");
  return (
    <>
      {suggestions.length > 0 && (
        <section className={styles.section}>
          <div className={styles.heading}>
            <h2>{bySkill.length ? "Recommended from your pre-test" : "Up next"}</h2>
            <Link href="/progress">
              My learning <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.recommendations}>
            {suggestions.map(({ lesson, reason }) => (
              <Link key={lesson.id} className={styles.suggestion} href={pathFor(lesson)} prefetch={false}>
                <small>{reason}</small>
                <h3>{lesson.title}</h3>
                <small>{total(lesson)} min</small>
              </Link>
            ))}
          </div>
        </section>
      )}
      {(!pre || resume) && (
        <p className={styles.optional}>
          <Link href="/test/pre">{resume ? "Resume your pre-test" : "Take the optional pre-test"}</Link> for
          lesson suggestions based on your answers.
        </p>
      )}
    </>
  );
}

function TrackList() {
  const { p } = useCourse();
  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <h2>Course tracks</h2>
        <Link href="/learn">
          View full course <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.tracks}>
        {tracks.map((track, i) => {
          const items = lessons.filter((l) => l.track === i);
          const done = items.filter((l) => p.lessonsCompleted.includes(l.id)).length;
          const started = done > 0 || items.some((l) => p.steps[l.id] > 0);
          return (
            <CourseCard
              key={track.slug}
              href={"/learn/#" + track.slug}
              title={track.title}
              level={"Track " + (i + 1)}
              thumbnail={base + "/tracks/" + track.slug + ".webp"}
              description={goals[i]}
              lessons={items.length}
              minutes={items.reduce((sum, l) => sum + total(l), 0)}
              completed={started ? done : undefined}
            />
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  const { p } = useCourse();
  const returning = p.skipped || p.history.length > 0 || hasActivity(p);
  return (
    <>
      {returning ? (
        <>
          <Continue />
          <Recommendations />
        </>
      ) : (
        <Start />
      )}
      <TrackList />
    </>
  );
}
