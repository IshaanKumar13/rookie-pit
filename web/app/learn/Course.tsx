"use client";

import { Check, ChevronRight, ClipboardList, Download } from "lucide-react";
import { useCourse } from "@/components/Shell";
import { courseAction } from "@/components/course/action";
import { duration } from "@/components/course/duration";
import { Curriculum } from "@/components/course/Curriculum";
import { LessonTypeIcon } from "@/components/ui/Icon";
import { Accordion, Card, Chip, ProgressBar, TextLink } from "@/components/ui/Primitives";
import { tests } from "@/data/bank";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { latest, score } from "@/data/progress";
import { skills, total, tracks } from "@/data/types";
import { versions } from "@/data/versions";
import styles from "./Course.module.css";

const lessonTime = duration(lessons.reduce((sum, lesson) => sum + total(lesson), 0));
const checkpoints = tests.filter((test) => test.startsWith("track-")).length;
const outcomes = [
  "Check a robot’s starting dimensions and bumper placement.",
  "Calculate wheel speed from motor rotations and gearing.",
  "Use robot logs to tell a CAN fault from a power drop.",
  "Tune a PID controller on a simulated lift.",
  "Estimate robot position from an AprilTag and a camera offset.",
  "Write an intake command that stops the roller when interrupted.",
];
const practice = {
  Java: "match",
  Commands: "action",
  Motion: "turn",
  Control: "drift",
  Electrical: "feed",
};

function StudyPlan() {
  const { p } = useCourse();
  const pre = latest(p, "pre");
  if (!pre) return null;
  return (
    <section>
      <h2>Your study plan</h2>
      <p>Start with safety. Your pre-test moves the skills that need practice earlier in the course.</p>
      <Accordion
        heading={"Pre-test · " + score(pre.answers) + "% · View skill recommendations"}
        className={styles.plan}
      >
        {skills.map((skill) => {
          const result = score(pre.answers.filter((a) => a.skill === skill));
          return (
            <div key={skill}>
              <strong>
                {skill} · {result}%
              </strong>
              <span>
                {skill === "Safety"
                  ? "Complete the safety lessons first."
                  : result >= 80
                    ? "Start coding lessons at the prediction step. These topics come last."
                    : result < 50
                      ? "Review the worked example, then practice in the lab."
                      : "Follow the full lesson sequence."}
              </span>
              {skill !== "Safety" && result < 50 && (
                <TextLink href={"/lab/" + practice[skill]}>Practice {skill}</TextLink>
              )}
            </div>
          );
        })}
      </Accordion>
    </section>
  );
}

function Summary() {
  const { p, drafts } = useCourse();
  const action = courseAction(p);
  const completed = p.lessonsCompleted.length;
  const pre = latest(p, "pre");
  return (
    <aside className={styles.summary} aria-label="Course details">
      <div className={styles.action}>
        <TextLink variant="primary" href={action.href}>
          {action.label}
        </TextLink>
      </div>
      <div className={styles.includes}>
        {completed > 0 && (
          <div>
            <small>
              {completed} of {lessons.length} lessons complete
            </small>
            <ProgressBar label="Lessons completed" value={completed} max={lessons.length} />
          </div>
        )}
        <h2>This course includes</h2>
        <ul>
          <li>
            <LessonTypeIcon type="Reading" />
            {lessons.length} lessons with a quiz each
          </li>
          <li>
            <TextLink href="/lab">
              <LessonTypeIcon type="Code" />
              {labs.length} coding labs
              <ChevronRight aria-hidden="true" size={20} strokeWidth={1.5} />
            </TextLink>
          </li>
          <li>
            <LessonTypeIcon type="Quiz" />
            {checkpoints} track checkpoints
          </li>
          <li>
            <TextLink href="/pit">
              <LessonTypeIcon type="3D" />
              Pit challenge with {slug.length} faults
              <ChevronRight aria-hidden="true" size={20} strokeWidth={1.5} />
            </TextLink>
          </li>
          <li>
            <ClipboardList size={20} strokeWidth={1.5} aria-hidden="true" />
            Pre-test and post-test
          </li>
        </ul>
        <TextLink variant="secondary" href="/test/pre">
          {drafts.pending("pre")
            ? "Resume pre-test"
            : pre
              ? "View pre-test results"
              : "Take the optional pre-test"}
        </TextLink>
        {!pre && <small>20–25 min · Get a study plan</small>}
        <p>Your progress stays in this browser. No account required.</p>
        <TextLink href="/download">
          <Download aria-hidden="true" size={20} strokeWidth={1.5} />
          Download the desktop app
        </TextLink>
      </div>
    </aside>
  );
}

export default function Course({ updated }: { updated?: string }) {
  return (
    <div className={styles.layout}>
      <div className={styles.content}>
        <div>
          <h1>Java for FRC</h1>
          <p className="lead">
            Program a FIRST Robotics Competition robot with WPILib. Write Java commands, test them in your
            browser and diagnose faults on a virtual robot.
          </p>
          <div className={styles.meta}>
            <Chip>Introductory robotics</Chip>
            <span>{lessons.length} lessons</span>
            <span>{lessonTime} of lesson time</span>
            <span>Java {versions.java}</span>
            <span>WPILib {versions.web}</span>
            {updated && <span>Updated {updated}</span>}
          </div>
        </div>
        <StudyPlan />
        <Card className={styles.objectives}>
          <h2>What you will learn</h2>
          <ul>
            {outcomes.map((goal) => (
              <li key={goal}>
                <Check size={20} strokeWidth={1.5} aria-hidden="true" />
                {goal}
              </li>
            ))}
          </ul>
        </Card>
        <section>
          <h2>Course content</h2>
          <Curriculum />
        </section>
        <section>
          <h2>Requirements</h2>
          <p>
            Basic Java from AP Computer Science A or similar practice helps. Use a browser with WebAssembly
            for Java and WebGL 2 for the 3D robot. You can work without a physical robot.
          </p>
          <p>
            Each track builds on the previous one. If you’re new to Java, try the first two lessons in{" "}
            <a href={"#" + tracks[3].slug}>Java &amp; WPILib</a> after safety.
          </p>
        </section>
        <section>
          <h2>Description</h2>
          <p>
            Start with a robot inspection, then trace how motors, wiring and sensors work together. Use a
            teaching subset of WPILib to predict outputs, change code and fix bugs. Finish by building an
            intake subsystem that handles interruptions.
          </p>
        </section>
      </div>
      <Summary />
    </div>
  );
}
