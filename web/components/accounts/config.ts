export const config = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL,
  key: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
};
export const configured = Object.values(config).every(Boolean);
export const viewKey = (id: string) => "rookie-pit:view:" + id;
export const previewId = (id: string, role: string) => id + ":preview:" + role;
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
