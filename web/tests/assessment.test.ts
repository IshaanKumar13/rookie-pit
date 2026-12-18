import { test } from "node:test";
import assert from "node:assert/strict";
import { bank, tests } from "../data/bank";
import { empty, schema, csv } from "../data/progress";
import { initialDraft, submitAttempt } from "../components/assessment/attempt";

test("questions can be visited in any order without changing either form or scoring", () => {
  for (const form of ["A", "B"] as const)
    for (const test of tests) {
      const p = empty(form);
      const items = bank(test, form);
      const draft = initialDraft(p, test);
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        draft.rows[i] = {
          choice: item.type === "read" ? item.answer + ".0" : item.answer,
          confidence: 4,
          ms: 130 * i,
          flagged: i === 2,
          code: "draft only",
        };
      }
      const first = schema.parse(submitAttempt(p, draft, 10));
      const answers = first.history[0].answers;
      assert.deepEqual(
        answers.map((a) => a.item),
        items.map((i) => i.id),
      );
      assert.ok(answers.every((a) => a.ok && a.attempt === 1 && a.confidence === 4));
      assert.equal(csv(first).includes("draft only"), false);
      assert.equal(submitAttempt(first, draft, 11), first);
      const retake = initialDraft(first, test);
      retake.rows = draft.rows.map((row) => ({ ...row, choice: "unknown" }));
      const again = schema.parse(submitAttempt(first, retake, 20));
      assert.ok(again.history[1].answers.every((a) => !a.ok && a.attempt === 2));
      assert.ok(items.every((i) => again.review[i.lesson] === 20));
    }
});

test("missing confidence, a partial order or a gap cannot create an attempt", () => {
  const p = empty();
  const draft = initialDraft(p, "pre");
  draft.rows.forEach((r) => {
    r.choice = "unknown";
    r.confidence = 1;
  });
  for (const partial of [{ choice: "" }, { confidence: 0 }, { choice: "2,1,0" }]) {
    const copy = structuredClone(draft);
    Object.assign(copy.rows[6], partial);
    assert.equal(submitAttempt(p, copy, 1), p);
  }
  assert.deepEqual(p, empty());
});

test("a suspended v3 test keeps its original attempts when completed", () => {
  const p = empty();
  const item = bank("pre", p.form)[0];
  p.pending.pre = [
    { item: item.id, skill: item.skill, confidence: 2, ms: 23, attempt: 1, ok: true, choice: item.answer },
  ];
  p.attempts[item.id] = 1;
  const draft = initialDraft(schema.parse(p), "pre");
  assert.equal(draft.index, 1);
  draft.rows.slice(1).forEach((r) => {
    r.choice = "unknown";
    r.confidence = 1;
  });
  const done = schema.parse(submitAttempt(p, draft, 9));
  assert.deepEqual(done.history[0].answers[0], p.pending.pre[0]);
  assert.equal(done.attempts[item.id], 1);
  assert.equal(done.pending.pre, undefined);
});
