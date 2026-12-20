import { submitted } from "./course-state";
import { slug } from "../data/faults";
import { test } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { readBackup, saveNote, readNotes } from "../components/course/notes";
import {
  lessons,
  coreLessons,
  intro,
  coreMinutes,
  sections,
  optionalLessons,
  originalIds,
} from "../data/curriculum";
import { labs } from "../data/exercises";
import { forms, tests, bank } from "../data/bank";
import { steps, skills, pathFor } from "../data/types";
import {
  empty,
  eligible,
  plan,
  next,
  lessonPosition,
  completedCore,
  courseComplete,
  postReady,
  schema,
  percent,
  readProgress,
  migrate,
  key,
  legacy,
} from "../data/progress";
const text = z.string().trim().min(1);
const urls = z.array(z.url({ protocol: /^https$/ })).min(1);
const exercise = z.object({
  id: text,
  title: text,
  signature: text,
  params: z.array(text),
  starter: text,
  solution: text,
  broken: text,
  diagnostic: text,
  hints: z.array(text).min(2),
  source: urls,
  tests: z.array(z.object({ input: z.string(), expected: z.number(), hidden: z.boolean() })).min(2),
});
const lesson = z.object({
  id: text,
  title: text,
  goal: text,
  concept: text,
  annotate: text,
  mistake: text,
  track: z.int().min(0).max(3),
  system: z.int().min(0).max(5),
  skill: z.enum(skills),
  question: text,
  options: z.array(text).min(2),
  answer: z.int().nonnegative(),
  why: text,
  minutes: z.array(z.int().positive()),
  source: urls,
  exercise: exercise.optional(),
});
test("lesson files and activities satisfy the course schema", () => {
  assert.equal(lessons.length, 36);
  assert.equal(lessons.filter((l) => l.track === 3).length, 24);
  for (const l of lessons) {
    lesson.parse(l);
    assert.equal(l.minutes.length, steps(l).length);
    assert(l.options[l.answer]);
    assert(l.track === 0 || l.exercise);
  }
  const all = [
    ...labs,
    ...lessons.flatMap((l) => (l.exercise ? [l.exercise] : [])),
    ...forms.A.concat(forms.B).flatMap((item) => (item.exercise ? [item.exercise] : [])),
  ];
  assert.equal(new Set(all.map((e) => e.id)).size, 46);
  for (const ex of all) {
    exercise.parse(ex);
    assert(ex.tests.some((t) => t.hidden) && ex.tests.some((t) => !t.hidden));
    assert.notEqual(ex.solution, ex.broken);
  }
});
test("parallel forms use unique items with matched tags and difficulty", () => {
  const map = (f: typeof forms.A) => f.map((i) => [i.skill, i.bloom, i.type, i.difficulty]);
  assert.deepEqual(map(forms.A), map(forms.B));
  assert.equal(new Set(forms.A.concat(forms.B).map((i) => i.stem)).size, 24);
  const items = tests.flatMap((t) => bank(t, "A"));
  assert.equal(new Set(items.map((q) => q.id)).size, items.length);
  for (const item of items) {
    assert(lessons.some((l) => l.id === item.lesson));
    assert(item.answer && item.explanation);
    urls.parse([item.source]);
    if (item.type === "write") exercise.parse(item.exercise);
  }
  for (const form of ["A", "B"] as const) {
    const p = empty(form);
    p.history = tests.map((test) => ({
      test,
      at: 1,
      answers: bank(test, form).map((q) => ({
        item: q.id,
        skill: q.skill,
        ok: true,
        ms: 200,
        confidence: 3,
        choice: q.answer,
        attempt: 1,
      })),
    }));
    assert.deepEqual(readProgress(JSON.stringify(p)), p);
  }
});
test("migration preserves pilot records and all original mappings", () => {
  const old: Record<string, string> = {
    [legacy[0]]: '[{"passed":true,"hints":2,"attempts":4}]',
    [legacy[1]]: "0",
    [legacy[2]]: JSON.stringify({ passed: originalIds.map((_, i) => i), repairs: [0, 1] }),
  };
  const store = { getItem: (k: string) => old[k] ?? null };
  const p = migrate(store, "B");
  assert.deepEqual(p.lessonsCompleted, originalIds);
  assert.deepEqual(p.pitCleared, ["bumpers", "can"]);
  assert.equal(p.hintsUsed.match, 2);
  assert.equal(p.attempts.match, 4);
  assert.equal(completedCore(p), 10);
  assert.equal(percent(p), 45);
  assert(!eligible(p));
  p.labsPassed = labs.slice(0, 3).map((e) => e.id);
  assert(eligible(p));
  old[key] = JSON.stringify(p);
  assert.deepEqual(migrate(store, "A"), p);
});
test("invalid backups cannot pass validation", () => {
  const p = empty();
  for (const patch of [
    { version: 2 },
    { name: "a" },
    { steps: { inspection: 3 } },
    { lastVisited: "//evil" },
    { lessonsCompleted: ["nope"] },
    { labsPassed: ["match", "match"] },
    { history: [{ answers: [], at: 1, test: "pre" }] },
  ])
    assert(!schema.safeParse({ ...p, ...patch }).success);
  assert.throws(() => readProgress("{"));
  assert.equal(percent(p), 0);
});

