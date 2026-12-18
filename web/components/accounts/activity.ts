import { useEffect, useState } from "react";
import { lessons } from "@/data/curriculum";
import { pathFor } from "@/data/types";
import type { Progress } from "@/data/progress";
import { courseRows, type Dataset, type Profile } from "@/data/stats";
import { useSession } from "./Accounts";
import { configured, randomId, sessionId } from "./config";

const localKey = "rookie-pit:local-stats";
type Local = { profile: Profile; visits: number };
function localActivity(seconds: number): Local {
  const raw = localStorage.getItem(localKey);
  const data: Local = raw
    ? JSON.parse(raw)
    : {
        visits: 0,
        profile: {
          user_id: randomId(),
          role: "student",
          team_id: "",
          total_active_seconds: 0,
          last_active_at: 0,
        },
      };
  if (sessionStorage.getItem(localKey) !== sessionId()) {
    data.visits++;
    sessionStorage.setItem(localKey, sessionId());
  }
  data.profile.last_active_at = Date.now();
  data.profile.total_active_seconds += seconds;
  localStorage.setItem(localKey, JSON.stringify(data));
  return data;
}
export function localReport(p: Progress): Dataset {
  const { profile, visits } = localActivity(0);
  return { profiles: [profile], visits, ...courseRows(profile, p) };
}
export function clearLocalActivity() {
  localStorage.removeItem(localKey);
  sessionStorage.removeItem(localKey);
}

export function useActivity(path: string, ready: boolean) {
  const session = useSession();
  const [error, failed] = useState(false);
  useEffect(() => {
    if (!ready || (!session && configured)) return;
    const lessonId = lessons.find((l) => pathFor(l) === path)?.id ?? null;
    let sampled = Date.now(),
      lastInput = sampled,
      visible = !document.hidden,
      carry = 0;
    if (!session)
      try {
        localActivity(0);
      } catch {
        failed(true);
      }
    // Cap the last interval at the idle cutoff even when a background tab delays its timer.
    function collect() {
      const now = Date.now();
      if (visible) carry += Math.max(0, Math.min(now, lastInput + 60000) - sampled);
      sampled = now;
    }
    function input() {
      collect();
      lastInput = sampled;
    }
    function flush() {
      collect();
      const seconds = Math.min(60, Math.floor(carry / 1000));
      if (!seconds) return;
      carry -= seconds * 1000;
      if (session) session.activity(seconds, lessonId).catch(() => failed(true));
      else
        try {
          localActivity(seconds);
        } catch {
          failed(true);
        }
    }
    function visibility() {
      flush();
      visible = !document.hidden;
      if (visible) lastInput = sampled;
    }
    const timer = setInterval(flush, 30000);
    const events = ["keydown", "pointerdown", "scroll", "pointermove"];
    for (const e of events) window.addEventListener(e, input, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", flush);
    window.addEventListener("rookie-signout", flush);
    return () => {
      clearInterval(timer);
      for (const e of events) window.removeEventListener(e, input);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("rookie-signout", flush);
      document.removeEventListener("visibilitychange", visibility);
      flush();
    };
  }, [path, ready, session]);
  return error;
}
