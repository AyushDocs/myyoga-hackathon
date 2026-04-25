import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['json', { outputFile: '../reports/perf-test-results.json' }],
    ['list'],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:8080/api/v1',
    trace: 'on-first-retry',
    httpCredentials: {
      username: process.env.TEST_USERNAME || 'test',
      password: process.env.TEST_PASSWORD || 'test',
    },
  },
  projects: [
    {
      name: 'perf-chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  timeout: 30000,
});