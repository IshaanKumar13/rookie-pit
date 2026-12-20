import { sections, intro, coreLessons, lessons } from "./curriculum";
import { labs } from "./exercises";
import { slug } from "./faults";
import type { Progress } from "./progress";
import { pathFor, skills } from "./types";

export type Account = { user_id: string; team_id: string; role: "student" | "supervisor" | "admin" };
export type Profile = Account & { last_active_at: number; total_active_seconds: number };
type Scores = Record<string, { correct: number; total: number }>;
type Exam = {
  exam_type: "pre" | "post";
  form_id: "A" | "B";
  score_pct: number;
  raw_score: number;
  total_items: number;
  submitted_at: number;
  avg_confidence: number | null;
  skill_scores: Scores;
};
type Own<T> = T & Pick<Account, "user_id" | "team_id">;
export type Dataset = {
  profiles: Profile[];
  visits: number;
  lesson_progress: Own<{ lesson_id: string; status: string }>[];
  lab_progress: Own<{ lab_id: string; passed: boolean; attempts: number }>[];
  pit_faults: Own<{ fault_id: string; resolved: boolean }>[];
  exam_attempts: Own<Exam>[];
};
export const tracks = sections.map((s) => ({ label: s.label, ids: s.counted.map((l) => l.id) }));
export const totals = {
  core: coreLessons.length,
  optional: tracks[3].ids.length,
  labs: labs.length,
  faults: slug.length,
};

function average(values: (number | null)[]) {
  const numbers = values.filter((n): n is number => n !== null && Number.isFinite(n));
  return numbers.length ? numbers.reduce((a, b) => a + b, 0) / numbers.length : null;
}

// These are paired measures. A zero pre-test still counts toward the point difference.
export function gains(pre: number | null, post: number | null) {
  const delta = pre !== null && post !== null ? post - pre : null;
  return {
    delta,
    improvement: delta !== null && pre !== null && pre > 0 ? (delta / pre) * 100 : null,
    gain: delta !== null && pre !== null && pre < 100 ? delta / (100 - pre) : null,
  };
}

function exams(p: Progress) {
  const result: Exam[] = [];
  for (const { test, at, answers } of p.history) {
    if ((test !== "pre" && test !== "post") || !answers.length) continue;
    const skill_scores: Scores = {};
    let raw_score = 0;
    for (const a of answers) {
      const skill = (skill_scores[a.skill] ??= { correct: 0, total: 0 });
      skill.total++;
      if (a.ok) {
        skill.correct++;
        raw_score++;
      }
    }
    result.push({
      exam_type: test,
      form_id: test === "pre" ? p.form : p.form === "A" ? "B" : "A",
      score_pct: (100 * raw_score) / answers.length,
      raw_score,
      total_items: answers.length,
      avg_confidence: average(answers.map((a) => a.confidence)),
      skill_scores,
      submitted_at: at,
    });
  }
  return result;
}

// Derive reports from the same validated save as the course. Never include draft text or notes.
export function courseRows(account: Account, p: Progress) {
  const owner = { user_id: account.user_id, team_id: account.team_id };
  return {
    lesson_progress: lessons
      .filter(
        (l) =>
          p.lessonsCompleted.includes(l.id) ||
          l.id in p.steps ||
          p.lastVisited === pathFor(l) ||
          (l === intro && p.introSkipped),
      )
      .map((l) => {
        const track = tracks.findIndex((t) => t.ids.includes(l.id));
        return {
          ...owner,
          lesson_id: l.id,
          track_id: track < 0 ? "intro" : track === 3 ? "optional" : "track-" + (track + 1),
          is_optional: track < 0 || track === 3,
          status: p.lessonsCompleted.includes(l.id)
            ? "completed"
            : l === intro && p.introSkipped
              ? "skipped"
              : "started",
        };
      }),
    lab_progress: labs
      .filter((l) => p.labsPassed.includes(l.id) || p.attempts[l.id] || p.lastVisited === "/lab/" + l.id)
      .map((l) => ({
        ...owner,
        lab_id: l.id,
        passed: p.labsPassed.includes(l.id),
        attempts: p.attempts[l.id] ?? 0,
      })),
    pit_faults: slug
      .filter((id) => p.pitCleared.includes(id) || p.attempts["pit-" + id] || p.lastVisited === "/pit/" + id)
      .map((id) => ({ ...owner, fault_id: id, resolved: p.pitCleared.includes(id) })),
    exam_attempts: exams(p).map((exam) => ({ ...owner, ...exam })),
  };
}

