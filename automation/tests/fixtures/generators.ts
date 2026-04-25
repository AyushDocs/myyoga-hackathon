export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
}

export interface Teacher {
  id: string;
  name: string;
  specialties: string[];
  languages: string[];
  timezone: string;
  rating: number;
  bio?: string;
}

export interface SessionSlot {
  id: string;
  teacherId: string;
  startTime: string;
  endTime: string;
  timezone: string;
  available: boolean;
}

export interface Booking {
  id: string;
  userId: string;
  teacherId: string;
  slotId: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export class DataGenerator {
  private counter = Date.now();

  generateId(prefix: string = 'id'): string {
    return `${prefix}_${++this.counter}`;
  }

  generateEmail(): string {
    return `test+${this.counter}@example.com`;
  }

  generateUser(overrides: Partial<User> = {}): User {
    return {
      id: this.generateId('u'),
      email: this.generateEmail(),
      password: 'TestPass123!',
      name: `Test User ${this.counter}`,
      role: 'student',
      ...overrides,
    };
  }

  generateTeacher(overrides: Partial<Teacher> = {}): Teacher {
    return {
      id: this.generateId('t'),
      name: `Teacher ${this.counter}`,
      specialties: ['vinyasa', 'hatha'],
      languages: ['en'],
      timezone: 'UTC',
      rating: 4.5,
      ...overrides,
    };
  }

  generateSlot(teacherId: string, overrides: Partial<SessionSlot> = {}): SessionSlot {
    const start = new Date(Date.now() + 86400000);
    const end = new Date(start.getTime() + 3600000);
    
    return {
      id: this.generateId('s'),
      teacherId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      timezone: 'UTC',
      available: true,
      ...overrides,
    };
  }

  generateBooking(userId: string, teacherId: string, slotId: string, overrides: Partial<Booking> = {}): Booking {
    const now = new Date().toISOString();
    
    return {
      id: this.generateId('b'),
      userId,
      teacherId,
      slotId,
      status: 'confirmed',
      createdAt: now,
      updatedAt: now,
      ...overrides,
    };
  }

  generateBulkBookings(count: number, userId: string, teacherId: string): Booking[] {
    const bookings: Booking[] = [];
    for (let i = 0; i < count; i++) {
      bookings.push(this.generateBooking(userId, teacherId, this.generateId('s')));
    }
    return bookings;
  }

  generateBulkSlots(count: number, teacherId: string): SessionSlot[] {
    const slots: SessionSlot[] = [];
    let baseTime = Date.now() + 86400000;
    
    for (let i = 0; i < count; i++) {
      slots.push({
        id: this.generateId('s'),
        teacherId,
        startTime: new Date(baseTime + i * 3600000).toISOString(),
        endTime: new Date(baseTime + i * 3600000 + 3600000).toISOString(),
        timezone: 'UTC',
        available: true,
      });
    }
    return slots;
  }
}

export const generator = new DataGenerator();

export function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomSubset<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

export function randomTimeZone(): string {
  const timezones = [
    'UTC', 'America/New_York', 'America/Los_Angeles', 'America/Chicago',
    'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Shanghai',
    'Australia/Sydney',
  ];
  return randomElement(timezones);
}

export function randomLanguage(): string {
  const languages = ['en', 'es', 'fr', 'de', 'zh', 'ja', 'ko', 'pt'];
  return randomElement(languages);
}

export function randomSpecialty(): string {
  const specialties = [
    'vinyasa', 'hatha', 'ashtanga', 'iyengar', 'restorative',
    'yin', 'power', 'acro', 'hot', 'aerial',
  ];
  return randomElement(specialties);
}