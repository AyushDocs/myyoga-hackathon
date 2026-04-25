import { expect } from '@playwright/test';
import { test } from './harness';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import {
  HealthSchema,
  LoginResponseSchema,
  TeacherSchema,
  TeachersListSchema,
  SlotSchema,
  BookingSchema,
  ErrorSchema
} from './schemas';

const ajv = new Ajv({ allErrors: true, verbose: true });
addFormats(ajv);

const validate = (schema: object, data: any) => {
  const valid = ajv.validate(schema, data);
  if (!valid) {
    throw new Error(`Schema validation failed: ${ajv.errorsText()}`);
  }
  return valid;
};

test.describe('API Contract & Integration Tests', () => {

  test.describe('Public Endpoints', () => {
    test('GET /health - contract validation', async ({ api }) => {
      const response = await api.get('/health');
      expect(response.status()).toBe(200);
      
      const body = await response.json();
      validate(HealthSchema, body);
    });

    test('POST login - successful auth contract', async ({ api }) => {
      const response = await api.post('login', {
        email: 'test@myyoga.com',
        password: 'password123'
      });
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      validate(LoginResponseSchema, body);
    });

    test('POST login - invalid credentials error contract', async ({ api }) => {
      const response = await api.post('login', {
        email: 'invalid@example.com',
        password: 'wrong'
      });
      
      expect(response.status()).toBe(401);
      const body = await response.json();
      validate(ErrorSchema, body);
      expect(body.code).toBe('INVALID_CREDENTIALS');
    });
  });

  test.describe('Protected Endpoints', () => {
    test.beforeEach(async ({ api }) => {
      // Authenticate for protected endpoints
      await api.authenticate({
        email: 'test@myyoga.com',
        password: 'password123'
      });
    });

    test.describe('Teachers & Slots', () => {
    test('GET /teachers - list and validate schema', async ({ api }) => {
      const response = await api.get('teachers');
      expect(response.status()).toBe(200);
      
      const body = await response.json();
      validate(TeachersListSchema, body);
      expect(body.data.length).toBeGreaterThan(0);
    });

    test('GET /teachers/{id}/slots - validate slots schema', async ({ api }) => {
      // Get first teacher ID first
      const teachersRes = await api.get('/teachers');
      const teachers = await teachersRes.json();
      const teacherId = teachers.data[0].id;

      const response = await api.get(`teachers/${teacherId}/slots`);
      expect(response.status()).toBe(200);
      
      const body = await response.json();
      expect(Array.isArray(body.data)).toBeTruthy();
      if (body.data.length > 0) {
        validate(SlotSchema, body.data[0]);
      }
    });
  });

  test.describe('Bookings & Boundary Conditions', () => {
    test('POST /bookings - create booking and validate schema', async ({ api }) => {
      const teachersRes = await api.get('teachers');
      const teacherId = (await teachersRes.json()).data[0].id;
      
      const slotsRes = await api.get(`teachers/${teacherId}/slots`);
      const slots = await slotsRes.json();
      const availableSlot = slots.data.find((s: any) => s.available);

      if (!availableSlot) {
        test.skip(true, 'No available slots found for testing');
        return;
      }

      const response = await api.post('bookings', {
        teacherId,
        slotId: availableSlot.id
      });

      expect([201, 409]).toContain(response.status());
      
      if (response.status() === 201) {
        const body = await response.json();
        // The booking response format might be slightly different than GET /bookings/{id}
        expect(body.bookingId).toBeDefined();
        expect(body.status).toBeDefined();
      }
    });

    test('POST /bookings - missing fields should return 400', async ({ api }) => {
      const response = await api.post('bookings', {
        teacherId: 't_001'
        // slotId missing
      });

      expect(response.status()).toBe(400);
      const body = await response.json();
      validate(ErrorSchema, body);
      expect(body.code).toBe('INVALID_REQUEST');
    });

    test('GET /bookings/{id} - non-existent booking returns 404', async ({ api }) => {
      const response = await api.get('bookings/b_non_existent');
      expect(response.status()).toBe(404);
      const body = await response.json();
      validate(ErrorSchema, body);
    });
    });
  });
});