test("progress-only and private backups validate independent lesson notes", () => {
  const progress = empty("A");
  assert.deepEqual(readBackup(JSON.stringify(progress)), { progress });
  const notes = { inspection: "Check frame height" };
  const paired = { progress, notes };
  assert.deepEqual(readBackup(JSON.stringify(paired)), paired);
  for (const invalid of [{ inspection: 5 }, { nonexistent: "text" }, null]) {
    assert.throws(() => readBackup(JSON.stringify({ progress, notes: invalid })));
  }
  assert.throws(() => readBackup(JSON.stringify({ ...paired, progress: {} })));
  let value = JSON.stringify(notes);
  const store = {
    getItem: () => value,
    setItem: (_key: string, v: string) => {
      value = v;
    },
  };
  saveNote(store, "fasteners", "Recheck the joint");
  saveNote(store, "inspection", "");
  assert.deepEqual(readNotes(store), { fasteners: "Recheck the joint" });
  value = "bad data";
  assert.throws(() => saveNote(store, "inspection", "Overwrite?"));
  assert.equal(value, "bad data");
});

test("every catalog entry appears once, and only core estimates count", () => {
  assert.deepEqual(
    sections.map((s) => s.items.length),
    [4, 5, 14, 13],
  );
  assert.equal(new Set(sections.flatMap((s) => s.items)).size, lessons.length);
  assert.equal(coreMinutes, 417);
  assert.deepEqual(
    sections.map((s) => s.minutes),
    [28, 75, 314, 429],
  );
  assert.equal(coreLessons[8].id, "subsystem");
  assert.deepEqual(lessons[0].minutes, [4, 2, 2]);
  assert.equal(pathFor(lessons[10]), "/learn/electrical/air");
  assert.equal(pathFor(lessons[28]), "/learn/java/odometry");
  for (const l of lessons.filter((l) => !l.exercise && l !== intro)) {
    assert(l.activity && l.activity !== l.annotate);
  }
});

