import { z } from "zod";
import { coreLessons, intro, lessons, originalIds } from "./curriculum";
import { labs } from "./exercises";
import { slug } from "./faults";
import { skills, pathFor, type Lesson } from "./types";
import { tests, bank, matches, type Test } from "./bank";
export const key = "rookie-pit:progress:3";
export const legacy = ["rp-pilot-v2", "rp-pilot-v2-last", "rookie-pit:frc-2026:v1"];
const number = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
const identifier = z.string().regex(/^[a-z0-9][a-z0-9-]{0,70}$/);
const list = (ids: string[]) =>
  z.array(z.enum(ids as [string, ...string[]])).refine((a) => new Set(a).size === a.length);
const record = z.record(identifier, number);
const response = z.strictObject({
  item: identifier,
  skill: z.enum(skills),
  ok: z.boolean(),
  confidence: z.number().int().min(1).max(4),
  ms: number,
  choice: z
    .string()
    .max(48)
    .regex(/^(?:pass|fail|unknown|-?[0-9]+(?:\.[0-9]+)?(?:e[+-]?[0-9]+)?|[0-9]+(?:,[0-9]+)+)$/),
  attempt: number,
});
export const schema = z
  .strictObject({
    version: z.literal(3),
    lessonsCompleted: list(lessons.map((l) => l.id)),
    labsPassed: list(labs.map((l) => l.id)),
    pitCleared: list(slug),
    attempts: record,
    hintsUsed: record,
    lastVisited: z
      .string()
      .regex(/^\/(?:learn|lab|pit|test)(?:\/[a-z0-9-]+){0,2}$/)
      .nullable(),
    form: z.enum(["A", "B"]),
    level: z.enum(["New to coding", "AP CSA", "Built robots before"]).nullable(),
    skipped: z.boolean(),
    introSkipped: z.boolean().optional(),
    review: z.record(identifier, number),
    assisted: z.array(identifier),
    history: z.array(
      z.strictObject({
        test: z.enum(tests),
        at: number,
        answers: z.array(response).max(16),
      }),
    ),
    pending: z.partialRecord(z.enum(tests), z.array(response).max(16)),
    steps: record,
    unlocked: record.optional(),
  })
  .superRefine((p, ctx) => {
    const fail = () => ctx.addIssue({ code: "custom", message: "Invalid course data" });
    const activities = [...lessons.map((l) => l.id), ...labs.map((e) => e.id)];
    if (
      p.assisted.some((id) => !activities.includes(id)) ||
      Object.keys(p.review).some((id) => !activities.includes(id))
    )
      fail();
    const validPaths = [
      "/learn",
      "/lab",
      "/pit",
      ...lessons.map(pathFor),
      ...labs.map((l) => "/lab/" + l.id),
      ...slug.map((x) => "/pit/" + x),
      ...tests.map((t) => "/test/" + t),
    ];
    if (p.lastVisited && !validPaths.includes(p.lastVisited)) fail();
    for (const [test, answers, finished] of [
      ...p.history.map((h) => [h.test, h.answers, true] as const),
      ...Object.entries(p.pending).map(([t, a]) => [t as Test, a, false] as const),
    ]) {
      const items = bank(test, p.form);
      if (
        !answers ||
        (finished ? answers.length !== items.length : answers.length >= items.length) ||
        answers.some(
          (a, i) =>
            items[i]?.id !== a.item || items[i]?.skill !== a.skill || matches(items[i], a.choice) !== a.ok,
        )
      )
        fail();
    }
    for (const [id, step] of [...Object.entries(p.steps), ...Object.entries(p.unlocked ?? {})]) {
      const lesson = lessons.find((l) => l.id === id);
      if (!lesson || step >= lesson.minutes.length) fail();
    }
  });
