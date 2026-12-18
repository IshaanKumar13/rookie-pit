import { coreLessons } from "@/data/curriculum";
import { labs } from "@/data/exercises";
import { slug } from "@/data/faults";
import { latest, next, percent, type Progress } from "@/data/progress";
import { pathFor } from "@/data/types";

// An unfinished step or lab attempt can exist before the first completed activity.
export const hasActivity = (p: Progress) =>
  !!p.introSkipped ||
  p.lessonsCompleted.length > 0 ||
  p.labsPassed.length > 0 ||
  p.pitCleared.length > 0 ||
  !!p.lastVisited?.startsWith("/lab/") ||
  Object.values(p.steps).some(Boolean) ||
  Object.values(p.attempts).some(Boolean);

export function courseAction(p: Progress) {
  const suggested = next(p);
  const starting = percent(p) === 0;
  if (!starting && p.pitCleared.length === slug.length && !latest(p, "post"))
    return { label: "Take post-test", href: "/test/post" };
  if (suggested.href === "/progress") return { label: "View results", href: suggested.href };

  // Only resume an unfinished activity. Completed checkpoints stay available from the course.
  const last =
    coreLessons.find((l) => pathFor(l) === p.lastVisited && !p.lessonsCompleted.includes(l.id)) ??
    labs.find((l) => "/lab/" + l.id === p.lastVisited && !p.labsPassed.includes(l.id));
  const item = last && p.lastVisited ? { title: last.title, href: p.lastVisited } : suggested;
  return { label: starting ? "Start learning" : "Resume", href: item.href, title: item.title };
}