export function learnerRows(data: Dataset) {
  const byId = new Map(
    data.profiles.map((profile) => [
      profile.user_id,
      {
        profile,
        done: new Set<string>(),
        passed: new Set<string>(),
        resolved: new Set<string>(),
        latest: {} as Partial<Record<"pre" | "post", Exam>>,
      },
    ]),
  );
  for (const l of data.lesson_progress)
    if (l.status === "completed") byId.get(l.user_id)?.done.add(l.lesson_id);
  for (const l of data.lab_progress)
    if (l.passed && labs.some((x) => x.id === l.lab_id)) byId.get(l.user_id)?.passed.add(l.lab_id);
  for (const f of data.pit_faults)
    if (f.resolved && slug.includes(f.fault_id)) byId.get(f.user_id)?.resolved.add(f.fault_id);
  for (const e of data.exam_attempts) {
    const latest = byId.get(e.user_id)?.latest;
    if (latest && e.submitted_at > (latest[e.exam_type]?.submitted_at ?? -1)) latest[e.exam_type] = e;
  }
  return Array.from(byId.values(), ({ profile, done, passed, resolved, latest }) => {
    const counts = tracks.map((t) => t.ids.filter((id) => done.has(id)).length);
    const pre = latest.pre?.score_pct ?? null,
      post = latest.post?.score_pct ?? null;
    return {
      ...profile,
      core: counts[0] + counts[1] + counts[2],
      optional: counts[3],
      labs: passed.size,
      faults: resolved.size,
      tracks: counts.map((n, i) => (100 * n) / tracks[i].ids.length),
      pre,
      post,
      preForm: latest.pre?.form_id,
      postForm: latest.post?.form_id,
      ...gains(pre, post),
      latest,
    };
  });
}

export type Learner = ReturnType<typeof learnerRows>[number];

export function summarize(rows: Learner[], now = Date.now()) {
  const active = rows.filter((r) => r.last_active_at > 0 && r.last_active_at >= now - 7 * 86400000);
  const mean = (read: (r: Learner) => number | null) => average(rows.map(read));
  const missed = skills
    .map((name) => {
      let count = 0;
      for (const row of rows)
        for (const exam of Object.values(row.latest)) {
          const skill = exam.skill_scores?.[name];
          if (skill) count += skill.total - skill.correct;
        }
      return { name, count };
    })
    .sort((a, b) => b.count - a.count)[0];
  return {
    users: rows.length,
    active: active.length,
    teams: new Set(active.map((r) => r.team_id)).size,
    core: mean((r) => (100 * r.core) / totals.core),
    finishers: rows.filter((r) => r.core === totals.core).length,
    labs: mean((r) => r.labs),
    faults: mean((r) => r.faults),
    pre: mean((r) => r.pre),
    post: mean((r) => r.post),
    delta: mean((r) => r.delta),
    improvement: mean((r) => r.improvement),
    gain: mean((r) => r.gain),
    tracks: tracks.map((_, i) => mean((r) => r.tracks[i])),
    seconds: mean((r) => r.total_active_seconds),
    missed: missed.count ? missed : null,
  };
}

export function activeTime(seconds: number | null) {
  if (seconds === null) return "—";
  return Math.floor(seconds / 3600) + "h " + Math.floor((seconds % 3600) / 60) + "m";
}
