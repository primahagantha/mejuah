import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? "50%" : undefined,
  reporter: process.env.CI ? [["html", { open: "never" }], ["list"]] : "list",
  use: {
    baseURL: "http://localhost:4321",
    headless: true,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npx cross-env DEPLOY_TARGET=node astro dev --port 4321",
    url: "http://localhost:4321",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      DATABASE_URL: "postgres://postgres:postgres@localhost:5432/boilerplate",
      BETTER_AUTH_SECRET: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
      APP_URL: "http://localhost:4321",
      CORS_ORIGINS: "http://localhost:4321",
    },
  },
});
