"use client";
import { Breadcrumb, Accordion } from "@/components/ui/Primitives";
import { useState, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { pathFor } from "@/data/types";
import { unique } from "@/data/progress";
import { Terms, useCourse } from "../Shell";
const Java = dynamic(() => import("./Java"), { ssr: false, loading: () => <p>Loading editor…</p> });
function Split({ children }: { children: ReactNode[] }) {
  const [pos, set] = useState(47),
    box = useRef<HTMLDivElement>(null);
  function move(n: number) {
    set(Math.max(30, Math.min(70, n)));
  }
  return (
    <div
      className="split"
      ref={box}
      style={{ gridTemplateColumns: pos + "% var(--control) minmax(0, 1fr)" }}
    >
      <article>{children[0]}</article>
      <div
        role="separator"
        tabIndex={0}
        aria-label="Resize panes"
        aria-orientation="vertical"
        aria-valuemin={30}
        aria-valuemax={70}
        aria-valuenow={pos}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const rect = box.current!.getBoundingClientRect();
            move(Math.round(((e.clientX - rect.left) * 100) / rect.width));
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(pos + 5);
          if (e.key === "ArrowLeft") move(pos - 5);
        }}
      />
      <section className="work">{children[1]}</section>
    </div>
  );
}
export function Lab({ id }: { id: string }) {
  const { p, update } = useCourse(),
    i = labs.findIndex((l) => l.id === id),
    ex = labs[i],
    passed = p.labsPassed.includes(id);
  const related = lessons.find(
    (l) =>
      l.id ===
      [
        "wheel-speed",
        "wheel-speed",
        "bang",
        "wheel-speed",
        "sampling",
        "odometry",
        "intake",
        "subsystem",
        "lifecycle",
        "bang",
        "groups",
        "chooser",
      ][i],
  )!;
  return (
    <>
      <Breadcrumb items={[{ label: "Coding lab", href: "/lab" }]} current={"Challenge " + (i + 1)} />
      <Split>
        <>
          <h1>{ex.title}</h1>
          <p>
            <Terms text={ex.goal} />
          </p>
          <small>About 12 min · {ex.skill}</small>
          {passed && (
            <section className="note">
              <h2>Passed</h2>
              <p>{ex.diagnostic}</p>
              {labs[i + 1] ? (
                <Link className="btn primary" href={"/lab/" + labs[i + 1].id}>
                  Next · {labs[i + 1].title}
                </Link>
              ) : (
                <Link href="/lab">View lab summary</Link>
              )}
            </section>
          )}
          <Accordion heading="Related lesson and downloads">
            <Link href={pathFor(related)}>{related.title}</Link>
            <p>
              <a href={ex.source[0]}>Java reference</a>
            </p>
            <Link href="/download">Download desktop exercises</Link>
          </Accordion>
        </>
        <Java
          key={id}
          ex={ex}
          onResult={(ok) => {
            if (ok) update((p) => ({ ...p, labsPassed: unique(p.labsPassed, id) }));
          }}
        />
      </Split>
    </>
  );
}
