import { test } from "node:test";
import assert from "node:assert/strict";
import { empty, type Progress } from "../data/progress";
import { bank } from "../data/bank";
import { initialDraft, submitAttempt } from "../components/assessment/attempt";
import {
  activeTime,
  courseRows,
  gains,
  learnerRows,
  summarize,
  tracks,
  totals,
  type Dataset,
  type Profile,
} from "../data/stats";
import { selectRows, reportCsv } from "../data/statColumns";
import { lessons, intro } from "../data/curriculum";
import { labs } from "../data/exercises";
import { slug } from "../data/faults";

test("point changes, improvement and normalized gain have distinct denominators", () => {
  assert.deepEqual(gains(0, 50), { delta: 50, improvement: null, gain: 0.5 });
  assert.deepEqual(gains(100, 90), { delta: -10, improvement: -10, gain: null });
  assert.deepEqual(gains(75, 50), { delta: -25, improvement: (-25 / 75) * 100, gain: -1 });
  for (const values of [
    [0, null],
    [null, 50],
    [null, null],
  ] as const) {
    assert.deepEqual(gains(values[0], values[1]), { delta: null, improvement: null, gain: null });
  }
});
test("empty groups have zero counts and missing averages", () => {
  const stats = summarize([]);
  assert.deepEqual(stats, {
    users: 0,
    active: 0,
    teams: 0,
    core: null,
    finishers: 0,
    labs: null,
    faults: null,
    pre: null,
    post: null,
    delta: null,
    improvement: null,
    gain: null,
    tracks: [null, null, null, null],
    seconds: null,
    missed: null,
  });
  assert.equal(activeTime(null), "—");
  assert.equal(activeTime(7199), "1h 59m");
  assert.equal(activeTime(0), "0h 0m");
});

function attempt(p: Progress, test: "pre" | "post", correct: number) {
  const draft = initialDraft(p, test);
  bank(test, p.form).forEach((item, i) => {
    draft.rows[i] = {
      choice: i < correct ? item.answer : "unknown",
      confidence: 2,
      flagged: false,
      ms: 120,
      code: "unsubmitted text",
    };
  });
  return submitAttempt(p, draft, p.history.length + 1);
}
const now = Date.now();
const a: Profile = {
  user_id: "user-a",
  team_id: "154",
  role: "student",
  last_active_at: now,
  total_active_seconds: 3723,
};
const b: Profile = {
  ...a,
  team_id: "6324",
  user_id: "user-b",
  last_active_at: now - 8 * 86400000,
  total_active_seconds: 1,
};
const c: Profile = {
  ...a,
  user_id: "user-c",
  role: "supervisor",
  last_active_at: now - 7 * 86400000,
  total_active_seconds: 0,
};
function dataset(): Dataset {
  const p = attempt(attempt(attempt(empty(), "pre", 12), "pre", 0), "post", 6);
  p.lessonsCompleted = lessons.map((l) => l.id);
  p.labsPassed = labs.map((l) => l.id);
  p.pitCleared = slug;
  p.attempts[labs[0].id] = 3;
  const first = courseRows(a, p);
  const second = courseRows(b, attempt(attempt(empty("B"), "pre", 12), "post", 9));
  const third = courseRows(c, attempt({ ...empty(), introSkipped: true }, "pre", 6));
  return {
    profiles: [a, b, c],
    visits: 7,
    lesson_progress: [...first.lesson_progress, ...third.lesson_progress],
    lab_progress: first.lab_progress,
    pit_faults: first.pit_faults,
    exam_attempts: [...first.exam_attempts.reverse(), ...second.exam_attempts, ...third.exam_attempts],
  };
}
test("aggregate real course IDs and latest exam pairs once per account", () => {
  const data = dataset(),
    rows = learnerRows(data);
  assert.deepEqual(totals, { core: 22, optional: 13, labs: 12, faults: 4 });
  assert.deepEqual(
    tracks.map((t) => t.ids.length),
    [3, 5, 14, 13],
  );
  assert.equal(data.lesson_progress.at(-1)?.lesson_id, intro.id);
  assert.equal(data.lesson_progress.at(-1)?.status, "skipped");
  assert.equal(data.lab_progress[0].attempts, 3);
  assert.equal(rows[2].optional, 0);
  assert.equal(rows[0].core, 22);
  assert.equal(rows[0].optional, 13);
  assert.equal(rows[0].preForm, "A");
  assert.equal(rows[0].postForm, "B");
  assert.equal(rows[1].preForm, "B");
  assert.equal(rows[1].postForm, "A");
  assert.equal(rows[0].latest.post?.avg_confidence, 2);
  assert.equal(rows[0].latest.post?.raw_score, 6);
  assert.equal(rows[2].post, null);
  const s = summarize(rows, now);
  assert.deepEqual([s.users, s.active, s.teams, s.finishers], [3, 2, 1, 1]);
  assert.deepEqual([s.pre, s.post, s.delta, s.improvement, s.gain], [50, 62.5, 12.5, -25, 0.5]);
  assert.deepEqual([s.core, s.labs, s.faults, s.seconds], [100 / 3, 4, 4 / 3, 3724 / 3]);
  assert.deepEqual(s.tracks, [100 / 3, 100 / 3, 100 / 3, 100 / 3]);
  assert.ok(s.missed && s.missed.count > 0);
  assert.equal(JSON.stringify(data).includes("unsubmitted text"), false);
});
test("search and CSV keep only matching accounts in the selected order", () => {
  const rows = learnerRows(dataset());
  const view = selectRows(rows, "154", 0, true);
  const csv = reportCsv(view);
  assert.deepEqual(
    view.map((r) => r.user_id),
    ["user-c", "user-a"],
  );
  assert.ok(csv.indexOf("user-c") < csv.indexOf("user-a"));
  assert.doesNotMatch(csv, /user-b|@|email|password|code_hash|NaN|Infinity/);
  assert.equal(selectRows(rows, "SUPERVISOR", 0, false).length, 1);
  assert.deepEqual(
    selectRows(rows, "", 11, true).map((r) => r.post),
    [75, 50, null],
  );
  assert.equal(reportCsv([]).split("\r\n").length, 1);
});
