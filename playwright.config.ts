import { defineConfig, devices } from '@playwright/test';

/**
 * QA Assessment - Playwright Configuration
 * Configured for both headed and headless mode execution
 * Includes custom JSON reporter for test results logging
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html'],
    ['./custom-json-reporter.ts'],
    ['list']
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'https://demowebshop.tricentis.com',
    
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    
    /* Screenshot on failure */
    screenshot: 'only-on-failure',
    
    /* Video recording */
    video: 'retain-on-failure',
    
    /* Timeout for each action */
    actionTimeout: 10000,
    
    /* Timeout for navigation */
    navigationTimeout: 30000
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium-headed',
      use: { 
        headless: false,
        viewport: { width: 1280, height: 720 }, // Standard large viewport
        channel: 'chrome'
      },
    },
  ],

  /* Test timeout */
  timeout: 90000, // Increased for comprehensive order verification
  
  /* Expect timeout */
  expect: {
    timeout: 10000
  }
});