import { z } from "zod";
import { lessons } from "@/data/curriculum";
import { schema, readProgress, type Progress } from "@/data/progress";

// Keep personal notes out of progress v3 and the CSV shared with mentors.
export const notesKey = "rookie-pit:notes:1";
const lessonIds = z.enum(lessons.map((l) => l.id) as [string, ...string[]]);
const notebook = z.partialRecord(lessonIds, z.string());
const privateBackup = z.strictObject({ progress: schema, notes: notebook });
export type Backup = { progress: Progress; notes?: z.infer<typeof notebook> };

export function readNotes(store: Pick<Storage, "getItem">, key = notesKey) {
  return notebook.parse(JSON.parse(store.getItem(key) ?? "{}"));
}

export function saveNote(
  store: Pick<Storage, "getItem" | "setItem">,
  id: string,
  text: string,
  key = notesKey,
) {
  // Read the latest copy so writing here preserves lessons edited in other tabs.
  const notes = readNotes(store, key);
  if (text) notes[id] = text;
  else delete notes[id];
  store.setItem(key, JSON.stringify(notes));
}

export function readBackup(raw: string): Backup {
  const value = JSON.parse(raw);
  if (value && typeof value === "object" && "progress" in value) {
    const backup = privateBackup.parse(value);
    // Use the same size and validation limits as a stand-alone progress file.
    readProgress(JSON.stringify(backup.progress));
    return backup;
  }
  return { progress: readProgress(raw) };
}
