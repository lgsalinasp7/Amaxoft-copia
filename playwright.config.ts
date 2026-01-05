import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_TEST_BASE_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false, // Ejecutar secuencialmente para evitar rate limiting
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1, // Permitir 1 retry en desarrollo
  workers: process.env.CI ? 1 : 1, // Solo 1 worker para evitar rate limiting
  timeout: 90000, // Timeout global de 90 segundos para cada test (aumentado para login lento)
  reporter: process.env.CI ? "html" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 60000,
    navigationTimeout: 120000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    // Comentar navegadores móviles y otros para reducir carga y rate limiting
    // Solo ejecutar chromium por defecto, otros navegadores se pueden ejecutar manualmente
    // {
    //   name: "firefox",
    //   use: { ...devices["Desktop Firefox"] },
    // },
    // {
    //   name: "webkit",
    //   use: { ...devices["Desktop Safari"] },
    // },
    // {
    //   name: "Mobile Chrome",
    //   use: { ...devices["Pixel 5"] },
    // },
    // {
    //   name: "Mobile Safari",
    //   use: { ...devices["iPhone 12"] },
    // },
  ],

  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
