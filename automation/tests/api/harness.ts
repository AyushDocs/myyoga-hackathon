import { test as base, type APIRequestContext } from '@playwright/test';

const HOST = process.env.API_HOST || 'http://localhost:8080';
const API_VERSION = '/api/v1';
const BASE_URL = `${HOST}${API_VERSION}`;

export interface TestCredentials {
  email: string;
  password: string;
  userId?: string;
  role?: 'student' | 'teacher' | 'admin';
}

export interface AuthenticatedState {
  token: string;
  userId: string;
  role: 'student' | 'teacher' | 'admin';
}

export class APITestHarness {
  constructor(
    private request: APIRequestContext,
    private authState?: AuthenticatedState
  ) {}

  async authenticate(credentials: TestCredentials): Promise<AuthenticatedState> {
    const response = await this.request.post(`${BASE_URL}/login`, {
      data: {
        email: credentials.email,
        password: credentials.password,
      },
    });

    if (!response.ok()) {
      throw new Error(`Authentication failed: ${response.status()} ${await response.text()}`);
    }

    const data = await response.json();
    this.authState = {
      token: data.token,
      userId: data.user.id,
      role: data.user.role,
    };
    console.log('Authenticated with token:', this.authState.token.substring(0, 10) + '...');

    return this.authState;
  }

  async get(endpoint: string, options?: { params?: Record<string, string> }): Promise<Response> {
    const urlStr = endpoint.startsWith('/') ? `${HOST}${endpoint}` : `${BASE_URL}/${endpoint}`;
    const url = new URL(urlStr);
    if (options?.params) {
      for (const [key, value] of Object.entries(options.params)) {
        url.searchParams.append(key, value);
      }
    }

    return this.request.get(url.toString(), {
      headers: this.getHeaders(),
    });
  }

  async post(endpoint: string, data?: unknown): Promise<Response> {
    const urlStr = endpoint.startsWith('/') ? `${HOST}${endpoint}` : `${BASE_URL}/${endpoint}`;
    return this.request.post(urlStr, {
      headers: this.getHeaders(),
      data,
    });
  }

  async put(endpoint: string, data?: unknown): Promise<Response> {
    const urlStr = endpoint.startsWith('/') ? `${HOST}${endpoint}` : `${BASE_URL}/${endpoint}`;
    return this.request.put(urlStr, {
      headers: this.getHeaders(),
      data,
    });
  }

  async delete(endpoint: string): Promise<Response> {
    const urlStr = endpoint.startsWith('/') ? `${HOST}${endpoint}` : `${BASE_URL}/${endpoint}`;
    return this.request.delete(urlStr, {
      headers: this.getHeaders(),
    });
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.authState?.token) {
      headers['Authorization'] = `Bearer ${this.authState.token}`;
      console.log('Authorization header set');
    } else {
      console.log('No token found in authState');
    }

    // console.log('Headers:', headers);
    return headers;
  }

  getAuthState(): AuthenticatedState | undefined {
    return this.authState;
  }
}

export function createHarness(request: APIRequestContext) {
  return new APITestHarness(request);
}

export const test = base.extend<{ api: APITestHarness }>({
  api: async ({ request }, use) => {
    const harness = createHarness(request);
    await use(harness);
  },
});