import { defineConfig, devices } from "@playwright/test";

const BASE = "http://127.0.0.1:5197/los-ninios-pa-cuando/";

/** Browser tests against the production build (vite preview). */
export default defineConfig({
  testDir: "tests/browser",
  timeout: 60_000,
  fullyParallel: true,
  workers: 2,
  reporter: [["list"]],
  use: { baseURL: BASE, trace: "retain-on-failure", locale: "es-ES" },
  webServer: { command: "npx vite preview --host 127.0.0.1 --port 5197 --strictPort", url: BASE, reuseExistingServer: false, timeout: 60_000 },
  projects: [
    // channel "chrome": uses the installed Chrome, with no browser download.
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "small-phone", use: { ...devices["Pixel 7"], channel: "chrome", viewport: { width: 360, height: 700 } } },
  ],
});
