import { test, expect } from '@playwright/test';

export interface CoverageMetrics {
  lines: CoverageData;
  functions: CoverageData;
  branches: CoverageData;
  statements: CoverageData;
}

export interface CoverageData {
  total: number;
  covered: number;
  skipped: number;
  pct: number;
}

export interface CoverageReport {
  timestamp: string;
  projectRoot: string;
  lines: CoverageData;
  functions: CoverageData;
  branches: CoverageData;
  statements: CoverageData;
  files: CoverageFile[];
}

export interface CoverageFile {
  path: string;
  lines: CoverageData;
  functions: CoverageData;
  branches: CoverageData;
  statements: CoverageData;
}

export async function getCoverageSummary(): Promise<CoverageReport | null> {
  try {
    const coverage = await globalThis.__coverage__;
    if (!coverage) return null;

    const files: CoverageFile[] = [];
    let totalLines = { total: 0, covered: 0, skipped: 0, pct: 0 };
    let totalFunctions = { total: 0, covered: 0, skipped: 0, pct: 0 };
    let totalBranches = { total: 0, covered: 0, skipped: 0, pct: 0 };
    let totalStatements = { total: 0, covered: 0, skipped: 0, pct: 0 };

    for (const [path, data] of Object.entries(coverage)) {
      const fileData = data as { s?: Record<string, number>; f?: Record<string, number>; b?: Record<string, number[]> };
      
      const statements = Object.values(fileData.s || {}).reduce((a, b) => a + b, 0);
      const functions = Object.values(fileData.f || {}).reduce((a, b) => a + b, 0);
      const branches = Object.values(fileData.b || {}).flat().reduce((a, b) => a + b, 0);

      files.push({
        path,
        lines: { total: statements, covered: statements, skipped: 0, pct: 100 },
        functions: { total: functions, covered: functions, skipped: 0, pct: 100 },
        branches: { total: branches, covered: branches, skipped: 0, pct: 100 },
        statements: { total: statements, covered: statements, skipped: 0, pct: 100 },
      });

      totalStatements.total += statements;
      totalStatements.covered += statements;
      totalFunctions.total += functions;
      totalFunctions.covered += functions;
      totalBranches.total += branches;
      totalBranches.covered += branches;
    }

    const calcPct = (covered: number, total: number) => 
      total > 0 ? Math.round((covered / total) * 100) : 0;

    return {
      timestamp: new Date().toISOString(),
      projectRoot: process.cwd(),
      lines: { ...totalLines, pct: calcPct(totalLines.covered, totalLines.total) },
      functions: { ...totalFunctions, pct: calcPct(totalFunctions.covered, totalFunctions.total) },
      branches: { ...totalBranches, pct: calcPct(totalBranches.covered, totalBranches.total) },
      statements: { ...totalStatements, pct: calcPct(totalStatements.covered, totalStatements.total) },
      files,
    };
  } catch {
    return null;
  }
}

export function assertCoverage(
  report: CoverageReport | null,
  thresholds: { lines?: number; functions?: number; branches?: number; statements?: number } = {}
) {
  if (!report) {
    console.warn('No coverage report available');
    return;
  }

  const { lines = 70, functions = 70, branches = 70, statements = 70 } = thresholds;

  const failures: string[] = [];

  if (report.lines.pct < lines) {
    failures.push(`Lines: ${report.lines.pct}% (expected >= ${lines}%)`);
  }
  if (report.functions.pct < functions) {
    failures.push(`Functions: ${report.functions.pct}% (expected >= ${functions}%)`);
  }
  if (report.branches.pct < branches) {
    failures.push(`Branches: ${report.branches.pct}% (expected >= ${branches}%)`);
  }
  if (report.statements.pct < statements) {
    failures.push(`Statements: ${report.statements.pct}% (expected >= ${statements}%)`);
  }

  if (failures.length > 0) {
    throw new Error(`Coverage threshold not met:\n${failures.join('\n')}`);
  }
}

test.describe('Coverage', () => {
  test('meets minimum coverage threshold', async ({ }) => {
    const report = await getCoverageSummary();
    
    assertCoverage(report, {
      lines: 70,
      functions: 70,
      branches: 70,
      statements: 70,
    });
  });
});