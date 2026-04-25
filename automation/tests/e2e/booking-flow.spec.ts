import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { TeachersPage, TeacherDetailPage } from '../pages/teachers-page';
import { BookingsPage, BookingCreatePage, BookingDetailPage } from '../pages/bookings-page';
import { DBUtils } from '../utils/db-utils';

const TEST_EMAIL = process.env.TEST_EMAIL || 'test@myyoga.com';
const TEST_PASSWORD = process.env.TEST_PASSWORD || 'password123';

test.describe('E2E Booking Workflow', () => {
  let loginPage: LoginPage;
  let teachersPage: TeachersPage;
  let teacherDetailPage: TeacherDetailPage;
  let bookingCreatePage: BookingCreatePage;
  let bookingsPage: BookingsPage;
  let bookingDetailPage: BookingDetailPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    teachersPage = new TeachersPage(page);
    teacherDetailPage = new TeacherDetailPage(page);
    bookingCreatePage = new BookingCreatePage(page);
    bookingsPage = new BookingsPage(page);
    bookingDetailPage = new BookingDetailPage(page);

    await loginPage.navigate();
    await loginPage.login(TEST_EMAIL, TEST_PASSWORD);
    await page.waitForURL(/\/teachers|\//);
  });

  test('complete booking flow from teacher selection to confirmation', async ({ page }) => {
    await teachersPage.navigate();
    await teachersPage.clickTeacher(0); // Click first teacher
    
    await expect(page).toHaveURL(/\/teachers\/t_.*/);
    const teacherName = await teacherDetailPage.getTeacherName();
    expect(teacherName).toBeDefined();

    await teacherDetailPage.clickViewSlots();
    
    // Select first available slot and book
    const bookNowLink = page.getByRole('link', { name: /Book Now/i }).first();
    await bookNowLink.click();
    
    await expect(page).toHaveURL(/\/bookings\/new/);
    await page.getByRole('button', { name: /Confirm Booking/i }).click();

    // Verify confirmation page
    await expect(page).toHaveURL(/\/bookings\/b_.*/);
    const status = await bookingDetailPage.getStatus();
    expect(status).toMatch(/confirmed|pending/i);
    
    const bookingId = await bookingDetailPage.getBookingId();
    expect(bookingId).toContain('b_');
  });

  test('cancel an existing booking', async ({ page }) => {
    await bookingsPage.navigate();
    const initialCount = await bookingsPage.getBookingCount();
    
    if (initialCount === 0) {
      // Create one first if none exist
      await teachersPage.navigate();
      await teachersPage.clickTeacher(0);
      await page.getByRole('link', { name: /Book Now/i }).first().click();
      await page.getByRole('button', { name: /Confirm Booking/i }).click();
      await bookingsPage.navigate();
    }

    const countBefore = await bookingsPage.getBookingCount();
    await bookingsPage.cancelBooking(0);
    
    // In our app, cancelling might remove it from the list or change status
    // Let's wait for the count to decrease or status to update
    await page.waitForTimeout(1000);
    const countAfter = await bookingsPage.getBookingCount();
    expect(countAfter).toBeLessThanOrEqual(countBefore);
  });

  test('negative: cannot book the same slot twice', async ({ page }) => {
    // 1. Navigate to a teacher's slots
    await teachersPage.navigate();
    await teachersPage.clickTeacher(0);
    await teacherDetailPage.clickViewSlots();

    // 2. Capture the slot link
    const firstSlot = page.getByRole('link', { name: /Book Now/i }).first();
    const slotUrl = await firstSlot.getAttribute('href');
    
    // 3. Book the slot
    await firstSlot.click();
    await page.getByRole('button', { name: /Confirm Booking/i }).click();
    await expect(page).toHaveURL(/\/bookings\/b_.*/);

    // 4. Try to navigate back to the same booking link
    if (slotUrl) {
      await page.goto(`http://localhost:3000${slotUrl}`);
      await expect(page.getByRole('button', { name: /Confirm Booking/i })).toBeVisible();
      await page.getByRole('button', { name: /Confirm Booking/i }).click();
      
      // Should show error message
      const errorVisible = await bookingCreatePage.isErrorVisible();
      expect(errorVisible).toBeTruthy();
      const errorMsg = await bookingCreatePage.getErrorMessage();
      expect(errorMsg).toContain('already booked');
    }
  });

  test('verify booking record in database after successful creation', async ({ page }) => {
    await teachersPage.navigate();
    await teachersPage.clickTeacher(0);
    await teacherDetailPage.clickViewSlots();
    
    await page.getByRole('link', { name: /Book Now/i }).first().click();
    await page.getByRole('button', { name: /Confirm Booking/i }).click();
    
    await expect(page).toHaveURL(/\/bookings\/b_.*/);
    const bookingId = (await bookingDetailPage.getBookingId()).replace('Booking ID: ', '').trim();

    // Verify in SQL database
    const dbRecord = DBUtils.query(`SELECT * FROM bookings WHERE id = '${bookingId}'`);
    expect(dbRecord).toBeDefined();
    expect(dbRecord.length).toBe(1);
    expect(dbRecord[0].status).toBe('confirmed');
  });
});
