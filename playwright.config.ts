import { defineConfig, devices } from "@playwright/test";

// Runs against the production build (vite preview) in Playwright's own isolated browser.
export default defineConfig({
  testDir: "tests",
  timeout: 30_000,
  use: { baseURL: "http://localhost:4173/pawneighbor/", ...devices["iPhone 13"], browserName: "chromium" },
  webServer: {
    command: "npm run build && npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173/pawneighbor/home",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
