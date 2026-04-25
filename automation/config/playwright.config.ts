import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '../tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  timeout: 30000,
  expect: {
    timeout: 5000,
    toHaveScreenshot: { threshold: 0.05 },
  },
  reporter: [
    ['html', { outputFolder: '../reports/html' }],
    ['json', { outputFile: '../reports/test-results.json' }],
    ['list'],
  ],
  coverage: {
    provider: 'v8',
    reporter: [
      ['text'],
      ['html', { outputFolder: '../reports/coverage/html' }],
      ['lcov', { outputFile: '../reports/coverage/lcov.info' }],
      ['json', { outputFile: '../reports/coverage/coverage.json' }],
    ],
    include: [
      'src/**',
      'backend/**'
    ],
    exclude: [
      '**/*.d.ts',
      '**/*.test.ts',
      '**/*.spec.ts',
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
    ],
    extension: ['.ts', '.js', '.tsx', '.jsx'],
  },
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:8080/api/v1',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 30000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /.*\.(spec|test)\.ts/,
    },
  ],
  webServer: {
    command: process.env.WEB_SERVER_COMMAND || 'npm run dev',
    url: process.env.BASE_URL || 'http://localhost:8080/api/v1',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  grep: {
    invert: process.env.SKIP_SLOW ? ['@slow'] : undefined,
  },
  grepInvert: process.env.SKIP_SLOW ? /@slow/ : undefined,
});