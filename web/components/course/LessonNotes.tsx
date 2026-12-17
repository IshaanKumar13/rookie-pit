import { useEffect, useState } from "react";
import Link from "next/link";
import { readNotes, saveNote } from "./notes";

export default function LessonNotes({ id }: { id: string }) {
  const [note, setNote] = useState("");
  const [message, say] = useState("");
  const [ready, start] = useState(false);
  useEffect(() => {
    try {
      setNote(readNotes(localStorage)[id] ?? "");
    } catch {
      say("Could not load notes. Existing notes have been left in place.");
    }
    start(true);
  }, [id]);

  function change(text: string) {
    setNote(text);
    try {
      saveNote(localStorage, id, text);
      say("Saved on this device.");
    } catch {
      say("Could not save. Copy your note before leaving this lesson.");
    }
  }

  return (
    <>
      <label htmlFor="lesson-notes">
        <strong>Notes for this lesson</strong>
      </label>
      <textarea
        id="lesson-notes"
        disabled={!ready}
        rows={5}
        value={note}
        onChange={(e) => change(e.target.value)}
      />
      <small role="status">{message}</small>
      <p>
        Notes stay in this browser. <Link href="/settings/#backups">Back up progress and notes</Link>
      </p>
    </>
  );
}
