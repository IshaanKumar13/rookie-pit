const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID, randomInt } = require("node:crypto");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");
const { grant, issueCode } = require("../src/access");

// Always point both the Admin SDK and the client requests at local emulators.
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
const projectId = "demo-rookie-pit";
initializeApp({ projectId });
const db = getFirestore();
const auth = getAuth();
const teamId = String(randomInt(10000, 99999));
const other = String(Number(teamId) + 1);

async function post(url, body, token) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
    body: JSON.stringify(body),
  });
}
function call(token, name, data) {
  return post("http://127.0.0.1:5001/" + projectId + "/us-central1/" + name, { data }, token);
}
function read(token, path, patch) {
  const url = "http://127.0.0.1:8080/v1/projects/" + projectId + "/databases/(default)/documents/" + path;
  return fetch(url, {
    method: patch ? "PATCH" : "GET",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: patch ? JSON.stringify({ fields: patch }) : undefined,
  }).then((r) => r.status);
}
async function student(team) {
  const credentials = {
    email: randomUUID() + "@example.invalid",
    password: randomUUID(),
    returnSecureToken: true,
  };
  async function sign(method) {
    const result = await post(
      "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:" + method + "?key=demo",
      credentials,
    );
    assert.equal(result.status, 200);
    return result.json();
  }
  const { localId: uid, idToken: token } = await sign("signUp");
  const response = await call(token, "createStudentProfile", { teamId: team, role: "admin" });
  assert.equal(response.status, 200, await response.text());
  const ref = db.doc("profiles/" + uid);
  const p = (await ref.get()).data();
  assert.equal(p.role, "student");
  assert.deepEqual(Object.keys(p).sort(), [
    "created_at",
    "last_active_at",
    "role",
    "team_id",
    "total_active_seconds",
    "user_id",
  ]);
  return { uid, ref, token, refresh: async () => (await sign("signInWithPassword")).idToken };
}

test("only active codes for the enrolled team promote a student, and rules scope every report", async () => {
  const learner = await student(teamId),
    mentor = await student(teamId),
    outsider = await student(other);
  const secret = await issueCode();
  const codeDoc = db.doc("team_codes/" + teamId);
  await codeDoc.set({ code_hash: secret.code_hash, active: false, created_at: new Date() });
  const verify = (team, code) =>
    call(mentor.token, "verifySupervisorCode", { teamId: team, code }).then((r) => r.status);
  assert.equal(await verify(teamId, secret.code), 403);
  await codeDoc.update({ active: true });
  assert.equal(await verify(other, secret.code), 403);
  assert.equal(await verify(teamId, "00000000"), 403);
  assert.equal((await mentor.ref.get()).get("role"), "student");
  assert.equal(await read(learner.token, learner.ref.path, { role: { stringValue: "admin" } }), 403);
  assert.equal(await read(learner.token, learner.ref.path, { team_id: { stringValue: other } }), 403);
  assert.equal(await read(learner.token, mentor.ref.path), 403);
  assert.equal(await read(learner.token, learner.ref.path), 200);
  assert.equal(await verify(teamId, secret.code), 200);
  assert.equal(await read(mentor.token, learner.ref.path), 403);
  const supervisor = await mentor.refresh();
  assert.equal(await read(supervisor, learner.ref.path), 200);
  assert.equal(await read(supervisor, outsider.ref.path), 403);
  assert.equal(await read(supervisor, "profiles"), 403);
  assert.equal(await read(supervisor, "team_stats/" + other), 403);
  await grant(auth, outsider.ref, "admin", other);
  const admin = await outsider.refresh();
  for (const token of [learner.token, supervisor, admin]) {
    assert.equal(await read(token, codeDoc.path), 403);
    assert.equal(await read(token, codeDoc.path, { active: { booleanValue: true } }), 403);
  }
  for (const name of ["lab_progress", "lesson_progress", "pit_faults", "exam_attempts"]) {
    const path = name + "/" + learner.uid + "_test";
    await db.doc(path).set({ user_id: learner.uid, team_id: teamId });
    assert.equal(await read(learner.token, path), 200);
    assert.equal(await read(supervisor, path), 200);
    assert.equal(await read(outsider.token, path), 403);
    assert.equal(await read(admin, path), 200);
    const crossTeam = name + "/" + outsider.uid + "_test";
    await db.doc(crossTeam).set({ user_id: outsider.uid, team_id: other });
    assert.equal(await read(supervisor, crossTeam), 403);
    assert.equal(await read(admin, crossTeam), 200);
    await db.doc(crossTeam).delete();
    assert.equal(await read(supervisor, path, { user_id: { stringValue: mentor.uid } }), 403);
    await db.doc(path).delete();
  }
  const privateSave = "saves/" + learner.uid;
  await db.doc(privateSave).set({ snapshot: "{}" });
  assert.equal(await read(supervisor, privateSave), 403);
  assert.equal(await read(admin, privateSave), 403);
  await db.doc(privateSave).delete();
  const sessionId = randomUUID().replaceAll("-", "");
  for (const token of [null, learner.token, learner.token, supervisor]) {
    assert.equal((await call(token, "recordVisit", { sessionId })).status, 200);
  }
  assert.equal((await db.doc("team_stats/" + teamId).get()).get("visits"), 1);
  assert.equal((await db.doc("visits/" + sessionId).get()).get("user_id"), learner.uid);
  assert.equal(await read(supervisor, "visits/" + sessionId), 403);
  assert.equal(await read(admin, "visits/" + sessionId), 200);
  assert.equal((await call(learner.token, "recordActivity", { seconds: 23, lessonId: null })).status, 200);
  assert.equal((await learner.ref.get()).get("total_active_seconds"), 23);
  assert.equal((await call(learner.token, "recordActivity", { seconds: 500, lessonId: null })).status, 400);
  await mentor.ref.update({ role: "student" });
  assert.equal(await read(supervisor, learner.ref.path), 403);
  for (let i = 0; i < 2; i++) assert.equal(await verify(teamId, "00000000"), 403);
  assert.equal(await verify(teamId, secret.code), 429);
});
