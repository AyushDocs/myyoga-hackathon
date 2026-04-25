import type { FullConfig, FullResult, Reporter, Suite, TestCase, TestResult } from '@playwright/test/reporter';
import * as fs from 'fs';
import * as path from 'path';

class JsonReporter implements Reporter {
  private results: TestResult[] = [];

  onBegin(config: FullConfig, suite: Suite) {
    console.log(`Starting test run with ${suite.allTests().length} tests`);
  }

  onTestBegin(test: TestCase) {
    console.log(`  ▶ ${test.title}`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.results.push(result);
    const status = result.status;
    const icon = status === 'passed' ? '✓' : status === 'failed' ? '✗' : '○';
    console.log(`    ${icon} ${test.title} (${result.duration}ms)`);
    
    if (result.errors.length > 0) {
      for (const error of result.errors) {
        console.log(`      Error: ${error.message}`);
      }
    }
  }

  onEnd(result: FullResult) {
    const passed = this.results.filter(r => r.status === 'passed').length;
    const failed = this.results.filter(r => r.status === 'failed').length;
    const skipped = this.results.filter(r => r.status === 'skipped').length;
    
    console.log(`\nResults: ${passed}/${passed + failed + failed} passed`);
    console.log(`Failed: ${failed}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Duration: ${result.duration}ms`);

    const outputPath = path.resolve(process.cwd(), '../reports/test-results.json');
    fs.writeFileSync(outputPath, JSON.stringify({
      timestamp: new Date().toISOString(),
      summary: {
        passed,
        failed,
        skipped,
        duration: result.duration,
      },
      tests: this.results,
    }, null, 2));
  }
}

class TeamCityReporter implements Reporter {
  private suiteName = '';

  onBegin(config: FullConfig, suite: Suite) {
    this.suiteName = config.rootDir;
    console.log(`##teamcity[testSuiteStarted name='${this.suiteName}']`);
  }

  onTestBegin(test: TestCase) {
    console.log(`##teamcity[testStarted name='${test.title}' flowId='${test.id}']`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const duration = result.duration;
    
    if (result.status === 'passed') {
      console.log(`##teamcity[testFinished name='${test.title}' duration='${duration}' flowId='${test.id}']`);
    } else if (result.status === 'failed') {
      console.log(`##teamcity[testFailed name='${test.title}' message='${result.errors[0]?.message}' flowId='${test.id}']`);
      console.log(`##teamcity[testFinished name='${test.title}' duration='${duration}' flowId='${test.id}']`);
    } else {
      console.log(`##teamcity[testIgnored name='${test.title}' flowId='${test.id}']`);
    }
  }

  onEnd() {
    console.log(`##teamcity[testSuiteFinished name='${this.suiteName}']`);
  }
}

class JUnitReporter implements Reporter {
  private results: TestResult[] = [];
  private startTime = '';

  onBegin() {
    this.startTime = new Date().toISOString();
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.results.push(result);
  }

  onEnd() {
    const xml = this.generateJUnitXml();
    const outputPath = path.resolve(process.cwd(), '../reports/junit-results.xml');
    fs.writeFileSync(outputPath, xml);
  }

  private generateJUnitXml(): string {
    const testsuite = this.results.map(r => {
      const className = r.test?.location?.file || 'tests';
      const name = r.test?.title || 'unknown';
      const time = (r.duration / 1000).toFixed(3);
      
      if (r.status === 'passed') {
        return `  <testcase classname="${className}" name="${name}" time="${time}"/>`;
      } else if (r.status === 'failed') {
        const message = this.escapeXml(r.errors[0]?.message || 'Failed');
        const type = this.escapeXml(r.errors[0]?.message?.split('\n')[0] || 'Error');
        return `  <testcase classname="${className}" name="${name}" time="${time}">
    <failure type="${type}" message="${message}"/>
  </testcase>`;
      } else {
        return `  <testcase classname="${className}" name="${name}" time="${time}">
    <skipped/>
  </testcase>`;
      }
    }).join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="playwright" tests="${this.results.length}" failures="${this.results.filter(r => r.status === 'failed').length}" skipped="${this.results.filter(r => r.status === 'skipped').length}" time="${(Date.now() - new Date(this.startTime).getTime()) / 1000}" timestamp="${this.startTime}">
${testsuite}
</testsuite>`;
  }

  private escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

class SlackReporter implements Reporter {
  private webhookUrl: string;
  private failedTests: TestResult[] = [];

  constructor() {
    this.webhookUrl = process.env.SLACK_WEBHOOK_URL || '';
  }

  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status === 'failed') {
      this.failedTests.push(result);
    }
  }

  async onEnd() {
    if (!this.webhookUrl || this.failedTests.length === 0) return;

    const message = this.buildMessage();
    await this.sendToSlack(message);
  }

  private buildMessage(): string {
    const blocks = [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Test Run Failed* ❌`,
        },
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Failures:*\n${this.failedTests.length}`,
          },
          {
            type: 'mrkdwn',
            text: `*Time:*\n${new Date().toLocaleTimeString()}`,
          },
        ],
      },
    ];

    const testDetails = this.failedTests.slice(0, 5).map(r => {
      const title = r.test?.title || 'Unknown test';
      const message = r.errors[0]?.message || 'No message';
      return `• *${title}*\n  \`${message.substring(0, 100)}\``;
    }).join('\n');

    if (testDetails) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: testDetails,
        },
      });
    }

    return JSON.stringify({ blocks });
  }

  private async sendToSlack(message: string) {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: message,
      });
      
      if (!response.ok) {
        console.log('Failed to send Slack notification');
      }
    } catch (e) {
      console.log('Slack notification error:', e);
    }
  }
}

export default JsonReporter;
export { JsonReporter, TeamCityReporter, JUnitReporter, SlackReporter };