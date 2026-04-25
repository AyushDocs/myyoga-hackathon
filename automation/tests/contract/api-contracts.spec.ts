import { apiTest as test, expect } from '../fixtures/api-client';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/api/v1';

test.describe('API Contract Tests', () => {
  let authToken: string;

  test.beforeAll(async () => {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'testpassword',
      }),
    });

    if (response.ok) {
      const data = await response.json();
      authToken = data.token;
    }
  });

  test.describe('Health Endpoint', () => {
    test('GET /health returns 200 with valid schema', async () => {
      const response = await fetch(`${BASE_URL}/health`);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data).toHaveProperty('status');
      expect(data).toHaveProperty('version');
      expect(data).toHaveProperty('timestamp');
      expect(['healthy', 'degraded']).toContain(data.status);
    });
  });

  test.describe('Authentication', () => {
    test('POST /auth/login with valid credentials returns 200', async () => {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'testpassword',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toHaveProperty('token');
      expect(data).toHaveProperty('user');
      expect(data.user).toHaveProperty('id');
      expect(data.user).toHaveProperty('email');
      expect(data.user).toHaveProperty('name');
      expect(data.user).toHaveProperty('role');
    });

    test('POST /auth/login with invalid credentials returns 401', async () => {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'wrong@example.com',
          password: 'wrongpassword',
        }),
      });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data).toHaveProperty('code');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('traceId');
    });
  });

  test.describe('Teachers', () => {
    test('GET /teachers returns 200 with auth', async () => {
      const response = await fetch(`${BASE_URL}/teachers`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toHaveProperty('data');
      expect(Array.isArray(data.data)).toBe(true);
    });

    test('GET /teachers/{id} returns teacher details', async () => {
      const response = await fetch(`${BASE_URL}/teachers/t_001`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect([200, 404]).toContain(response.status);

      if (response.status === 200) {
        const data = await response.json();
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('name');
        expect(data).toHaveProperty('specialties');
        expect(data).toHaveProperty('languages');
        expect(data).toHaveProperty('timezone');
        expect(data).toHaveProperty('rating');
      }
    });
  });

  test.describe('Slots', () => {
    test('GET /teachers/{id}/slots returns available slots', async () => {
      const response = await fetch(`${BASE_URL}/teachers/t_001/slots`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data).toHaveProperty('data');
      expect(Array.isArray(data.data)).toBe(true);
    });
  });

  test.describe('Bookings', () => {
    test('POST /bookings creates new booking', async () => {
      const response = await fetch(`${BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          teacherId: 't_001',
          slotId: 's_1001',
          userId: 'u_001',
        }),
      });

      expect([201, 409]).toContain(response.status);

      if (response.status === 201) {
        const data = await response.json();
        expect(data).toHaveProperty('bookingId');
        expect(data).toHaveProperty('status');
        expect(['confirmed', 'pending']).toContain(data.status);
      }
    });

    test('GET /bookings/{id} returns booking details', async () => {
      const response = await fetch(`${BASE_URL}/bookings/b_9001`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect([200, 404]).toContain(response.status);

      if (response.status === 200) {
        const data = await response.json();
        expect(data).toHaveProperty('id');
        expect(data).toHaveProperty('userId');
        expect(data).toHaveProperty('teacherId');
        expect(data).toHaveProperty('slotId');
        expect(data).toHaveProperty('status');
      }
    });

    test('DELETE /bookings/{id} cancels booking', async () => {
      const response = await fetch(`${BASE_URL}/bookings/b_9001`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });

      expect([200, 400, 404]).toContain(response.status);
    });

    test('POST /bookings/{id}/reschedule reschedules booking', async () => {
      const response = await fetch(`${BASE_URL}/bookings/b_9001/reschedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ newSlotId: 's_1002' }),
      });

      expect([200, 400, 404]).toContain(response.status);
    });
  });

  test.describe('Error Responses', () => {
    test('returns properly formatted ApiError', async () => {
      const response = await fetch(`${BASE_URL}/teachers/invalid-id`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      const data = await response.json();
      expect(data).toHaveProperty('code');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('traceId');
    });
  });
});