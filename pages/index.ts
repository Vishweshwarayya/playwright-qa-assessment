/**
 * Page Object Model (POM) exports
 * Centralized export file for all page objects following automation best practices
 */

// Import Playwright types
import { Page } from '@playwright/test';

// Base page class with common functionality
export { BasePage, PAGE_CONFIG } from './BasePage';

// Application-specific page objects
export { LoginPage } from './LoginPage';
export { ProductsPage } from './ProductsPage';
export { CartPage } from './CartPage';
export { CheckoutPage } from './CheckoutPage';
export { OrderInfoPage } from './OrderInfoPage';

// Import page classes for factory
import { LoginPage } from './LoginPage';
import { ProductsPage } from './ProductsPage';
import { CartPage } from './CartPage';
import { CheckoutPage } from './CheckoutPage';
import { OrderInfoPage } from './OrderInfoPage';

// Export interfaces and types for type safety
export type { BillingInfo } from './CheckoutPage';
export type { CartItem } from './CartPage';

/**
 * Page factory pattern for creating page instances
 * Provides centralized page object instantiation with proper typing
 */
export class PageFactory {
  /**
   * Create a new LoginPage instance
   */
  static createLoginPage(page: Page): LoginPage {
    return new LoginPage(page);
  }

  /**
   * Create a new ProductsPage instance
   */
  static createProductsPage(page: Page): ProductsPage {
    return new ProductsPage(page);
  }

  /**
   * Create a new CartPage instance
   */
  static createCartPage(page: Page): CartPage {
    return new CartPage(page);
  }

  /**
   * Create a new CheckoutPage instance
   */
  static createCheckoutPage(page: Page): CheckoutPage {
    return new CheckoutPage(page);
  }

  /**
   * Create a new OrderInfoPage instance
   */
  static createOrderInfoPage(page: Page): OrderInfoPage {
    return new OrderInfoPage(page);
  }

  /**
   * Create all page objects at once for comprehensive testing
   * @param page - Playwright page instance
   * @returns Object containing all page instances
   */
  static createAllPages(page: Page) {
    return {
      loginPage: new LoginPage(page),
      productsPage: new ProductsPage(page),
      cartPage: new CartPage(page),
      checkoutPage: new CheckoutPage(page),
      orderInfoPage: new OrderInfoPage(page)
    };
  }
}