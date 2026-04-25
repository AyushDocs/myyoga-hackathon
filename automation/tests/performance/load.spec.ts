import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/api/v1';

interface PerformanceMetrics {
  url: string;
  status: number;
  duration: number;
  size: number;
}

test.describe('Load & Performance Tests', () => {
  let authToken: string;

  test.beforeAll(async ({ request }) => {
    const response = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'test@example.com', password: 'testpassword' },
    });
    if (response.ok()) {
      const data = await response.json();
      authToken = data.token;
    }
  });

  test('API response time under 500ms', async ({ request }) => {
    const endpoints = [
      '/health',
      '/teachers',
      '/teachers/t_001/slots',
    ];

    for (const endpoint of endpoints) {
      const start = Date.now();
      const response = await request.get(`${BASE_URL}${endpoint}`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      const duration = Date.now() - start;

      expect(response.ok(), `Endpoint ${endpoint} should respond`).toBe(true);
      expect(duration).toBeLessThan(500);
    }
  });

  test('concurrent request handling', async ({ request }) => {
    const endpoints = [
      '/teachers',
      '/teachers/t_001',
      '/teachers/t_001/slots',
    ];

    const start = Date.now();
    const responses = await Promise.all(
      endpoints.map(endpoint =>
        request.get(`${BASE_URL}${endpoint}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        })
      )
    );
    const duration = Date.now() - start;

    expect(responses.every(r => r.ok())).toBe(true);
    expect(duration).toBeLessThan(1000);
  });

  test(' sustained load - multiple sequential requests', async ({ request }) => {
    const metrics: PerformanceMetrics[] = [];

    for (let i = 0; i < 10; i++) {
      const start = Date.now();
      const response = await request.get(`${BASE_URL}/teachers`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const duration = Date.now() - start;

      metrics.push({
        url: '/teachers',
        status: response.status(),
        duration,
        size: (await response.text()).length,
      });
    }

    const avgDuration = metrics.reduce((sum, m) => sum + m.duration, 0) / metrics.length;
    const p95Index = Math.floor(metrics.length * 0.95);
    const sorted = [...metrics].sort((a, b) => a.duration - b.duration);
    const p95Duration = sorted[p95Index].duration;

    expect(avgDuration).toBeLessThan(500);
    expect(p95Duration).toBeLessThan(750);
  });

  test('large response handling', async ({ request }) => {
    const start = Date.now();
    const response = await request.get(`${BASE_URL}/teachers`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const duration = Date.now() - start;

    expect(response.ok()).toBe(true);

    const text = await response.text();
    const sizeKB = text.length / 1024;

    expect(sizeKB).toBeLessThan(1024);
  });
});

test.describe('Browser Performance', () => {
  test('page load time', async ({ page }) => {
    const start = Date.now();
    await page.goto(process.env.FRONTEND_URL || 'http://localhost:8080');
    const loadTime = Date.now() - start;

    expect(loadTime).toBeLessThan(3000);
  });

  test('time to interactive', async ({ page }) => {
    await page.goto(process.env.FRONTEND_URL || 'http://localhost:8080');

    await page.waitForLoadState('domcontentloaded');
    const domLoaded = Date.now();

    await page.waitForLoadState('networkidle');
    const networkIdle = Date.now();

    expect(domLoaded).toBeLessThan(1500);
    expect(networkIdle - domLoaded).toBeLessThan(2000);
  });

  test('no memory leaks on navigation', async ({ page }) => {
    const metrics: number[] = [];

    for (let i = 0; i < 5; i++) {
      await page.goto(`${process.env.FRONTEND_URL || 'http://localhost:8080'}/teachers`);
      await page.waitForLoadState('networkidle');

      const metric = await page.evaluate(() => {
        return performance.memory?.usedJSHeapSize || 0;
      });
      metrics.push(metric);
    }

    const first = metrics[0];
    const last = metrics[metrics.length - 1];
    const growth = ((last - first) / first) * 100;

    expect(growth).toBeLessThan(50);
  });
});

test.describe('Database/State Tests', () => {
  test('concurrency - no race conditions', async ({ request }) => {
    const loginRes = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'test@example.com', password: 'testpassword' },
    });

    if (!loginRes.ok()) return;

    const { token } = await loginRes.json();

    const slotId = 's_perf_' + Date.now();
    const bookingRequests = Array(5).fill(null).map(() =>
      request.post(`${BASE_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
        data: { teacherId: 't_001', slotId, userId: 'u_001' },
      })
    );

    const results = await Promise.all(bookingRequests);
    const successes = results.filter(r => r.status() === 201).length;

    expect(successes).toBe(1);
  });
});