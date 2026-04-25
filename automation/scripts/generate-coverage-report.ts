#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as process from 'process';

interface CoverageOptions {
  reportDir?: string;
  thresholds?: {
    lines?: number;
    functions?: number;
    branches?: number;
    statements?: number;
  };
}

interface CoverageData {
  total: number;
  covered: number;
  pct: number;
}

interface FileCoverage {
  path: string;
  lines: CoverageData;
  functions: CoverageData;
  branches: CoverageData;
  statements: CoverageData;
}

interface CoverageReport {
  lines: CoverageData;
  functions: CoverageData;
  branches: CoverageData;
  statements: CoverageData;
  files: FileCoverage[];
}

const DEFAULT_THRESHOLDS = {
  lines: 70,
  functions: 70,
  branches: 70,
  statements: 70,
};

function findCoverageFiles(dir: string): string[] {
  const patterns = [
    'coverage-final.json',
    'coverage/coverage-final.json',
    '../reports/coverage-final.json',
    '../../reports/coverage-final.json',
  ];

  for (const pattern of patterns) {
    const fullPath = path.resolve(dir, pattern);
    if (fs.existsSync(fullPath)) {
      return [fullPath];
    }
  }

  if (fs.existsSync(dir)) {
    return fs.readdirSync(dir)
      .filter(f => f.includes('coverage') && f.endsWith('.json'))
      .map(f => path.join(dir, f));
  }

  return [];
}

function parseV8Coverage(content: string): CoverageReport {
  try {
    const data = JSON.parse(content);
    
    if (data.result) {
      return parseIstanbulFormat(data);
    }
    
    if (Array.isArray(data)) {
      return parseLegacyFormat(data);
    }
    
    return parseSingleFileFormat(data);
  } catch (e) {
    console.error('Parse error:', e);
    return emptyReport();
  }
}

function parseIstanbulFormat(data: Record<string, unknown>): CoverageReport {
  const entries = Object.entries(data.result || data);
  const files: FileCoverage[] = [];
  
  let totalLines = 0, coveredLines = 0;
  let totalFunctions = 0, coveredFunctions = 0;
  let totalBranches = 0, coveredBranches = 0;
  let totalStatements = 0, coveredStatements = 0;

  for (const [filePath, fileData] of entries) {
    const fd = fileData as {
      statementMap?: Record<string, { start: { line: number } }>;
      s?: Record<string, number>;
      fnMap?: Record<string, { line: number }>;
      f?: Record<string, number>;
      branchMap?: Record<string, { locations: Array<{ start: { line: number } }> }>;
      b?: Record<string, number[]>;
    };
    
    const statements = Object.values(fd.s || {}).reduce((a, b) => a + b, 0);
    const statementsCovered = Object.values(fd.s || {}).filter(v => v > 0).length;
    
    const functions = Object.values(fd.f || {}).reduce((a, b) => a + b, 0);
    const functionsCovered = Object.values(fd.f || {}).filter(v => v > 0).length;
    
    const branchValues = Object.values(fd.b || {}).flat();
    const branches = branchValues.reduce((a, b) => a + b, 0);
    const branchesCovered = branchValues.filter(v => v > 0).length;

    files.push({
      path: filePath,
      lines: { total: statements, covered: statementsCovered, pct: pct(statementsCovered, statements) },
      functions: { total: functions, covered: functionsCovered, pct: pct(functionsCovered, functions) },
      branches: { total: branches, covered: branchesCovered, pct: pct(branchesCovered, branches) },
      statements: { total: statements, covered: statementsCovered, pct: pct(statementsCovered, statements) },
    });

    totalStatements += statements;
    coveredStatements += statementsCovered;
    totalFunctions += functions;
    coveredFunctions += functionsCovered;
    totalBranches += branches;
    coveredBranches += branchesCovered;
    totalLines += statements;
    coveredLines += statementsCovered;
  }

  return {
    lines: { total: totalLines, covered: coveredLines, pct: pct(coveredLines, totalLines) },
    functions: { total: totalFunctions, covered: coveredFunctions, pct: pct(coveredFunctions, totalFunctions) },
    branches: { total: totalBranches, covered: coveredBranches, pct: pct(coveredBranches, totalBranches) },
    statements: { total: totalStatements, covered: coveredStatements, pct: pct(coveredStatements, totalStatements) },
    files,
  };
}

function parseLegacyFormat(data: unknown[]): CoverageReport {
  if (!data.length) return emptyReport();
  
  const entry = data[0] as {
    path?: string;
    s?: Record<string, number>;
    f?: Record<string, number>;
    b?: Record<string, number[]>;
  };
  
  const statements = Object.values(entry.s || {}).length;
  const statementsCovered = Object.values(entry.s || {}).filter(v => v > 0).length;
  
  return {
    lines: { total: statements, covered: statementsCovered, pct: pct(statementsCovered, statements) },
    functions: { total: 0, covered: 0, pct: 0 },
    branches: { total: 0, covered: 0, pct: 0 },
    statements: { total: statements, covered: statementsCovered, pct: pct(statementsCovered, statements) },
    files: [],
  };
}

