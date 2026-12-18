// Operator-only CLI. This file is excluded from the deployed Functions bundle.
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const { validTeam, issueCode, grant } = require("./src/access");

async function main() {
  const [action, id] = process.argv.slice(2);
  const projectId = process.env.GCLOUD_PROJECT;
  if (!projectId) throw Error("Set GCLOUD_PROJECT to the intended Firebase project.");
  initializeApp({ projectId });
  const db = getFirestore();
  if (action === "admin" && id && !id.includes("/")) {
    const ref = db.collection("profiles").doc(id);
    const profile = (await ref.get()).data();
    if (!profile) throw Error("Create the account in Rookie Pit first.");
    await grant(getAuth(), ref, "admin", profile.team_id);
    console.log("Admin granted. Sign out and back in.");
  } else if (action === "code" && validTeam(id)) {
    const { code, code_hash } = await issueCode();
    await db.collection("team_codes").doc(id).set({
      active: true,
      code_hash,
      created_at: FieldValue.serverTimestamp(),
    });
    console.log("Store this code privately. It is shown once.", code);
  } else if (action === "disable" && validTeam(id)) {
    await db.collection("team_codes").doc(id).update({ active: false });
  } else throw Error("Use admin UID, code TEAM_NUMBER, or disable TEAM_NUMBER.");
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
