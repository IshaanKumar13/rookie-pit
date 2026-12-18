const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { validTeam, matches, grant } = require("./access");

initializeApp();
const db = getFirestore();
const now = () => FieldValue.serverTimestamp();
const profile = (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  return db.collection("profiles").doc(request.auth.uid);
};

exports.createStudentProfile = onCall(async (request) => {
  const ref = profile(request);
  const teamId = request.data?.teamId;
  if (!validTeam(teamId)) throw new HttpsError("invalid-argument", "Enter a numeric team number.");
  await db.runTransaction(async (tx) => {
    const old = await tx.get(ref);
    if (!old.exists)
      tx.create(ref, {
        user_id: ref.id,
        team_id: teamId,
        role: "student",
        created_at: now(),
        last_active_at: now(),
        total_active_seconds: 0,
      });
    else if (old.get("team_id") !== teamId) throw new HttpsError("already-exists", "Team already set.");
  });
});

// Reserve a try before checking the hash, including when requests arrive together.
async function reserveAttempt(uid, teamId) {
  const time = Date.now();
  await db.runTransaction(async (tx) => {
    const limits = [
      ["user-" + uid, 5],
      ["team-" + teamId, 50],
    ];
    const refs = limits.map(([key]) => db.collection("verification_limits").doc(key));
    const snapshots = await tx.getAll(...refs);
    snapshots.forEach((snapshot, i) => {
      const last = snapshot.data();
      const window = last?.until > time ? last : { count: 0, until: time + 900000 };
      if (window.count >= limits[i][1])
        throw new HttpsError("resource-exhausted", "Try again in 15 minutes.");
      tx.set(snapshot.ref, { ...window, count: window.count + 1 });
    });
  });
}

exports.verifySupervisorCode = onCall(async (request) => {
  const ref = profile(request);
  const { teamId, code } = request.data ?? {};
  const value = typeof code === "string" ? code.trim().toUpperCase().replaceAll("-", "") : "";
  const deny = () => {
    throw new HttpsError("permission-denied", "Invalid or inactive team code.");
  };
  const student = (await ref.get()).data();
  if (
    !validTeam(teamId) ||
    student?.team_id !== teamId ||
    student.role === "admin" ||
    !/^[A-Z0-9]{6,8}$/.test(value)
  )
    deny();
  await reserveAttempt(ref.id, teamId);
  const secret = (await db.collection("team_codes").doc(teamId).get()).data();
  if (secret?.active !== true || !(await matches(value, secret.code_hash))) deny();
  await grant(getAuth(), ref, "supervisor", teamId);
  return { role: "supervisor" };
});

// A fresh tab may reach the sign-in screen first. Attach that visit to its first
// signed-in learner without counting navigation, retries or sign-outs again.
exports.recordVisit = onCall(async (request) => {
  const id = request.data?.sessionId;
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id))
    throw new HttpsError("invalid-argument", "Invalid session.");
  const ref = db.collection("visits").doc(id);
  await db.runTransaction(async (tx) => {
    const prev = await tx.get(ref);
    const account = request.auth ? (await tx.get(profile(request))).data() : null;
    if (account) tx.update(profile(request), { last_active_at: now() });
    if (prev.get("user_id") || (prev.exists && !account)) return;
    tx.set(ref, {
      session_id: id,
      user_id: account?.user_id ?? null,
      team_id: account?.team_id ?? null,
      visited_at: prev.get("visited_at") ?? now(),
    });
    if (account)
      tx.set(
        db.collection("team_stats").doc(account.team_id),
        { visits: FieldValue.increment(1) },
        { merge: true },
      );
  });
});

exports.recordActivity = onCall(async (request) => {
  const ref = profile(request);
  const { seconds, lessonId } = request.data ?? {};
  if (
    !Number.isInteger(seconds) ||
    seconds < 1 ||
    seconds > 60 ||
    (lessonId !== null && (typeof lessonId !== "string" || !/^[a-z0-9-]{1,71}$/.test(lessonId)))
  )
    throw new HttpsError("invalid-argument", "Invalid timing sample.");
  const batch = db.batch();
  batch.update(ref, { total_active_seconds: FieldValue.increment(seconds), last_active_at: now() });
  if (lessonId)
    batch.update(db.collection("lesson_progress").doc(ref.id + "_" + lessonId), {
      time_spent_seconds: FieldValue.increment(seconds),
      updated_at: now(),
    });
  await batch.commit();
});
