"use client";
import Link from "next/link";
import { LessonLink, useCourse } from "@/components/Shell";

import { lessons } from "@/data/curriculum";
import { latest, next, score } from "@/data/progress";
import { tracks, total, skills } from "@/data/types";
export default function Course() {
  const { p } = useCourse(),
    n = next(p),
    pre = latest(p, "pre");
  return (
    <div className="medium">
      <div className="between">
        <h1>Course</h1>
        <Link href="/lab">Coding lab →</Link>
      </div>
      <div className="sheet">
        <h2>{pre ? "Your study plan" : "Start here"}</h2>
        {pre ? (
          skills.map((s) => {
            const value = score(pre.answers.filter((a) => a.skill === s));
            return (
              <p key={s}>
                <b>
                  {s} · {value}%
                </b>{" "}
                {s === "Safety"
                  ? "Always complete safety first."
                  : value >= 80
                    ? "Skip the read step and start with prediction. These lessons come last."
                    : value < 50
                      ? "Review the worked example first. Repeat the topic in the lab."
                      : "Follow the full sequence."}
                {s !== "Safety" && value < 50 && (
                  <Link
                    href={
                      "/lab/" +
                      (
                        {
                          Java: "match",
                          Commands: "action",
                          Motion: "turn",
                          Control: "drift",
                          Electrical: "feed",
                        } as const
                      )[s]
                    }
                  >
                    {" "}
                    Extra practice →
                  </Link>
                )}
              </p>
            );
          })
        ) : (
          <p>
            <Link href="/test/pre">Pre-test · 20–25 min</Link> identifies skills to practice. New to Java?
            Start the Java bridge after safety.
          </p>
        )}
        <Link className="btn primary" href={n.href}>
          Continue · {n.title}
        </Link>
      </div>
      {tracks.map((t, i) => {
        const ls = lessons.filter((l) => l.track === i);
        return (
          <section key={t.slug} className="sheet" id={t.slug}>
            <small>
              Track {i + 1} · {ls.reduce((n, l) => n + total(l), 0)} min ·{" "}
              {i ? "Recommended first — " + tracks[i - 1].title : "No prerequisites"}
            </small>
            <h2>{t.title}</h2>
            {ls.map((l) => (
              <LessonLink id={l.id} key={l.id} />
            ))}
            <Link href={"/test/track-" + (i + 1)}>Track {i + 1} checkpoint · 5 questions →</Link>
          </section>
        );
      })}
      <Link href="/pit">Pit challenge →</Link>
    </div>
  );
}
