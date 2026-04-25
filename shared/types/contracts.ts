export interface User {
  id: string
  email: string
  name: string
  role: 'student' | 'teacher' | 'admin'
  createdAt: string
}

export interface Teacher {
  id: string
  name: string
  specialties: string[]
  languages: string[]
  timezone: string
  rating: number
  bio: string
}

export interface SessionSlot {
  id: string
  teacherId: string
  startTime: string
  endTime: string
  timezone: string
  available: boolean
}

export interface Booking {
  id: string
  userId: string
  teacherId: string
  slotId: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  createdAt: string
  updatedAt: string
}

export interface BookingRequest {
  teacherId: string
  slotId: string
  userId: string
}

export interface BookingResponse {
  bookingId: string
  status: 'confirmed' | 'pending'
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface ApiError {
  code: string
  message: string
  traceId: string
  details?: Record<string, unknown>
}

export interface AuthHeaders {
  Authorization: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
}

export interface HealthResponse {
  status: 'healthy' | 'degraded'
  version: string
  timestamp: string
}
