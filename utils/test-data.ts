// Application configuration
export const APP_CONFIG = {
  BASE_URL: 'https://demowebshop.tricentis.com/',
  ENDPOINTS: {
    LOGIN: '/login',
    REGISTER: '/register',
    CART: '/cart',
    CHECKOUT: '/checkout'
  }
};

// Test credentials
export const TEST_CREDENTIALS = {
  email: 'test11nov@test.com',
  password: '123456'
};

// Test configuration constants
export const TEST_CONFIG = {
  PRODUCTS_TO_ADD: 2,
  MIN_PRODUCTS_REQUIRED: 1,
  SUCCESS_MESSAGE_TEXT: 'successfully processed',
  PRODUCT_CATEGORIES: {
    BOOKS: 'Books',
    DIGITAL_DOWNLOADS: 'Digital Downloads'
  }
} as const;

// Billing address interface
export interface BillingAddress {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  country: string;
  state: string;
  city: string;
  address1: string;
  address2: string;
  zipCode: string;
  phoneNumber: string;
}

// Test billing address
export const TEST_BILLING_ADDRESS: BillingAddress = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'test11nov@test.com',
  company: 'Test Company',
  country: '1', // United States
  state: '1', // Alabama (or first available state)
  city: 'Test City',
  address1: '123 Test Street',
  address2: 'Apt 101',
  zipCode: '12345',
  phoneNumber: '+1234567890'
};