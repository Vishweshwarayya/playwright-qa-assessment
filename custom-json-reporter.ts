import { Reporter, TestCase, TestResult, FullResult } from '@playwright/test/reporter';
import fs from 'fs';
import path from 'path';

class CustomJSONReporter implements Reporter {
  private results: any[] = [];
  private startTime: Date = new Date();

  onBegin() {
    console.log('Starting test execution with Custom JSON Reporter\n');
    this.startTime = new Date();
  }

  onTestEnd(test: TestCase, result: TestResult) {
    this.results.push({
      title: test.title,
      file: test.location?.file,
      status: result.status,
      duration: result.duration,
      error: result.error?.message || null,
      startTime: result.startTime,
      retry: result.retry
    });
  }

  onEnd(result: FullResult) {
    const report = {
      summary: {
        total: this.results.length,
        passed: this.results.filter(r => r.status === 'passed').length,
        failed: this.results.filter(r => r.status === 'failed').length,
        skipped: this.results.filter(r => r.status === 'skipped').length,
        timestamp: new Date().toISOString()
      },
      tests: this.results
    };

    // Create test-results directory if it doesn't exist
    const resultsDir = 'test-results';
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir);
    }

    // Write JSON report
    const reportPath = path.join(resultsDir, 'test-results.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    console.log('=== CUSTOM JSON REPORT ===');
    console.log(JSON.stringify(report, null, 2));
    console.log(`\nJSON report saved to: ${reportPath}\n`);
  }
}

export default CustomJSONReporter;