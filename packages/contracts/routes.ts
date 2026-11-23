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
