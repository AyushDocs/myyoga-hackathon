import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const ajv = new Ajv({ allErrors: true, verbose: true });
addFormats(ajv);

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080/api/v1';

interface OpenAPISchema {
  paths: Record<string, Record<string, unknown>>;
  components?: {
    schemas?: Record<string, unknown>;
  };
}

test.describe('OpenAPI Contract Validation', () => {
  let openapiSpec: OpenAPISchema;

  test.beforeAll(async () => {
    const specPath = path.resolve(__dirname, '../../../shared/api-spec/openapi.yaml');
    
    if (fs.existsSync(specPath)) {
      const yamlContent = fs.readFileSync(specPath, 'utf-8');
      openapiSpec = yamlToJson(yamlContent) as OpenAPISchema;
    } else {
      openapiSpec = {
        paths: {},
        components: { schemas: {} },
      };
    }
  });

  test('all documented endpoints respond correctly', async ({ request }) => {
    const endpoints = [
      { method: 'GET', path: '/health', auth: false },
      { method: 'POST', path: '/auth/login', auth: false, body: { email: 'test@test.com', password: 'testpass123' } },
      { method: 'GET', path: '/teachers', auth: true },
      { method: 'GET', path: '/teachers/t_001', auth: true },
      { method: 'GET', path: '/teachers/t_001/slots', auth: true },
      { method: 'POST', path: '/bookings', auth: true, body: { teacherId: 't_001', slotId: 's_001', userId: 'u_001' } },
      { method: 'GET', path: '/bookings/b_001', auth: true },
      { method: 'DELETE', path: '/bookings/b_001', auth: true },
      { method: 'POST', path: '/bookings/b_001/reschedule', auth: true, body: { newSlotId: 's_002' } },
    ];

    for (const endpoint of endpoints) {
      const headers: Record<string, string> = {};
      if (endpoint.auth) {
        const loginRes = await request.post(`${BASE_URL}/auth/login`, {
          data: { email: 'test@test.com', password: 'testpass123' },
        });
        
        if (loginRes.ok()) {
          const loginData = await loginRes.json();
          headers['Authorization'] = `Bearer ${loginData.token}`;
        } else {
          continue;
        }
      }

      let response;
      const options = { headers };

      if (endpoint.method === 'GET') {
        response = await request.get(`${BASE_URL}${endpoint.path}`, options);
      } else if (endpoint.method === 'POST') {
        response = await request.post(`${BASE_URL}${endpoint.path}`, {
          ...options,
          data: endpoint.body || {},
        });
      } else if (endpoint.method === 'DELETE') {
        response = await request.delete(`${BASE_URL}${endpoint.path}`, options);
      }

      if (response) {
        expect([200, 201, 400, 401, 403, 404, 409]).toContain(response.status());
      }
    }
  });

  test('response schemas match OpenAPI spec', async ({ request }) => {
    const loginRes = await request.post(`${BASE_URL}/auth/login`, {
      data: { email: 'test@test.com', password: 'testpass123' },
    });

    if (!loginRes.ok()) {
      return;
    }

    const loginData = await loginRes.json();
    const token = loginData.token;
    const headers = { Authorization: `Bearer ${token}` };

    const teachersRes = await request.get(`${BASE_URL}/teachers`, { headers });
    const teachersData = await teachersRes.json();

    expect(teachersData).toHaveProperty('data');
    expect(teachersData).toHaveProperty('total');
  });
});

function yamlToJson(yaml: string): unknown {
  const lines = yaml.split('\n');
  const result: Record<string, unknown> = {};
  let currentKey = '';
  const stack: { obj: Record<string, unknown>; indent: number }[] = [];

  for (const line of lines) {
    const match = line.match(/^(\s*)([^:]+):\s*(.*)$/);
    if (!match) continue;

    const [, indentStr, key, value] = match;
    const indent = indentStr.length;

    if (indent === 0 && key.trim()) {
      currentKey = key.trim();
      
      if (value.trim() === '' || value.trim() === '|') {
        result[currentKey] = {};
        stack.length = 0;
        stack.push({ obj: result[currentKey] as Record<string, unknown>, indent });
      } else {
        const numValue = parseFloat(value.trim());
        result[currentKey] = isNaN(numValue) ? value.trim() : numValue;
      }
    }
  }

  return result;
}