export const TestData = {
  users: {
    student: {
      id: 'u_001',
      email: 'student@myyoga.com',
      password: 'TestPass123!',
      name: 'Test Student',
      role: 'student',
    },
    teacher: {
      id: 't_001',
      email: 'teacher@myyoga.com',
      password: 'TestPass123!',
      name: 'Test Teacher',
      role: 'teacher',
    },
  },
  teachers: {
    valid: 't_001',
    invalid: 't_999',
  },
  slots: {
    available: 's_1001',
    unavailable: 's_1002',
    future: 's_2001',
  },
  bookings: {
    valid: 'b_9001',
    invalid: 'b_9999',
  },
};

export const ApiEndpoints = {
  health: '/health',
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
  },
  teachers: {
    list: '/teachers',
    get: (id: string) => `/teachers/${id}`,
    slots: (id: string) => `/teachers/${id}/slots`,
  },
  bookings: {
    create: '/bookings',
    get: (id: string) => `/bookings/${id}`,
    delete: (id: string) => `/bookings/${id}`,
    reschedule: (id: string) => `/bookings/${id}/reschedule`,
  },
};

export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
} as const;