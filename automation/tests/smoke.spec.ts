import { test, expect } from '@playwright/test';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

test.describe('Smoke Tests', () => {
  test('backend /api/v1/health returns 200', async ({ request }) => {
    const response = await request.get(`${BACKEND_URL}/api/v1/health`);
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.status).toBeDefined();
    expect(body.version).toBeDefined();
  });

  test('frontend /api/health returns 200', async ({ request }) => {
    const response = await request.get(`${FRONTEND_URL}/api/health`);
    expect(response.status()).toBe(200);
  });
});