import { Page, Route } from '@playwright/test';
import { MockData } from './factories';

export class MockServer {
  private routes: Array<{ pattern: string | RegExp; handler: (route: Route) => void }> = [];

  constructor(private page: Page) {}

  static async create(page: Page): Promise<MockServer> {
    return new MockServer(page);
  }

  async login() {
    await this.page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          token: 'mock-token-' + Date.now(),
          user: MockData.users.student,
        }),
      });
    });
    return this;
  }

  async mockTeachers() {
    await this.page.route('**/api/v1/teachers*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [MockData.teachers.default, MockData.teachers.secondary],
          total: 2,
        }),
      });
    });
    return this;
  }

  async mockTeacher(id: string) {
    await this.page.route(`**/api/v1/teachers/${id}`, async route => {
      const teacher = id === 't_001' ? MockData.teachers.default : MockData.teachers.secondary;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(teacher),
      });
    });
    return this;
  }

  async mockSlots(teacherId: string) {
    await this.page.route(`**/api/v1/teachers/${teacherId}/slots`, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [MockData.slots.available],
          total: 1,
        }),
      });
    });
    return this;
  }

  async mockBookings() {
    await this.page.route('**/api/v1/bookings*', async route => {
      const method = route.request().method();
      
      if (method === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: [MockData.bookings.pending, MockData.bookings.confirmed],
            total: 2,
          }),
        });
      } else if (method === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            bookingId: 'b_new_' + Date.now(),
            status: 'confirmed',
          }),
        });
      }
    });
    return this;
  }

  async mockHealth() {
    await this.page.route('**/api/v1/health', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'healthy',
          version: '1.0.0',
          timestamp: new Date().toISOString(),
        }),
      });
    });
    return this;
  }

  async mockAll() {
    await this.mockHealth();
    await this.mockLogin();
    await this.mockTeachers();
    await this.mockSlots('t_001');
    await this.mockBookings();
    return this;
  }

  async mockLogin() {
    return this.login();
  }

  async mock404(path: string) {
    await this.page.route(`**${path}`, async route => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'NOT_FOUND',
          message: 'Resource not found',
          traceId: 'mock-' + Date.now(),
        }),
      });
    });
    return this;
  }

  async mockError(path: string, code: string, message: string) {
    await this.page.route(`**${path}`, async route => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          code,
          message,
          traceId: 'mock-' + Date.now(),
        }),
      });
    });
    return this;
  }

  async mockDelay(ms: number) {
    await this.page.route('**/api/**', async route => {
      await new Promise(resolve => setTimeout(resolve, ms));
      await route.continue();
    });
    return this;
  }

  async mockNetworkError(path: string, errorMessage: string) {
    await this.page.route(`**${path}`, route => {
      return route.abort('failed', errorMessage);
    });
    return this;
  }
}

export const mockFixtures = {
  mockPage: async ({ page }, use) => {
    const mock = await MockServer.create(page);
    await use(mock);
  },
};