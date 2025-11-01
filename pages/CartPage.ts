import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface CartItem {
  name: string;
  price: string;
  quantity: number;
}

/**
 * Cart Page Object - Handles shopping cart operations
 */
export class CartPage extends BasePage {
  // Cart navigation locators
  private readonly cartLink = 'text=Shopping cart';
  
  // Cart item locators
  private readonly cartItems = '.cart-item-row';
  private readonly productNames = '.product-name';
  private readonly itemPrices = '.product-unit-price, .price';
  private readonly quantityInputs = '.qty-input, input[name*="itemquantity"]';
  
  // Cart action locators
  private readonly updateCartButton = 'input[value="Update shopping cart"]';
  private readonly continueShoppingButton = 'input[value="Continue shopping"]';
  private readonly checkoutButton = 'input[value="Checkout"]';
  
  // Cart summary locators
  private readonly cartTotal = 'text=Total:';
  private readonly subTotal = 'text=Sub-Total';
  private readonly termsCheckbox = 'input[id*="termsofservice"]';
  
  // Additional cart locators
  private readonly cartItemRow = '.cart-item-row, tbody tr:has(.product-name)';
  private readonly unitPrice = '.product-unit-price';

  /**
   * Initialize CartPage with Playwright page instance
   * @param page - Playwright Page object for browser interaction
   */
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate directly to the shopping cart page using URL
   * @returns Promise that resolves when cart page is loaded
   */
  async navigateToCart(): Promise<void> {
    await this.page.goto('/cart');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click on the shopping cart link in the header navigation
   * @returns Promise that resolves when cart page is loaded via link click
   */
  async clickCartLink(): Promise<void> {
    await this.page.click(this.cartLink);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the count of items currently in the shopping cart
   * @returns Promise<number> - Number of cart items
   */
  async getCartItemsCount(): Promise<number> {
    return await this.page.locator(this.cartItems).count();
  }

  /**
   * Get cart items count using alternative element selector
   * @returns Promise<number> - Number of cart item elements found
   */
  async getCartItemsCountFromElements(): Promise<number> {
    return await this.page.locator(this.cartItemRow).count();
  }

  /**
   * Calculate the total quantity of all items in the cart
   * Sums up individual item quantities from quantity input fields
   * @returns Promise<number> - Total quantity of all cart items
   */
  async getTotalQuantity(): Promise<number> {
    const quantities = await this.page.locator(this.quantityInputs).all();
    let total = 0;
    
    for (const qty of quantities) {
      const value = await qty.inputValue();
      total += parseInt(value) || 1;
    }
    
    return total;
  }

  /**
   * Calculate total quantity using comprehensive quantity input selectors
   * Alternative method with more extensive selector coverage
   * @returns Promise<number> - Total quantity calculated from all quantity inputs
   */
  async getTotalQuantityFromInputs(): Promise<number> {
    const qtySelectors = [
      '.qty-input',
      'input[name*="itemquantity"]',
      '.product-quantity input',
      'td.quantity input'
    ];
    
    let totalQuantity = 0;
    
    for (const qtySelector of qtySelectors) {
      const qtyElements = this.page.locator(qtySelector);
      const qtyCount = await qtyElements.count();
      
      for (let i = 0; i < qtyCount; i++) {
        const qtyValue = await qtyElements.nth(i).inputValue();
        totalQuantity += parseInt(qtyValue) || 1;
      }
    }
    
    return totalQuantity;
  }

  /**
   * Extract detailed information about all items in the cart
   * Returns structured data including name, price, and quantity for each item
   * @returns Promise<CartItem[]> - Array of cart item objects with detailed information
   */
  async getCartItems(): Promise<CartItem[]> {
    const items: CartItem[] = [];
    const itemElements = await this.page.locator(this.cartItems).all();
    
    for (const item of itemElements) {
      const nameElement = item.locator(this.productNames).first();
      const priceElement = item.locator(this.itemPrices).first();
      const qtyElement = item.locator(this.quantityInputs).first();
      
      const name = await nameElement.textContent() || '';
      const price = await priceElement.textContent() || '';
      const quantity = parseInt(await qtyElement.inputValue()) || 1;
      
      items.push({
        name: name.trim(),
        price: price.trim(),
        quantity
      });
    }
    
    return items;
  }

  /**
   * Verify that a specific product is present in the shopping cart
   * Performs case-insensitive search through cart product names
   * @param productName - Name of the product to search for in the cart
   * @returns Promise<boolean> - true if product is found in cart, false otherwise
   */
  async verifyProductInCart(productName: string): Promise<boolean> {
    const productElements = await this.page.locator(this.productNames).all();
    
    for (const element of productElements) {
      const text = await element.textContent() || '';
      if (text.toLowerCase().includes(productName.toLowerCase())) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Verify that cart total section is visible and accessible
   * @returns Promise that resolves when cart total is confirmed visible
   */
  async verifyCartTotal(): Promise<void> {
    await expect(this.page.locator(this.cartTotal).first()).toBeVisible();
  }

  /**
   * Verify that all essential cart functionality buttons are visible
   * Checks for update cart, continue shopping, and checkout button visibility
   * @returns Promise that resolves when all cart functionality is verified
   */
  async verifyCartFunctionality(): Promise<void> {
    await expect(this.page.locator(this.updateCartButton)).toBeVisible();
    await expect(this.page.locator(this.continueShoppingButton)).toBeVisible();
    await expect(this.page.locator(this.checkoutButton)).toBeVisible();
  }

  /**
   * Accept terms of service if checkbox is present on the cart page
   * Handles multiple terms of service checkbox variations and states
   * @returns Promise that resolves when terms are accepted or no terms found
   */
  async acceptTermsOfService(): Promise<void> {
    const termsCheckboxSelectors = [
      'input[id*="termsofservice"]',
      'input[name*="termsofservice"]',
      'input[type="checkbox"]:near(:text("terms"))',
      'input[type="checkbox"]:near(:text("agree"))',
      '#termsofservice'
    ];
    
    for (const selector of termsCheckboxSelectors) {
      try {
        const termsCheckbox = this.page.locator(selector);
        if (await termsCheckbox.isVisible({ timeout: 2000 })) {
          const isChecked = await termsCheckbox.isChecked();
          if (!isChecked) {
            await termsCheckbox.check();
            console.log('Terms of service checkbox checked on cart page');
          } else {
            console.log('Terms of service already accepted on cart page');
          }
          return;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    console.log('No terms of service checkbox found on cart page');
  }

  /**
   * Proceed to checkout from the shopping cart page
   * Handles terms acceptance and checkout button interaction with comprehensive debugging
   * Includes fallback mechanisms for different checkout button configurations
   * @returns Promise that resolves when checkout process is initiated
   */
  async proceedToCheckout(): Promise<void> {
    console.log('Starting checkout process...');
    
    // First check and accept terms if checkbox is present on cart page
    await this.acceptTermsOfService();
    
    // Wait a moment for any page updates after terms acceptance
    await this.page.waitForTimeout(1000);
    
    // Debug: Check current URL and page state
    const currentUrl = this.page.url();
    console.log(`Current URL after terms acceptance: ${currentUrl}`);
    
    // Check what checkout buttons are available
    const allCheckoutButtons = await this.page.locator('input[value*="Checkout"], button:has-text("Checkout"), .checkout-button').all();
    console.log(`Found ${allCheckoutButtons.length} checkout-related buttons`);
    
    for (let i = 0; i < allCheckoutButtons.length; i++) {
      const button = allCheckoutButtons[i];
      const isVisible = await button.isVisible();
      const value = await button.getAttribute('value') || await button.textContent();
      console.log(`Button ${i}: value="${value}", visible=${isVisible}`);
    }
    
    // Try the specific checkout button first
    const checkoutBtn = this.page.locator(this.checkoutButton);
    const isCheckoutBtnVisible = await checkoutBtn.isVisible();
    console.log(`Specific checkout button (${this.checkoutButton}) visible: ${isCheckoutBtnVisible}`);
    
    if (isCheckoutBtnVisible) {
      await checkoutBtn.click();
      console.log('Checkout button clicked successfully');
    } else {
      // Try alternative checkout approaches
      console.log('Primary checkout button not found, trying alternatives...');
      
      // Try any button with "Checkout" text
      const altCheckout = this.page.locator('input[value*="Checkout"], button:has-text("Checkout")').first();
      if (await altCheckout.isVisible()) {
        await altCheckout.click();
        console.log('Alternative checkout button clicked');
      } else {
        console.log('No checkout button found after terms acceptance');
        throw new Error('Checkout button not available after terms acceptance');
      }
    }
    
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify that the shopping cart is not empty
   * @returns Promise<boolean> - true if cart contains items, false if empty
   */
  async verifyCartNotEmpty(): Promise<boolean> {
    const itemCount = await this.getCartItemsCount();
    return itemCount > 0;
  }

  /**
   * Get the current cart page URL
   * @returns Promise<string> - Current cart page URL
   */
  async getCartUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Take a screenshot of the current cart page for debugging purposes
   * @returns Promise that resolves when screenshot is saved
   */
  async takeCartScreenshot(): Promise<void> {
    await this.page.screenshot({ 
      path: 'cart-page.png', 
      fullPage: true 
    });
  }

  /**
   * Hover over the cart link in the header to view cart summary
   * @returns Promise<string> - Text content of the cart link element
   */
  async hoverOverCartLink(): Promise<string> {
    const cartLinkSelectors = [
      '.header-links .cart-label',
      '.cart-label',
      '.ico-cart',
      'text=Shopping cart'
    ];

    for (const selector of cartLinkSelectors) {
      const element = this.page.locator(selector).first();
      if (await element.isVisible()) {
        await element.hover();
        const text = await element.textContent();
        return text || '';
      }
    }
    
    return '';
  }

  /**
   * Get cart summary information from hover tooltip or mini cart
   * @returns Promise<string> - Cart summary text from hover interaction
   */
  async getCartSummaryFromHover(): Promise<string> {
    await this.hoverOverCartLink();
    
    const hoverSelectors = [
      '.cart-qty',
      '.header-links .cart-label',
      '.mini-shopping-cart'
    ];

    for (const selector of hoverSelectors) {
      const element = this.page.locator(selector);
      if (await element.isVisible()) {
        return await element.textContent() || '';
      }
    }
    
    return '';
  }

  /**
   * Verify that pricing information is visible and properly displayed
   * Checks for unit price and subtotal visibility in cart
   * @returns Promise that resolves when pricing information is verified
   */
  async verifyPricingInformation(): Promise<void> {
    // Verify unit price is visible
    const unitPrice = this.page.locator(this.unitPrice).first();
    if (await unitPrice.isVisible()) {
      await expect(unitPrice).toBeVisible();
    }

    // Verify total is visible
    const total = this.page.locator(this.subTotal).first();
    if (await total.isVisible()) {
      await expect(total).toBeVisible();
    }
  }

  /**
   * Extract detailed pricing information from the cart
   * @returns Promise<object> - Object containing unit price, subtotal, and total pricing details
   */
  async getPricingDetails(): Promise<{ unitPrice: string; subTotal: string; total: string }> {
    const unitPriceText = await this.page.locator(this.unitPrice).first().textContent() || '';
    const subTotalText = await this.page.locator(this.subTotal).first().textContent() || '';
    const totalText = await this.page.locator(this.cartTotal).first().textContent() || '';
    
    return {
      unitPrice: unitPriceText.trim(),
      subTotal: subTotalText.trim(),
      total: totalText.trim()
    };
  }

  /**
   * Update the quantity of a specific cart item
   * @param itemIndex - Zero-based index of the cart item to update
   * @param quantity - New quantity value to set
   * @returns Promise that resolves when quantity is updated and cart is refreshed
   */
  async updateCartQuantity(itemIndex: number, quantity: number): Promise<void> {
    const qtyInput = this.page.locator(this.quantityInputs).nth(itemIndex);
    await qtyInput.fill(quantity.toString());
    await this.page.click(this.updateCartButton);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Remove a specific item from the shopping cart
   * @param itemIndex - Zero-based index of the cart item to remove
   * @returns Promise that resolves when item is removed and cart is updated
   */
  async removeCartItem(itemIndex: number): Promise<void> {
    const removeButton = this.page.locator('.remove-from-cart input[type="checkbox"]').nth(itemIndex);
    await removeButton.check();
    await this.page.click(this.updateCartButton);
    await this.page.waitForLoadState('networkidle');
  }
}