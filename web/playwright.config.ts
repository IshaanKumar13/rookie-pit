import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:" + (process.env.PORT || 3462) + "/rookie-pit/";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 180000,
  workers: 2,
  expect: { timeout: 12000 },
  use: {
    baseURL,
    channel: process.env.CI ? undefined : "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] },
  },
  webServer: {
    command: "node scripts/serve.mjs",
    url: baseURL,
    reuseExistingServer: false,
  },
});
