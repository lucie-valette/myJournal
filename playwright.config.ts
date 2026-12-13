import { defineConfig, devices } from '@playwright/test';

/**
 * Tests de bout en bout.
 * - En local : construit puis lance l'application sur une base temporaire.
 * - En CI : E2E_BASE_URL pointe vers le conteneur Docker à tester.
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:3300';
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'ordinateur',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { executablePath: process.env.CHROME_PATH },
      },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Pixel 7'],
        launchOptions: { executablePath: process.env.CHROME_PATH },
      },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'npm run build && node apps/api/dist/index.js',
        url: `${baseURL}/api/health`,
        reuseExistingServer: false,
        timeout: 120_000,
        env: {
          PORT: '3300',
          WEB_DIR: 'apps/web/dist',
          DATA_DIR: `${process.env.TMPDIR ?? '/tmp'}/myjournal-e2e-${Date.now()}`,
          LOG_LEVEL: 'warn',
        },
      },
});
