import { z } from "zod";
import { bank, matches, tests, type Item, type Test } from "@/data/bank";
import { latest, type Answer, type Progress } from "@/data/progress";

const integer = z.number().int().nonnegative();
const response = z.object({
  choice: z.string(),
  confidence: integer.max(4),
  flagged: z.boolean(),
  ms: integer,
  code: z.string().optional(),
});
export const savedDraft = z.object({
  test: z.enum(tests),
  form: z.enum(["A", "B"]),
  previous: integer.optional(),
  index: integer,
  rows: z.array(response),
});
export type Draft = z.infer<typeof savedDraft>;
export type Response = z.infer<typeof response>;

export function initialDraft(p: Progress, test: Test): Draft {
  const saved = p.pending[test] ?? [];
  return {
    test,
    form: p.form,
    previous: latest(p, test)?.at,
    index: saved.length,
    rows: bank(test, p.form).map((_, i) => ({
      choice: saved[i]?.choice ?? "",
      confidence: saved[i]?.confidence ?? 0,
      flagged: false,
      ms: saved[i]?.ms ?? 0,
    })),
  };
}

export function answered(item: Item, row: Response) {
  if (!row.choice || !row.confidence) return false;
  if (row.choice === "unknown") return true;
  if (item.type === "write") return row.choice === "pass" || row.choice === "fail";
  if (item.type === "read" || item.type === "number")
    return row.choice.trim() !== "" && Number.isFinite(Number(row.choice));
  const indices = row.choice.split(",");
  if (
    new Set(indices).size !== indices.length ||
    !indices.every((i) => /^\d+$/.test(i) && Number(i) < item.options.length)
  )
    return false;
  if (item.type === "order") return indices.length === item.options.length;
  return item.type === "multi" || indices.length === 1;
}

// Drafts can have gaps. Only a complete form can enter progress v3, in bank order.
export function submitAttempt(p: Progress, draft: Draft, at: number): Progress {
  const { test, rows } = draft;
  const items = bank(test, p.form);
  if (
    p.form !== draft.form ||
    latest(p, test)?.at !== draft.previous ||
    rows.length !== items.length ||
    items.some((item, i) => !answered(item, rows[i]))
  )
    return p;
  const attempts = { ...p.attempts },
    review = { ...p.review },
    pending = { ...p.pending };
  const answers: Answer[] = items.map((item, i) => {
    const { choice, confidence, ms } = rows[i];
    const ok = matches(item, choice);
    // Earlier versions counted each submitted answer immediately. Keep that attempt number on resume.
    const attempt = p.pending[test]?.[i]?.attempt ?? (p.attempts[item.id] ?? 0) + 1;
    attempts[item.id] = attempt;
    if (!ok) review[item.lesson] = at;
    const numeric = item.type === "number" || item.type === "read";
    return {
      item: item.id,
      skill: item.skill,
      choice: numeric && choice !== "unknown" ? String(+choice) : choice,
      confidence,
      ms,
      ok,
      attempt,
    };
  });
  delete pending[test];
  return { ...p, pending, attempts, review, history: [...p.history, { test, answers, at }] };
}
