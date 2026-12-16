import { defineConfig, devices } from "@playwright/test";

/*
 * Tests run against the Cloudflare preview build (`npm run preview`, port 8787), the same build
 * that ships. A preview already running on 8787 is reused.
 */
const PORT = 8787;
/** Locally, the installed Google Chrome. In CI, Playwright's Chromium (`npx playwright install chromium`). */
const channel = process.env.CI ? undefined : "chrome";

export default defineConfig({
  testDir: "tests",
  timeout: 60_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel, viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel } },
  ],
  webServer: {
    command: "npm run preview",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 600_000,
  },
});
