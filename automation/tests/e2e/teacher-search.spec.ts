import { test, expect } from '@playwright/test';
import { TeachersPage } from '../pages/teachers-page';
import { LoginPage } from '../pages/login-page';

const TEST_EMAIL = process.env.TEST_EMAIL || 'test@myyoga.com';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'password123';

test.describe('Teacher Search and Filtering', () => {
  let teachersPage: TeachersPage;
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    teachersPage = new TeachersPage(page);
    
    // Login first as teachers page is likely protected
    await loginPage.navigate();
    await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
    await page.waitForURL(/\/teachers|\//);
    
    if (!page.url().includes('/teachers')) {
      await teachersPage.navigate();
    }
  });

  test('search for a teacher by name', async () => {
    const teacherName = 'Aarya Devi';
    await teachersPage.searchTeachers(teacherName);
    
    const count = await teachersPage.getTeacherCount();
    expect(count).toBeGreaterThan(0);
    
    const names = await teachersPage.getTeacherNames();
    expect(names[0]).toContain(teacherName);
  });

  test('filter teachers by specialty', async () => {
    const specialty = 'Vinyasa';
    await teachersPage.filterBySpecialty(specialty);
    
    const specialties = await teachersPage.getTeacherSpecialties(0);
    expect(specialties).toContain(specialty);
  });

  test('show "No results" when search query has no matches', async () => {
    await teachersPage.searchTeachers('NonExistentTeacherName123');
    
    const count = await teachersPage.getTeacherCount();
    expect(count).toBe(0);
    
    const hasNoResults = await teachersPage.hasNoResults();
    expect(hasNoResults).toBeTruthy();
  });

  test('teacher cards should display correct rating and info', async () => {
    const rating = await teachersPage.getTeacherRating(0);
    expect(parseFloat(rating)).toBeGreaterThanOrEqual(0);
    expect(parseFloat(rating)).toBeLessThanOrEqual(5);
  });
});
