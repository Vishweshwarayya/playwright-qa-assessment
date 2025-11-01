import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Products Page Object - Handles product catalog navigation and interactions
 */
export class ProductsPage extends BasePage {
  // Category navigation locators
  private readonly booksCategory = 'text=Books';
  private readonly digitalDownloadsCategory = 'text=Digital downloads';
  
  // Product locators
  private readonly productContainer = '.item-box';
  private readonly productTitle = '.product-title a';
  private readonly addToCartButton = 'input[value="Add to cart"]';
  private readonly successNotification = '.bar-notification.success';
  private readonly productDetailPage = '.product-essential, .product-details-page, .product-name h1';

  /**
   * Initialize ProductsPage with Playwright page instance
   * @param page - Playwright Page object for browser interaction
   */
  constructor(page: Page) {
    super(page);
  }

  /**
   * Wait for all loading indicators to complete before proceeding with page interactions
   * Handles various loading spinner types and ensures page is fully interactive
   * Prevents premature interactions that could cause automation failures
   * @returns Promise that resolves when all loading is complete
   */
  async waitForLoadingToComplete(): Promise<void> {
    console.log('Waiting for loading indicators to disappear...');
    
    // Common loading selectors to wait for disappearance
    const loadingSelectors = [
      '.loading',
      '.spinner',
      '.ajax-loading',
      '.processing',
      '[data-loading="true"]',
      '.loading-overlay',
      '.page-loading'
    ];
    
    // Wait for network to be idle first
    await this.page.waitForLoadState('networkidle');
    
    // Check for any loading indicators and wait for them to disappear
    for (const selector of loadingSelectors) {
      try {
        const loadingElement = this.page.locator(selector);
        if (await loadingElement.isVisible({ timeout: 1000 })) {
          console.log(`Waiting for loading indicator: ${selector}`);
          await loadingElement.waitFor({ state: 'hidden', timeout: 10000 });
          console.log(`Loading indicator disappeared: ${selector}`);
        }
      } catch (error) {
        // Loading indicator not found or already hidden - continue
      }
    }
    
    // Additional wait for any remaining async operations
    await this.page.waitForTimeout(500);
    console.log('All loading completed');
  }

