import { Page, Locator, expect } from '@playwright/test';

/**
 * Page configuration constants for timeouts and behaviors
 */
export const PAGE_CONFIG = {
  TIMEOUTS: {
    DEFAULT: 10000,
    LONG: 30000,
    SHORT: 5000,
    ELEMENT_WAIT: 15000,
    NAVIGATION: 30000,
    NETWORK_IDLE: 5000,
    LOADING: 1000
  },
  RETRIES: {
    DEFAULT: 3,
    ELEMENT_INTERACTION: 2,
    NETWORK: 5
  },
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY: 1000
  },
  SELECTORS: {
    LOADING_INDICATORS: [
      '.loading',
      '.spinner', 
      '.ajax-loading-block',
      '.progress-bar'
    ]
  }
};

/**
 * Base Page Object that provides common functionality for all page objects
 * Implements automation best practices and follows POM principles
 */
export abstract class BasePage {
  protected page: Page;
  protected readonly baseUrl: string;

  constructor(page: Page, baseUrl: string = '') {
    this.page = page;
    this.baseUrl = baseUrl;
  }

  /**
   * Navigate to a specific URL with proper wait strategy
   * @param url - Target URL to navigate to
   * @param waitUntil - Wait strategy for page load
   */
  async navigateTo(url: string, waitUntil: 'networkidle' | 'domcontentloaded' | 'load' = 'networkidle'): Promise<void> {
    try {
      await this.page.goto(url, { 
        waitUntil,
        timeout: PAGE_CONFIG.TIMEOUTS.NETWORK_IDLE 
      });
      await this.waitForPageLoad();
    } catch (error) {
      throw new Error(`Failed to navigate to ${url}: ${error}`);
    }
  }

  /**
   * Wait for page to load completely with multiple strategies
   */
  async waitForPageLoad(): Promise<void> {
    try {
      await this.page.waitForLoadState('networkidle', { 
        timeout: PAGE_CONFIG.TIMEOUTS.NETWORK_IDLE 
      });
      await this.page.waitForLoadState('domcontentloaded');
      
      // Additional wait for any dynamic content
      await this.page.waitForTimeout(PAGE_CONFIG.TIMEOUTS.LOADING);
    } catch (error) {
      console.warn('Page load timeout - continuing with execution');
    }
  }

  /**
   * Get current page URL
   */
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Get page title
   */
  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Take a screenshot with error handling
   * @param filename - Screenshot filename
   * @param fullPage - Whether to capture full page
   */
  async takeScreenshot(filename: string, fullPage: boolean = true): Promise<void> {
    try {
      await this.page.screenshot({ 
        path: filename, 
        fullPage,
        timeout: PAGE_CONFIG.TIMEOUTS.DEFAULT
      });
    } catch (error) {
      console.error(`Failed to take screenshot: ${error}`);
    }
  }

  /**
   * Wait for element to be visible with enhanced error handling
   * @param selector - Element selector
   * @param timeout - Wait timeout
   * @param errorMessage - Custom error message
   */
  async waitForElement(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT, errorMessage?: string): Promise<Locator> {
    try {
      const element = this.page.locator(selector);
      await element.waitFor({ 
        state: 'visible', 
        timeout 
      });
      return element;
    } catch (error) {
      const message = errorMessage || `Element not found: ${selector}`;
      throw new Error(`${message}. Original error: ${error}`);
    }
  }

  /**
   * Wait for element to be hidden
   * @param selector - Element selector
   * @param timeout - Wait timeout
   */
  async waitForElementToBeHidden(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT): Promise<void> {
    try {
      const element = this.page.locator(selector);
      await element.waitFor({ 
        state: 'hidden', 
        timeout 
      });
    } catch (error) {
      console.warn(`Element did not hide within timeout: ${selector}`);
    }
  }

