import { coreLessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { needsPre, next, percent, type Progress } from "@/data/progress";
import { pathFor } from "@/data/types";

export function courseAction(p: Progress, pending?: (test: "pre" | "post") => boolean) {
  const suggested = next(p);
  const starting = percent(p) === 0;
  if (needsPre(p))
    return { label: pending?.("pre") ? "Resume pre-test" : "Start pre-test", href: "/test/pre" };
  if (suggested.href === "/test/post")
    return { label: pending?.("post") ? "Resume post-test" : "Take post-test", href: "/test/post" };
  if (suggested.href === "/progress") return { label: "View results", href: suggested.href };

  // Only resume an unfinished activity. Completed checkpoints stay available from the course.
  const last =
    coreLessons.find((l) => pathFor(l) === p.lastVisited && !p.lessonsCompleted.includes(l.id)) ??
    labs.find((l) => "/lab/" + l.id === p.lastVisited && !p.labsPassed.includes(l.id));
  const item = last && p.lastVisited ? { title: last.title, href: p.lastVisited } : suggested;
  return { label: starting ? "Start learning" : "Resume", href: item.href, title: item.title };
}
