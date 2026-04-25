import { generator, DataGenerator, type User, type Teacher, type SessionSlot, type Booking } from './generators';

export class TestDataFactory {
  private generator: DataGenerator;

  constructor() {
    this.generator = new DataGenerator();
  }

  createUser(overrides?: Partial<User>): User {
    return this.generator.generateUser(overrides);
  }

  createTeacher(overrides?: Partial<Teacher>): Teacher {
    return this.generator.generateTeacher(overrides);
  }

  createSlot(teacherId: string, overrides?: Partial<SessionSlot>): SessionSlot {
    return this.generator.generateSlot(teacherId, overrides);
  }

  createBooking(userId: string, teacherId: string, slotId: string, overrides?: Partial<Booking>): Booking {
    return this.generator.generateBooking(userId, teacherId, slotId, overrides);
  }

  createTeacherWithSlots(slotCount = 5): { teacher: Teacher; slots: SessionSlot[] } {
    const teacher = this.createTeacher();
    const slots = this.generator.generateBulkSlots(slotCount, teacher.id);
    return { teacher, slots };
  }

  createCompleteBooking(): {
    user: User;
    teacher: Teacher;
    slot: SessionSlot;
    booking: Booking;
  } {
    const user = this.createUser();
    const teacher = this.createTeacher();
    const slot = this.generator.generateSlot(teacher.id);
    const booking = this.generator.generateBooking(user.id, teacher.id, slot.id);

    return { user, teacher, slot, booking };
  }

  createBulkUsers(count: number): User[] {
    return Array.from({ length: count }, () => this.createUser());
  }

  createBulkTeachers(count: number): Teacher[] {
    return Array.from({ length: count }, () => this.createTeacher());
  }

  createBulkBookings(count: number, userId: string, teacherId: string): Booking[] {
    return this.generator.generateBulkBookings(count, userId, teacherId);
  }
}

export const factory = new TestDataFactory();

export const MockData = {
  users: {
    student: {
      id: 'u_student_001',
      email: 'student@myyoga.com',
      password: 'StudentPass123!',
      name: 'Test Student',
      role: 'student' as const,
    },
    teacher: {
      id: 'u_teacher_001',
      email: 'teacher@myyoga.com',
      password: 'TeacherPass123!',
      name: 'Test Teacher',
      role: 'teacher' as const,
    },
    admin: {
      id: 'u_admin_001',
      email: 'admin@myyoga.com',
      password: 'AdminPass123!',
      name: 'Test Admin',
      role: 'admin' as const,
    },
  },

  teachers: {
    default: {
      id: 't_001',
      name: 'John Doe',
      specialties: ['vinyasa', 'hatha'],
      languages: ['en', 'es'],
      timezone: 'America/New_York',
      rating: 4.8,
      bio: 'Certified yoga instructor with 10 years experience.',
    },
    secondary: {
      id: 't_002',
      name: 'Jane Smith',
      specialties: ['restorative', 'yin'],
      languages: ['en', 'fr'],
      timezone: 'Europe/London',
      rating: 4.5,
    },
  },

  slots: {
    available: {
      id: 's_1001',
      teacherId: 't_001',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 90000000).toISOString(),
      timezone: 'UTC',
      available: true,
    },
    booked: {
      id: 's_1002',
      teacherId: 't_001',
      startTime: new Date(Date.now() + 86400000).toISOString(),
      endTime: new Date(Date.now() + 90000000).toISOString(),
      timezone: 'UTC',
      available: false,
    },
  },

  bookings: {
    pending: {
      id: 'b_9001',
      userId: 'u_student_001',
      teacherId: 't_001',
      slotId: 's_1001',
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    confirmed: {
      id: 'b_9002',
      userId: 'u_student_001',
      teacherId: 't_002',
      slotId: 's_1003',
      status: 'confirmed' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    cancelled: {
      id: 'b_9003',
      userId: 'u_student_001',
      teacherId: 't_001',
      slotId: 's_1004',
      status: 'cancelled' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
};