  /**
   * Check if element is visible with timeout
   * @param selector - Element selector
   * @param timeout - Check timeout
   */
  async isElementVisible(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.SHORT): Promise<boolean> {
    try {
      const element = this.page.locator(selector);
      await element.waitFor({ 
        state: 'visible', 
        timeout 
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if element exists in DOM (regardless of visibility)
   * @param selector - Element selector
   */
  async isElementPresent(selector: string): Promise<boolean> {
    try {
      const count = await this.page.locator(selector).count();
      return count > 0;
    } catch {
      return false;
    }
  }

  /**
   * Click on an element with retry mechanism
   * @param selector - Element selector
   * @param timeout - Wait timeout
   * @param force - Force click even if element is not actionable
   */
  async clickElement(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT, force: boolean = false): Promise<void> {
    for (let attempt = 1; attempt <= PAGE_CONFIG.RETRY.MAX_ATTEMPTS; attempt++) {
      try {
        const element = await this.waitForElement(selector, timeout);
        await element.click({ force, timeout });
        return;
      } catch (error) {
        if (attempt === PAGE_CONFIG.RETRY.MAX_ATTEMPTS) {
          throw new Error(`Failed to click element ${selector} after ${PAGE_CONFIG.RETRY.MAX_ATTEMPTS} attempts: ${error}`);
        }
        await this.page.waitForTimeout(PAGE_CONFIG.RETRY.DELAY);
      }
    }
  }

  /**
   * Double click on an element
   * @param selector - Element selector
   * @param timeout - Wait timeout
   */
  async doubleClickElement(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT): Promise<void> {
    try {
      const element = await this.waitForElement(selector, timeout);
      await element.dblclick({ timeout });
    } catch (error) {
      throw new Error(`Failed to double click element ${selector}: ${error}`);
    }
  }

  /**
   * Fill text into an input field with clear and validation
   * @param selector - Input selector
   * @param text - Text to fill
   * @param clearFirst - Clear field before filling
   */
  async fillText(selector: string, text: string, clearFirst: boolean = true): Promise<void> {
    try {
      const element = await this.waitForElement(selector);
      
      if (clearFirst) {
        await element.clear();
      }
      
      await element.fill(text);
      
      // Verify the text was entered correctly
      const actualValue = await element.inputValue();
      if (actualValue !== text) {
        throw new Error(`Text verification failed. Expected: ${text}, Actual: ${actualValue}`);
      }
    } catch (error) {
      throw new Error(`Failed to fill text in ${selector}: ${error}`);
    }
  }

  /**
   * Type text with delay (for complex inputs)
   * @param selector - Input selector  
   * @param text - Text to type
   * @param delay - Delay between keystrokes
   */
  async typeText(selector: string, text: string, delay: number = 100): Promise<void> {
    try {
      const element = await this.waitForElement(selector);
      await element.type(text, { delay });
    } catch (error) {
      throw new Error(`Failed to type text in ${selector}: ${error}`);
    }
  }

  /**
   * Get text content of an element
   * @param selector - Element selector
   * @param timeout - Wait timeout
   */
  async getTextContent(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT): Promise<string> {
    try {
      const element = await this.waitForElement(selector, timeout);
      const text = await element.textContent();
      return text?.trim() || '';
    } catch (error) {
      throw new Error(`Failed to get text content from ${selector}: ${error}`);
    }
  }

  /**
   * Get input value
   * @param selector - Input selector
   */
  async getInputValue(selector: string): Promise<string> {
    try {
      const element = await this.waitForElement(selector);
      return await element.inputValue();
    } catch (error) {
      throw new Error(`Failed to get input value from ${selector}: ${error}`);
    }
  }

  /**
   * Get attribute value
   * @param selector - Element selector
   * @param attribute - Attribute name
   */
  async getAttribute(selector: string, attribute: string): Promise<string | null> {
    try {
      const element = await this.waitForElement(selector);
      return await element.getAttribute(attribute);
    } catch (error) {
      throw new Error(`Failed to get attribute ${attribute} from ${selector}: ${error}`);
    }
  }

  /**
   * Select option from dropdown
   * @param selector - Dropdown selector
   * @param option - Option to select (value, label, or index)
   */
  async selectOption(selector: string, option: string | number): Promise<void> {
    try {
      const element = await this.waitForElement(selector);
      
      if (typeof option === 'number') {
        await element.selectOption({ index: option });
      } else {
        // Try by value first, then by label
        try {
          await element.selectOption({ value: option });
        } catch {
          await element.selectOption({ label: option });
        }
      }
    } catch (error) {
      throw new Error(`Failed to select option ${option} from ${selector}: ${error}`);
    }
  }

  /**
   * Check/uncheck checkbox or radio button
   * @param selector - Checkbox/radio selector
   * @param checked - Whether to check or uncheck
   */
  async setCheckbox(selector: string, checked: boolean = true): Promise<void> {
    try {
      const element = await this.waitForElement(selector);
      await element.setChecked(checked);
    } catch (error) {
      throw new Error(`Failed to set checkbox ${selector} to ${checked}: ${error}`);
    }
  }

  /**
   * Check if checkbox/radio is checked
   * @param selector - Checkbox/radio selector
   */
  async isChecked(selector: string): Promise<boolean> {
    try {
      const element = await this.waitForElement(selector);
      return await element.isChecked();
    } catch (error) {
      throw new Error(`Failed to check if ${selector} is checked: ${error}`);
    }
  }

  /**
   * Hover over an element
   * @param selector - Element selector
   */
  async hoverElement(selector: string): Promise<void> {
    try {
      const element = await this.waitForElement(selector);
      await element.hover();
    } catch (error) {
      throw new Error(`Failed to hover over ${selector}: ${error}`);
    }
  }

  /**
   * Scroll element into view
   * @param selector - Element selector
   */
  async scrollToElement(selector: string): Promise<void> {
    try {
      const element = await this.waitForElement(selector);
      await element.scrollIntoViewIfNeeded();
    } catch (error) {
      throw new Error(`Failed to scroll to ${selector}: ${error}`);
    }
  }

  /**
   * Wait for URL to contain specific text
   * @param urlPart - URL part to wait for
   * @param timeout - Wait timeout
   */
  async waitForUrl(urlPart: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT): Promise<void> {
    try {
      await this.page.waitForURL(`**/*${urlPart}*`, { timeout });
    } catch (error) {
      throw new Error(`URL did not contain ${urlPart} within timeout: ${error}`);
    }
  }

  /**
   * Wait for network to be idle
   * @param timeout - Wait timeout
   */
  async waitForNetworkIdle(timeout: number = PAGE_CONFIG.TIMEOUTS.NETWORK_IDLE): Promise<void> {
    try {
      await this.page.waitForLoadState('networkidle', { timeout });
    } catch (error) {
      console.warn('Network idle timeout - continuing with execution');
    }
  }

  /**
   * Refresh the current page
   */
  async refreshPage(): Promise<void> {
    try {
      await this.page.reload({ 
        waitUntil: 'networkidle',
        timeout: PAGE_CONFIG.TIMEOUTS.NETWORK_IDLE 
      });
    } catch (error) {
      throw new Error(`Failed to refresh page: ${error}`);
    }
  }

  /**
   * Execute JavaScript in the browser context
   * @param script - JavaScript code to execute
   * @param args - Arguments to pass to the script
   */
  async executeScript(script: string, ...args: any[]): Promise<any> {
    try {
      return await this.page.evaluate(script, ...args);
    } catch (error) {
      throw new Error(`Failed to execute script: ${error}`);
    }
  }

  /**
   * Wait for element count to match expected value
   * @param selector - Element selector
   * @param count - Expected count
   * @param timeout - Wait timeout
   */
  async waitForElementCount(selector: string, count: number, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT): Promise<void> {
    try {
      await expect(this.page.locator(selector)).toHaveCount(count, { timeout });
    } catch (error) {
      throw new Error(`Element count for ${selector} did not match expected ${count}: ${error}`);
    }
  }

  /**
   * Assert element is visible
   * @param selector - Element selector
   * @param timeout - Wait timeout
   * @param message - Custom assertion message
   */
  async assertElementVisible(selector: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT, message?: string): Promise<void> {
    try {
      await expect(this.page.locator(selector)).toBeVisible({ timeout });
    } catch (error) {
      const customMessage = message || `Element should be visible: ${selector}`;
      throw new Error(`Assertion failed - ${customMessage}. Error: ${error}`);
    }
  }

  /**
   * Assert element text content
   * @param selector - Element selector
   * @param expectedText - Expected text content
   * @param timeout - Wait timeout
   */
  async assertElementText(selector: string, expectedText: string, timeout: number = PAGE_CONFIG.TIMEOUTS.DEFAULT): Promise<void> {
    try {
      await expect(this.page.locator(selector)).toHaveText(expectedText, { timeout });
    } catch (error) {
      throw new Error(`Text assertion failed for ${selector}. Expected: ${expectedText}. Error: ${error}`);
    }
  }

  /**
   * Assert page title
   * @param expectedTitle - Expected page title
   */
  async assertPageTitle(expectedTitle: string): Promise<void> {
    try {
      await expect(this.page).toHaveTitle(expectedTitle);
    } catch (error) {
      throw new Error(`Page title assertion failed. Expected: ${expectedTitle}. Error: ${error}`);
    }
  }

  /**
   * Assert current URL contains text
   * @param urlPart - URL part to check
   */
  async assertUrlContains(urlPart: string): Promise<void> {
    try {
      await expect(this.page).toHaveURL(new RegExp(urlPart));
    } catch (error) {
      throw new Error(`URL assertion failed. Expected URL to contain: ${urlPart}. Error: ${error}`);
    }
  }
}