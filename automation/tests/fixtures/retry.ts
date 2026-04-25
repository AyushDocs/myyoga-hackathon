import { test as base, expect } from '@playwright/test';

const RETRY_COUNT = parseInt(process.env.TEST_RETRY_COUNT || '2');
const FLAKY_THRESHOLD = parseInt(process.env.FLAKY_THRESHOLD || '3');

export const testRetry = base;

export interface RetryOptions {
  maxAttempts?: number;
  delayMs?: number;
  backoff?: boolean;
}

export async function retryUntil<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const { maxAttempts = RETRY_COUNT, delayMs = 1000, backoff = true } = options;
  
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e as Error;
      
      if (attempt < maxAttempts) {
        const delay = backoff ? delayMs * Math.pow(2, attempt - 1) : delayMs;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
  }
}

export async function retryUntilOk<T>(
  fn: () => Promise<{ ok: () => boolean }>,
  maxAttempts = RETRY_COUNT
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await fn();
    if (result.ok()) {
      return true;
    }
    
    if (attempt < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
  
  return false;
}

interface FlakyTestResult {
  isFlaky: boolean;
  attempts: number;
  errors: string[];
}

export class FlakyDetector {
  private results: Map<string, FlakyTestResult> = new Map();

  record(testId: string, error: string | null): void {
    const existing = this.results.get(testId) || {
      isFlaky: false,
      attempts: 0,
      errors: [],
    };
    
    existing.attempts++;
    
    if (error) {
      existing.errors.push(error);
      
      const errorCount = existing.errors.length;
      const recentErrors = existing.errors.slice(-FLAKY_THRESHOLD);
      
      if (errorCount >= FLAKY_THRESHOLD && new Set(recentErrors).size > 1) {
        existing.isFlaky = true;
      }
    }
    
    this.results.set(testId, existing);
  }

  isFlaky(testId: string): boolean {
    return this.results.get(testId)?.isFlaky || false;
  }

  getAttempts(testId: string): number {
    return this.results.get(testId)?.attempts || 0;
  }

  getErrors(testId: string): string[] {
    return this.results.get(testId)?.errors || [];
  }

  isProblematic(testId: string): boolean {
    const result = this.results.get(testId);
    if (!result) return false;
    
    const recent = result.errors.slice(-FLAKY_THRESHOLD);
    return recent.length >= FLAKY_THRESHOLD;
  }
}

export const flakyDetector = new FlakyDetector();

export function isRetryable(error: string): boolean {
  const retryablePatterns = [
    'ECONNREFUSED',
    'ETIMEDOUT',
    'ENOTFOUND',
    'socket',
    'network',
    'timeout',
    '503',
    '502',
    '504',
  ];
  
  return retryablePatterns.some(pattern => 
    error.toLowerCase().includes(pattern.toLowerCase())
  );
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    const errorMessage = String(error);
    
    if (isRetryable(errorMessage)) {
      return retryUntil(fn, options);
    }
    
    throw error;
  }
}

export const flakyTest = base.timeout(30000);

export const stabilityConfig = {
  retries: RETRY_COUNT,
  timeout: 30000,
  slowTimeout: 60000,
};

export function createRetryConfig(overrides: Partial<typeof stabilityConfig> = {}) {
  return { ...stabilityConfig, ...overrides };
}