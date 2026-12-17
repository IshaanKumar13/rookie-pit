import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "**/*.spec.ts",
  timeout: 180000,
  workers: 2,
  expect: { timeout: 12000 },
  use: {
    baseURL: "http://127.0.0.1:3462/rookie-pit/",
    channel: process.env.CI ? undefined : "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] },
  },
  webServer: {
    command: "node scripts/serve.mjs",
    url: "http://127.0.0.1:3462/rookie-pit/",
    reuseExistingServer: !process.env.CI,
  },
});
