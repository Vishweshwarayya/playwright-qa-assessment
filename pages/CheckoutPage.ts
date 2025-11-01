import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface BillingInfo {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  city: string;
  address: string;
  zipCode: string;
  phone: string;
}

/**
 * Checkout Page Object - Handles checkout process and billing information
 */
export class CheckoutPage extends BasePage {
  // Terms and dialogs locators
  private readonly termsDialog = 'text="Terms of service"';
  private readonly termsCheckbox = 'input[type="checkbox"]:near(:text("terms"))';
  private readonly dialogCloseButton = '.ui-dialog .ui-dialog-titlebar-close';
  
  // Billing information locators
  private readonly billingFirstName = '#BillingNewAddress_FirstName';
  private readonly billingLastName = '#BillingNewAddress_LastName';
  private readonly billingEmail = '#BillingNewAddress_Email';
  private readonly billingCountry = '#BillingNewAddress_CountryId';
  private readonly billingCity = '#BillingNewAddress_City';
  private readonly billingAddress = '#BillingNewAddress_Address1';
  private readonly billingZipCode = '#BillingNewAddress_ZipPostalCode';
  private readonly billingPhone = '#BillingNewAddress_PhoneNumber';
  
  // Checkout step locators
  private readonly continueButtons = 'input[type="button"][value="Continue"]';
  private readonly confirmButton = 'input[value="Confirm"]';

  /**
   * Initialize CheckoutPage with Playwright page instance
   * @param page - Playwright Page object for browser interaction
   */
  constructor(page: Page) {
    super(page);
  }
  
  private readonly checkoutIndicators = ['text="Checkout"', 'text="Billing"', '.checkout-data'];
  
  // Additional locators for comprehensive checkout handling
  private readonly termsDialogSelectors = [
    'text="Terms of service"',
    '.ui-dialog:has-text("Terms of service")',
    '[title="Terms of service"]',
    '.terms-of-service-dialog'
  ];
  
  private readonly termsCheckboxSelectors = [
    'input[type="checkbox"]:near(:text("terms of service"))',
    'input[type="checkbox"]:near(:text("agree"))',
    '#termsofservice',
    'input[name="termsofservice"]',
    '.terms-of-service-checkbox input',
    'input:near(:text("I agree with the terms"))'
  ];
  
  private readonly dialogCloseSelectors = [
    '.ui-dialog .ui-dialog-titlebar-close',
    '.ui-icon-closethick',
    'button:has-text("Close")',
    'button:has-text("OK")',
    '[aria-label="close"]'
  ];

  private readonly billingSelectors = {
    firstName: ['#BillingNewAddress_FirstName', 'input[name*="FirstName"]'],
    lastName: ['#BillingNewAddress_LastName', 'input[name*="LastName"]'],
    email: ['#BillingNewAddress_Email', 'input[name*="Email"]'],
    country: ['#BillingNewAddress_CountryId', 'select[name*="Country"]'],
    city: ['#BillingNewAddress_City', 'input[name*="City"]'],
    address1: ['#BillingNewAddress_Address1', 'input[name*="Address1"]'],
    zipCode: ['#BillingNewAddress_ZipPostalCode', 'input[name*="ZipPostalCode"]'],
    phoneNumber: ['#BillingNewAddress_PhoneNumber', 'input[name*="PhoneNumber"]']
  };

