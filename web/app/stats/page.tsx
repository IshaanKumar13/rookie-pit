"use client";
import { Fragment, useState, useEffect, useMemo } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown, Download, RefreshCw } from "lucide-react";
import { useCourse } from "@/components/Shell";
import { useSession } from "@/components/accounts/Accounts";
import { localReport } from "@/components/accounts/activity";
import { Button, Breadcrumb, TextLink, ProgressBar } from "@/components/ui/Primitives";
import { activeTime, learnerRows, summarize, totals, tracks, type Dataset, type Learner } from "@/data/stats";
import { columns, selectRows, reportCsv, percent, number, ratio } from "@/data/statColumns";
import styles from "./Stats.module.css";

function Metrics({ items }: { items: [string, string | number][] }) {
  return (
    <dl className={styles.metrics}>
      {items.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
function Results({ data, admin }: { data: Dataset; admin: boolean }) {
  const session = useSession();
  const [staff, includeStaff] = useState(false);
  const rows = useMemo(
    () => learnerRows(data).filter((row) => staff || row.role === "student"),
    [data, staff],
  );
  const s = summarize(rows);
  return (
    <>
      {session && (
        <div className={styles.scope}>
          <label>
            <input type="checkbox" checked={staff} onChange={(e) => includeStaff(e.target.checked)} /> Include
            supervisors and admins
          </label>
          <small>{staff ? "All roles" : "Students only"} · Visit counts include all sessions in scope.</small>
        </div>
      )}
      <Metrics
        items={[
          ["Total visits", data.visits],
          ["Unique users", s.users],
          ["Active users · 7 days", s.active],
          ...(admin ? [["Active teams · 7 days", s.teams] as [string, number]] : []),
          ["Avg active time", activeTime(s.seconds)],
        ]}
      />
      <h2>Course progress</h2>
      <Metrics
        items={[
          ["Avg core completion", percent(s.core)],
          ["Course finishers", s.finishers],
          ["Avg labs", ratio(s.labs, totals.labs)],
          ["Avg pit faults", ratio(s.faults, totals.faults)],
        ]}
      />
      <div className={styles.tracks}>
        {tracks.map((track, i) => (
          <div key={track.label}>
            <div>
              <span>{track.label}</span>
              <strong>{percent(s.tracks[i])}</strong>
            </div>
            <ProgressBar label={track.label + " completion"} value={s.tracks[i] ?? 0} />
          </div>
        ))}
      </div>
      <h2>Exam results</h2>
      <figure className={styles.examChart} aria-label="Average exam scores on a scale of zero to 100 percent">
        {(
          [
            ["Pre-test", s.pre],
            ["Post-test", s.post],
          ] as const
        ).map(([name, value]) => (
          <div key={name}>
            <span>{name}</span>
            <ProgressBar label={name + " average"} value={value ?? 0} />
            <strong>{percent(value)}</strong>
          </div>
        ))}
        <figcaption>Latest score per learner · 0–100% · A dash indicates no submissions.</figcaption>
      </figure>
      <Metrics
        items={[
          ["Avg pre-test", percent(s.pre)],
          ["Avg post-test", percent(s.post)],
          ["Avg point delta", number(s.delta)],
          ["Avg improvement", percent(s.improvement)],
          ["Avg normalized gain", number(s.gain, 3)],
        ]}
      />
      <p>
        <strong>Most-missed skill</strong> ·{" "}
        {s.missed ? s.missed.name + " (" + s.missed.count + " missed)" : "—"}
      </p>
      <details>
        <summary>How these results are calculated</summary>
        <p>
          Visits count browser sessions. Team totals include sessions linked to that team. Activity excludes
          hidden tabs and pauses after one minute without input.
        </p>
        <p>
          Each account in the selected roles counts once. Active time includes lessons, labs and assessments.
          Progress separately shows time answering submitted questions. Completion uses {totals.core} core
          lessons. The introductory reading is separate from the {totals.optional} optional lessons.
        </p>
        <p>
          We use each user’s latest pre-test and latest post-test. Point delta subtracts pre from post.
          Improvement divides this change by the pre-test score. Normalized gain divides it by the points
          available up to 100. Each average omits missing pairs and zero denominators. A dash means no
          eligible value.
        </p>
      </details>
      <Learners rows={rows} />
    </>
  );
}

function Learners({ rows }: { rows: Learner[] }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ index: 0, desc: false });
  const [expanded, expand] = useState<string>();
  const overview = [0, 1, 3, 5, 6, 10, 11];
  const visible = selectRows(rows, search, sort.index, sort.desc);
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([reportCsv(visible)], { type: "text/csv;charset=utf-8" }));
    a.download = "rookie-pit-statistics.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <section>
      <div className={styles.toolbar}>
        <h2>Learner data</h2>
        <input
          type="search"
          aria-label="Search learners"
          placeholder="Search ID, team or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label>
          Sort by{" "}
          <select value={sort.index} onChange={(e) => setSort({ ...sort, index: Number(e.target.value) })}>
            {columns.map((c, i) => (
              <option key={c.label} value={i}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={() => setSort({ ...sort, desc: !sort.desc })}>
          {sort.desc ? "Descending" : "Ascending"}
        </Button>
        <Button variant="primary" onClick={download} disabled={!visible.length}>
          <Download size={17} />
          Export CSV
        </Button>
      </div>
      <p className="meta" role="status">
        {visible.length} of {rows.length} users · CSV includes full internal IDs and the current sort order.
      </p>
      {!visible.length && <p>No matching learners.</p>}
      {
        <div className={styles.scroll} tabIndex={0} role="region" aria-label="Scrollable learner statistics">
          <table aria-label="Learner data">
            <thead>
              <tr>
                {overview.map((index) => {
                  const { label } = columns[index];
                  const sorted = sort.index === index;
                  const Icon = sorted ? (sort.desc ? ArrowDown : ArrowUp) : ChevronsUpDown;
                  return (
                    <th
                      key={label}
                      scope="col"
                      aria-sort={sorted ? (sort.desc ? "descending" : "ascending") : "none"}
                    >
                      <button onClick={() => setSort({ index, desc: sorted && !sort.desc })}>
                        {label}
                        <Icon size={14} />
                      </button>
                    </th>
                  );
                })}
                <th scope="col">Details</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const open = expanded === row.user_id;
                return (
                  <Fragment key={row.user_id}>
                    <tr>
                      {overview.map((index) => (
                        <td data-name={columns[index].label} key={index}>
                          {columns[index].display(row)}
                        </td>
                      ))}
                      <td>
                        <Button
                          aria-label={(open ? "Hide" : "Show") + " details for " + row.user_id.slice(0, 8)}
                          aria-expanded={open}
                          onClick={() => expand(open ? undefined : row.user_id)}
                        >
                          {open ? "Hide" : "View"}
                        </Button>
                      </td>
                    </tr>
                    {open && (
                      <tr>
                        <td colSpan={overview.length + 1} className={styles.expanded}>
                          <dl>
                            {columns
                              .filter((_, i) => !overview.includes(i))
                              .map((col) => (
                                <div key={col.label}>
                                  <dt>{col.label}</dt>
                                  <dd>{col.display(row)}</dd>
                                </div>
                              ))}
                          </dl>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      }
    </section>
  );
}

export default function Statistics() {
  const session = useSession();
  const { p, ready } = useCourse();
  const [team, select] = useState("");
  const [teams, options] = useState<string[]>([]);
  const [version, refresh] = useState(0);
  const [data, set] = useState<Dataset>();
  const [error, fail] = useState(false);
  const role = session?.profile.role;
  useEffect(() => {
    if (!ready || role === "student") return;
    let live = true;
    async function load() {
      set(undefined);
      fail(false);
      if (session) await session.flush();
      const report = session
        ? await (await import("@/components/accounts/supabase")).reports(session.profile, team)
        : localReport(p);
      if (!live) return;
      if (!team)
        options([...new Set(report.profiles.map((r) => r.team_id))].sort((a, b) => Number(a) - Number(b)));
      set(report);
    }
    load().catch(() => {
      if (live) fail(true);
    });
    return () => {
      live = false;
    };
  }, [p, ready, session, role, team, version]);
  if (role === "student")
    return (
      <>
        <h1>Progress dashboard</h1>
        <p>Only verified supervisors and admins can view team statistics.</p>
        <TextLink variant="primary" href="/progress">
          View my progress
        </TextLink>
      </>
    );
  return (
    <div className={styles.dashboard}>
      <Breadcrumb items={[{ href: "/", label: "Home" }]} current="Progress dashboard" />
      <div className={styles.toolbar}>
        <h1>Progress dashboard</h1>
        {role === "admin" ? (
          <label htmlFor="team-filter">
            Team ID{" "}
            <select
              id="team-filter"
              value={team}
              onChange={(e) => {
                select(e.target.value);
                set(undefined);
              }}
            >
              <option value="">All teams</option>
              {teams.map((id) => (
                <option key={id}>{id}</option>
              ))}
            </select>
          </label>
        ) : (
          <strong>{session ? "Team " + session.profile.team_id : "Local preview mode"}</strong>
        )}
        <Button onClick={() => refresh((n) => n + 1)}>
          <RefreshCw size={16} />
          Refresh
        </Button>
      </div>
      {!session && <p>Only the progress saved in this browser appears here.</p>}
      {error ? (
        <p role="alert">Statistics couldn’t load. Check your connection and access, then refresh.</p>
      ) : data ? (
        <Results data={data} admin={role === "admin"} />
      ) : (
        <p role="status">Loading statistics…</p>
      )}
    </div>
  );
}
