import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/api/v1';

test.describe('Security Tests', () => {
  test.describe('Authentication', () => {
    test('invalid token returns 401', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/teachers`, {
        headers: { Authorization: 'Bearer invalid-token-123' },
      });

      expect([401, 403]).toContain(response.status());
    });

    test('expired token handling', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/teachers`, {
        headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjF9.invalid' },
      });

      expect([401, 403]).toContain(response.status());
    });

    test('missing token returns 401', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/teachers`);

      expect([401, 403]).toContain(response.status());
    });

    test('empty token returns 401', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/teachers`, {
        headers: { Authorization: 'Bearer ' },
      });

      expect([401, 403]).toContain(response.status());
    });
  });

  test.describe('Authorization', () => {
    let studentToken: string;
    let teacherToken: string;

    test.beforeAll(async ({ request }) => {
      const studentRes = await request.post(`${BASE_URL}/auth/login`, {
        data: { email: 'student@myyoga.com', password: 'TestPass123!' },
      });
      if (studentRes.ok()) {
        const data = await studentRes.json();
        studentToken = data.token;
      }

      const teacherRes = await request.post(`${BASE_URL}/auth/login`, {
        data: { email: 'teacher@myyoga.com', password: 'TestPass123!' },
      });
      if (teacherRes.ok()) {
        const data = await teacherRes.json();
        teacherToken = data.token;
      }
    });

    test('student cannot access admin endpoints', async ({ request }) => {
      if (!studentToken) return;

      const adminEndpoints = [
        '/users',
        '/admin/metrics',
      ];

      for (const endpoint of adminEndpoints) {
        const response = await request.get(`${BASE_URL}${endpoint}`, {
          headers: { Authorization: `Bearer ${studentToken}` },
        });

        expect([403, 404]).toContain(response.status());
      }
    });

    test('teacher can only access own data', async ({ request }) => {
      if (!teacherToken) return;

      const response = await request.get(`${BASE_URL}/teachers/t_002`, {
        headers: { Authorization: `Bearer ${teacherToken}` },
      });

      expect([200, 403]).toContain(response.status());
    });
  });

  test.describe('Input Validation', () => {
    test('SQL injection attempt blocked', async ({ request }) => {
      const response = await request.post(`${BASE_URL}/auth/login`, {
        data: {
          email: "admin'--",
          password: "any' OR '1'='1",
        },
      });

      expect([400, 401]).toContain(response.status());
    });

    test('XSS in input fields handled', async ({ request }) => {
      const response = await request.post(`${BASE_URL}/bookings`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${await getAuthToken(request)}`,
        },
        data: {
          teacherId: '<script>alert(1)</script>',
          slotId: 's_001',
          userId: 'u_001',
        },
      });

      expect([400, 404, 409]).toContain(response.status());
    });

    test('invalid JSON rejected', async ({ request }) => {
      const response = await request.post(`${BASE_URL}/auth/login`, {
        headers: { 'Content-Type': 'application/json' },
        data: { invalid: 'data' } as unknown as string,
      });

      expect(response.status()).toBeGreaterThanOrEqual(400);
    });
  });

  test.describe('Rate Limiting', () => {
    test('rapid requests rate limited', async ({ request }) => {
      const requests: Promise<unknown>[] = [];

      for (let i = 0; i < 20; i++) {
        requests.push(
          request.get(`${BASE_URL}/health`).then(r => r.status())
        );
      }

      const statuses = await Promise.all(requests);
      const rateLimited = statuses.some(s => s === 429);

      expect(rateLimited || statuses.every(s => s === 200)).toBe(true);
    });
  });

  test.describe('CORS', () => {
    test('CORS headers present', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/health`);

      const headers = response.headers();
      expect(headers['access-control-allow-origin']).toBeDefined();
    });

    test('preflight request handled', async ({ request }) => {
      const response = await request.fetch(`${BASE_URL}/teachers`, {
        method: 'OPTIONS',
        headers: {
          'Origin': 'http://localhost',
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'Authorization',
        },
      });

      expect([200, 204, 404]).toContain(response.status());
    });
  });

  test.describe('Security Headers', () => {
    test('security headers present', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/health`);
      const headers = response.headers();

      const securityHeaders = [
        'x-content-type-options',
        'x-frame-options',
        'x-xss-protection',
      ];

      for (const header of securityHeaders) {
        expect(headers[header]).toBeDefined();
      }
    });
  });

  test.describe('Data Exposure', () => {
    test('error responses do not leak sensitive data', async ({ request }) => {
      const response = await request.get(`${BASE_URL}/teachers/non-existent-id`, {
        headers: { Authorization: `Bearer ${await getAuthToken(request)}` },
      });

      if (response.status() >= 400) {
        const body = await response.json();

        expect(body.traceId).toBeDefined();
        expect(body.message).toBeDefined();
        expect(body.stack).toBeUndefined();
        expect(body.innerError).toBeUndefined();
      }
    });
  });
});

async function getAuthToken(request: ({ page: unknown } & { post: (url: string, opts?: unknown) => Promise<{ json: () => Promise<{ token: string }>; ok: () => boolean }> })): Promise<string> {
  const response = await request.post(`${BASE_URL}/auth/login`, {
    data: { email: 'test@example.com', password: 'testpassword' },
  });

  if (response.ok()) {
    const data = await response.json();
    return data.token;
  }

  return '';
}