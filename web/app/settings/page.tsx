"use client";
import AccountSettings from "@/components/accounts/AccountSettings";
import { TextLink } from "@/components/ui/Primitives";
import { useSession, useStorageKey } from "@/components/accounts/Accounts";
import { configured } from "@/components/accounts/config";
import { useRef, useState } from "react";
import { Breadcrumb, Button, CodeBlock } from "@/components/ui/Primitives";
import { useCourse } from "@/components/Shell";
import { csv, schema, percent } from "@/data/progress";
import { notesKey, readNotes, readBackup, type Backup } from "@/components/course/notes";
import styles from "../Utility.module.css";

const formats = [
  {
    name: "JSON",
    title: "Progress",
    detail: "Save your activities, test results and settings to restore on another device.",
    filename: "rookie-pit.json",
  },
  {
    name: "progress and notes",
    title: "Private backup",
    detail: "Include all your lesson notes with your progress. Keep this file to yourself.",
    filename: "rookie-pit-private.json",
  },
  {
    name: "CSV",
    title: "Assessment responses",
    detail:
      "Review submitted answers, confidence and timing with a mentor. CSV excludes notes and Java source and cannot restore progress.",
    filename: "rookie-pit.csv",
  },
] as const;
type Format = (typeof formats)[number];

export default function Settings() {
  const viewing = useSession()?.preview;
  const notebook = useStorageKey(notesKey);
  const { p, clear, replace, drafts, ready } = useCourse();
  const [preview, setPreview] = useState<{ format: Format; raw: string }>();
  const [previewError, setPreviewError] = useState("");
  const [backup, setBackup] = useState<Backup>();
  const [message, setMessage] = useState("");
  const [team, setTeam] = useState("");
  const [busy, setBusy] = useState(false);
  const [clearMessage, reportClear] = useState("");
  const [clearable, setClearable] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const disabled = busy || !ready;

  function showPreview(format: Format) {
    setPreviewError("");
    if (preview?.format.name === format.name) {
      setPreview(undefined);
      return;
    }
    try {
      const raw =
        format.name === "CSV"
          ? csv(p)
          : JSON.stringify(
              format.name === "JSON"
                ? schema.parse(p)
                : { progress: p, notes: readNotes(localStorage, notebook) },
              null,
              2,
            );
      setPreview({ format, raw });
    } catch {
      setPreview(undefined);
      setPreviewError(
        format.name === "progress and notes"
          ? "Could not read the notes. You can still export progress separately."
          : "Could not preview this file. Check your saved data and try again.",
      );
    }
  }

  function download() {
    if (!preview) return;
    const { raw, format } = preview;
    const type = format.name === "CSV" ? "text/csv" : "application/json";
    const url = URL.createObjectURL(new Blob([raw], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = format.filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function inspect(file?: File) {
    setBackup(undefined);
    setMessage("");
    setClearable(false);
    reportClear("");
    if (!file) return;
    setBusy(true);
    try {
      // Bound the file before reading it. Private backups include a separate notebook.
      if (file.size > 8_000_000) throw Error();
      const candidate = readBackup(await file.text());
      if (!candidate.notes && file.size > 3_000_000) throw Error();
      setBackup(candidate);
      setMessage(
        candidate.notes
          ? "Private backup. Restoring replaces your progress and all lesson notes."
          : "Valid backup. Restoring replaces your progress and keeps your current lesson notes.",
      );
    } catch {
      setMessage("Invalid backup. Your progress is unchanged. Choose a Rookie Pit JSON file.");
    } finally {
      setBusy(false);
    }
  }

  async function applyBackup(copy?: Backup) {
    const report = copy ? setMessage : reportClear;
    setBusy(true);
    setMessage("");
    reportClear("");
    try {
      if (copy) {
        if (copy.notes) localStorage.setItem(notebook, JSON.stringify(copy.notes));
        replace(copy.progress);
      } else {
        clear();
        setTeam("");
      }
      setPreview(undefined);
      setPreviewError("");
      setBackup(undefined);
      if (picker.current) picker.current.value = "";
      const removed = await drafts.clearDrafts();
      const result = copy
        ? "Backup restored."
        : configured
          ? "Course reset requested."
          : "Local progress cleared.";
      report(removed ? result : result + " The browser could not confirm deletion of test drafts.");
      setClearable(false);
    } catch {
      report("Could not finish. Check your browser storage.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          { href: "/progress", label: "Progress" },
        ]}
        current="Settings & data"
      />
      <h1>Settings &amp; data</h1>
      <p className="lead">
        {viewing
          ? "Progress, notes and drafts in this view stay in this browser."
          : configured
            ? "Progress syncs to your account. Notes and unfinished tests stay in this browser."
            : "Your work stays in this browser. Save a JSON backup before you switch devices or clear your data."}
      </p>
      <p>
        {viewing
          ? "Switch to Admin to manage your account."
          : configured
            ? "Supabase stores your team, role, course progress, activity and submitted results. Verified team supervisors and site admins can see your internal ID, team number and results. Your email stays in Supabase Auth."
            : "Local preview stores progress, notes, drafts and activity on this browser only."}{" "}
        <TextLink href="/privacy">Privacy and data ownership</TextLink> ·{" "}
        <TextLink href="/privacy/#terms">Terms</TextLink>
      </p>
      {configured && !viewing && <AccountSettings />}
      <div className={styles.columns}>
        <section id="backups">
          <h2>Backups</h2>
          <p>Preview the file before saving it. All downloads exclude unfinished test drafts.</p>
          {formats
            .filter((f) => !configured || f.name !== "progress and notes")
            .map((format) => (
              <div key={format.name} className={styles.format}>
                <h3>{format.title}</h3>
                <p>{format.detail}</p>
                <Button
                  disabled={disabled}
                  aria-expanded={preview?.format.name === format.name}
                  onClick={() => showPreview(format)}
                >
                  Preview {format.name}
                </Button>
                {preview?.format.name === format.name && (
                  <>
                    {format.name === "CSV" && !p.history.length && (
                      <p className={styles.status}>
                        No submitted tests yet. This file contains only column headings.
                      </p>
                    )}
                    <CodeBlock plain>{preview.raw}</CodeBlock>
                    <div className="row">
                      <Button variant="primary" onClick={download}>
                        Download {format.name}
                      </Button>
                      <Button variant="tertiary" onClick={() => setPreview(undefined)}>
                        Close preview
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          {previewError && <p role="alert">{previewError}</p>}
        </section>
        <div className={styles.stack}>
          <section id="import">
            <h2>Restore a backup</h2>
            <p>
              Choose a file to check it before replacing anything. Restoring clears unfinished test drafts.
            </p>
            <label className={styles.field}>
              Import a JSON backup
              <input
                ref={picker}
                type="file"
                disabled={disabled}
                accept=".json"
                onChange={(e) => inspect(e.target.files?.[0])}
              />
            </label>
            <p role="status" className={styles.status}>
              {message}
            </p>
            {backup && (
              <Button variant="destructive" disabled={disabled} onClick={() => applyBackup(backup)}>
                Replace progress {backup.notes ? "and notes " : ""}with backup ({percent(backup.progress)}%
                core complete)
              </Button>
            )}
          </section>
          {!configured && (
            <section>
              <h2>Mentor view</h2>
              <p>
                Select a progress JSON file above and enter a team code to compare completion without
                restoring the file. The code labels this comparison only. Share progress files without lesson
                notes.
              </p>
              <label className={styles.field}>
                Team code
                <input maxLength={12} value={team} onChange={(e) => setTeam(e.target.value)} />
              </label>
              {team && (
                <p role="status" className={styles.status}>
                  {team} · This device {percent(p)}% core complete ·{" "}
                  {backup
                    ? "Backup " + percent(backup.progress) + "% core complete"
                    : "Choose a backup to compare."}
                </p>
              )}
            </section>
          )}
          <section id="clear">
            <h2>{configured ? "Reset course progress" : "Clear this browser"}</h2>
            <p>
              {viewing
                ? "Clear only this preview’s saved work on this device."
                : configured
                  ? "Remove course results from your account and notes and drafts on this device. Your account, visits and total activity remain."
                  : "Remove saved lessons, notes, test drafts, results and earlier progress from this browser."}
            </p>
            {clearable ? (
              <>
                <p>
                  This cannot be undone.{" "}
                  {viewing
                    ? "Reset this preview?"
                    : configured
                      ? "Reset your account’s progress?"
                      : "Clear all local data?"}
                </p>
                <div className="row">
                  <Button variant="destructive" disabled={disabled} onClick={() => applyBackup()}>
                    {busy ? "Clearing…" : "Confirm clear"}
                  </Button>
                  <Button disabled={disabled} onClick={() => setClearable(false)}>
                    Cancel
                  </Button>
                </div>
              </>
            ) : (
              <Button
                variant="destructive"
                disabled={disabled}
                onClick={() => {
                  setClearable(true);
                  reportClear("");
                }}
              >
                {configured ? "Reset progress" : "Clear all data"}
              </Button>
            )}
            <p role="status" className={styles.status}>
              {clearMessage}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
