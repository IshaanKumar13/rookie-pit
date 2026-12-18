"use client";
import { Button, CodeBlock } from "@/components/ui/Primitives";
import { useState } from "react";
import { useCourse } from "@/components/Shell";
import { csv, schema, percent } from "@/data/progress";
import { notesKey, readNotes, readBackup, type Backup } from "@/components/course/notes";
export default function Settings() {
  const { p, clear, replace, drafts } = useCourse(),
    [file, set] = useState<"json" | "csv">(),
    [message, say] = useState(""),
    [backup, load] = useState<Backup>(),
    [notes, include] = useState<Backup["notes"]>(),
    [team, code] = useState(""),
    [busy, wait] = useState(false),
    [clearMessage, reportClear] = useState(""),
    [clearable, allow] = useState(false);
  const raw =
    file === "json" ? JSON.stringify(notes ? { progress: p, notes } : schema.parse(p), null, 2) : csv(p);
  async function applyBackup(copy?: Backup) {
    const report = copy ? say : reportClear;
    wait(true);
    say("");
    reportClear("");
    try {
      if (copy) {
        if (copy.notes) localStorage.setItem(notesKey, JSON.stringify(copy.notes));
        replace(copy.progress);
      } else {
        clear();
        code("");
      }
      include(undefined);
      set(undefined);
      load(undefined);
      const removed = await drafts.clearDrafts();
      const result = copy ? "Backup restored." : "Local progress cleared.";
      report(removed ? result : result + " The browser could not confirm deletion of test drafts.");
      allow(false);
    } catch {
      report("Could not finish. Check your browser storage.");
    } finally {
      wait(false);
    }
  }
  function preview(privateCopy: boolean) {
    try {
      include(privateCopy ? readNotes(localStorage) : undefined);
      set("json");
      say("");
    } catch {
      set(undefined);
      say("Could not read the notes. You can still export progress separately.");
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([raw], { type: file === "json" ? "application/json" : "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = file === "json" && notes ? "rookie-pit-private.json" : "rookie-pit." + file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <div className="medium">
      <h1>Settings &amp; data</h1>
      <section className="sheet" id="backups">
        <h2>Backups</h2>
        <p>
          Saved only in this browser. JSON includes your activity, test records and local course settings.
          CSV contains completed assessment responses. Choose the private backup to include lesson notes.
          Keep that file to yourself. Unsubmitted test drafts stay in this browser and are cleared when you
          restore a backup.
        </p>
        <div className="row">
          <button onClick={() => preview(false)}>Preview JSON</button>
          <button onClick={() => preview(true)}>Preview progress and notes</button>
          <button onClick={() => set("csv")}>Preview CSV</button>
        </div>
        {file && (
          <>
            <CodeBlock>{raw}</CodeBlock>
            <button onClick={download}>
              Download {file === "json" && notes ? "progress and notes" : file.toUpperCase()}
            </button>
          </>
        )}
        <p>
          <label id="import">
            Import a JSON backup{" "}
            <input
              type="file"
              disabled={busy}
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                load(undefined);
                if (!f) return;
                try {
                  // Bound the file before reading it. Private backups include a separate notebook.
                  if (f.size > 8_000_000) throw Error();
                  const candidate = readBackup(await f.text());
                  if (!candidate.notes && f.size > 3_000_000) throw Error();
                  load(candidate);
                  say(
                    candidate.notes
                      ? "Private backup. Restoring replaces your progress and all lesson notes."
                      : "Valid backup. Compare it below or replace this device’s progress. Lesson notes stay unchanged.",
                  );
                } catch {
                  say("Invalid backup. Your progress is unchanged.");
                }
              }}
            />
          </label>
        </p>
        <p role="status">{message}</p>
        {backup && (
          <button disabled={busy} onClick={() => applyBackup(backup)}>
            Replace progress {backup.notes ? "and notes " : ""}with backup ({percent(backup.progress)}%)
          </button>
        )}
      </section>
      <section className="sheet">
        <h2>Mentor view</h2>
        <p>
          Enter a shared team code to label this local comparison. Load a teammate’s anonymous JSON above
          without replacing your progress. No network lookup or accounts.
        </p>
        <label>
          Team code <input maxLength={12} value={team} onChange={(e) => code(e.target.value)} />
        </label>
        {team && (
          <p>
            {team} · This device {percent(p)}% ·{" "}
            {backup ? "Backup " + percent(backup.progress) + "%" : "Choose a backup to compare."}
          </p>
        )}
      </section>
      <section className="sheet" id="clear">
        <Button
          variant="destructive"
          disabled={busy}
          onClick={() => {
            allow(true);
            reportClear("");
          }}
        >
          Clear all data
        </Button>
        {clearable && (
          <>
            <p>
              Erase lesson notes, saved lessons, test drafts, results and legacy progress from this browser?
            </p>
            <Button variant="destructive" disabled={busy} onClick={() => applyBackup()}>
              {busy ? "Clearing…" : "Confirm clear"}
            </Button>{" "}
            <button disabled={busy} onClick={() => allow(false)}>
              Cancel
            </button>
          </>
        )}
        <p role="status">{clearMessage}</p>
      </section>
    </div>
  );
}
