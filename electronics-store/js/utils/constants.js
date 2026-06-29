export const APP_NAME = 'EliteElectronics';

export const API_BASE_URL = 'https://fakestoreapi.com';

export const STORAGE_NAMESPACE = 'elite_elec_';

export const PRODUCTS_PER_PAGE = 12;

export const FREE_SHIPPING_THRESHOLD = 100;

export const TAX_RATE = 0.08;

export const CURRENCY = 'USD';

export const CURRENCY_SYMBOL = '$';

export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

export const FILTER_OPTIONS = {
  categories: [],
  priceRange: { min: 0, max: 10000 },
  ratings: [4, 3, 2, 1],
  sortBy: SORT_OPTIONS,
};

export const ORDER_STATUSES = [
  { value: 'pending', label: 'Order Placed', color: '#f59e0b' },
  { value: 'confirmed', label: 'Order Confirmed', color: '#3b82f6' },
  { value: 'processing', label: 'Processing', color: '#8b5cf6' },
  { value: 'shipped', label: 'Shipped', color: '#06b6d4' },
  { value: 'delivered', label: 'Delivered', color: '#10b981' },
  { value: 'cancelled', label: 'Cancelled', color: '#ef4444' },
  { value: 'refunded', label: 'Refunded', color: '#ec4899' },
];

export const PAYMENT_METHODS = [
  { value: 'credit-card', label: 'Credit Card' },
  { value: 'debit-card', label: 'Debit Card' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'apple-pay', label: 'Apple Pay' },
  { value: 'google-pay', label: 'Google Pay' },
];

export const SHIPPING_METHODS = [
  { value: 'standard', label: 'Standard Shipping', price: 4.99, duration: '5-7 business days' },
  { value: 'express', label: 'Express Shipping', price: 12.99, duration: '2-3 business days' },
  { value: 'overnight', label: 'Overnight Shipping', price: 24.99, duration: '1 business day' },
  { value: 'free', label: 'Free Shipping', price: 0, duration: '7-10 business days' },
];

export const BREAKPOINTS = {
  xs: 480,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1400,
};

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

export const MEGA_MENU_CATEGORIES = [
  {
    name: 'Laptops',
    slug: 'laptops',
    items: ['Gaming Laptops', 'Ultrabooks', 'Business Laptops', 'Budget Laptops', '2-in-1 Laptops'],
  },
  {
    name: 'Smartphones',
    slug: 'smartphones',
    items: ['Flagship Phones', 'Mid-Range', 'Budget Phones', 'Refurbished', 'Accessories'],
  },
  {
    name: 'Audio',
    slug: 'audio',
    items: ['Headphones', 'Earbuds', 'Speakers', 'Soundbars', 'Home Audio'],
  },
  {
    name: 'Gaming',
    slug: 'gaming',
    items: ['Consoles', 'Gaming PCs', 'Gaming Laptops', 'Controllers', 'VR Headsets'],
  },
  {
    name: 'Cameras',
    slug: 'cameras',
    items: ['DSLR', 'Mirrorless', 'Point & Shoot', 'Action Cams', 'Camera Lenses'],
  },
  {
    name: 'Smart Home',
    slug: 'smart-home',
    items: ['Smart Speakers', 'Smart Lights', 'Security Cameras', 'Thermostats', 'Smart Locks'],
  },
];

export const ERROR_MESSAGES = {
  NETWORK: 'Unable to connect. Please check your internet connection.',
  TIMEOUT: 'Request timed out. Please try again.',
  SERVER: 'Server error. Please try again later.',
  NOT_FOUND: 'The requested resource was not found.',
  UNAUTHORIZED: 'Please log in to continue.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  VALIDATION: 'Please check your input and try again.',
};

export const RATING_LABELS = {
  5: 'Excellent',
  4: 'Good',
  3: 'Average',
  2: 'Poor',
  1: 'Terrible',
};

export const ITEMS_PER_PAGE = 12;

export const PRODUCT_SORT_OPTIONS = SORT_OPTIONS;

export const CHECKOUT_STEPS = [
  { step: 1, label: 'Information' },
  { step: 2, label: 'Shipping' },
  { step: 3, label: 'Delivery' },
  { step: 4, label: 'Payment' },
  { step: 5, label: 'Review' },
  { step: 6, label: 'Confirmation' },
];
