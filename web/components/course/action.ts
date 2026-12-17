import { lessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { latest, next, percent, type Progress } from "@/data/progress";
import { pathFor } from "@/data/types";

export function courseAction(p: Progress) {
  const suggested = next(p);
  if (!percent(p)) return { label: "Start course", href: suggested.href };
  if (p.pitCleared.length === slug.length && !latest(p, "post"))
    return { label: "Take post-test", href: "/test/post" };
  if (suggested.href === "/progress") return { label: "View results", href: suggested.href };

  // Only resume an unfinished activity. Completed checkpoints stay available from the course.
  const last =
    lessons.find((l) => pathFor(l) === p.lastVisited && !p.lessonsCompleted.includes(l.id)) ??
    labs.find((l) => "/lab/" + l.id === p.lastVisited && !p.labsPassed.includes(l.id));
  const item = last && p.lastVisited ? { title: last.title, href: p.lastVisited } : suggested;
  return { label: "Continue: " + item.title, href: item.href };
}
