import { test as base, beforeEach, afterEach, beforeAll, afterAll } from '@playwright/test';

export const test = base.extend({
  loggedInPage: async ({ page, baseURL }, use) => {
    const login = async () => {
      const loginUrl = `${baseURL}/login`;
      await page.goto(loginUrl);
      await page.fill('input[name="email"]', process.env.TEST_USER_EMAIL || 'test@example.com');
      await page.fill('input[name="password"]', process.env.TEST_USER_PASSWORD || 'testpassword');
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/(dashboard|home|teachers)/);
    };

    await use(login);
  },
});

export { expect } from '@playwright/test';

beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.addEventListener('pageerror', () => {
      console.error('Page error occurred');
    });
  });
});

afterEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));

  if (errors.length > 0) {
    console.log('Page errors:', errors);
  }
});

beforeAll(async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(process.env.BASE_URL || 'http://localhost:8080/api/v1/health');

  await context.close();
});

afterAll(async ({ browser }) => {
  const contexts = browser.contexts();
  await Promise.all(contexts.map(ctx => ctx.close()));
});