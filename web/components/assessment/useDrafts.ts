import { useCallback, useEffect, useState } from "react";
import { bank, type Test } from "@/data/bank";
import { latest, type Progress } from "@/data/progress";
import { savedDraft, type Draft } from "./attempt";

type Book = Partial<Record<Test, Draft>>;
const databases = new Map<string, Promise<IDBDatabase>>();

// A draft may contain flags, gaps and Java source. Keep it out of scored backups and the mentor CSV.
async function store(name: string, mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest) {
  if (!databases.has(name))
    databases.set(
      name,
      new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open(name, 1);
        open.onupgradeneeded = () => open.result.createObjectStore("drafts", { keyPath: "test" });
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      }),
    );
  const database = await databases.get(name)!;
  return new Promise<unknown>((resolve, reject) => {
    const tx = database.transaction("drafts", mode);
    const request = action(tx.objectStore("drafts"));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

export function useDrafts(p: Progress, name: string) {
  const [book, set] = useState<Book | null>(null);
  const [failed, warn] = useState(false);
  useEffect(() => {
    let current = true;
    store(name, "readonly", (s) => s.getAll())
      .then((values) => {
        const records: Book = {};
        if (Array.isArray(values))
          for (const value of values) {
            const { data } = savedDraft.safeParse(value);
            if (data) records[data.test] = data;
          }
        if (current) set((old) => old ?? records);
      })
      .catch(() => {
        if (current) {
          set({});
          warn(true);
        }
      });
    return () => {
      current = false;
    };
  }, [name]);

  const save = useCallback(
    async (test: Test, draft?: Draft) => {
      set((old) => ({ ...old, [test]: draft }));
      try {
        await store(name, "readwrite", (s) => (draft ? s.put(draft) : s.delete(test)));
        warn(false);
        return true;
      } catch {
        warn(true);
        return false;
      }
    },
    [name],
  );

  async function clearDrafts() {
    // Navigation can abort a pending transaction. Report success only after it commits.
    set({});
    try {
      await store(name, "readwrite", (s) => s.clear());
      warn(false);
      return true;
    } catch {
      warn(true);
      return false;
    }
  }
  function get(test: Test) {
    const d = book?.[test];
    if (
      d &&
      d.form === p.form &&
      d.previous === latest(p, test)?.at &&
      d.rows.length === bank(test, p.form).length &&
      d.index <= d.rows.length
    )
      return d;
  }
  function pending(test: Test) {
    return !!get(test) || !!p.pending[test]?.length;
  }
  return { ready: book !== null, failed, get, save, pending, clearDrafts };
}
