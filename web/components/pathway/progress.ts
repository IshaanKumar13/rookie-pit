import { useEffect, useState } from "react";
import { lessons, trials } from "@/data/curriculum";

const key = "rookie-pit:frc-2026:v1";
type Progress = { passed: number[]; repairs: number[] };
const empty: Progress = { passed: [], repairs: [] };
function valid(ids: number[], length: number) {
  return (
    Array.isArray(ids) &&
    new Set(ids).size === ids.length &&
    ids.every((i) => Number.isInteger(i) && i >= 0 && i < length)
  );
}

export function useProgress() {
  const [p, set] = useState(empty);
  const [storage, status] = useState<"loading" | "ready" | "unavailable">("loading");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const saved: Progress = JSON.parse(raw);
        if (!valid(saved.passed, lessons.length) || !valid(saved.repairs, trials.length)) throw Error();
        set(saved);
      }
      status("ready");
    } catch {
      status("unavailable");
    }
  }, []);
  useEffect(() => {
    if (storage === "ready")
      try {
        localStorage.setItem(key, JSON.stringify(p));
      } catch {
        status("unavailable");
      }
  }, [p, storage]);
  function finish(type: keyof Progress, id: number) {
    set((old) => (old[type].includes(id) ? old : { ...old, [type]: [...old[type], id] }));
  }
  return {
    ...p,
    finish,
    retry: () => set((old) => ({ ...old, repairs: [] })),
    warning: storage === "unavailable",
  };
}