  /**
   * Navigate to the Books category page
   * Clicks on the Books category link and waits for page to load
   * @returns Promise that resolves when Books category page is loaded
   */
  async navigateToBooks(): Promise<void> {
    await this.page.click(this.booksCategory);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to the Digital Downloads category page
   * Clicks on the Digital Downloads category link and waits for page to load
   * @returns Promise that resolves when Digital Downloads category page is loaded
   */
  async navigateToDigitalDownloads(): Promise<void> {
    await this.page.click(this.digitalDownloadsCategory);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the count of available products on the current category page
   * @returns Promise<number> - Number of product items found on the page
   */
  async getAvailableProductsCount(): Promise<number> {
    return await this.page.locator(this.productContainer).count();
  }

    /**
     * Get the total number of product containers on the page
     * Alternative method for counting products using different selector
     * @returns Promise<number> - Number of product containers found
     */
    async getProductCount(): Promise<number> {
    return await this.page.locator(this.productContainer).count();
  }

  /**
   * Verify that products have been loaded on the category page
   * Ensures at least one product container is visible before proceeding
   * @returns Promise that resolves when products are confirmed to be loaded
   */
  async verifyProductsLoaded(): Promise<void> {
    const productContainer = this.page.locator(this.productContainer).first();
    await expect(productContainer, 'Products should be loaded in the category').toBeVisible();
  }

  /**
   * Select the first available product from the current category page
   * Clicks on the first product title link and navigates to product detail page
   * Includes comprehensive loading wait and product name extraction
   * @returns Promise<string> - Name of the selected product
   */
  async selectFirstProduct(): Promise<string> {
    console.log('Selecting first product...');
    const firstProduct = this.page.locator(this.productTitle).first();
    const productName = await firstProduct.textContent() || '';
    
    console.log(`Clicking on product: "${productName.trim()}"`);
    await firstProduct.click();
    
    console.log('Waiting for product detail page to load...');
    await this.page.waitForLoadState('networkidle');
    await this.waitForLoadingToComplete();
    
    console.log('Product detail page loaded successfully');
    return productName.trim();
  }

  /**
   * Select a specific product by its index position on the page
   * @param index - Zero-based index of the product to select
   * @returns Promise<string> - Name of the selected product
   */
  async selectProductByIndex(index: number): Promise<string> {
    const product = this.page.locator(this.productTitle).nth(index);
    const productName = await product.textContent() || '';
    await product.click();
    await this.page.waitForLoadState('networkidle');
    return productName.trim();
  }

  /**
   * Add the currently viewed product to the shopping cart
   * Handles multiple add-to-cart button selectors and waits for cart update
   * Includes comprehensive loading management and success validation
   * @returns Promise that resolves when product is successfully added to cart
   */
  async addToCart(): Promise<void> {
    console.log('Waiting for page to fully load before adding to cart...');
    
    // Wait for any loading indicators to disappear
    await this.waitForLoadingToComplete();
    
    // On product detail page, look for add to cart button more broadly
    const addToCartSelectors = [
      this.addToCartButton,
      'input[value="Add to cart"]',
      'button:has-text("Add to cart")',
      '.add-to-cart input',
      '.add-to-cart-button',
      '#add-to-cart-button-'
    ];
    
    let addToCartBtn = null;
    let usedSelector = '';
    
    // Try different selectors to find the add to cart button
    for (const selector of addToCartSelectors) {
      try {
        const btn = this.page.locator(selector).first();
        if (await btn.isVisible({ timeout: 2000 })) {
          addToCartBtn = btn;
          usedSelector = selector;
          console.log(`Found Add to Cart button using selector: ${selector}`);
          break;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    if (!addToCartBtn) {
      throw new Error('Add to Cart button not found on product detail page');
    }
    
    // Wait for the add to cart button to be ready
    await expect(addToCartBtn, 'Add to Cart button should be available for selected product').toBeVisible();
    await this.page.waitForTimeout(500); // Small delay to ensure button is fully interactive
    
    console.log('Clicking Add to Cart button...');
    await addToCartBtn.click();
    
    // Wait for cart update and any post-click loading
    await this.waitForLoadingToComplete();
    await this.page.waitForTimeout(2000);
    console.log('Add to Cart clicked and loading completed');
  }

  /**
   * Add a specific product to cart directly from the product listing page
   * Bypasses product detail page and adds product from category listing
   * @param productIndex - Zero-based index of the product to add (defaults to 0)
   * @returns Promise<string> - Name of the product added to cart
   */
  async addToCartFromListing(productIndex: number = 0): Promise<string> {
    console.log(`Adding product ${productIndex} to cart from listing...`);
    
    // Wait for any loading to complete first
    await this.waitForLoadingToComplete();
    
    const product = this.page.locator(this.productContainer).nth(productIndex);
    const productTitle = await product.locator(this.productTitle).textContent() || 'Unknown Product';
    const addToCartBtn = product.locator(this.addToCartButton);
    
    console.log(`Adding "${productTitle.trim()}" to cart...`);
    
    await expect(addToCartBtn).toBeVisible();
    await this.page.waitForTimeout(500); // Small delay to ensure button is ready
    
    await addToCartBtn.click();
    
    // Wait for cart update and any post-click loading
    await this.waitForLoadingToComplete();
    await this.page.waitForTimeout(2000);
    
    console.log(`"${productTitle.trim()}" added to cart successfully`);
    return productTitle.trim();
  }

  /**
   * Verify that the success notification appears after adding product to cart
   * Handles auto-hiding notifications and validates success message content
   * Throws error if success notification is not found
   * @returns Promise that resolves when success notification is verified
   */
  async verifySuccessMessage(): Promise<void> {
    console.log('Checking success notification...');
    
    // First wait for the notification to exist
    await this.page.waitForSelector(this.successNotification, { timeout: 10000 });
    
    // Check if it's visible or was visible (might fade quickly)
    const notification = this.page.locator(this.successNotification);
    const isVisible = await notification.isVisible();
    const exists = await notification.count() > 0;
    
    if (exists) {
      const text = await notification.textContent();
      console.log(`Success notification found: "${text?.trim()}"`);
      console.log(`Notification visible: ${isVisible}`);
      
      if (!isVisible) {
        // Notification exists but might have faded - this is still success
        console.log('Notification exists but not currently visible (may have auto-hidden)');
      }
    } else {
      throw new Error('Success notification not found');
    }
  }

  /**
   * Check if success message is visible (non-throwing version)
   * @returns Promise<boolean> - true if success message is visible, false otherwise
   */
  async checkSuccessMessage(): Promise<boolean> {
    try {
      await this.page.locator(this.successNotification).waitFor({ 
        state: 'visible', 
        timeout: 5000 
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get the text content of the success notification message
   * @returns Promise<string> - Text content of the success message
   */
  async getSuccessMessageText(): Promise<string> {
    const notification = this.page.locator(this.successNotification);
    await notification.waitFor({ state: 'visible' });
    return await notification.textContent() || '';
  }

  /**
   * Verify that the current page is a product detail page
   * Checks for product detail page indicators to confirm navigation
   * @returns Promise that resolves when product detail page is confirmed
   */
  async verifyOnProductDetailPage(): Promise<void> {
    const productDetailContainer = this.page.locator(this.productDetailPage);
    await expect(productDetailContainer.first()).toBeVisible();
  }

  /**
   * Get the title of a specific product by its index position
   * @param index - Zero-based index of the product (defaults to 0 for first product)
   * @returns Promise<string> - Title of the specified product
   */
  async getProductTitleByIndex(index: number = 0): Promise<string> {
    const product = this.page.locator(this.productContainer).nth(index);
    const title = await product.locator(this.productTitle).textContent();
    return title?.trim() || 'Unknown Product';
  }

  /**
   * Wait for page to reach network idle state
   * @returns Promise that resolves when page loading is complete
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}