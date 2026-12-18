export const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const configured = Object.values(config).every(Boolean);
export const emulator = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "true";
export const randomId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
let current: string | undefined;
export function sessionId() {
  if (current) return current;
  const key = "rookie-pit:session";
  try {
    current = sessionStorage.getItem(key) || randomId();
    sessionStorage.setItem(key, current);
  } catch {
    current ??= randomId();
  }
  return current;
}