export type Progress = z.infer<typeof schema>;
export type Answer = z.infer<typeof response>;
export const empty = (form: "A" | "B" = "A"): Progress => ({
  version: 3,
  lessonsCompleted: [],
  labsPassed: [],
  pitCleared: [],
  attempts: {},
  hintsUsed: {},
  lastVisited: null,
  level: null,
  form,
  skipped: false,
  history: [],
  pending: {},
  assisted: [],
  review: {},
  steps: {},
});
export function readProgress(raw: string) {
  if (raw.length > 3000000) throw Error("The backup exceeds 3 MB.");
  return schema.parse(JSON.parse(raw));
}
// The pilot stored numeric task positions, so map them before changing the study order.
export function migrate(store: Pick<Storage, "getItem">, form: "A" | "B") {
  const saved = store.getItem(key);
  if (saved !== null) return readProgress(saved);
  const p = empty(form);
  const old = store.getItem(legacy[2]);
  if (old) {
    const data = z.object({ passed: z.array(number), repairs: z.array(number) }).parse(JSON.parse(old));
    p.lessonsCompleted = data.passed.map((i) => originalIds[i]);
    p.pitCleared = data.repairs.map((i) => slug[i]);
  }
  const pilot = JSON.parse(store.getItem(legacy[0]) || "{}");
  labs.forEach(({ id }, i) => {
    const r = pilot[i];
    if (!r) return;
    if (r.passed === true) p.labsPassed.push(id);
    p.attempts[id] = r.attempts ?? 0;
    p.hintsUsed[id] = r.hints ?? 0;
  });
  const last = store.getItem(legacy[1]);
  if (last !== null && labs[Number(last)]) p.lastVisited = "/lab/" + labs[Number(last)].id;
  return schema.parse(p);
}
export const unique = (values: string[], value: string) => [...new Set([...values, value])];
export const eligible = (p: Progress) => p.lessonsCompleted.length >= 12 && p.labsPassed.length >= 3;
// Keep access earned under the original whole-pit requirement.
export const faultLessons = ["inspection", "can", "reduction", "tags"];
export function canInspect(p: Progress, id: string, staff = false) {
  const index = slug.indexOf(id);
  return (
    index >= 0 &&
    (staff || eligible(p) || p.pitCleared.includes(id) || p.lessonsCompleted.includes(faultLessons[index]))
  );
}
export const completedCore = (p: Progress) =>
  coreLessons.filter((lesson) => p.lessonsCompleted.includes(lesson.id)).length;
export const percent = (p: Progress) => Math.round((100 * completedCore(p)) / coreLessons.length);
export const latest = (p: Progress, test: Test) =>
  p.history
    .filter((h) => h.test === test)
    .sort((a, b) => a.at - b.at)
    .at(-1);
// A saved draft or a legacy skip is not a submitted assessment. A zero score still counts.
export const needsPre = (p: Progress) => !latest(p, "pre");
export const postReady = (p: Progress) =>
  !needsPre(p) &&
  completedCore(p) === coreLessons.length &&
  p.labsPassed.length === labs.length &&
  p.pitCleared.length === slug.length;
export const courseComplete = (p: Progress) => postReady(p) && !!latest(p, "post");

export const score = (a: Answer[]) =>
  a.length ? Math.round((a.filter((x) => x.ok).length * 100) / a.length) : 0;
export function plan(p: Progress) {
  // Keep prerequisites in order. The pre-test still targets practice.
  return coreLessons.filter((lesson) => !p.lessonsCompleted.includes(lesson.id));
}
// Older saves recorded the current page, even when Try was empty. Only trust that
// inspection shortcut if the learner has already earned credit or unlocked it here.
export function lessonPosition(p: Progress, l: Lesson) {
  const saved = p.steps[l.id] ?? 0;
  const last = l.minutes.length - 1;
  const done = p.lessonsCompleted.includes(l.id);
  const legacy = l.id === "inspection" && !completedCore(p) ? 0 : saved;
  const unlocked = done ? last : (p.unlocked?.[l.id] ?? legacy);
  return {
    step: Math.min(saved, unlocked),
    unlocked,
    left: done ? 0 : l.minutes.slice(unlocked).reduce((sum, minutes) => sum + minutes, 0),
  };
}
export function next(p: Progress) {
  if (needsPre(p)) return { title: "Pre-test", href: "/test/pre", left: 22 };
  const startedIntro = !p.introSkipped && !p.lessonsCompleted.includes(intro.id) && p.steps[intro.id];
  const l = startedIntro && !completedCore(p) ? intro : plan(p)[0];
  if (l)
    return {
      title: l.title,
      href: pathFor(l),
      left: lessonPosition(p, l).left,
    };
  const lab = labs.find((l) => !p.labsPassed.includes(l.id));
  if (lab) return { title: lab.title, href: "/lab/" + lab.id, left: lab.minutes };
  return p.pitCleared.length < slug.length
    ? { title: "Pit challenge", href: "/pit", left: 12 }
    : latest(p, "post")
      ? { title: "Review results", href: "/progress", left: 5 }
      : { title: "Post-test", href: "/test/post", left: 22 };
}
export function csv(p: Progress) {
  return [
    "test,item,skill,correct,confidence,duration_ms,attempt,choice",
    ...p.history.flatMap((t) =>
      t.answers.map((a) =>
        [t.test, a.item, a.skill, +a.ok, a.confidence, a.ms, a.attempt, '"' + a.choice + '"'].join(","),
      ),
    ),
  ].join("\n");
}
