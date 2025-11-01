# Playwright QA Assessment - E-commerce Automation

## Project Overview
Playwright automation framework for e-commerce testing with TypeScript. Implements comprehensive page object models with robust error handling and detailed reporting.

## Prerequisites
- Node.js (v16 or higher)
- npm

## Installation
```bash
npm install
npm run install:browsers
```

## Running Tests
```bash
# Headless mode
npm test

# Browser visible
npm run test:headed

# Debug mode
npm run test:debug

# Interactive UI
npm run test:ui

# View test report
npm run report
```

## Test Scenarios
- Complete e-commerce workflow: product selection, cart management, checkout process, and order verification
- Multi-step checkout with billing, shipping, payment, and order confirmation
- Order verification with detailed validation of order completion

## Architecture

### Page Object Model Structure
- **BasePage**: Common functionality and utilities
- **LoginPage**: User authentication
- **ProductsPage**: Product catalog navigation  
- **CartPage**: Shopping cart operations
- **CheckoutPage**: Multi-step checkout process
- **OrderInfoPage**: Order confirmation and verification

### Key Features
- Professional error handling with comprehensive logging
- Type safety through full TypeScript implementation
- Robust selectors with multiple fallback strategies
- JSDoc documentation for all methods
- Custom reporting in JSON and HTML formats
- Configurable timeouts through PAGE_CONFIG constants
- Automatic screenshot capture for debugging

## Project Structure
```
├── pages/                 # Page Object Models
├── tests/                 # Test specifications  
├── utils/                 # Test data and utilities
├── playwright.config.ts   # Playwright configuration
├── custom-json-reporter.ts # Custom test reporter
└── package.json           # Dependencies and scripts
```

## Configuration
- Browser: Chromium (Chrome channel)
- Viewport: 1280x720 for consistent testing
- Timeouts: Configured for reliable execution
- Reporting: HTML, Custom JSON, and Console output
- Screenshots: Captured on failure for debugging

## Test Coverage
- Product selection and cart addition
- Cart quantity and pricing validation
- Multi-step checkout workflow
- Order completion verification
- Customer information validation
- Error handling and edge cases

## Reporting
Tests generate multiple report formats:
- HTML Report: Interactive report with screenshots
- JSON Report: Structured test results for CI/CD integration
- Console Output: Real-time test execution logs