// Loaded only by the configured browser build. No privileged SDK or secrets here.
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  browserSessionPersistence,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
  collection,
  getDocs,
  getCountFromServer,
  getDoc,
  doc,
  increment,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import { getFunctions, connectFunctionsEmulator, httpsCallable } from "firebase/functions";
import { config, emulator, sessionId } from "./config";
import { courseRows, type Account, type Dataset, type Profile } from "@/data/stats";
import { readProgress, type Progress } from "@/data/progress";

if (
  emulator &&
  (!config.projectId?.startsWith("demo-") || !["127.0.0.1", "localhost"].includes(location.hostname))
)
  throw Error("Emulator builds require localhost and a demo project.");

const app = initializeApp(config);
const auth = initializeAuth(app, { persistence: browserSessionPersistence });
const db = getFirestore(app);
const functions = getFunctions(app);
if (emulator) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}
export const listen = (next: (user: User | null) => void, fail: () => void) =>
  onAuthStateChanged(auth, next, fail);
export const signOut = () => auth.signOut();
export const reset = (email: string) => sendPasswordResetEmail(auth, email);
export const login = (email: string, password: string, signup: boolean) =>
  (signup ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password);
export const visit = () => httpsCallable(functions, "recordVisit")({ sessionId: sessionId() });
export const enroll = (teamId: string) => httpsCallable(functions, "createStudentProfile")({ teamId });
export const promote = (teamId: string, code: string) =>
  httpsCallable(functions, "verifySupervisorCode")({ teamId, code });

export async function account(user: User): Promise<Account | null> {
  const [profile, token] = await Promise.all([
    getDoc(doc(db, "profiles", user.uid)),
    user.getIdTokenResult(true),
  ]);
  const data = profile.data();
  if (!data) return null;
  const verified = token.claims.role === data.role && token.claims.teamId === data.team_id;
  return { user_id: user.uid, team_id: data.team_id, role: verified ? data.role : "student" };
}

// A successful batch advances both the private resume file and the reporting rows.
// Only changes are sent, so revisiting a lesson keeps its first completion time.
async function sync(account: Account, previous: Progress | null, p: Progress, replace: boolean) {
  const uid = account.user_id;
  if (auth.currentUser?.uid !== uid) throw Error("Session ended");
  const batch = writeBatch(db);
  const before = previous && courseRows(account, previous);
  const after = courseRows(account, p);
  const id = (row: DocumentData) =>
    uid + "_" + (row.lesson_id ?? row.lab_id ?? row.fault_id ?? row.exam_type + "_" + row.submitted_at);
  for (const name of Object.keys(after) as (keyof typeof after)[]) {
    const old = new Map<string, DocumentData>();
    for (const row of before?.[name] ?? []) old.set(id(row), row);
    if (replace) {
      // A reset also removes started rows from earlier visits, absent from the latest step map.
      const existing = await getDocs(query(collection(db, name), where("user_id", "==", uid)));
      for (const d of existing.docs) old.set(d.id, d.data());
    }
    for (const row of after[name]) {
      const key = id(row);
      const prev = old.get(key);
      old.delete(key);
      if (!replace && JSON.stringify(prev) === JSON.stringify(row)) continue;
      const ref = doc(db, name, key);
      if ("submitted_at" in row)
        batch.set(ref, { ...row, submitted_at: Timestamp.fromMillis(row.submitted_at) });
      else if ("lesson_id" in row)
        batch.set(ref, {
          ...row,
          updated_at: serverTimestamp(),
          completed_at: row.status === "completed" ? serverTimestamp() : null,
          time_spent_seconds: increment(0),
        });
      else batch.set(ref, { ...row, updated_at: serverTimestamp() });
    }
    if (replace) for (const key of old.keys()) batch.delete(doc(db, name, key));
  }
  batch.set(doc(db, "saves", uid), { snapshot: JSON.stringify(p), updated_at: serverTimestamp() });
  await batch.commit();
}

export async function openSession(profile: Account) {
  const saved = await getDoc(doc(db, "saves", profile.user_id));
  const initial = saved.exists() ? readProgress(saved.get("snapshot")) : null;
  let previous = initial,
    pending = Promise.resolve(),
    replacing = false;
  let timing = Promise.resolve();
  return {
    profile,
    initial,
    save(p: Progress, replace: boolean) {
      pending = pending
        .catch(() => {})
        .then(async () => {
          replacing ||= replace;
          if (!replacing && JSON.stringify(previous) === JSON.stringify(p)) return;
          await sync(profile, previous, p, replacing);
          previous = p;
          replacing = false;
        });
      return pending;
    },
    activity(seconds: number, lessonId: string | null) {
      // Finish the lesson write first. Sign out waits for the last timing sample too.
      timing = Promise.all([pending, timing.catch(() => {})]).then(async () => {
        if (auth.currentUser?.uid === profile.user_id)
          await httpsCallable(functions, "recordActivity")({ seconds, lessonId });
      });
      return timing;
    },
    flush: async () => {
      await Promise.all([pending, timing.catch(() => {})]);
    },
  };
}
export type Session = Awaited<ReturnType<typeof openSession>>;

export async function reports(account: Account, filter: string): Promise<Dataset> {
  if (account.role === "student") throw Error("Restricted");
  const team = account.role === "supervisor" ? account.team_id : filter;
  async function rows(name: string) {
    const group = collection(db, name);
    const result = await getDocs(team ? query(group, where("team_id", "==", team)) : group);
    return result.docs.map((d) => d.data());
  }
  const [profiles, lessons, labs, faults, exams, visits] = await Promise.all([
    rows("profiles"),
    rows("lesson_progress"),
    rows("lab_progress"),
    rows("pit_faults"),
    rows("exam_attempts"),
    team
      ? getDoc(doc(db, "team_stats", team)).then((d) => d.data()?.visits ?? 0)
      : getCountFromServer(collection(db, "visits")).then((d) => d.data().count),
  ]);
  return {
    visits,
    profiles: profiles.map((p) => ({ ...p, last_active_at: p.last_active_at?.toMillis() ?? 0 }) as Profile),
    lesson_progress: lessons as Dataset["lesson_progress"],
    lab_progress: labs as Dataset["lab_progress"],
    pit_faults: faults as Dataset["pit_faults"],
    exam_attempts: exams.map(
      (e) => ({ ...e, submitted_at: e.submitted_at.toMillis() }) as Dataset["exam_attempts"][number],
    ),
  };
}