function parseSingleFileFormat(data: Record<string, unknown>): CoverageReport {
  const lines = data.lines as CoverageData | undefined;
  const functions = data.functions as CoverageData | undefined;
  const branches = data.branchMap as CoverageData | undefined;
  const statements = data.statements as CoverageData | undefined;

  return {
    lines: lines || { total: 0, covered: 0, pct: 0 },
    functions: functions || { total: 0, covered: 0, pct: 0 },
    branches: branches || { total: 0, covered: 0, pct: 0 },
    statements: statements || { total: 0, covered: 0, pct: 0 },
    files: [],
  };
}

function emptyReport(): CoverageReport {
  return {
    lines: { total: 0, covered: 0, pct: 0 },
    functions: { total: 0, covered: 0, pct: 0 },
    branches: { total: 0, covered: 0, pct: 0 },
    statements: { total: 0, covered: 0, pct: 0 },
    files: [],
  };
}

function pct(covered: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((covered / total) * 100);
}

function checkThresholds(report: CoverageReport, thresholds: CoverageOptions['thresholds']): string[] {
  const failures: string[] = [];
  const t = { ...DEFAULT_THRESHOLDS, ...thresholds };

  if (report.lines.pct < (t.lines || 70)) {
    failures.push(`Lines: ${report.lines.pct}% (min: ${t.lines}%)`);
  }
  if (report.functions.pct < (t.functions || 70)) {
    failures.push(`Functions: ${report.functions.pct}% (min: ${t.functions}%)`);
  }
  if (report.branches.pct < (t.branches || 70)) {
    failures.push(`Branches: ${report.branches.pct}% (min: ${t.branches}%)`);
  }
  if (report.statements.pct < (t.statements || 70)) {
    failures.push(`Statements: ${report.statements.pct}% (min: ${t.statements}%)`);
  }

  return failures;
}

function generateReport(options: CoverageOptions = {}) {
  const reportDir = options.reportDir || path.resolve(__dirname, '../reports/coverage');
  const thresholds = options.thresholds || DEFAULT_THRESHOLDS;

  const files = findCoverageFiles(reportDir);
  
  if (files.length === 0) {
    console.log('No coverage files found');
    console.log('Run tests with coverage enabled first');
    process.exit(1);
  }

  const report = parseV8Coverage(fs.readFileSync(files[0], 'utf-8'));

  console.log('\n========== Coverage Report ==========\n');
  console.log(`Lines:       ${report.lines.pct}%`);
  console.log(`Functions:  ${report.functions.pct}%`);
  console.log(`Branches:    ${report.branches.pct}%`);
  console.log(`Statements: ${report.statements.pct}%`);

  if (report.files.length > 0) {
    console.log('\n--- File Breakdown ---\n');
    for (const file of report.files.slice(0, 20)) {
      console.log(`  ${file.path}: ${file.lines.pct}%`);
    }
  }

  console.log('\n========== Thresholds ==========\n');
  console.log(`Required: Lines ${thresholds.lines}%, Functions ${thresholds.functions}%, Branches ${thresholds.branches}%, Statements ${thresholds.statements}%`);

  const failures = checkThresholds(report, thresholds);

  if (failures.length > 0) {
    console.log('\n❌ COVERAGE FAILED');
    console.log(failures.join('\n'));
    process.exit(1);
  }

  console.log('\n✓ Coverage met');
  process.exit(0);
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: node generate-coverage-report.js [options]');
  console.log('');
  console.log('Options:');
  console.log('  --report-dir <path>  Coverage report directory');
  console.log('  --lines <n>          Lines threshold (default: 70)');
  console.log('  --functions <n>      Functions threshold (default: 70)');
  console.log('  --branches <n>      Branches threshold (default: 70)');
  console.log('  --statements <n>      Statements threshold (default: 70)');
  console.log('  --help, -h           Show this help');
  process.exit(0);
}

generateReport({
  reportDir: args.includes('--report-dir') 
    ? args[args.indexOf('--report-dir') + 1] 
    : undefined,
  thresholds: {
    lines: args.includes('--lines') ? parseInt(args[args.indexOf('--lines') + 1]) : undefined,
    functions: args.includes('--functions') ? parseInt(args[args.indexOf('--functions') + 1]) : undefined,
    branches: args.includes('--branches') ? parseInt(args[args.indexOf('--branches') + 1]) : undefined,
    statements: args.includes('--statements') ? parseInt(args[args.indexOf('--statements') + 1]) : undefined,
  },
});