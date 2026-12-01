import { defineConfig, devices } from "@playwright/test";

// Runs against the production build (vite preview) in Playwright's own isolated browser.
// Set E2E_BASE_URL to test a deployed copy, e.g. https://zhan0891.github.io/pawneighbor/
const remote = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  use: { baseURL: remote ?? "http://localhost:4173/pawneighbor/", ...devices["iPhone 13"], browserName: "chromium" },
  webServer: remote ? undefined : {
    command: "npm run build && npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173/pawneighbor/home",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
