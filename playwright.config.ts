import { defineConfig, devices } from "@playwright/test";

const mount = "http://127.0.0.1:4178/exercise-art-catalog/";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: mount, channel: process.env.PLAYWRIGHT_CHANNEL, reducedMotion: "reduce", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  webServer: {
    command: "npm run preview -- --base /exercise-art-catalog/ --port 4178",
    url: mount,
  },
});
