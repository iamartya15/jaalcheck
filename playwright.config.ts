import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:3100",
    // Reuse an already-installed Chromium when the pinned revision is absent.
    ...(process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } } : {}),
  },
  projects: [{ name: "mobile-chromium", use: { ...devices["Pixel 7"] } }],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: "npm run build && npm run start -- -p 3100",
    url: "http://localhost:3100", timeout: 180000, reuseExistingServer: true,
  },
});
