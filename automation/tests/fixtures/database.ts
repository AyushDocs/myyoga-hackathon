import { test as base, beforeAll, afterAll } from '@playwright/test';
import { mockServer, type MockServer } from './mocks';

export const dbTest = base.extend<{
  mockDb: MockDb;
}>({
  mockDb: async ({ page }, use) => {
    const db = new MockDb(page);
    await db.setup();
    await use(db);
    await db.cleanup();
  },
});

export class MockDb {
  private page: any;
  private data: Map<string, unknown[]> = new Map();

  constructor(page: any) {
    this.page = page;
  }

  async setup(): Promise<void> {
    this.data.set('teachers', []);
    this.data.set('users', []);
    this.data.set('bookings', []);
    this.data.set('slots', []);

    await this.page.route('**/api/v1/**', async route => {
      const url = new URL(route.request().url());
      const path = url.pathname;
      const method = route.request().method();

      if (path === '/api/v1/teachers' && method === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: this.data.get('teachers'), total: this.data.get('teachers')?.length }),
        });
      } else if (path.startsWith('/api/v1/teachers/') && method === 'GET') {
        const id = path.split('/')[3];
        const teacher = this.data.get('teachers')?.find(t => (t as any).id === id);
        await route.fulfill({
          status: teacher ? 200 : 404,
          contentType: 'application/json',
          body: JSON.stringify(teacher || { error: 'Not found' }),
        });
      } else if (path === '/api/v1/bookings' && method === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: this.data.get('bookings'), total: this.data.get('bookings')?.length }),
        });
      } else if (path === '/api/v1/bookings' && method === 'POST') {
        const body = await route.request().postData();
        const booking = { ...JSON.parse(body), id: 'b_' + Date.now(), status: 'confirmed' };
        this.data.get('bookings')?.push(booking);
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(booking),
        });
      }
    });
  }

  async cleanup(): Promise<void> {
    this.data.clear();
  }

  addTeacher(teacher: any): void {
    this.data.get('teachers')?.push(teacher);
  }

  addUser(user: any): void {
    this.data.get('users')?.push(user);
  }

  addBooking(booking: any): void {
    this.data.get('bookings')?.push(booking);
  }

  addSlot(slot: any): void {
    this.data.get('slots')?.push(slot);
  }

  getTeachers(): any[] {
    return this.data.get('teachers') || [];
  }

  getBookings(): any[] {
    return this.data.get('bookings') || [];
  }

  clearTeachers(): void {
    this.data.set('teachers', []);
  }

  clearBookings(): void {
    this.data.set('bookings', []);
  }

  clearAll(): void {
    this.data.forEach((_, key) => this.data.set(key, []));
  }
}

export interface TestUser {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
}

export interface TestTeacher {
  id: string;
  name: string;
  specialties: string[];
  languages: string[];
  timezone: string;
  rating: number;
}

export interface TestBooking {
  id: string;
  userId: string;
  teacherId: string;
  slotId: string;
  status: string;
}

export const TestFixtures = {
  studentUser: {
    id: 'u_student_001',
    email: 'student@test.com',
    name: 'Test Student',
    role: 'student' as const,
  },
  teacherUser: {
    id: 'u_teacher_001',
    email: 'teacher@test.com',
    name: 'Test Teacher',
    role: 'teacher' as const,
  },
  adminUser: {
    id: 'u_admin_001',
    email: 'admin@test.com',
    name: 'Test Admin',
    role: 'admin' as const,
  },
  sampleTeacher: {
    id: 't_001',
    name: 'John Doe',
    specialties: ['vinyasa', 'hatha'],
    languages: ['en'],
    timezone: 'America/New_York',
    rating: 4.8,
  },
  sampleSlot: {
    id: 's_001',
    teacherId: 't_001',
    startTime: new Date(Date.now() + 86400000).toISOString(),
    endTime: new Date(Date.now() + 90000000).toISOString(),
    timezone: 'UTC',
    available: true,
  },
};