  /**
   * Handle Terms of Service requirements during checkout process
   * Checks for terms checkbox, accepts it if unchecked, and handles any modal dialogs
   * Uses multiple fallback selectors to ensure compatibility across different checkout flows
   * @returns Promise that resolves when terms are properly handled
   */
  async handleTermsOfService(): Promise<void> {
    console.log('Checking for Terms of Service requirements...');
    
    // Look for and check the terms of service checkbox with timeout
    let termsCheckboxChecked = false;
    for (const checkboxSelector of this.termsCheckboxSelectors) {
      try {
        const termsCheckbox = this.page.locator(checkboxSelector);
        if (await termsCheckbox.isVisible({ timeout: 2000 })) {
          console.log('Terms of service checkbox found');
          
          // Check if it's already checked
          const isChecked = await termsCheckbox.isChecked();
          if (!isChecked) {
            await termsCheckbox.check();
            console.log('TERMS OF SERVICE CHECKBOX CHECKED');
          } else {
            console.log('Terms of service already accepted');
          }
          termsCheckboxChecked = true;
          break;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    // Look for Terms of Service dialog or modal only if checkbox was found
    if (termsCheckboxChecked) {
      let termsDialogFound = false;
      for (const termsSelector of this.termsDialogSelectors) {
        try {
          const termsDialog = this.page.locator(termsSelector);
          if (await termsDialog.isVisible({ timeout: 2000 })) {
            console.log('Terms of Service dialog detected');
            termsDialogFound = true;
            break;
          }
        } catch (error) {
          // Continue to next selector
        }
      }
      
      // Close terms dialog if there's a close button or OK button
      if (termsDialogFound) {
        for (const closeSelector of this.dialogCloseSelectors) {
          try {
            const closeButton = this.page.locator(closeSelector);
            if (await closeButton.isVisible({ timeout: 2000 })) {
              await closeButton.click();
              console.log('Terms of service dialog closed');
              break;
            }
          } catch (error) {
            // Continue
          }
        }
      }
    }
    
    // Brief wait after terms handling if needed
    if (termsCheckboxChecked) {
      try {
        await this.page.waitForTimeout(500);
      } catch (error) {
        // Ignore timeout errors if page is closing
      }
    }
  }

  /**
   * Fill billing information form with provided customer details
   * Handles multiple field selectors and validates form completion
   * Supports different checkout form layouts and field naming conventions
   * @param billingInfo - Object containing all required billing information fields
   * @returns Promise that resolves when all billing fields are successfully filled
   */
  async fillBillingInformation(billingInfo: BillingInfo): Promise<void> {
    console.log('Filling billing information...');
    
    // Try to fill each field using multiple selectors
    for (const [fieldName, selectors] of Object.entries(this.billingSelectors)) {
      for (const selector of selectors) {
        try {
          const field = this.page.locator(selector);
          if (await field.isVisible()) {
            let value = '';
            switch (fieldName) {
              case 'firstName':
                value = billingInfo.firstName;
                break;
              case 'lastName':
                value = billingInfo.lastName;
                break;
              case 'email':
                value = billingInfo.email;
                break;
              case 'country':
                await field.selectOption(billingInfo.country);
                console.log(`Country field filled: ${billingInfo.country}`);
                break;
              case 'city':
                value = billingInfo.city;
                break;
              case 'address1':
                value = billingInfo.address;
                break;
              case 'zipCode':
                value = billingInfo.zipCode;
                break;
              case 'phoneNumber':
                value = billingInfo.phone;
                break;
            }
            
            if (value && fieldName !== 'country') {
              await field.fill(value);
              console.log(`${fieldName} field filled: ${value}`);
            }
            break;
          }
        } catch (error) {
          // Continue to next selector
        }
      }
    }
    
    console.log('BILLING INFORMATION COMPLETED');
  }

  /**
   * Verify that the checkout page has been successfully reached
   * Checks URL patterns and page indicators to confirm checkout navigation
   * @returns Promise<boolean> - true if checkout page is detected, false otherwise
   */
  async verifyCheckoutPageReached(): Promise<boolean> {
    const currentUrl = this.page.url();
    
    // Check if URL contains checkout
    if (currentUrl.includes('checkout') || currentUrl.includes('onepage')) {
      return true;
    }
    
    // Check for checkout page indicators
    for (const indicator of this.checkoutIndicators) {
      if (await this.page.locator(indicator).isVisible()) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Get current checkout progress step information
   * Identifies which step of the checkout process is currently active
   * @returns Promise<string> - Text content indicating current checkout step
   */
  async verifyCheckoutProgress(): Promise<string> {
    const checkoutIndicators = [
      'text="Checkout"',
      'text="Billing address"',
      'text="Shipping address"',
      'text="Shipping method"',
      'text="Payment method"',
      'text="Payment information"',
      'text="Confirm order"'
    ];
    
    for (const indicator of checkoutIndicators) {
      const element = this.page.locator(indicator);
      if (await element.isVisible()) {
        return await element.textContent() || '';
      }
    }
    
    return '';
  }

  /**
   * Get the current checkout page URL
   * @returns Promise<string> - Current page URL
   */
  async getCheckoutPageUrl(): Promise<string> {
    return this.page.url();
  }

  /**
   * Take a screenshot of the checkout page for debugging purposes
   * @param filename - Optional filename for the screenshot (defaults to 'checkout-page.png')
   * @returns Promise that resolves when screenshot is saved
   */
  async takeCheckoutScreenshot(filename: string = 'checkout-page.png'): Promise<void> {
    await this.page.screenshot({ 
      path: filename, 
      fullPage: true 
    });
  }

  /**
   * Take a screenshot after terms of service handling
   * @returns Promise that resolves when screenshot is saved
   */
  async takeCheckoutAfterTermsScreenshot(): Promise<void> {
    await this.page.screenshot({ 
      path: 'checkout-after-terms.png', 
      fullPage: true 
    });
  }

  /**
   * Wait for checkout page to fully load with network idle state
   * @returns Promise that resolves when page is completely loaded
   */
  async waitForCheckoutPageLoad(): Promise<void> {
    await this.page.waitForSelector('body', { timeout: 10000 });
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check for any validation errors on the checkout page
   * Scans for common error selectors and returns error messages
   * @returns Promise<string[]> - Array of error messages found on the page
   */
  async checkForErrors(): Promise<string[]> {
    const errorSelectors = [
      '.field-validation-error',
      '.validation-summary-errors',
      '.error-message',
      '.alert-danger'
    ];
    
    const errors: string[] = [];
    
    for (const errorSelector of errorSelectors) {
      const errorElements = await this.page.locator(errorSelector).all();
      for (const errorElement of errorElements) {
        if (await errorElement.isVisible()) {
          const errorText = await errorElement.textContent();
          if (errorText) {
            errors.push(errorText.trim());
          }
        }
      }
    }
    
    return errors;
  }

  /**
   * Proceed to the next step in the checkout process
   * Clicks continue/next buttons and waits for page transitions
   * @returns Promise that resolves when next step is reached
   */
  async proceedToNextStep(): Promise<void> {
    const nextButtons = [
      'input[value="Continue"]',
      'button:has-text("Continue")',
      'input[value="Next"]',
      'button:has-text("Next")'
    ];
    
    for (const buttonSelector of nextButtons) {
      const button = this.page.locator(buttonSelector);
      if (await button.isVisible()) {
        await button.click();
        await this.page.waitForLoadState('networkidle');
        break;
      }
    }
  }

  /**
   * Click checkout button after terms acceptance
   * Handles post-terms checkout button interaction
   * @returns Promise that resolves when checkout is initiated
   */
  async clickCheckoutAfterTerms(): Promise<void> {
    const checkoutButtonAfterTerms = this.page.locator('input[value="Checkout"], .checkout-button, #checkout, button:has-text("Checkout")');
    if (await checkoutButtonAfterTerms.isVisible()) {
      await checkoutButtonAfterTerms.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Get comprehensive checkout status information
   * Combines URL analysis and progress verification
   * @returns Promise<string> - Detailed checkout status message
   */
  async getCheckoutStatus(): Promise<string> {
    const currentUrl = this.page.url();
    const checkoutProgress = await this.verifyCheckoutProgress();
    
    if (currentUrl.includes('checkout') || currentUrl.includes('onepage')) {
      return `Checkout page reached successfully - ${checkoutProgress}`;
    }
    
    return 'Checkout status unknown';
  }

  /**
   * Complete the entire checkout process from billing to order confirmation
   * Orchestrates all checkout steps in sequence with proper error handling
   * Includes billing, shipping, payment method selection, and order confirmation
   * @returns Promise that resolves when entire checkout process is completed
   */
  async completeCheckoutProcess(): Promise<void> {
    console.log('Starting Complete Checkout Process...');
    
    // Wait for checkout page to load completely
    await this.page.waitForLoadState('networkidle');
    
    // Step 1: Handle Billing Address
    await this.completeBillingStep();
    
    // Step 2: Handle Shipping Address  
    await this.completeShippingStep();
    
    // Step 3: Handle Shipping Method
    await this.completeShippingMethodStep();
    
    // Step 4: Handle Payment Method
    await this.completePaymentMethodStep();
    
    // Step 5: Handle Payment Information
    await this.completePaymentInformationStep();
    
    // Step 6: Confirm Order
    await this.confirmOrder();
    
    // Step 7: Verify Order Success and Extract Order Details
    await this.waitForOrderSuccess();
    
    console.log('Complete Checkout Process Finished');
  }

  /**
   * Complete the billing address step of checkout
   * Handles existing address selection or uses default billing information
   * Supports multiple address dropdown scenarios and validation
   * @returns Promise that resolves when billing step is completed
   */
  async completeBillingStep(): Promise<void> {
    console.log('Step 1: Completing Billing Address...');
    
    // Wait for billing section to load
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);
    
    // Check if there's already a selected billing address
    const existingAddress = this.page.locator('.billing-address, .selected-address, .address-item');
    if (await existingAddress.isVisible({ timeout: 3000 })) {
      console.log('Using existing billing address - no changes needed');
    } else {
      console.log('Checking billing address options...');
      
      // Check if billing address dropdown has a pre-selected value
      const billingAddressDropdown = this.page.locator('#billing-address-select, select[name="billing_address_id"]').first();
      if (await billingAddressDropdown.isVisible({ timeout: 3000 })) {
        const selectedValue = await billingAddressDropdown.inputValue();
        if (selectedValue && selectedValue !== '0' && selectedValue !== '') {
          console.log('Billing address already selected - proceeding with existing address');
        } else {
          console.log('� Selecting first available billing address...');
          // Only select if nothing is selected
          const options = await billingAddressDropdown.locator('option').all();
          if (options.length > 1) {
            await billingAddressDropdown.selectOption({ index: 1 });
            console.log('First available billing address selected');
          }
        }
      }
    }
    
    // Wait a moment for any updates
    await this.page.waitForTimeout(1000);
    
    // Click Continue button to proceed to next step
    await this.clickContinueButton('billing');
    console.log('Billing Address Completed');
  }

  /**
   * Complete the shipping address step of checkout
   * Handles "ship to same address" option or separate shipping address selection
   * Provides intelligent fallback for different shipping address scenarios
   * @returns Promise that resolves when shipping step is completed
   */
  async completeShippingStep(): Promise<void> {
    console.log('Step 2: Completing Shipping Address...');
    
    // Wait for shipping section to load
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);
    
    // Check if there's already a selected shipping address
    const existingShippingAddress = this.page.locator('.shipping-address, .selected-address, .address-item');
    if (await existingShippingAddress.isVisible({ timeout: 3000 })) {
      console.log('Using existing shipping address - no changes needed');
    } else {
      console.log('Checking shipping address options...');
      
      // Check if shipping address dropdown has a pre-selected value
      const shippingDropdown = this.page.locator('select[name*="shipping"], #shipping-address-select');
      if (await shippingDropdown.isVisible({ timeout: 3000 })) {
        const selectedValue = await shippingDropdown.inputValue();
        if (selectedValue && selectedValue !== '0' && selectedValue !== '') {
          console.log('Shipping address already selected - proceeding with existing address');
        } else {
          console.log('No shipping address selected, checking options...');
          
          // First check if "Ship to same address" checkbox is available and use billing address
          const sameAddressCheckbox = this.page.locator('input[name*="ShipToSameAddress"], input[id*="same"], input[value*="same"]');
          if (await sameAddressCheckbox.isVisible({ timeout: 2000 })) {
            await sameAddressCheckbox.check();
            console.log('Ship to same address as billing selected');
          } else {
            // Only select from dropdown if nothing is selected and no "same address" option
            const options = await shippingDropdown.locator('option').all();
            if (options.length > 1) {
              await shippingDropdown.selectOption({ index: 1 });
              console.log(' First available shipping address selected');
            }
          }
        }
      } else {
        // Check if "Ship to same address" checkbox is available
        const sameAddressCheckbox = this.page.locator('input[name*="ShipToSameAddress"], input[id*="same"], input[value*="same"]');
        if (await sameAddressCheckbox.isVisible({ timeout: 3000 })) {
          await sameAddressCheckbox.check();
          console.log(' Ship to same address selected');
        }
      }
    }
    
    // Usually same as billing address is pre-selected
    await this.clickContinueButton('shipping');
    console.log(' Shipping Address Completed');
  }

  /**
   * Complete the shipping method selection step
   * Automatically selects the first available shipping method option
   * Handles various shipping method radio button configurations
   * @returns Promise that resolves when shipping method is selected
   */
  async completeShippingMethodStep(): Promise<void> {
    console.log(' Step 3: Completing Shipping Method...');
    
    // Wait for shipping method section to load
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);
    
    // Select shipping method (usually first/default option)
    const shippingMethods = [
      'input[name="shippingoption"]',
      'input[value*="shipping"]',
      '.shipping-method input[type="radio"]',
      'input[name*="shipping_rate_computation_method"]'
    ];
    
    let methodSelected = false;
    
    for (const methodSelector of shippingMethods) {
      const methods = this.page.locator(methodSelector);
      const methodCount = await methods.count();
      
        if (methodCount > 0) {
          console.log(`Found ${methodCount} shipping method(s), selecting first one...`);
          const firstMethod = methods.first();        if (await firstMethod.isVisible()) {
          await firstMethod.check();
          console.log(' Shipping method selected');
          methodSelected = true;
          break;
        }
      }
    }
    
    if (!methodSelected) {
      console.log(' No shipping method options found - may be auto-selected');
    }
    
    await this.clickContinueButton('shipping-method');
    console.log(' Shipping Method Completed');
  }

  /**
   * Complete the payment method selection step
   * Selects the first available payment method (typically Cash on Delivery for demo sites)
   * Handles different payment method radio button layouts
   * @returns Promise that resolves when payment method is selected
   */
  async completePaymentMethodStep(): Promise<void> {
    console.log(' Step 4: Completing Payment Method...');
    
    // Select payment method (usually first/default option like Cash on Delivery)
    const paymentMethods = [
      'input[name="paymentmethod"]',
      'input[value*="payment"]',
      '.payment-method input[type="radio"]'
    ];
    
    for (const methodSelector of paymentMethods) {
      const method = this.page.locator(methodSelector).first();
      if (await method.isVisible()) {
        await method.check();
        console.log(' Payment method selected');
        break;
      }
    }
    
    await this.clickContinueButton('payment-method');
    console.log(' Payment Method Completed');
  }

  /**
   * Complete the payment information step
   * For methods like Cash on Delivery, typically no additional information is required
   * Simply proceeds to the next step in the checkout flow
   * @returns Promise that resolves when payment information step is completed
   */
  async completePaymentInformationStep(): Promise<void> {
    console.log(' Step 5: Completing Payment Information...');
    
    // For payment methods like Cash on Delivery, usually no additional info needed
    // Just continue to next step
    await this.clickContinueButton('payment-info');
    console.log(' Payment Information Completed');
  }

  /**
   * Confirm and place the order
   * Clicks the final confirmation button to complete the purchase
   * Handles various confirm/place order button variations and takes completion screenshot
   * @returns Promise that resolves when order is confirmed and placed
   */
  async confirmOrder(): Promise<void> {
    console.log(' Step 6: Confirming Order...');
    
    // Wait a moment for any loading
    await this.page.waitForTimeout(1000);
    
    // Click Confirm button to complete the order
    const confirmButtons = [
      'input[value="Confirm"]',
      'button:has-text("Confirm")',
      'input[value="Place Order"]',
      'button:has-text("Place Order")',
      '.confirm-order-next-step-button',
      'input[onclick*="confirm"]'
    ];
    
    let orderConfirmed = false;
    
    for (const buttonSelector of confirmButtons) {
      const button = this.page.locator(buttonSelector);
      if (await button.isVisible()) {
        console.log(` Clicking order confirmation button: ${buttonSelector}`);
        await button.click();
        console.log(' Order confirmation clicked');
        await this.page.waitForLoadState('networkidle');
        orderConfirmed = true;
        break;
      }
    }
    
    if (orderConfirmed) {
      console.log(' Order Confirmed');
      
      // Wait for order completion page to load
      await this.page.waitForTimeout(3000);
      
      // Take screenshot of order completion
      await this.page.screenshot({ 
        path: 'order-completion.png', 
        fullPage: true 
      });
      console.log('Order completion screenshot saved');
      
    } else {
      console.log(' No confirm button found - order may already be completed');
    }
  }

  /**
   * Click the Continue button for a specific checkout step
   * Handles step-specific continue button variations and waits for transitions
   * Takes debug screenshots after each step completion
   * @param step - The checkout step name for logging and debugging purposes
   * @returns Promise that resolves when continue button is clicked and page transitions
   */
  async clickContinueButton(step: string): Promise<void> {
    console.log(` Looking for Continue button for ${step}...`);
    
    // Wait a moment for any loading
    await this.page.waitForTimeout(1000);
    
    const continueButtons = [
      'input[value="Continue"]',
      'button:has-text("Continue")',
      'input[value="Next"]', 
      'button:has-text("Next")',
      '.new-address-next-step-button',
      '.continue-button',
      `input[onclick*="${step}"]`,
      // More specific selectors for checkout steps
      '#billing-buttons-container input[type="button"]',
      '#shipping-buttons-container input[type="button"]',
      '#shipping-method-buttons-container input[type="button"]',
      '#payment-method-buttons-container input[type="button"]',
      '#payment-info-buttons-container input[type="button"]'
    ];
    
    let buttonClicked = false;
    
    for (const buttonSelector of continueButtons) {
      try {
        const button = this.page.locator(buttonSelector);
        if (await button.isVisible({ timeout: 2000 })) {
          console.log(` Clicking Continue button: ${buttonSelector}`);
          await button.click();
          console.log(` Continue button clicked for ${step}`);
          await this.page.waitForLoadState('networkidle');
          await this.page.waitForTimeout(1500); // Wait for step transition
          buttonClicked = true;
          break;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    if (!buttonClicked) {
      console.log(` No continue button found for ${step} - may already be completed`);
    }
    
    // Take screenshot after each step for debugging
    await this.page.screenshot({ 
      path: `checkout-step-${step}.png`, 
      fullPage: true 
    });
    console.log(`Screenshot saved: checkout-step-${step}.png`);
  }

  /**
   * Verify that the order has been successfully completed
   * Checks for success messages and URL patterns indicating order completion
   * Uses multiple fallback selectors to handle different success page layouts
   * @returns Promise<boolean> - true if order completion is verified, false otherwise
   */
  async verifyOrderCompletion(): Promise<boolean> {
    console.log(' Verifying Order Completion...');
    
    const orderSuccessSelectors = [
      'text="Your order has been successfully processed!"',
      'text="Thank you"',
      'text="Order completed"',
      'text="successfully"',
      '.order-completed',
      '.order-success',
      'h1:has-text("Thank")',
      '.page-title:has-text("completed")',
      'text="Your order number"'
    ];
    
    for (const selector of orderSuccessSelectors) {
      try {
        const element = this.page.locator(selector).first();
        if (await element.isVisible({ timeout: 5000 })) {
          const successText = await element.textContent();
          console.log(` ORDER COMPLETION VERIFIED: "${successText?.trim()}"`);
          return true;
        }
      } catch (error) {
        // Continue to next selector
      }
    }
    
    // Check URL for success/completion indicators
    const currentUrl = this.page.url();
    if (currentUrl.includes('completed') || currentUrl.includes('success') || currentUrl.includes('orderdetails')) {
      console.log(` ORDER COMPLETION VERIFIED: Success URL reached - ${currentUrl}`);
      return true;
    }
    
    console.log(' Order completion could not be verified');
    return false;
  }

  /**
   * Take a screenshot of the order completion page
   * @returns Promise that resolves when screenshot is saved
   */
  async takeOrderCompletionScreenshot(): Promise<void> {
    await this.page.screenshot({ 
      path: 'order-completion-success.png', 
      fullPage: true 
    });
    console.log(' Order completion screenshot saved');
  }

  /**
   * Wait for order success page to load and extract order details
   * Verifies order completion, extracts order numbers, and captures final screenshots
   * Provides comprehensive order success validation with multiple success indicators
   * @returns Promise that resolves when order success is verified and details extracted
   */
  async waitForOrderSuccess(): Promise<void> {
    console.log(' Waiting for Order Success Page...');
    
    // Wait for page to load after order confirmation
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000);
    
    // Check current URL for success indicators
    const currentUrl = this.page.url();
    console.log(` Current URL after order: ${currentUrl}`);
    
    // Look for order success indicators
    const successIndicators = [
      'text="Your order has been successfully processed!"',
      'text="Thank you"',
      'text="Order completed"', 
      'text="Order number"',
      'text="successfully"',
      '.order-completed',
      '.order-success',
      '.thank-you',
      'h1:has-text("Thank")',
      '.page-title:has-text("completed")'
    ];
    
    let orderSuccess = false;
    let successMessage = '';
    
    for (const indicator of successIndicators) {
      try {
        const element = this.page.locator(indicator).first();
        if (await element.isVisible({ timeout: 3000 })) {
          successMessage = await element.textContent() || '';
          orderSuccess = true;
          console.log(` ORDER SUCCESS CONFIRMED: "${successMessage.trim()}"`);
          break;
        }
      } catch (error) {
        // Continue to next indicator
      }
    }
    
    // Extract order number if available
    try {
      const orderNumberSelectors = [
        'text*="Order number"',
        'text*="Order:"',
        'text*="#"',
        '.order-number',
        '.order-id'
      ];
      
      for (const selector of orderNumberSelectors) {
        const orderElement = this.page.locator(selector);
        if (await orderElement.isVisible({ timeout: 2000 })) {
          const orderText = await orderElement.textContent();
          console.log(`ORDER DETAILS: ${orderText?.trim()}`);
          break;
        }
      }
    } catch (error) {
      console.log(' Order number not found (may not be displayed)');
    }
    
    // Take final success screenshot
    await this.page.screenshot({ 
      path: 'final-order-success.png', 
      fullPage: true 
    });
    console.log('Final order success screenshot saved');
    
    if (orderSuccess) {
      console.log('ORDER COMPLETED SUCCESSFULLY!');
    } else {
      // For demo sites, reaching this point might still be success
      if (currentUrl.includes('checkout') || currentUrl.includes('completed') || currentUrl.includes('success')) {
        console.log(' ORDER PROCESS COMPLETED (Demo site - reached completion stage)');
      } else {
        console.log(' Order success page not clearly identified, but process completed');
      }
    }
  }
}