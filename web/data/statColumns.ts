import { activeTime, totals, type Learner } from "./stats";

export const number = (n: number | null, digits = 1) =>
  n === null ? "—" : String(Number(n.toFixed(digits)));
export const percent = (n: number | null) => (n === null ? "—" : number(n) + "%");
export const ratio = (n: number | null, total: number) => (n === null ? "—" : number(n) + " / " + total);
type Column = {
  label: string;
  value: (r: Learner) => number | string | null;
  display: (r: Learner) => string;
};

export const columns: Column[] = [
  { label: "Internal ID", value: (r) => r.user_id, display: (r) => r.user_id.slice(0, 8) },
  { label: "Team ID", value: (r) => r.team_id, display: (r) => r.team_id || "—" },
  { label: "Role", value: (r) => r.role, display: (r) => r.role },
  ...(["core", "optional", "labs", "faults"] as const).map((key, i) => ({
    label: ["Core", "Optional", "Labs", "Pit faults"][i],
    value: (r: Learner) => r[key],
    display: (r: Learner) => ratio(r[key], totals[key]),
  })),
  ...[0, 1, 2].map((i) => ({
    label: "Track " + (i + 1),
    value: (r: Learner) => r.tracks[i],
    display: (r: Learner) => percent(r.tracks[i]),
  })),
  {
    label: "Pre · form",
    value: (r) => r.pre,
    display: (r) => (r.preForm ? percent(r.pre) + " · " + r.preForm : "—"),
  },
  {
    label: "Post · form",
    value: (r) => r.post,
    display: (r) => (r.postForm ? percent(r.post) + " · " + r.postForm : "—"),
  },
  { label: "Point delta", value: (r) => r.delta, display: (r) => number(r.delta) },
  { label: "Improvement", value: (r) => r.improvement, display: (r) => percent(r.improvement) },
  { label: "Normalized gain", value: (r) => r.gain, display: (r) => number(r.gain, 3) },
  {
    label: "Active time",
    value: (r) => r.total_active_seconds,
    display: (r) => activeTime(r.total_active_seconds),
  },
  {
    label: "Last active",
    value: (r) => r.last_active_at,
    display: (r) => (r.last_active_at ? new Date(r.last_active_at).toLocaleString() : "—"),
  },
];

export function selectRows(rows: Learner[], search: string, index: number, desc: boolean) {
  const term = search.trim().toLowerCase();
  return rows
    .filter((row) => [row.user_id, row.team_id, row.role].some((s) => s.toLowerCase().includes(term)))
    .sort((a, b) => {
      const x = columns[index].value(a),
        y = columns[index].value(b);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      const result =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), "en", { numeric: true });
      return desc ? -result : result;
    });
}

// Export only the displayed metrics, with full IDs and machine-readable numbers for analysis.
export function reportCsv(rows: Learner[]) {
  const keys = [
    "user_id",
    "team_id",
    "role",
    "core",
    "optional",
    "labs",
    "pit_faults",
    "track_1_pct",
    "track_2_pct",
    "track_3_pct",
    "pre_pct",
    "pre_form",
    "post_pct",
    "post_form",
    "point_delta",
    "improvement_pct",
    "normalized_gain",
    "active_seconds",
    "last_active_utc",
  ];
  const values = rows.map((r) => [
    r.user_id,
    r.team_id,
    r.role,
    r.core,
    r.optional,
    r.labs,
    r.faults,
    ...r.tracks.slice(0, 3),
    r.pre,
    r.preForm,
    r.post,
    r.postForm,
    r.delta,
    r.improvement,
    r.gain,
    r.total_active_seconds,
    r.last_active_at ? new Date(r.last_active_at).toISOString() : "",
  ]);
  return [keys, ...values]
    .map((line) =>
      line
        .map((value) => {
          const text = String(value ?? "").replaceAll('"', '""');
          const prefix = typeof value === "string" && /^[=+@-]/.test(text) ? "'" : "";
          return '"' + prefix + text + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
