import { defineConfig, devices } from "@playwright/test"

const frontendUrl = process.env.E2E_FRONTEND_URL ?? "http://localhost:8443"
const backendUrl = process.env.E2E_BACKEND_URL ?? "http://localhost:8080"

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  expect: {
    timeout: 7_000,
  },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI
    ? [["line"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: frontendUrl,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 8443",
    url: frontendUrl,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})

export { backendUrl }
