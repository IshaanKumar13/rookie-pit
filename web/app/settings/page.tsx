"use client";
import { Button, CodeBlock } from "@/components/ui/Primitives";
import { useState } from "react";
import { useCourse } from "@/components/Shell";
import { csv, readProgress, schema, percent, type Progress } from "@/data/progress";
export default function Settings() {
  const { p, clear, replace } = useCourse(),
    [file, set] = useState<"json" | "csv">(),
    [message, say] = useState(""),
    [backup, load] = useState<Progress>(),
    [team, code] = useState(""),
    [clearable, allow] = useState(false);
  const raw = file === "json" ? JSON.stringify(schema.parse(p), null, 2) : csv(p);
  function download() {
    const url = URL.createObjectURL(
      new Blob([raw], { type: file === "json" ? "application/json" : "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "rookie-pit." + file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <div className="medium">
      <h1>Settings &amp; data</h1>
      <section className="sheet">
        <h2>Backups</h2>
        <p>
          Saved only in this browser. JSON includes your activity, test records and local course settings.
          CSV contains completed assessment responses. Neither includes names, IP addresses or Java source.
        </p>
        <div className="row">
          <button onClick={() => set("json")}>Preview JSON</button>
          <button onClick={() => set("csv")}>Preview CSV</button>
        </div>
        {file && (
          <>
            <CodeBlock>{raw}</CodeBlock>
            <button onClick={download}>Download {file.toUpperCase()}</button>
          </>
        )}
        <p>
          <label>
            Import a JSON backup{" "}
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                load(undefined);
                if (!f) return;
                try {
                  if (f.size > 3000000) throw Error();
                  load(readProgress(await f.text()));
                  say("Valid backup. Compare it below or replace this device’s progress.");
                } catch {
                  say("Invalid backup. Your progress is unchanged.");
                }
              }}
            />
          </label>
        </p>
        <p role="status">{message}</p>
        {backup && (
          <button
            onClick={() => {
              replace(backup);
              load(undefined);
              say("Backup restored.");
            }}
          >
            Replace progress with backup ({percent(backup)}%)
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
            {backup ? "Backup " + percent(backup) + "%" : "Choose a backup to compare."}
          </p>
        )}
      </section>
      <section className="sheet">
        <Button variant="destructive" onClick={() => allow(true)}>
          Clear all data
        </Button>
        {clearable && (
          <>
            <p>Erase saved lessons, tests and legacy progress from this browser?</p>
            <Button
              variant="destructive"
              onClick={() => {
                clear();
                set(undefined);
                load(undefined);
                code("");
                allow(false);
                say("Local progress cleared.");
              }}
            >
              Confirm clear
            </Button>{" "}
            <button onClick={() => allow(false)}>Cancel</button>
          </>
        )}
      </section>
    </div>
  );
}
