import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';

const TEST_EMAIL = process.env.TEST_EMAIL || 'test@myyoga.com';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'password123';

test.describe('Authentication Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('successful login with valid credentials', async ({ page }) => {
    await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
    
    // Should redirect to teachers page or dashboard
    await expect(page).toHaveURL(/\/teachers|\//);
    
    // Verify login state (e.g., logout button or profile link)
    const logoutBtn = page.getByRole('button', { name: /Logout/i });
    await expect(logoutBtn).toBeVisible();
  });

  test('failed login with invalid credentials', async ({ page }) => {
    await loginPage.login(TEST_EMAIL, 'wrongpassword');
    
    // Should stay on login page and show error
    await expect(page).toHaveURL(/\/login/);
    const errorVisible = await loginPage.isErrorVisible();
    expect(errorVisible).toBeTruthy();
    
    const message = await loginPage.getErrorMessage();
    expect(message).toContain('Invalid credentials');
  });

  test('login button should be disabled with empty fields', async ({ page }) => {
    // Both empty
    expect(await loginPage.isSubmitEnabled()).toBeFalsy();
    
    // Only email filled
    await page.getByLabel(/Email/i).fill(TEST_EMAIL);
    expect(await loginPage.isSubmitEnabled()).toBeFalsy();
    
    // Only password filled
    await page.getByLabel(/Email/i).fill('');
    await page.getByLabel(/Password/i).fill(TEST_PASSWORD);
    expect(await loginPage.isSubmitEnabled()).toBeFalsy();
  });
});
