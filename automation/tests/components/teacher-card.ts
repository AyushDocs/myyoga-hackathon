import { Locator } from '@playwright/test';

export interface TeacherCardComponent {
  root: Locator;
}

export function createTeacherCard(root: Locator): TeacherCardComponent {
  return {
    root,
    
    async getName(): Promise<string> {
      return root.locator('[data-testid="name"]').textContent() || '';
    },

    async getRating(): Promise<string> {
      return root.locator('[data-testid="rating"]').textContent() || '';
    },

    async getSpecialties(): Promise<string[]> {
      return root.locator('[data-testid="specialties"] li').allTextContents();
    },

    async getLanguages(): Promise<string[]> {
      return root.locator('[data-testid="languages"] li').allTextContents();
    },

    async click(): Promise<void> {
      await root.click();
    },

    async hover(): Promise<void> {
      await root.hover();
    },

    async isVisible(): Promise<boolean> {
      return root.isVisible();
    },
  };
}

export function createSlotCard(root: Locator) {
  return {
    root,

    async getTime(): Promise<string> {
      return root.locator('[data-testid="time"]').textContent() || '';
    },

    async isAvailable(): Promise<boolean> {
      const badge = root.locator('[data-testid="availability"]');
      const text = await badge.textContent() || '';
      return text.toLowerCase().includes('available');
    },

    async getDuration(): Promise<string> {
      return root.locator('[data-testid="duration"]').textContent() || '';
    },

    async click(): Promise<void> {
      await root.click();
    },

    async select(): Promise<void> {
      await root.locator('input[type="checkbox"], input[type="radio"]').check();
    },
  };
}

export function createBookingCard(root: Locator) {
  return {
    root,

    async getId(): Promise<string> {
      return root.getAttribute('data-booking-id') || '';
    },

    async getTeacherName(): Promise<string> {
      return root.locator('[data-testid="teacher-name"]').textContent() || '';
    },

    async getSlotTime(): Promise<string> {
      return root.locator('[data-testid="slot-time"]').textContent() || '';
    },

    async getStatus(): Promise<string> {
      return root.locator('[data-testid="status"]').textContent() || '';
    },

    async clickCancel(): Promise<void> {
      await root.locator('button:has-text("Cancel")').click();
    },

    async clickReschedule(): Promise<void> {
      await root.locator('button:has-text("Reschedule")').click();
    },

    async clickViewDetails(): Promise<void> {
      await root.locator('button:has-text("View Details")').click();
    },
  };
}

export function createModal(root: Locator) {
  return {
    root,

    async isVisible(): Promise<boolean> {
      return root.isVisible();
    },

    async getTitle(): Promise<string> {
      return root.locator('h1, h2, h3').first().textContent() || '';
    },

    async getContent(): Promise<string> {
      return root.locator('[data-testid="content"]').textContent() || '';
    },

    async close(): Promise<void> {
      const closeButton = root.locator('button:has-text("Close"), root.locator('[data-testid="close"]');
      if (await closeButton.isVisible()) {
        await closeButton.click();
      } else {
        await root.locator('button[class*="close"]').click();
      }
    },

    async confirm(): Promise<void> {
      await root.locator('button:has-text("Confirm"), button:has-text("Yes")').click();
    },

    async cancel(): Promise<void> {
      await root.locator('button:has-text("Cancel"), button:has-text("No")').click();
    },
  };
}

export function createForm(root: Locator) {
  return {
    root,

    async fill(field: string, value: string): Promise<void> {
      await root.locator(`[name="${field}"]`).fill(value);
    },

    async select(field: string, value: string): Promise<void> {
      await root.locator(`[name="${field}"]`).selectOption(value);
    },

    async check(field: string): Promise<void> {
      await root.locator(`[name="${field}"]`).check();
    },

    async submit(): Promise<void> {
      await root.locator('button[type="submit"]').click();
    },

    async reset(): Promise<void> {
      await root.locator('button[type="reset"]').click();
    },

    async hasError(field: string): Promise<boolean> {
      return root.locator(`[name="${field}"][aria-invalid="true"]`).isVisible();
    },

    async getErrorMessage(field: string): Promise<string> {
      return root.locator(`[name="${field}"]`).locator('..').locator('[aria-live]').textContent() || '';
    },
  };
}