test("old saves retain optional work without advancing the bootcamp", () => {
  const p = empty();
  p.lessonsCompleted = optionalLessons.map((l) => l.id);
  p.lastVisited = "/learn/java/fusion";
  p.steps = { fusion: 3 };
  assert.deepEqual(readProgress(JSON.stringify(p)), p);
  assert.equal(percent(p), 0);
  assert.deepEqual(plan(p), coreLessons);
  p.lessonsCompleted = coreLessons.map((l) => l.id);
  assert.equal(percent(p), 100);
  assert.deepEqual(plan(p), []);
  p.lessonsCompleted = lessons.map((l) => l.id);
  assert.equal(percent(readProgress(JSON.stringify(p))), 100);
  assert.deepEqual(
    [1, 2, 3, 4].map((n) => bank(("track-" + n) as (typeof tests)[number], "A").map((q) => q.lesson)),
    [
      ["inspection", "fasteners", "battery", "workflow", "inspection"],
      ["wheel-speed", "reduction", "intake", "lift", "wheel-speed"],
      ["power", "can", "air", "voltage", "can"],
      ["objects", "requirements", "pid", "tags", "pid"],
    ],
  );
});

test("the introduction is optional even for old saves and a full core completion", () => {
  const old = submitted();
  assert.equal(next(old).href, pathFor(coreLessons[0]));
  for (const step of [0, 1, 2]) {
    old.steps.workflow = step;
    assert.deepEqual(readProgress(JSON.stringify(old)), old);
  }
  const skip = readBackup(
    JSON.stringify({ progress: { ...old, introSkipped: true }, notes: { workflow: "Pit" } }),
  );
  assert.equal(next(skip.progress).href, pathFor(coreLessons[0]));
  assert.equal(skip.notes?.workflow, "Pit");
  assert.equal(skip.progress.lessonsCompleted.length, 0);
  assert.equal(percent(skip.progress), 0);
  old.lessonsCompleted = [intro.id];
  assert.equal(percent(old), 0);
  assert.equal(next(old).href, pathFor(coreLessons[0]));
  old.lessonsCompleted = coreLessons.map((l) => l.id);
  assert(!old.lessonsCompleted.includes(intro.id));
  assert.equal(percent(old), 100);
  assert.equal(plan(old).length, 0);
  assert.equal(next(old).href, "/lab/" + labs[0].id);
});

test("an unverified inspection bookmark does not skip the reading or erase earned steps", () => {
  const p = submitted();
  const [inspection] = coreLessons;
  assert.equal(inspection.id, "inspection");
  p.steps.inspection = 2;
  assert.deepEqual(lessonPosition(p, inspection), { step: 0, unlocked: 0, left: 8 });
  p.unlocked = { inspection: 2 };
  p.steps.inspection = 0;
  const saved = readBackup(JSON.stringify(p)).progress;
  assert.deepEqual(lessonPosition(saved, inspection), { step: 0, unlocked: 2, left: 2 });
  assert.equal(next(saved).left, 2);
  assert.throws(() => readBackup(JSON.stringify({ ...p, unlocked: { inspection: 3 } })));
  delete p.unlocked;
  p.lessonsCompleted = ["inspection"];
  assert.deepEqual(lessonPosition(p, inspection), { step: 0, unlocked: 2, left: 0 });
});

test("legacy skips, incomplete coursework and drafts do not qualify for a certificate", () => {
  const legacy = {
    ...empty(),
    skipped: true,
    lessonsCompleted: coreLessons.map((l) => l.id),
    labsPassed: labs.map((l) => l.id),
    pitCleared: slug,
  };
  const baseline = submitted(legacy);
  const done = submitted(baseline, "post");
  const earlierPost = { ...done, history: done.history.slice(1) };
  assert.equal(next(earlierPost).href, "/test/pre");
  assert(!courseComplete(earlierPost));
  assert(postReady(baseline));
  assert(!postReady({ ...baseline, lessonsCompleted: baseline.lessonsCompleted.slice(1) }));
  assert(!postReady({ ...baseline, labsPassed: baseline.labsPassed.slice(1) }));
  assert(!postReady({ ...baseline, pitCleared: slug.slice(1) }));
  assert(!courseComplete({ ...baseline, pending: { post: done.history[1].answers.slice(0, 11) } }));
  assert.equal(next(baseline).href, "/test/post");
  assert(courseComplete(readProgress(JSON.stringify(done))));
  assert.equal(next(done).href, "/progress");
});
