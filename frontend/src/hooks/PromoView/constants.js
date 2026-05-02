// constants.js - API_BASE at iba pang constants

// API Base URL
export const API_BASE = "";

// Screen size constants
export const SCREEN_SIZES = {
  SMALL_PHONE: 'small-phone',
  REGULAR_PHONE: 'regular-phone',
  SMALL_TABLET: 'small-tablet',
  LARGE_TABLET: 'large-tablet'
};

// Message type constants
export const MESSAGE_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Promo type constants
export const PROMO_TYPES = {
  BUNDLE: 'Bundle',
  DISCOUNT: 'Discount',
  REBATE: 'Rebate',
  // Add more promo types as needed
};

// MOP type constants (for monthly display logic)
export const MOP_TYPES = {
  CASH: 'Cash',
  STRAIGHT: 'Straight',
  INSTALLMENT: 'Installment'
};

// Local storage keys for user info
export const USER_STORAGE_KEYS = ['userInfo', 'currentUser', 'user'];

// HTTP status codes
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500
};

// API endpoints
export const API_ENDPOINTS = {
  GET_USER_INFO: '/api/piamobile/get-user-info',
  GET_SKU_LIST: '/api/piamobile/get-sku-list',
  GET_PRODUCT_BY_SKU: '/api/piamobile/get-product-by-sku',
  GET_C238_OPTIONS: '/api/piamobile/get-c238-options',
  GET_C215_OPTIONS: '/api/piamobile/get-c215-options',
  GET_AVAILABLE_MOPS: '/api/piamobile/get-available-mops',
  GET_COMPUTATION: '/api/piamobile/get-computation',
  GET_BUNDLE_COMPUTATION: '/api/piamobile/get-bundle-computation'
};

// Default values
export const DEFAULTS = {
  CURRENCY: '₱0.00',
  SKU_PLACEHOLDER: '-----',
  STORE_PLACEHOLDER: 'No Store',
  MAX_RETRIES: 2,
  TIMEOUT_MS: 10000,
  MAX_SEARCH_RESULTS: 10
};

// CSS class names (para hindi magkamali sa spelling)
export const CSS_CLASSES = {
  STICKY_HEADER: 'sticky-header',
  SEARCH_ICON: 'search-icon',
  SEARCH_INPUT: 'search-input',
  DROPDOWN_ITEM: 'dropdown-item',
  GO_BUTTON: 'go-button',
  CLEAR_BUTTON: 'clear-button',
  COMPUTE_BUTTON: 'compute-button',
  STORE_CODE: 'store-code',
  LOGO_IMG: 'logo-img',
  COMPACT_SELECT: 'compact-select',
  COMPACT_LABEL: 'compact-label',
  PRODUCT_INFO_COMPACT: 'product-info-compact',
  FROZEN_GREEN_FRAME: 'frozen-green-frame',
  SINGLE_SCROLL_PANEL: 'single-scroll-panel',
  COMPUTATION_CARD: 'computation-card',
  BUNDLE_CARD: 'bundle-card',
  COMPUTATION_HEADER: 'computation-header',
  COMPUTATION_ROW: 'computation-row',
  SCROLLABLE_PANEL: 'scrollable-panel',
  LANDSCAPE_LEFT_PANEL: 'landscape-left-panel',
  LANDSCAPE_SELECT: 'landscape-select',
  LANDSCAPE_SELECT_CONTAINER: 'landscape-select-container',
  LANDSCAPE_LABEL: 'landscape-label',
  LANDSCAPE_BUTTON: 'landscape-button',
  FIXED_HEIGHT_60: 'fixed-height-60',
  BUNDLE_ITEM_BADGE: 'bundle-item-badge'
};

// Color constants
export const COLORS = {
  PRIMARY: '#007bff',
  SECONDARY: '#6c757d',
  SUCCESS: '#28a745',
  DANGER: '#dc3545',
  WARNING: '#ffc107',
  INFO: '#17a2b8',
  LIGHT: '#f8f9fa',
  DARK: '#343a40',
  WHITE: '#fff',
  BLACK: '#000',
  
  // Background colors
  BG_LIGHT: '#f5f5f5',
  BG_PRODUCT: '#fff3cd',
  BG_BUNDLE: '#f1f8e9',
  BG_FREE: '#fff3e0',
  BG_COMPUTATION_HEADER: '#e3f2fd',
  BG_PAYONLY: '#ffffcc',
  BG_MONTHLY: '#e8f5e9',
  
  // Border colors
  BORDER_PRODUCT: '#ffeeba',
  BORDER_BUNDLE: '#4caf50',
  BORDER_FREE: '#ff9800',
  BORDER_COMPUTATION: '#2196f3',
  BORDER_PAYONLY: '#ffcc00',
  BORDER_MONTHLY: '#4caf50',
  
  // Text colors
  TEXT_PRODUCT: '#856404',
  TEXT_BUNDLE: '#2e7d32',
  TEXT_FREE: '#e65100',
  TEXT_SAVE: '#28a745',
  TEXT_PAYONLY: '#dc3545',
  TEXT_SECONDARY: '#666'
};

// Z-index values
export const Z_INDEX = {
  DROPDOWN: 1000,
  STICKY_HEADER: 1000,
  MESSAGE_DIALOG: 2000,
  STORE_DIALOG: 3000
};

// Animation durations
export const ANIMATION = {
  FAST: '0.2s',
  NORMAL: '0.3s',
  SLOW: '0.5s'
};

// Error messages
export const ERROR_MESSAGES = {
  SERVER_ERROR: 'Server error',
  NETWORK_ERROR: 'Network error',
  TIMEOUT: 'Request timeout',
  INVALID_SKU: 'Invalid SKU',
  NO_STORE_CODE: 'Please set a Store Code first',
  NO_PROMO_TYPE: 'Please select a promo type',
  NO_MOP: 'Please select a MOP',
  NO_BUNDLE_SELECTION: 'Please select both Bundle Group and Bundle Item',
  NO_MOPS_AVAILABLE: 'No MOPs available',
  ENTER_STORE_CODE: 'Please enter a Store Code'
};