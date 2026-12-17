"use client";
import Link from "next/link";
import { useCourse } from "@/components/Shell";
import { labs } from "@/data/exercises";
export default function Lab() {
  const { p } = useCourse();
  return (
    <div className="medium">
      <Link href="/learn">Course</Link>
      <h1>Coding lab</h1>
      <p>Write Java, run test cases and compare the output. Allow about 12 minutes per challenge.</p>
      {labs.every((e) => p.labsPassed.includes(e.id)) && (
        <div className="note">
          All 12 passed. You practiced controlling motion, reading sensors and stopping safely.{" "}
          <Link href="/pit">Try the pit challenge</Link>
        </div>
      )}
      <section className="sheet">
        {labs.map((l, i) => (
          <Link key={l.id} className="line" href={"/lab/" + l.id}>
            <span>
              {i + 1}. {l.title}
            </span>
            <small>{p.labsPassed.includes(l.id) ? "✓ Passed" : l.skill}</small>
          </Link>
        ))}
      </section>
    </div>
  );
}
