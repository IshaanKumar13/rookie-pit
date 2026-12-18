const { randomBytes, randomInt, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const derive = promisify(scrypt);

function validTeam(id) {
  return typeof id === "string" && /^[1-9]\d{0,5}$/.test(id);
}

async function issueCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join("");
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(code, salt, 32);
  return { code, code_hash: salt + ":" + hash.toString("hex") };
}

async function matches(code, stored) {
  if (!/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(stored)) return false;
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(await derive(code, salt, 32), Buffer.from(hash, "hex"));
}

// Rules check both records. A partially applied promotion never grants access.
async function grant(auth, profile, role, teamId) {
  const user = await auth.getUser(profile.id);
  await auth.setCustomUserClaims(profile.id, { ...user.customClaims, role, teamId });
  await profile.update({ role });
}

module.exports = { validTeam, issueCode, matches, grant };
