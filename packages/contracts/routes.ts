/**
 * Centralized TCP message patterns for microservice inter-communication.
 * Used by microservice controllers (@MessagePattern) and clients (client.send).
 */

export const AUTH_TCP_ROUTES = {
  // Health & diagnostics
  HANDLE_DATA: 'handle_data',

  // Authentication & Users
  USER_REGISTRATION: 'user_registration',
  CREATE_USER: 'create_user',
  LOGIN_USER: 'login_user',
  VERIFY_LOGIN_OTP: 'verify_login_otp',
  FORGOT_PASSWORD: 'forgot_password',
  RESET_PASSWORD: 'reset_password',
  REFRESH_TOKEN: 'refresh_token',
  GET_CURRENT_USER: 'get_current_user',

  // Sellers & Shops
  CREATE_SELLER: 'create_seller',
  LOGIN_SELLER: 'login_seller',
  GET_CURRENT_SELLER: 'get_current_seller',
  CREATE_SHOP: 'create_shop',
  CREATE_STRIPE_CONNECT_ACCOUNT_LINK: 'create_stripe_connect_account_link',
} as const;

export type AuthTcpRoute = (typeof AUTH_TCP_ROUTES)[keyof typeof AUTH_TCP_ROUTES];

/**
 * Centralized HTTP API endpoint routes exposed by the API Gateway.
 * Used by frontends (seller-ui, frontend) and API clients.
 */
export const AUTH_HTTP_ROUTES = {
  HEALTH: '/api/health',
  DATA: '/api/data',
  REGISTER: '/api/register',
  CREATE_USER: '/api/create-user',
  CREATE_SELLER: '/api/create-seller',
  LOGIN: '/api/login',
  LOGIN_SELLER: '/api/login-seller',
  VERIFY_LOGIN_OTP: '/api/verify-login-otp',
  FORGOT_PASSWORD: '/api/forgot-password',
  RESET_PASSWORD: '/api/reset-password',
  REFRESH_TOKEN: '/api/refresh-token',
  LOGOUT: '/api/logout',
  CURRENT_USER: '/api/current-user',
  CURRENT_SELLER: '/api/current-seller',
  CREATE_SHOP: '/api/create-shop',
  CREATE_STRIPE_CONNECT_ACCOUNT_LINK: '/api/create-stripe-connect-account-link',
} as const;

export type AuthHttpRoute = (typeof AUTH_HTTP_ROUTES)[keyof typeof AUTH_HTTP_ROUTES];

/**
 * Centralized TCP message patterns for the product microservice.
 */
export const PRODUCT_TCP_ROUTES = {
  HEALTH: 'product_health',
  GET_PRODUCTS: 'get_products',
  GET_PRODUCT_BY_ID: 'get_product_by_id',
  CREATE_PRODUCT: 'create_product',
  UPDATE_PRODUCT: 'update_product',
  DELETE_PRODUCT: 'delete_product',
} as const;

export type ProductTcpRoute =
  (typeof PRODUCT_TCP_ROUTES)[keyof typeof PRODUCT_TCP_ROUTES];

/**
 * Centralized HTTP API endpoint routes exposed by the API Gateway for products.
 */
export const PRODUCT_HTTP_ROUTES = {
  HEALTH: '/api/products/health',
  BASE: '/api/products',
  BY_ID: '/api/products/:id',
} as const;

export type ProductHttpRoute =
  (typeof PRODUCT_HTTP_ROUTES)[keyof typeof PRODUCT_HTTP_ROUTES];

/**
 * Centralized TCP message patterns for the utility microservice.
 */
export const UTILITY_TCP_ROUTES = {
  HEALTH: 'utility_health',
  GET_DATA: 'utility_get_data',
} as const;

export type UtilityTcpRoute =
  (typeof UTILITY_TCP_ROUTES)[keyof typeof UTILITY_TCP_ROUTES];

/**
 * Centralized HTTP API endpoint routes exposed by the API Gateway for utilities.
 */
export const UTILITY_HTTP_ROUTES = {
  HEALTH: '/api/utility/health',
  DATA: '/api/utility/data',
} as const;

export type UtilityHttpRoute =
  (typeof UTILITY_HTTP_ROUTES)[keyof typeof UTILITY_HTTP_ROUTES];

