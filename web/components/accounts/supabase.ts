import { createClient, type User } from "@supabase/supabase-js";
import { config, sessionId, previewId, viewKey } from "./config";
import { courseRows, type Account, type Dataset, type Profile } from "@/data/stats";
import { key, readProgress, type Progress } from "@/data/progress";

const client = createClient(config.url!, config.key!);
function redirectUrl() {
  const prefix = (process.env.NEXT_PUBLIC_BASE_PATH || "").split("/").filter(Boolean).join("/");
  return location.origin + (prefix ? "/" + prefix : "") + "/";
}
function check<T>(result: { data: T; error: Error | null }): T {
  if (result.error) throw result.error;
  return result.data;
}
export function listen(next: (user: User | null) => void, fail: () => void, recovery: () => void) {
  void fail;
  let last: string | null | undefined;
  let recovering = false;
  let active = true;
  const { data } = client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      recovering = true;
      setTimeout(() => {
        if (active) recovery();
      }, 0);
      return;
    }
    if (recovering && event !== "SIGNED_OUT") return;
    if (event === "SIGNED_OUT") recovering = false;
    if (event !== "INITIAL_SESSION" && event !== "SIGNED_IN" && event !== "SIGNED_OUT") return;
    const user = session?.user ?? null;
    if (last !== undefined && last === (user?.id ?? null)) return;
    last = user?.id ?? null;
    setTimeout(() => {
      if (active) next(user);
    }, 0);
  });
  return () => {
    active = false;
    data.subscription.unsubscribe();
  };
}
export async function signOut() {
  const { error } = await client.auth.signOut();
  if (error) throw error;
}
export async function reset(email: string) {
  check(
    await client.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl(),
    }),
  );
}
export async function updatePassword(password: string) {
  const { error } = await client.auth.updateUser({ password });
  if (error) throw error;
}
export async function login(email: string, password: string, signup: boolean) {
  const result = signup
    ? await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: redirectUrl() },
      })
    : await client.auth.signInWithPassword({ email, password });
  return !!check(result).session;
}
export async function deleteAccount(uid: string, password: string) {
  const {
    data: { user },
    error: lookup,
  } = await client.auth.getUser();
  if (lookup) throw lookup;
  if (!user?.email || user.id !== uid) throw Error("Account changed");
  const { data: signed, error: authError } = await client.auth.signInWithPassword({
    email: user.email,
    password,
  });
  if (authError) throw authError;
  if (signed.user.id !== uid) throw Error("Account changed");
  const { data, error } = await client.functions.invoke("delete-account", {
    body: { confirm: "DELETE" },
  });
  if (error || !data?.deleted) throw Error("Deletion failed");
  await client.auth.signOut({ scope: "local" });
}
export async function visit() {
  check(await client.rpc("record_visit", { p_session: sessionId() }));
}
export async function enroll(teamId: string) {
  check(await client.rpc("enroll", { p_team: teamId }));
}
export async function promote(teamId: string, code: string) {
  if (!check(await client.rpc("verify_supervisor", { p_team: teamId, p_code: code })))
    throw Error("Invalid or unavailable code");
}
export async function account(user: User): Promise<Account | null> {
  return check(
    await client.from("profiles").select("user_id, team_id, role").eq("user_id", user.id).maybeSingle(),
  ) as Account | null;
}

export async function openSession(profile: Account) {
  // The database profile controls access. A tab preference can only narrow an admin's view.
  if (profile.role === "admin") {
    const role = sessionStorage.getItem(viewKey(profile.user_id));
    if (role === "student" || role === "supervisor") {
      const storageId = previewId(profile.user_id, role);
      const saved = localStorage.getItem(key + ":" + storageId);
      const localOnly = async () => {};
      return {
        preview: true,
        storageId,
        profile: { ...profile, role } as Account,
        initial: saved ? readProgress(saved) : null,
        save: localOnly,
        activity: localOnly,
        flush: localOnly,
      };
    }
  }
  const saved = check(
    await client.from("saves").select("snapshot").eq("user_id", profile.user_id).maybeSingle(),
  );
  const initial = saved ? readProgress(saved.snapshot) : null;
  let previous = initial;
  let pending = Promise.resolve(),
    timing = Promise.resolve(),
    replacing = false;
  return {
    preview: false,
    storageId: profile.user_id,
    profile,
    initial,
    save(p: Progress, replace: boolean) {
      pending = pending
        .catch(() => {})
        .then(async () => {
          replacing ||= replace;
          if (!replacing && JSON.stringify(previous) === JSON.stringify(p)) return;
          const { data, error } = await client.auth.getSession();
          if (error) throw error;
          const current = data.session;
          if (current?.user.id !== profile.user_id) throw Error("Session ended");
          check(
            await client.rpc("sync_progress", {
              p_snapshot: JSON.stringify(p),
              p_rows: courseRows(profile, p),
              p_replace: replacing,
            }),
          );
          previous = p;
          replacing = false;
        });
      return pending;
    },
    activity(seconds: number, lessonId: string | null) {
      timing = Promise.all([pending, timing.catch(() => {})]).then(async () => {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        const current = data.session;
        if (current?.user.id !== profile.user_id) throw Error("Session ended");
        check(
          await client.rpc("record_activity", {
            p_seconds: seconds,
            p_lesson: lessonId,
          }),
        );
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
  async function rows(name: string, keys: string[]) {
    const all: Record<string, unknown>[] = [];
    for (let offset = 0; ; offset += 1000) {
      let query = client.from(name).select("*");
      if (team) query = query.eq("team_id", team);
      for (const key of keys) query = query.order(key);
      const page = check(await query.range(offset, offset + 999)) ?? [];
      all.push(...page);
      if (page.length < 1000) return all;
    }
  }
  const [profiles, lessons, labs, faults, exams] = await Promise.all([
    rows("profiles", ["user_id"]),
    rows("lesson_progress", ["user_id", "lesson_id"]),
    rows("lab_progress", ["user_id", "lab_id"]),
    rows("pit_faults", ["user_id", "fault_id"]),
    rows("exam_attempts", ["user_id", "exam_type", "submitted_at"]),
  ]);
  let visits: number;
  if (team) {
    const stat = check(await client.from("team_stats").select("visits").eq("team_id", team).maybeSingle());
    visits = stat?.visits ?? 0;
  } else {
    const result = await client.from("visits").select("*", { count: "exact", head: true });
    if (result.error) throw result.error;
    visits = result.count ?? 0;
  }
  return {
    visits,
    profiles: profiles.map((p) => ({
      ...p,
      last_active_at: p.last_active_at ? Date.parse(String(p.last_active_at)) : 0,
    })) as Profile[],
    lesson_progress: lessons as Dataset["lesson_progress"],
    lab_progress: labs as Dataset["lab_progress"],
    pit_faults: faults as Dataset["pit_faults"],
    exam_attempts: exams as Dataset["exam_attempts"],
  };
}
