import { Page, Request, Response } from '@playwright/test';

export class TestLogger {
  private logs: Array<{ timestamp: string; level: string; message: string }> = [];

  log(level: string, message: string) {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
    };
    this.logs.push(entry);
    console.log(`[${level.toUpperCase()}] ${message}`);
  }

  info(message: string) { this.log('info', message); }
  warn(message: string) { this.log('warn', message); }
  error(message: string) { this.log('error', message); }

  getLogs() {
    return [...this.logs];
  }

  clear() {
    this.logs = [];
  }
}

export class NetworkMonitor {
  private requests: Request[] = [];
  private responses: Response[] = [];

  constructor(private page: Page) {}

  start() {
    this.page.on('request', req => this.requests.push(req));
    this.page.on('response', res => this.responses.push(res));
  }

  stop() {
    this.requests = [];
    this.responses = [];
  }

  getRequests() {
    return [...this.requests];
  }

  getResponses() {
    return [...this.responses];
  }

  getFailedRequests() {
    return this.responses.filter(r => !r.ok()).map(r => ({
      url: r.url(),
      status: r.status(),
      statusText: r.statusText(),
    }));
  }

  getRequestsByUrl(pattern: string | RegExp) {
    return this.requests.filter(r =>
      typeof pattern === 'string'
        ? r.url().includes(pattern)
        : pattern.test(r.url())
    );
  }

  waitForRequest(urlPattern: string | RegExp, timeout = 5000) {
    return this.page.waitForRequest(urlPattern, { timeout });
  }
}

export class ResponseValidator {
  static isJson(response: Response): boolean {
    const contentType = response.headers()['content-type'] || '';
    return contentType.includes('application/json');
  }

  static async validateJson<T>(response: Response): Promise<T> {
    if (!this.isJson(response)) {
      throw new Error(`Expected JSON response, got ${response.headers()['content-type']}`);
    }
    return response.json();
  }

  static hasError(response: Response): boolean {
    return !response.ok();
  }

  static getErrorCode(body: Record<string, unknown>): string | undefined {
    return body.code as string | undefined;
  }

  static getErrorMessage(body: Record<string, unknown>): string | undefined {
    return body.message as string | undefined;
  }
}

export class FormFiller {
  constructor(private page: Page) {}

  async fillByLabel(label: string, value: string) {
    const input = this.page.locator(`label:has-text("${label}")`).locator('..').locator('input, textarea, select');
    await input.fill(value);
  }

  async fillByName(name: string, value: string) {
    await this.page.fill(`[name="${name}"]`, value);
  }

  async selectByLabel(label: string, value: string) {
    const select = this.page.locator(`label:has-text("${label}")`).locator('..').locator('select');
    await select.selectOption(value);
  }

  async submit(formSelector = 'form') {
    await this.page.click(`${formSelector} button[type="submit"]`);
  }
}

export class ElementAssertions {
  constructor(private page: Page) {}

  async isVisible(selector: string): Promise<boolean> {
    const el = this.page.locator(selector);
    return el.isVisible().catch(() => false);
  }

  async hasText(selector: string, expected: string): Promise<boolean> {
    const el = this.page.locator(selector);
    const text = await el.textContent().catch(() => '');
    return text?.includes(expected) ?? false;
  }

  async hasAttribute(selector: string, attr: string, value: string): Promise<boolean> {
    const el = this.page.locator(selector);
    const attrValue = await el.getAttribute(attr).catch(() => '');
    return attrValue === value;
  }

  async count(selector: string): Promise<number> {
    const el = this.page.locator(selector);
    return el.count();
  }
}

export function waitFor(condition: () => Promise<boolean>, timeout = 10000, interval = 100): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = async () => {
      try {
        if (await condition()) {
          resolve(true);
          return;
        }
        if (Date.now() - start > timeout) {
          resolve(false);
          return;
        }
        setTimeout(check, interval);
      } catch (e) {
        reject(e);
      }
    };
    check();
  });
}

export function retry<T>(
  fn: () => Promise<T>,
  attempts = 3,
  delay = 1000
): Promise<T> {
  return new Promise((resolve, reject) => {
    const attempt = async (n: number) => {
      try {
        const result = await fn();
        resolve(result);
      } catch (e) {
        if (n >= attempts) {
          reject(e);
          return;
        }
        setTimeout(() => attempt(n + 1), delay);
      }
    };
    attempt(1);
  });
}

export function generateTestEmail(prefix = 'test'): string {
  const timestamp = Date.now();
  return `${prefix}+${timestamp}@example.com`;
}

export function generateTestPassword(length = 12): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}