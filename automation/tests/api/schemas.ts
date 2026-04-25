export const HealthSchema = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['healthy', 'degraded'] },
    version: { type: 'string' },
    timestamp: { type: 'string', format: 'date-time' },
  },
  required: ['status', 'version', 'timestamp'],
};

export const LoginResponseSchema = {
  type: 'object',
  properties: {
    token: { type: 'string' },
    user: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        email: { type: 'string', format: 'email' },
        name: { type: 'string' },
        role: { type: 'string', enum: ['student', 'teacher', 'admin'] },
        createdAt: { type: 'string', format: 'date-time' },
      },
      required: ['id', 'email', 'name', 'role'],
    },
  },
  required: ['token', 'user'],
};

export const TeacherSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    specialties: { type: 'array', items: { type: 'string' } },
    languages: { type: 'array', items: { type: 'string' } },
    timezone: { type: 'string' },
    rating: { type: 'number', minimum: 0, maximum: 5 },
    bio: { type: 'string' },
  },
  required: ['id', 'name', 'specialties', 'languages', 'rating'],
};

export const TeachersListSchema = {
  type: 'object',
  properties: {
    data: { type: 'array', items: TeacherSchema },
  },
  required: ['data'],
};

export const SlotSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    teacherId: { type: 'string' },
    startTime: { type: 'string', format: 'date-time' },
    endTime: { type: 'string', format: 'date-time' },
    timezone: { type: 'string' },
    available: { type: 'boolean' },
  },
  required: ['id', 'teacherId', 'startTime', 'endTime', 'available'],
};

export const BookingSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    userId: { type: 'string' },
    teacherId: { type: 'string' },
    slotId: { type: 'string' },
    status: { type: 'string', enum: ['pending', 'confirmed', 'cancelled', 'completed'] },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
  required: ['id', 'userId', 'teacherId', 'slotId', 'status'],
};

export const ErrorSchema = {
  type: 'object',
  properties: {
    code: { type: 'string' },
    message: { type: 'string' },
    traceId: { type: 'string' },
  },
  required: ['code', 'message', 'traceId'],
};
