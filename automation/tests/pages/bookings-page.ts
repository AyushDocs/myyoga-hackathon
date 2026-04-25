import { BasePage } from './base-page';

export class BookingsPage extends BasePage {
  private bookingItems = '[data-testid="booking-item"]';
  private createBookingButton = 'button:has-text("New Booking")';
  private noBookingsMessage = 'text=No bookings yet';
  private filterTabs = '[data-testid="filter-tabs"]';
  private loadingSpinner = '[data-testid="loading"]';

  async navigate(): Promise<void> {
    await super.navigate('/bookings');
    await this.waitForBookingsLoad();
  }

  async waitForBookingsLoad(): Promise<void> {
    await this.page.waitForSelector(this.bookingItems, { timeout: 10000 }).catch(() => {});
    await this.waitForNetworkIdle();
  }

  async getBookingCount(): Promise<number> {
    return this.page.locator(this.bookingItems).count();
  }

  async clickNewBooking(): Promise<void> {
    await this.click(this.createBookingButton);
  }

  async hasNoBookings(): Promise<boolean> {
    return this.isVisible(this.noBookingsMessage);
  }

  async filterByStatus(status: 'all' | 'pending' | 'confirmed' | 'cancelled'): Promise<void> {
    await this.click(`[data-testid="filter-${status}"]`);
    await this.waitForBookingsLoad();
  }

  async getBookingDetails(index: number = 0): Promise<BookingDetails> {
    const card = this.page.locator(this.bookingItems).nth(index);
    return {
      id: await card.getAttribute('data-booking-id') || '',
      teacherName: await card.locator('[data-testid="teacher-name"]').textContent() || '',
      slotTime: await card.locator('[data-testid="slot-time"]').textContent() || '',
      status: await card.locator('[data-testid="status"]').textContent() || '',
    };
  }

  async cancelBooking(index: number = 0): Promise<void> {
    const card = this.page.locator(this.bookingItems).nth(index);
    await card.locator('button:has-text("Cancel")').click();
    await this.page.waitForTimeout(500);
  }

  async rescheduleBooking(index: number = 0): Promise<void> {
    const card = this.page.locator(this.bookingItems).nth(index);
    await card.locator('button:has-text("Reschedule")').click();
  }
}

interface BookingDetails {
  id: string;
  teacherName: string;
  slotTime: string;
  status: string;
}

export class BookingCreatePage extends BasePage {
  private teacherSelect = 'select[name="teacher"]';
  private slotSelect = 'select[name="slot"]';
  private submitButton = 'button[type="submit"]';
  private successMessage = '[data-testid="success-message"]';
  private errorMessage = '[data-testid="error-message"]';
  private loadingSpinner = '[data-testid="loading"]';
  private summarySection = '[data-testid="booking-summary"]';

  async navigate(): Promise<void> {
    await super.navigate('/bookings/new');
  }

  async selectTeacher(teacherId: string): Promise<void> {
    await this.page.selectOption(this.teacherSelect, teacherId);
    await this.waitForSlotsLoad();
  }

  async selectSlot(slotId: string): Promise<void> {
    await this.page.selectOption(this.slotSelect, slotId);
  }

  async submitBooking(): Promise<void> {
    await this.click(this.submitButton);
    await this.page.waitForTimeout(1000);
  }

  async waitForSlotsLoad(): Promise<void> {
    await this.page.waitForSelector(this.slotSelect, { timeout: 5000 }).catch(() => {});
  }

  async isSuccessVisible(): Promise<boolean> {
    return this.isVisible(this.successMessage);
  }

  async isErrorVisible(): Promise<boolean> {
    return this.isVisible(this.errorMessage);
  }

  async getSuccessMessage(): Promise<string> {
    return this.getText(this.successMessage);
  }

  async getErrorMessage(): Promise<string> {
    return this.getText(this.errorMessage);
  }

  async getSummary(): Promise<string> {
    return this.getText(this.summarySection);
  }

  async hasAvailableSlots(): Promise<boolean> {
    const options = await this.page.locator(`${this.slotSelect} option`).count();
    return options > 1;
  }
}

export class BookingDetailPage extends BasePage {
  private bookingId = '[data-testid="booking-id"]';
  private teacherName = '[data-testid="teacher-name"]';
  private slotTime = '[data-testid="slot-time"]';
  private status = '[data-testid="status"]';
  private cancelButton = 'button:has-text("Cancel Booking")';
  private rescheduleButton = 'button:has-text("Reschedule")';

  async navigate(bookingId: string): Promise<void> {
    await super.navigate(`/bookings/${bookingId}`);
  }

  async getBookingId(): Promise<string> {
    return this.getText(this.bookingId);
  }

  async getTeacherName(): Promise<string> {
    return this.getText(this.teacherName);
  }

  async getSlotTime(): Promise<string> {
    return this.getText(this.slotTime);
  }

  async getStatus(): Promise<string> {
    return this.getText(this.status);
  }

  async clickCancel(): Promise<void> {
    await this.click(this.cancelButton);
    await this.handleConfirmation();
  }

  async clickReschedule(): Promise<void> {
    await this.click(this.rescheduleButton);
  }

  private async handleConfirmation(): Promise<void> {
    const confirmButton = this.page.locator('button:has-text("Confirm")');
    if (await confirmButton.isVisible()) {
      await confirmButton.click();
    }
    await this.page.waitForTimeout(500);
  }
}