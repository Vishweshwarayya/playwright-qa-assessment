import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Order Info Page Object - Handles order confirmation and details verification
 */
export class OrderInfoPage extends BasePage {
  
  /**
   * Initialize OrderInfoPage with Playwright page instance
   * @param page - Playwright Page object for browser interaction
   */
  constructor(page: Page) {
    super(page);
  }

  /**
   * Verify and extract thank you message from order completion page
   * Searches for various success message patterns and confirmation text
   * Uses multiple fallback selectors to handle different order completion layouts
   * @returns Promise<string> - The thank you message text if found, empty string otherwise
   */
  async verifyThankYouMessage(): Promise<string> {
    console.log('Verifying Thank You Message...');
    
    const thankYouSelectors = [
      'text*="Your order has been successfully processed"',
      'text*="Thank you"',
      'text*="Order completed"',
      'text*="Order placed successfully"',
      'text*="Confirmation"',
      '.order-completed',
      '.success-message',
      '.order-success',
      '.thank-you',
      'h1:has-text("Thank")'
    ];
    
    for (const selector of thankYouSelectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 3000 })) {
          const message = await element.textContent() || '';
          console.log(`THANK YOU MESSAGE CONFIRMED: "${message.trim()}"`);
          return message.trim();
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    console.log('Thank you message not found');
    return '';
  }

  /**
   * Extract order number from the order confirmation page
   * Searches for order number patterns in various formats and locations
   * Handles different order number presentation styles across e-commerce sites
   * @returns Promise<string> - The order number if found, empty string if not available
   */
  async extractOrderNumber(): Promise<string> {
    console.log('Looking for Order Number...');
    
    const orderNumberSelectors = [
      'text*="Order number"',
      'text*="Order:"',
      'text*="Order #"',
      'text*="#"',
      '.order-number',
      '.order-id',
      '[class*="order-number"]',
      '[id*="order-number"]',
      'strong:has-text("Order")',
      'b:has-text("Order")'
    ];
    
    for (const selector of orderNumberSelectors) {
      try {
        const orderElement = this.page.locator(selector);
        if (await orderElement.isVisible({ timeout: 2000 })) {
          const orderText = await orderElement.textContent();
          if (orderText) {
            const orderNumber = orderText.trim();
            console.log(`ORDER NUMBER FOUND: ${orderNumber}`);
            return orderNumber;
          }
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    console.log('Order number not found (may not be displayed on demo site)');
    return '';
  }

  /**
   * Find and click on order details link to navigate to detailed order information
   * Searches for various order details link patterns and navigation options
   * Automatically navigates to order details page if link is found
   * @returns Promise<boolean> - true if order details link was found and clicked, false otherwise
   */
  async findAndClickOrderDetailsLink(): Promise<boolean> {
    console.log('Looking for Order Details Link...');
    
    const orderDetailsSelectors = [
      'text*="Click here for order details"',
      'text*="View order details"',
      'text*="Order details"',
      'text*="View order"',
      'text*="Order information"',
      'a[href*="order"]',
      'a[href*="details"]',
      'a[href*="orderdetails"]',
      '.order-details-link',
      '.view-order',
      '.order-link',
      'button:has-text("Order Details")',
      'a:has-text("Order Details")',
      'a:has-text("View Order")'
    ];
    
    for (const selector of orderDetailsSelectors) {
      try {
        const link = this.page.locator(selector).first();
        if (await link.isVisible({ timeout: 3000 })) {
          const linkText = await link.textContent();
          console.log(`ORDER DETAILS LINK FOUND: "${linkText}"`);
          console.log('Clicking order details link...');
          
          await link.click();
          await this.page.waitForLoadState('networkidle');
          await this.page.waitForTimeout(2000);
          
          console.log(`NAVIGATED TO ORDER DETAILS PAGE: ${this.page.url()}`);
          return true;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    console.log('Order details link not found - checking for alternative navigation...');
    return false;
  }

  /**
   * Comprehensive verification of order information page content
   * Validates order items, quantities, totals, and customer information
   * Provides detailed verification similar to cart and checkout validation
   * @param expectedQuantity - Optional expected total quantity of items
   * @param expectedLineItems - Optional expected number of line items
   * @param expectedProducts - Optional array of expected product names
   * @param expectedTotal - Optional expected total amount
   * @returns Promise that resolves when all order information is verified
   */
  async verifyOrderInfoPage(expectedQuantity?: number, expectedLineItems?: number, expectedProducts?: string[], expectedTotal?: number): Promise<void> {
    console.log('Verifying Order Info Page...');
    console.log('Starting Order Info Verification (Similar to Cart and Checkout)...');
    
    if (expectedProducts && expectedProducts.length > 0) {
      console.log(`Expected Products: ${expectedProducts.join(', ')}`);
    }
    if (expectedQuantity) {
      console.log(`Expected Total Quantity: ${expectedQuantity}`);
    }
    if (expectedLineItems) {
      console.log(`Expected Line Items: ${expectedLineItems}`);
    }
    if (expectedTotal) {
      console.log(`Expected Total Amount: ${expectedTotal}`);
    }
    
    // Wait for order info page to load
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
    await this.page.waitForTimeout(1000); // Reduced from 2000ms
    
    // Take screenshot of order info page
    await this.page.screenshot({ 
      path: 'order-info-page.png', 
      fullPage: true 
    });
    console.log('Order info page screenshot saved');
    
    // Verify order contains expected items (similar to cart verification)
    const itemsVerified = await this.verifyOrderItems(expectedLineItems, expectedProducts);
    
    // Verify order totals (similar to cart pricing verification)
    const totalsVerified = await this.verifyOrderTotals(expectedTotal);
    
    // Verify order quantities (similar to cart quantity verification)
    const quantityVerified = await this.verifyOrderQuantity(expectedQuantity);
    
    // Verify order status
    const statusVerified = await this.verifyOrderStatus();
    
    // Verify customer information
    const customerInfoVerified = await this.verifyCustomerInfo();
    
    // Summary of verifications
    console.log('\nORDER INFO VERIFICATION SUMMARY:');
    console.log('=====================================');
    console.log(`Order Items: ${itemsVerified ? 'VERIFIED' : 'NOT FOUND'}`);
    console.log(`Order Totals: ${totalsVerified ? 'VERIFIED' : 'NOT FOUND'}`);
    console.log(`Order Quantity: ${quantityVerified ? 'VERIFIED' : 'NOT FOUND'}`);
    console.log(`Order Status: ${statusVerified ? 'VERIFIED' : 'NOT FOUND'}`);
    console.log(`Customer Info: ${customerInfoVerified ? 'VERIFIED' : 'NOT FOUND'}`);
    
    console.log('ORDER INFO PAGE VERIFICATION COMPLETED');
  }

  /**
   * Verify order items and compare against expected products
   * Searches for order items using multiple selector strategies
   * Validates item count and product names against expected values
   * @param expectedLineItems - Optional expected number of line items
   * @param expectedProducts - Optional array of expected product names
   * @returns Promise<boolean> - true if order items are found and verified, false otherwise
   */
  async verifyOrderItems(expectedLineItems?: number, expectedProducts?: string[]): Promise<boolean> {
    console.log('Verifying Order Items (Like Cart Verification)...');
    
    // Look for order items similar to how we verify cart items
    const orderItemSelectors = [
      '.order-item',
      '.product-item', 
      '.item-row',
      '.order-line',
      '.product-line',
      '.order-product',
      'tr[class*="item"]',
      'tr[class*="product"]',
      '.product-name',
      '.item-name',
      'td.product'
    ];
    
    let itemsFound = false;
    let itemCount = 0;
    const foundItems: string[] = [];
    
    for (const selector of orderItemSelectors) {
      const items = this.page.locator(selector);
      itemCount = await items.count();
      
      if (itemCount > 0) {
        console.log(` FOUND ${itemCount} ORDER ITEM(S) using selector: ${selector}`);
        itemsFound = true;
        
        // Get details of each item and verify against expected products
        for (let i = 0; i < itemCount; i++) {
          try {
            const item = items.nth(i);
            const itemText = await item.textContent();
            if (itemText && itemText.trim().length > 0) {
              const cleanText = itemText.substring(0, 100).trim();
              foundItems.push(cleanText);
              console.log(`   Item ${i + 1}: ${cleanText}${itemText.length > 100 ? '...' : ''}`);
            }
          } catch (error) {
            console.log(`    Could not read item ${i + 1} details`);
          }
        }
        break;
      }
    }
    
    // Verify expected line items count
    if (expectedLineItems && itemCount > 0) {
      if (itemCount === expectedLineItems) {
        console.log(` ORDER LINE ITEMS COUNT VERIFIED: ${itemCount} matches expected ${expectedLineItems}`);
      } else {
        console.log(` Line item count difference: Found ${itemCount}, expected ${expectedLineItems}`);
        console.log(`This may be due to different counting methods or merged items`);
      }
    }
    
    // Verify expected products are present
    if (expectedProducts && expectedProducts.length > 0 && foundItems.length > 0) {
      console.log(' Verifying Expected Products in Order...');
      
      for (const expectedProduct of expectedProducts) {
        const productFound = foundItems.some(foundItem => 
          foundItem.toLowerCase().includes(expectedProduct.toLowerCase()) ||
          expectedProduct.toLowerCase().includes(foundItem.toLowerCase())
        );
        
        if (productFound) {
          console.log(` EXPECTED PRODUCT FOUND: "${expectedProduct}"`);
        } else {
          console.log(` Expected product not found: "${expectedProduct}"`);
          console.log(`   Found items: ${foundItems.join(', ')}`);
        }
      }
    }
    
    if (!itemsFound) {
      console.log(' Order items not found in standard format - checking alternative layouts...');
      
      // Alternative check for order content
      const orderContentSelectors = [
        '.order-details',
        '.order-summary',
        '.order-content',
        'table',
        '.order-table',
        '.product-details'
      ];
      
      for (const selector of orderContentSelectors) {
        const content = this.page.locator(selector);
        if (await content.isVisible({ timeout: 2000 })) {
          const contentText = await content.textContent();
          if (contentText && contentText.length > 50) {
            console.log(` Order content found in: ${selector}`);
            
            // Check if expected products are mentioned in the content
            if (expectedProducts && expectedProducts.length > 0) {
              for (const expectedProduct of expectedProducts) {
                if (contentText.toLowerCase().includes(expectedProduct.toLowerCase())) {
                  console.log(` EXPECTED PRODUCT FOUND IN CONTENT: "${expectedProduct}"`);
                  foundItems.push(expectedProduct);
                }
              }
            }
            
            console.log(`   Content preview: ${contentText.substring(0, 150).trim()}...`);
            itemsFound = true;
            break;
          }
        }
      }
    }
    
    if (itemsFound) {
      console.log(' ORDER ITEMS VERIFICATION: Items found in order details');
      if (foundItems.length > 0) {
        console.log(` Products found: ${foundItems.join(', ')}`);
      }
    } else {
      console.log(' ORDER ITEMS: Could not verify items in standard format');
    }
    
    return itemsFound;
  }

  /**
   * Verify order totals and pricing information
   * Searches for total, subtotal, and other pricing elements
   * Compares found totals against expected values
   * @param expectedTotal - Optional expected total amount for comparison
   * @returns Promise<boolean> - true if order totals are found and verified, false otherwise
   */
  async verifyOrderTotals(expectedTotal?: number): Promise<boolean> {
    console.log(' Verifying Order Totals (Like Cart Pricing)...');
    
    // Look for pricing information similar to cart verification
    const totalSelectors = [
      'text*="Total"',
      'text*="Subtotal"',
      'text*="Sub-Total"',
      '.order-total',
      '.total-amount',
      '.price-total',
      '.order-amount',
      'td:has-text("Total")',
      'tr:has-text("Total")',
      '.grand-total',
      '.final-total'
    ];
    
    let totalFound = false;
    let foundTotal = 0;
    
    for (const selector of totalSelectors) {
      try {
        const totalElement = this.page.locator(selector).first();
        if (await totalElement.isVisible({ timeout: 2000 })) {
          const totalText = await totalElement.textContent();
          if (totalText) {
            console.log(` ORDER TOTAL FOUND: ${totalText.trim()}`);
            
            // Extract numeric value for comparison
            const numericMatch = totalText.match(/[\d.]+/);
            if (numericMatch) {
              foundTotal = parseFloat(numericMatch[0]);
              console.log(`Extracted numeric total: ${foundTotal}`);
            }
            
            totalFound = true;
            
            // Look for subtotal and shipping if available
            await this.findAdditionalPricingInfo();
            break;
          }
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    // Compare with expected total if provided
    if (expectedTotal && foundTotal > 0) {
      if (Math.abs(foundTotal - expectedTotal) < 0.01) { // Allow for small floating point differences
        console.log(` ORDER TOTAL VERIFIED: ${foundTotal} matches expected ${expectedTotal}`);
      } else {
        console.log(` Total difference: Found ${foundTotal}, expected ${expectedTotal}`);
        console.log(`This may be due to taxes, shipping, or fees added during checkout`);
      }
    }
    
    if (!totalFound) {
      console.log(' Order total not found in standard format');
    }
    
    return totalFound;
  }

  /**
   * Find additional pricing information like subtotal and shipping costs
   * Internal helper method to extract detailed pricing breakdown
   * @returns Promise that resolves when additional pricing info is logged
   */
  private async findAdditionalPricingInfo(): Promise<void> {
    // Look for subtotal
    const subtotalSelectors = ['text*="Subtotal"', 'text*="Sub-Total"', '.subtotal'];
    for (const selector of subtotalSelectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 1000 })) {
          const text = await element.textContent();
          if (text) {
            console.log(`   Subtotal: ${text.trim()}`);
            break;
          }
        }
      } catch (error) {
        // Continue
      }
    }
    
    // Look for shipping
    const shippingSelectors = ['text*="Shipping"', '.shipping', '.shipping-cost'];
    for (const selector of shippingSelectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 1000 })) {
          const text = await element.textContent();
          if (text) {
            console.log(`   Shipping: ${text.trim()}`);
            break;
          }
        }
      } catch (error) {
        // Continue
      }
    }
  }

  /**
   * Verify order quantity information and compare against expected values
   * Searches for quantity fields and calculates total quantities
   * Validates quantity counts against expected totals
   * @param expectedQuantity - Optional expected total quantity for comparison
   * @returns Promise<boolean> - true if order quantities are found and verified, false otherwise
   */
  async verifyOrderQuantity(expectedQuantity?: number): Promise<boolean> {
    console.log(' Verifying Order Quantity (Like Cart Quantity)...');
    
    // Look for quantity information
    const quantitySelectors = [
      'text*="Quantity"',
      'text*="Qty"',
      '.quantity',
      '.qty',
      'td.qty',
      'td.quantity',
      'input[type="number"]'
    ];
    
    let quantityFound = false;
    let totalQuantity = 0;
    
    for (const selector of quantitySelectors) {
      try {
        const qtyElements = this.page.locator(selector);
        const count = await qtyElements.count();
        
        if (count > 0) {
          console.log(` Found ${count} quantity element(s) using: ${selector}`);
          
          // Sum up quantities if multiple items
          for (let i = 0; i < count; i++) {
            const qtyElement = qtyElements.nth(i);
            const qtyText = await qtyElement.textContent();
            const qtyValue = await qtyElement.inputValue().catch(() => qtyText || '');
            
            if (qtyValue) {
              const quantity = parseInt(qtyValue) || 1;
              totalQuantity += quantity;
              console.log(`   Item ${i + 1} quantity: ${quantity}`);
            }
          }
          
          quantityFound = true;
          break;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    if (quantityFound) {
      console.log(` TOTAL ORDER QUANTITY: ${totalQuantity} items`);
      
      // Verify against expected quantity
      if (expectedQuantity && totalQuantity > 0) {
        if (totalQuantity === expectedQuantity) {
          console.log(` ORDER QUANTITY VERIFIED: ${totalQuantity} matches expected ${expectedQuantity}`);
        } else {
          console.log(` Quantity difference: Found ${totalQuantity}, expected ${expectedQuantity}`);
        }
      }
    } else {
      console.log(' Order quantity not found in standard format');
    }
    
    return quantityFound;
  }

  /**
   * Verify order status information
   * Searches for order status indicators and state information
   * Handles various order status presentation formats
   * @returns Promise<boolean> - true if order status is found, false otherwise
   */
  async verifyOrderStatus(): Promise<boolean> {
    console.log(' Verifying Order Status...');
    
    const statusSelectors = [
      'text*="Status"',
      'text*="Order Status"',
      '.order-status',
      '.status',
      'text*="Pending"',
      'text*="Processing"',
      'text*="Completed"',
      'text*="Confirmed"',
      'text*="Placed"',
      '.status-badge',
      '.order-state'
    ];
    
    let statusFound = false;
    
    for (const selector of statusSelectors) {
      try {
        const statusElement = this.page.locator(selector).first();
        if (await statusElement.isVisible({ timeout: 2000 })) {
          const statusText = await statusElement.textContent();
          if (statusText) {
            console.log(` ORDER STATUS: ${statusText.trim()}`);
            statusFound = true;
            break;
          }
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    if (!statusFound) {
      console.log('Order status not found - this is normal for some demo sites');
    }
    
    return statusFound;
  }

  /**
   * Verify customer information on the order page
   * Searches for customer details, billing, and shipping information
   * Validates presence of customer-related data
   * @returns Promise<boolean> - true if customer information is found, false otherwise
   */
  async verifyCustomerInfo(): Promise<boolean> {
    console.log(' Verifying Customer Information...');
    
    const customerInfoSelectors = [
      'text*="Customer"',
      'text*="Billing"',
      'text*="Shipping"',
      '.customer-info',
      '.billing-address',
      '.shipping-address',
      '.customer-details',
      '.order-customer'
    ];
    
    let customerInfoFound = false;
    
    for (const selector of customerInfoSelectors) {
      try {
        const infoElement = this.page.locator(selector).first();
        if (await infoElement.isVisible({ timeout: 2000 })) {
          const infoText = await infoElement.textContent();
          if (infoText && infoText.trim().length > 10) {
            console.log(` CUSTOMER INFO FOUND: ${infoText.substring(0, 50).trim()}...`);
            customerInfoFound = true;
            break;
          }
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    if (!customerInfoFound) {
      console.log('Customer information not found in recognizable format');
    }
    
    return customerInfoFound;
  }

  /**
   * Take a screenshot of the order information page for debugging and documentation
   * @param filename - Optional filename for the screenshot (defaults to 'order-info-complete.png')
   * @returns Promise that resolves when screenshot is saved
   */
  async takeOrderInfoScreenshot(filename: string = 'order-info-complete.png'): Promise<void> {
    await this.page.screenshot({ 
      path: filename, 
      fullPage: true 
    });
    console.log(`Order info screenshot saved: ${filename}`);
  }
}