"use client";

import { useState } from "react";
import { useCourse } from "@/components/Shell";
import { Banner, Breadcrumb, Button, Chip, ProgressBar, Table, TextLink } from "@/components/ui/Primitives";
import { StatusIcon } from "@/components/ui/Icon";
import { next } from "@/data/progress";
import { labs } from "@/data/exercises";
import styles from "./Index.module.css";

const filters = ["All", ...new Set(labs.map((lab) => lab.skill))];

export default function Lab() {
  const { p } = useCourse();
  const suggested = next(p);
  const [skill, filter] = useState("All");
  const completed = labs.filter((lab) => p.labsPassed.includes(lab.id)).length;
  // Keep the original lab numbers when a skill filter narrows the list.
  const rows = labs
    .map((lab, index) => ({ lab, number: index + 1 }))
    .filter(({ lab }) => skill === "All" || lab.skill === skill);

  return (
    <>
      <Breadcrumb items={[{ label: "Course", href: "/learn" }]} current="Coding lab" />
      <div className={styles.heading}>
        <div>
          <h1>Coding lab</h1>
          <p className="lead">Write Java, run test cases and compare your output with the expected result.</p>
          <div className="row resource-links">
            <TextLink href="/explorer">Robot explorer</TextLink>
            <TextLink href="/pit">Pit challenge</TextLink>
          </div>
        </div>
        <div className={styles.progress}>
          <strong>
            {completed} of {labs.length} passed
          </strong>
          <ProgressBar label="Labs passed" value={completed} max={labs.length} />
        </div>
      </div>
      {completed === labs.length && (
        <Banner tone="success">
          All {labs.length} labs passed. <TextLink href={suggested.href}>{suggested.title}</TextLink>
        </Banner>
      )}
      <div className={styles.filters}>
        <div className="row" role="group" aria-label="Filter by skill">
          {filters.map((label) => (
            <Button key={label} aria-pressed={skill === label} onClick={() => filter(label)}>
              {label}
            </Button>
          ))}
        </div>
        <small role="status">
          {rows.length} {rows.length === 1 ? "lab" : "labs"}
        </small>
      </div>
      <Table className={styles.index} aria-label="Java labs">
        <thead>
          <tr>
            <th scope="col" aria-label="Number">
              #
            </th>
            <th scope="col">Challenge</th>
            <th scope="col">Skill</th>
            <th scope="col">Difficulty</th>
            <th scope="col">Est. time</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ lab, number }) => {
            const { id } = lab;
            const state = p.labsPassed.includes(id)
              ? "Complete"
              : p.attempts[id] || p.hintsUsed[id]
                ? "In progress"
                : "Not started";
            return (
              <tr key={id}>
                <td className={styles.number}>{number}</td>
                <th scope="row">
                  <TextLink href={"/lab/" + id} prefetch={false}>
                    {lab.title}
                  </TextLink>
                </th>
                <td>{lab.skill}</td>
                <td>
                  <Chip>{lab.difficulty}</Chip>
                </td>
                <td>{lab.minutes} min</td>
                <td>
                  <StatusIcon state={state} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <small>Estimates include reading the problem, writing your solution and testing it.</small>
    </>
  );
}
