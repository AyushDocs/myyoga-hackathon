import * as fs from 'fs';
import * as path from 'path';

export interface TestMetrics {
  testId: string;
  testName: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  retries: number;
  timestamp: string;
  error?: string;
  browser?: string;
  viewport?: string;
}

export interface SuiteMetrics {
  suiteName: string;
  totalTests: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number;
  tests: TestMetrics[];
}

export interface GlobalMetrics {
  timestamp: string;
  runId: string;
  environment: string;
  nodeVersion: string;
  playwrightVersion: string;
  totalTests: number;
  totalPassed: number;
  totalFailed: number;
  totalSkipped: number;
  totalDuration: number;
 覆盖率: number;
  suites: SuiteMetrics[];
}

export class TestMonitor {
  private metrics: GlobalMetrics;
  private currentSuite: string | null = null;
  private testStartTime: number = 0;

  constructor() {
    this.metrics = this.createEmptyMetrics();
  }

  private createEmptyMetrics(): GlobalMetrics {
    return {
      timestamp: new Date().toISOString(),
      runId: `run-${Date.now()}`,
      environment: process.env.TEST_ENV || 'local',
      nodeVersion: process.version,
      playwrightVersion: '1.59.0',
      totalTests: 0,
      totalPassed: 0,
      totalFailed: 0,
      totalSkipped: 0,
      totalDuration: 0,
      suites: [],
    };
  }

  startSuite(name: string): void {
    this.currentSuite = name;
    this.metrics.suites.push({
      suiteName: name,
      totalTests: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
      duration: 0,
      tests: [],
    });
  }

  startTest(testId: string, testName: string): void {
    this.testStartTime = Date.now();
    const suite = this.getCurrentSuite();
    if (suite) {
      suite.tests.push({
        testId,
        testName,
        status: 'skipped',
        duration: 0,
        retries: 0,
        timestamp: new Date().toISOString(),
      });
    }
  }

  passTest(testId: string): void {
    const duration = Date.now() - this.testStartTime;
    const suite = this.getCurrentSuite();
    if (suite) {
      const test = suite.tests.find(t => t.testId === testId);
      if (test) {
        test.status = 'passed';
        test.duration = duration;
        suite.passed++;
        suite.totalTests++;
      }
    }
    this.metrics.totalPassed++;
  }

  failTest(testId: string, error: string): void {
    const duration = Date.now() - this.testStartTime;
    const suite = this.getCurrentSuite();
    if (suite) {
      const test = suite.tests.find(t => t.testId === testId);
      if (test) {
        test.status = 'failed';
        test.duration = duration;
        test.error = error;
        suite.failed++;
        suite.totalTests++;
      }
    }
    this.metrics.totalFailed++;
  }

  skipTest(testId: string): void {
    const suite = this.getCurrentSuite();
    if (suite) {
      const test = suite.tests.find(t => t.testId === testId);
      if (test) {
        test.status = 'skipped';
        suite.skipped++;
        suite.totalTests++;
      }
    }
    this.metrics.totalSkipped++;
  }

  private getCurrentSuite(): SuiteMetrics | null {
    if (this.currentSuite) {
      return this.metrics.suites.find(s => s.suiteName === this.currentSuite) || null;
    }
    return this.metrics.suites[this.metrics.suites.length - 1];
  }

  finish(): GlobalMetrics {
    this.metrics.totalTests = this.metrics.totalPassed + this.metrics.totalFailed + this.metrics.totalSkipped;
    this.metrics.totalDuration = this.metrics.suites.reduce((sum, s) => sum + s.duration, 0);
    return this.metrics;
  }

  saveToFile(dir: string = '../reports'): void {
    const filePath = path.resolve(__dirname, `${dir}/metrics-${this.metrics.runId}.json`);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(this.metrics, null, 2));
  }

  getSummary(): string {
    const m = this.metrics;
    return `
Run: ${m.runId}
Tests: ${m.totalPassed}/${m.totalTests} passed
Failed: ${m.totalFailed}
Skipped: ${m.totalSkipped}
Duration: ${m.totalDuration}ms
Suites: ${m.suites.length}
    `.trim();
  }
}

export const monitor = new TestMonitor();

export function logTestStart(name: string): void {
  monitor.startTest(`test-${Date.now()}`, name);
  console.log(`\n▶ ${name}`);
}

export function logTestPass(name: string): void {
  console.log(`  ✓ ${name}`);
}

export function logTestFail(name: string, error: string): void {
  console.log(`  ✗ ${name}`);
  console.log(`    ${error.substring(0, 100)}`);
}

export function logSuiteStart(name: string): void {
  monitor.startSuite(name);
  console.log(`\n${name}:`);
}

export function logSummary(): void {
  console.log(`\n${'='.repeat(50)}`);
  console.log(monitor.getSummary());
}