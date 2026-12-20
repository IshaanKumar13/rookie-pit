"use client";

import { Box, ChevronRight } from "lucide-react";
import { useCourse } from "@/components/Shell";
import { courseAction, hasActivity } from "@/components/course/action";
import { Card, CourseCard, ProgressBar, TextLink as Link } from "@/components/ui/Primitives";
import { duration } from "@/components/course/duration";
import { intro, lessons, coreLessons, coreMinutes, sections, sectionFor } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { bank } from "@/data/bank";
import { completedCore, latest, lessonPosition, percent, plan, score } from "@/data/progress";
import { pathFor, skills, total } from "@/data/types";
import { base } from "@/data/versions";
import styles from "./Home.module.css";

const levels = ["New to coding", "AP CSA", "Built robots before"] as const;
function Start() {
  const { p, drafts, update } = useCourse();
  const level = p.level ?? "AP CSA";
  const action = courseAction(p);
  const first = coreLessons.find((l) => pathFor(l) === action.href) ?? coreLessons[0];
  function choose(value: typeof level) {
    update((old) => ({ ...old, level: value }));
  }
  const saveDefault = () => {
    if (!p.level) choose(level);
  };
  return (
    <div className={styles.welcome}>
      <div>
        <h1>Start learning</h1>
        <p className="lead">
          Learn to program a FIRST Robotics Competition robot in Java. Write WPILib commands and test them on
          a virtual robot.
        </p>
        <ul className={styles.facts}>
          <li>{duration(coreMinutes)} core bootcamp</li>
          <li>{coreLessons.length} core lessons</li>
          <li>{labs.length} practice labs</li>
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
        <p className="meta" role="status">
          {level === "New to coding"
            ? "Start with the optional match introduction below. The core course begins with a robot inspection."
            : level === "AP CSA"
              ? "Start with inspection, then use the pre-test to find Java topics to review."
              : "Try the pre-test first. Your answers will highlight lessons to revisit."}
        </p>
        <div className={styles.firstLesson}>
          <h2>{first.title}</h2>
          <span>{lessonPosition(p, first).left} min left</span>
        </div>
        <div className={styles.buttons}>
          <Link variant="primary" href={action.href} prefetch={false} onClick={saveDefault}>
            Start learning
          </Link>
          <Link variant="secondary" href="/test/pre" prefetch={false} onClick={saveDefault}>
            {drafts.pending("pre")
              ? "Resume pre-test"
              : "Take the " + bank("pre", p.form).length + "-question pre-test"}
          </Link>
        </div>
        <Link href={pathFor(intro)} className={styles.introLink}>
          New to FRC? Read the optional introduction
        </Link>
        <small>
          0 of {coreLessons.length} core complete · 0/{labs.length} labs · 0/
          {slug.length} pit faults
        </small>
      </div>
      <Link href="/explorer" prefetch={false} className={styles.robot}>
        <img
          width="1080"
          height="973"
          fetchPriority="high"
          alt="Reference robot 6324 with blue bumpers and a roller intake"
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
  if (lesson) return { lesson, title: lesson.title, type: sectionFor(lesson).title };
  const lab = labs.find((l) => "/lab/" + l.id === href);
  if (lab)
    return {
      title: lab.title,
      type: "Coding lab · " + lab.difficulty + " · " + lab.minutes + " min",
    };
  if (href === "/pit") return { title: "Pit challenge", type: "Practice · About 12 min" };
  if (href === "/test/post") return { title: "Post-test", type: "Assessment · 20–25 min" };
  return { title: "Your results", type: "Progress" };
}

function Continue() {
  const { p } = useCourse();
  const { href, label } = courseAction(p);
  const { lesson, title, type } = activity(href);
  const remaining = lesson && lessonPosition(p, lesson).left;
  const value = percent(p);
  const finished = href === "/progress";
  return (
    <>
      <h1>{finished ? "Course complete" : value > 0 ? "Continue learning" : "Start learning"}</h1>
      <Card className={styles.resume}>
        <img
          alt="Reference robot with intake and raised scoring assembly"
          src={base + "/tracks/practice.webp"}
          width="640"
          height="360"
        />
        <div>
          <small>
            {type}
            {lesson && " · " + remaining + " min left"}
          </small>
          <h2>{title}</h2>
          <ProgressBar label="Core progress" value={value} />
          <small>
            {value}% · {completedCore(p)} of {coreLessons.length} core complete · {p.labsPassed.length}/
            {labs.length} labs · {p.pitCleared.length}/{slug.length} pit faults
          </small>
        </div>
        <Link href={href} variant="primary" prefetch={false}>
          {label}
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
    bySkill.length ? bySkill : upcoming.map((lesson) => ({ lesson, reason: sectionFor(lesson).title }))
  ).slice(0, 3);
  const resume = drafts.pending("pre");
  return (
    <>
      {suggestions.length > 0 && (
        <section className={styles.section}>
          <div className={styles.heading}>
            <h2>{bySkill.length ? "Recommended from your pre-test" : "Up next"}</h2>
            <Link href="/progress">
              Progress <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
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
        {sections.map((track) => {
          const items = track.counted;
          const done = items.filter((l) => p.lessonsCompleted.includes(l.id)).length;
          return (
            <CourseCard
              key={track.slug}
              href={"/learn/#" + track.slug}
              title={track.title}
              level={track.label}
              thumbnail={base + "/tracks/" + track.image + ".webp"}
              description={track.goal}
              lessons={items.length}
              minutes={track.minutes}
              completed={done}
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
