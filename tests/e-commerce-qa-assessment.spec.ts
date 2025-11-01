import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderInfoPage } from '../pages/OrderInfoPage';
import { TEST_CREDENTIALS, TEST_BILLING_ADDRESS, TEST_CONFIG } from '../utils/test-data';

test.describe('E-commerce End-to-End Tests', () => {
  test('Complete purchase workflow', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const orderInfoPage = new OrderInfoPage(page);

    // Login with valid credentials
    await loginPage.navigateToHomePage();
    await loginPage.login(TEST_CREDENTIALS.email, TEST_CREDENTIALS.password);
    await loginPage.verifyLoginSuccess();

    // Check initial cart state
    await cartPage.navigateToCart();
    const initialCartItems = await cartPage.getCartItemsCount();
    const initialTotalQuantity = await cartPage.getTotalQuantity();
    const expectedFinalQuantity = initialTotalQuantity + TEST_CONFIG.PRODUCTS_TO_ADD;

    // Navigate to Books category and add first book
    await productsPage.navigateToBooks();
    const availableBooks = await productsPage.getProductCount();
    expect(availableBooks).toBeGreaterThanOrEqual(TEST_CONFIG.MIN_PRODUCTS_REQUIRED);

    const bookTitle = await productsPage.getProductTitleByIndex(0);
    await productsPage.selectFirstProduct();
    await productsPage.addToCart();
    await productsPage.verifySuccessMessage();

    // Navigate to Digital Downloads and add second item
    await productsPage.navigateToDigitalDownloads();
    const availableDigitalProducts = await productsPage.getProductCount();
    expect(availableDigitalProducts).toBeGreaterThanOrEqual(TEST_CONFIG.MIN_PRODUCTS_REQUIRED);

    const digitalProductTitle = await productsPage.getProductTitleByIndex(0);
    await productsPage.selectFirstProduct();
    await productsPage.addToCart();
    await productsPage.verifySuccessMessage();

    // Verify shopping cart contains both items
    await cartPage.navigateToCart();
    const cartItemCount = await cartPage.getCartItemsCount();
    const currentTotalQuantity = await cartPage.getTotalQuantity();
    
    expect(cartItemCount).toBeGreaterThanOrEqual(TEST_CONFIG.PRODUCTS_TO_ADD);
    expect(currentTotalQuantity).toBeGreaterThanOrEqual(expectedFinalQuantity);
    
    await cartPage.verifyPricingInformation();
    await cartPage.verifyProductInCart(bookTitle.trim());
    await cartPage.verifyProductInCart(digitalProductTitle.trim());

    // Complete checkout process
    await cartPage.proceedToCheckout();
    
    const billingInfo = {
      firstName: TEST_BILLING_ADDRESS.firstName,
      lastName: TEST_BILLING_ADDRESS.lastName,
      email: TEST_BILLING_ADDRESS.email,
      country: TEST_BILLING_ADDRESS.country,
      city: TEST_BILLING_ADDRESS.city,
      address: TEST_BILLING_ADDRESS.address1,
      zipCode: TEST_BILLING_ADDRESS.zipCode,
      phone: TEST_BILLING_ADDRESS.phoneNumber
    };
    
    await checkoutPage.fillBillingInformation(billingInfo);
    await checkoutPage.completeCheckoutProcess();

    // Verify order completion and details
    const orderCompleted = await checkoutPage.verifyOrderCompletion();
    expect(orderCompleted).toBe(true);
    
    const confirmationMessage = await orderInfoPage.verifyThankYouMessage();
    expect(confirmationMessage).toContain(TEST_CONFIG.SUCCESS_MESSAGE_TEXT);

    const orderDetailsFound = await orderInfoPage.findAndClickOrderDetailsLink();
    expect(orderDetailsFound).toBe(true);
    
    await orderInfoPage.verifyOrderInfoPage(
      currentTotalQuantity,
      cartItemCount,
      [bookTitle.trim(), digitalProductTitle.trim()],
      undefined
    );

    // Logout to clean up the session
    await loginPage.logout();
  });
});