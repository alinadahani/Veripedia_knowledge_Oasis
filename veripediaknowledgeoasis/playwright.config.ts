import { defineConfig, devices } from "@playwright/test";

// Smoke tests against the static export in ./out (run `npm run build` first),
// served under /vko/ exactly as on concitor.org. Test paths are relative to baseURL.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:4173/vko/",
    trace: "off",
    // Optional: point at an already-installed Chromium instead of `npx playwright install`.
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH }
      : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: "node e2e/serve.mjs",
    url: "http://localhost:4173/vko/",
    reuseExistingServer: !process.env.CI,
  },
});
