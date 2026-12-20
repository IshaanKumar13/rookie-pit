export const versions = { web: "2026.2.2", java: 17 };
export const repo = "https://github.com/IshaanKumar13/rookie-pit";
export const base = (process.env.NEXT_PUBLIC_BASE_PATH || "")
  .replace(/^\/*(.+?)\/*$/, "/$1")
  .replace(/^\/$/, "");
