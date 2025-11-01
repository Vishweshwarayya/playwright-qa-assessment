import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Login Page Object - Handles user authentication
 */
export class LoginPage extends BasePage {
  // Authentication locators
  private readonly loginLink = 'text=Log in';
  private readonly emailInput = '#Email';
  private readonly passwordInput = '#Password';
  private readonly loginButton = 'input[value="Log in"]';
  private readonly accountLink = 'a.account, a[href*="/customer/info"]';
  private readonly logoutLink = 'text=Logout';

  /**
   * Initialize LoginPage with Playwright page instance
   * @param page - Playwright Page object for browser interaction
   */
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to the home page of the demo web shop
   * @returns Promise that resolves when home page is loaded
   */
  async navigateToHomePage(): Promise<void> {
    await this.page.goto('https://demowebshop.tricentis.com/');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Perform user login with email and password credentials
   * Navigates to login page, fills credentials, and submits login form
   * @param email - User email address for authentication
   * @param password - User password for authentication
   * @returns Promise that resolves when login process is completed
   */
  async login(email: string, password: string): Promise<void> {
    await this.page.click(this.loginLink);
    await this.page.waitForLoadState('networkidle');
    
    await this.page.fill(this.emailInput, email);
    await this.page.fill(this.passwordInput, password);
    await this.page.click(this.loginButton);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify that user login was successful
   * Checks for presence of account link or logout link as login indicators
   * @returns Promise that resolves when login success is verified
   */
  async verifyLoginSuccess(): Promise<void> {
    // Check for account link or logout link to verify successful login
    const accountVisible = await this.page.locator(this.accountLink).first().isVisible();
    const logoutVisible = await this.page.locator(this.logoutLink).first().isVisible();
    
    expect(accountVisible || logoutVisible).toBeTruthy();
  }

  /**
   * Perform user logout if logout button is available
   * Clicks logout link and waits for page to load
   * @returns Promise that resolves when logout process is completed
   */
  async logout(): Promise<void> {
    const logoutButton = this.page.locator(this.logoutLink);
    if (await logoutButton.isVisible()) {
      await logoutButton.click();
      await this.page.waitForLoadState('networkidle');
    }
  }
}