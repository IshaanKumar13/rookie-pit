import type { Page } from "@playwright/test";
import { empty, key, type Progress } from "../data/progress";
import { initialDraft, submitAttempt } from "../components/assessment/attempt";

// Use the same submission path as a learner answering "I don't know" to every question.
export function submitted(p: Progress = empty(), test: "pre" | "post" = "pre") {
  const draft = initialDraft(p, test);
  for (const row of draft.rows) {
    row.choice = "unknown";
    row.confidence = 1;
  }
  return submitAttempt(p, draft, 100 + p.history.length);
}

export async function startAfterPre(page: Page) {
  await page.addInitScript(
    ([name, data]) => {
      if (!localStorage.getItem(name)) localStorage.setItem(name, data);
    },
    [key, JSON.stringify(submitted())],
  );
}

export async function saveCourse(page: Page, progress = submitted()) {
  await page.evaluate(([name, data]) => localStorage.setItem(name, data), [key, JSON.stringify(progress)]);
}
