"use client";
import { Breadcrumb, Table, TextLink, Skeleton } from "@/components/ui/Primitives";
import { useState, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Tabs } from "@/components/ui/Controls";
import { StatusIcon } from "@/components/ui/Icon";
import styles from "./Lab.module.css";
import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { pathFor } from "@/data/types";
import { unique } from "@/data/progress";
import { GlossaryLinks, useCourse } from "../Shell";
const Java = dynamic(() => import("./Java"), {
  ssr: false,
  loading: () => <Skeleton label="Loading editor" />,
});
function Split({ children }: { children: ReactNode[] }) {
  const [pos, set] = useState(43),
    box = useRef<HTMLDivElement>(null);
  function move(n: number) {
    set(Math.max(30, Math.min(70, n)));
  }
  return (
    <div
      className={"split " + styles.split}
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
            move(
              Math.round(((e.clientX - rect.left - e.currentTarget.offsetWidth / 2) * 100) / rect.width),
            );
          }
        }}
        onKeyDown={(e) => {
          if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
          e.preventDefault();
          if (e.key === "Home") move(30);
          if (e.key === "End") move(70);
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
      <div className={styles.heading}>
        <h1>{ex.title}</h1>
        <small>
          {ex.skill} · About 12 min{p.assisted.includes(id) && " · Assisted"}
        </small>
      </div>
      {passed && (
        <section className={styles.passed}>
          <strong>
            <StatusIcon state="Complete" />
            Passed
          </strong>
          <span>{ex.diagnostic}</span>
          {labs[i + 1] ? (
            <TextLink variant="secondary" href={"/lab/" + labs[i + 1].id}>
              Next · {labs[i + 1].title}
            </TextLink>
          ) : (
            <TextLink variant="secondary" href="/lab">
              View lab summary
            </TextLink>
          )}
        </section>
      )}
      <Java
        key={id}
        ex={ex}
        onResult={(ok) => {
          if (ok) update((p) => ({ ...p, labsPassed: unique(p.labsPassed, id) }));
        }}
        renderLab={({ method, hints, solution, editor }) => (
          <Split>
            <Tabs
              label="Challenge guide"
              tabs={[
                {
                  label: "Description",
                  panel: (
                    <>
                      <p className="lead">{ex.goal}</p>
                      <h2>Method</h2>
                      {method}
                      <h2>Examples</h2>
                      <Table aria-label="Example calls">
                        <thead>
                          <tr>
                            <th scope="col">Method call</th>
                            <th scope="col">Return value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ex.tests
                            .filter((t) => !t.hidden)
                            .map((t) => (
                              <tr key={t.input}>
                                <td>
                                  <code>solve({t.input})</code>
                                </td>
                                <td>
                                  <code>{t.expected}</code>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </Table>
                      <small>
                        Keep the method signature. Replace the starter return value, then run the tests in
                        your browser.
                      </small>
                    </>
                  ),
                },
                { label: "Hints", panel: hints },
                {
                  label: "Related lesson",
                  panel: (
                    <>
                      <h2>{related.title}</h2>
                      <p>{related.goal}</p>
                      <TextLink href={pathFor(related)} variant="secondary">
                        Open lesson
                      </TextLink>
                      <h2>Resources</h2>
                      <div className={styles.resources}>
                        <a href={ex.source[0]}>Java reference</a>
                        <TextLink href="/download">Download desktop exercises</TextLink>
                        <GlossaryLinks text={ex.goal} />
                      </div>
                    </>
                  ),
                },
                { label: "Solution", panel: solution },
              ]}
            />
            {editor}
          </Split>
        )}
      />
    </>
  );
}
