import {
  Controller,
  All,
  Body,
  Query,
  Get,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { map } from 'rxjs/operators';
import * as jwt from 'jsonwebtoken';
import { AppService } from './app.service';
import {
  RegisterUserDto,
  CreateUserDto,
  CreateSellerDto,
  LoginUserDto,
  VerifyLoginOtpDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  RefreshTokenDto,
  CreateShopDto,
  CreateStripeConnectAccountLinkDto,
  LoginSellerDto,
} from '../dto/register.dto';
import { Public } from '../common/public.decorator';
import { setCookies } from '../utils/cookies/setCookies';
import type { ICookieResponse } from '../utils/interface/ICookieReponse';
import { Role } from '@aries/contracts';

type TokenClaims = { role?: unknown; sellerId?: unknown };

/**
 * Reads claims from a refresh token without verifying it. Verification stays in
 * the auth service; here we only need the role/sellerId to pick the right cookie
 * names, even when the microservice response omits that metadata.
 */
const decodeTokenClaims = (token?: string): TokenClaims | null => {
  if (!token || typeof token !== 'string') {
    return null;
  }
  try {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === 'string') {
      return null;
    }
    return decoded as TokenClaims;
  } catch {
    return null;
  }
};

const normalizeRole = (value: unknown): string | undefined =>
  typeof value === 'string' ? value.toLowerCase() : undefined;

/**
 * Canonical cookie names. Role-based cookies keep the hyphenated user-/
 * seller- prefix; the standard pair uses underscores. No other alias is issued.
 */
const ROLE_REFRESH_COOKIE_NAMES = [
  'seller-refresh-token',
  'user-refresh-token',
] as const;
const ROLE_ACCESS_COOKIE_NAMES = [
  'seller-access-token',
  'user-access-token',
] as const;
const STANDARD_REFRESH_COOKIE_NAME = 'refresh_token';
const STANDARD_ACCESS_COOKIE_NAME = 'access_token';

const ACTIVE_REFRESH_COOKIE_NAMES = [
  ...ROLE_REFRESH_COOKIE_NAMES,
  STANDARD_REFRESH_COOKIE_NAME,
] as const;
const ACTIVE_AUTH_COOKIE_NAMES = [
  ...ROLE_ACCESS_COOKIE_NAMES,
  STANDARD_ACCESS_COOKIE_NAME,
  ...ACTIVE_REFRESH_COOKIE_NAMES,
] as const;

/**
 * Aliases retired from the protocol. They are never issued again, but an old
 * client may still present one; accepting its value lets us migrate it onto a
 * canonical cookie in the same response that expires the alias.
 */
const DEPRECATED_REFRESH_COOKIE_NAMES = [
  'refresh-token',
  'seller_refresh_token',
  'user_refresh_token',
] as const;
const DEPRECATED_AUTH_COOKIE_NAMES = [
  'access-token',
  ...DEPRECATED_REFRESH_COOKIE_NAMES,
] as const;

const SELLER_ROLES = new Set<string>([Role.Seller.toLowerCase(), 'seller']);

/**
 * Collects the refresh tokens presented by the client. Older auth-service
 * revisions (and stubs) answer a refresh without rotating the token, so the
 * presented value is the only way to keep the refresh cookie alive.
 */
const getPresentedRefreshToken = (
  cookies: Record<string, string>,
  body?: any,
) => {
  const presentedNames = [
    ...ACTIVE_REFRESH_COOKIE_NAMES,
    ...DEPRECATED_REFRESH_COOKIE_NAMES,
  ];
  const firstPresented = presentedNames.find((name) => Boolean(cookies[name]));
  const bodyToken =
    typeof body?.refreshToken === 'string' ? body.refreshToken : undefined;
  return {
    // Legacy aliases are read for migration but never re-issued.
    names: ACTIVE_REFRESH_COOKIE_NAMES.filter((name) => Boolean(cookies[name])),
    token: (firstPresented && cookies[firstPresented]) || bodyToken,
  };
};

/**
 * auth-service only reads canonical refresh cookies. Mirror a legacy alias
 * into `refresh_token` so a client that has not migrated yet can still finish
 * this refresh instead of getting a 401 on its first post-deploy request.
 */
const normalizeCookiesForAuthService = (cookies: Record<string, string>) => {
  const normalized = { ...cookies };
  const hasActiveRefresh = ACTIVE_REFRESH_COOKIE_NAMES.some((name) =>
    Boolean(cookies[name]),
  );
  if (!hasActiveRefresh) {
    const legacy = DEPRECATED_REFRESH_COOKIE_NAMES.find((name) =>
      Boolean(cookies[name]),
    );
    if (legacy) {
      normalized[STANDARD_REFRESH_COOKIE_NAME] = cookies[legacy];
    }
  }
  return normalized;
};

/** Expire cookies with the same attributes used when they were issued. */
const clearCookies = (res: ICookieResponse, names: readonly string[]) => {
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
    path: '/',
    expires: new Date(0),
  };
  names.forEach((name) => res.cookie(name, '', options));
};

const hasSellerClaims = (token?: string): boolean => {
  const claims = decodeTokenClaims(token);
  return (
    SELLER_ROLES.has(normalizeRole(claims?.role) ?? '') ||
    Boolean(claims?.sellerId)
  );
};

const hasUserClaims = (token?: string): boolean => {
  const claims = decodeTokenClaims(token);
  const role = normalizeRole(claims?.role);
  return role !== undefined && !SELLER_ROLES.has(role) && !claims?.sellerId;
};

/**
 * Role metadata can be missing from a microservice response (older revisions,
 * stubs, or a user elevated to seller during refresh). Fall back to the token
 * claims and to the cookies the client presented so the right role-specific
 * cookie names are always chosen.
 */
const resolveIsSeller = (
  response: any,
  body: any,
  cookies: Record<string, string>,
  accessToken?: string,
  refreshToken?: string,
  fallbackIsSeller = false,
): boolean => {
  const roles = [
    normalizeRole(response?.role),
    normalizeRole(response?.user?.role),
    normalizeRole(body?.role),
  ];
  if (
    roles.some((role) => role && SELLER_ROLES.has(role)) ||
    Boolean(response?.seller) ||
    hasSellerClaims(accessToken) ||
    hasSellerClaims(refreshToken) ||
    Boolean(cookies['seller-refresh-token']) ||
    Boolean(cookies['seller-access-token'])
  ) {
    return true;
  }
  // Explicit user evidence outranks a route-level fallback (e.g. /login-seller
  // being hit with a token that actually carries the user role).
  if (
    roles.some((role) => role && !SELLER_ROLES.has(role)) ||
    hasUserClaims(accessToken) ||
    hasUserClaims(refreshToken) ||
    Boolean(cookies['user-refresh-token']) ||
    Boolean(cookies['user-access-token'])
  ) {
    return false;
  }
  return fallbackIsSeller;
};

/**
 * Single place that writes auth cookies. Every route that can issue tokens
 * goes through here, so none of them can silently drop the refresh cookie.
 */
const applyAuthCookies = (
  res: ICookieResponse,
  {
    accessToken,
    refreshToken,
    isSeller,
    refreshCookieNames = [],
  }: {
    accessToken?: string;
    refreshToken?: string;
    isSeller: boolean;
    refreshCookieNames?: readonly string[];
  },
) => {
  const refreshCookieName = isSeller
    ? 'seller-refresh-token'
    : 'user-refresh-token';
  const accessCookieName = isSeller
    ? 'seller-access-token'
    : 'user-access-token';
  const otherAccessCookieName = isSeller
    ? 'user-access-token'
    : 'seller-access-token';
  const otherRefreshCookieName = isSeller
    ? 'user-refresh-token'
    : 'seller-refresh-token';

  // Always re-issue both role-specific names with the current token. When an
  // identity switches (e.g. a user elevated to seller), a leftover cookie from
  // the previous role would still be sent by the browser and could be used to
  // mint an access token for the stale identity. Access cookies below follow
  // the same rule.
  if (refreshToken) {
    const names = new Set<string>([
      refreshCookieName,
      otherRefreshCookieName,
      STANDARD_REFRESH_COOKIE_NAME,
      ...refreshCookieNames,
    ]);
    names.forEach((name) => setCookies(res, name, refreshToken));
  }
  if (accessToken) {
    setCookies(res, accessCookieName, accessToken);
    setCookies(res, STANDARD_ACCESS_COOKIE_NAME, accessToken);
    // Overwrite the other role's cookie too. When a user is elevated to seller
    // (or a different account signs in), leaving the previous access token in
    // place would let the auth guard keep using a stale identity.
    setCookies(res, otherAccessCookieName, accessToken);
  }
  // Any response that issues tokens also retires the legacy aliases, so an
  // old cookie cannot keep a retired name alive in the browser.
  if (refreshToken || accessToken) {
    clearCookies(res, DEPRECATED_AUTH_COOKIE_NAMES);
  }
};

const stripTokens = (response: any) => {
  const { accessToken, refreshToken, ...rest } = response || {};
  return rest;
};

@ApiTags('Gateway')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Public()
  @SkipThrottle()
  @Get('health')
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns the health status of the Gateway API Service.',
  })
  @ApiResponse({
    status: 200,
    description: 'Gateway service is healthy.',
    schema: {
      example: { message: 'Gateway API Service is up and running!' },
    },
  })
  healthCheck() {
    return { message: 'Gateway API Service is up and running!' };
  }

  @Public()
  @All('data')
  @ApiOperation({
    summary: 'Proxy generic data request',
    description: 'Forwards arbitrary request payload to microservices via TCP.',
  })
  proxyRequest(
    @Body() body: any,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.forwardData(payload);
  }

  @Public()
  @Post('register')
  @ApiOperation({
    summary: 'User Registration (Send OTP)',
    description:
      'Validates user registration data and sends an activation OTP email.',
  })
  @ApiBody({ type: RegisterUserDto })
  @ApiResponse({
    status: 201,
    description: 'User registration OTP sent successfully.',
    schema: {
      example: {
        message: 'User registration handled successfully',
        received: {
          body: {
            name: 'John Doe',
            email: 'hejian911@gmail.com',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Validation error, user already exists, or OTP restriction active.',
    schema: {
      example: {
        status: 'error',
        statusCode: 400,
        message: 'User already exists with this email!',
      },
    },
  })
  userRegistration(
    @Body() body: RegisterUserDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.userRegistration(payload);
  }

  @Public()
  @Post('create-user')
  @ApiOperation({
    summary: 'Verify User OTP & Create New Account',
    description:
      'Verifies the 6-digit OTP and creates the user account.',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({
    status: 201,
    description: 'User verified and created successfully.',
    schema: {
      example: {
        message: 'New User have been created successfully',
        user: {
          id: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'John Doe',
          email: 'hejian911@gmail.com',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid/expired OTP, missing fields, or user already exists.',
    schema: {
      example: {
        status: 'error',
        statusCode: 400,
        message: 'Invalid OTP! 2 attempts left.',
      },
    },
  })
  createUser(
    @Body() body: CreateUserDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.createUser(payload);
  }

  @Public()
  @Post('create-seller')
  @ApiOperation({
    summary: 'Verify Seller OTP & Create New Seller Account',
    description:
      'Verifies the 6-digit OTP and creates the seller account along with the linked user.',
  })
  @ApiBody({ type: CreateSellerDto })
  @ApiResponse({
    status: 201,
    description: 'Seller verified and created successfully.',
    schema: {
      example: {
        message: 'Seller account created successfully',
        seller: {
          id: '663e1a2b3c4d5e6f7a8b9c0e',
          name: 'Jane Doe',
          email: 'seller@company.com',
          phone_number: '+61412345678',
        },
        user: {
          id: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'Jane Doe',
          email: 'seller@company.com',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid/expired OTP, missing fields, or seller already exists.',
    schema: {
      example: {
        status: 'error',
        statusCode: 400,
        message: 'Seller already exists with this email!',
      },
    },
  })
  createSeller(
    @Body() body: CreateSellerDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.createSeller(payload);
  }

  @Public()
  @Post('create-shop')
  @ApiOperation({
    summary: 'Create Shop for Seller',
    description:
      'Creates a new Shop associated with the authenticated seller (or specified sellerId) in MongoDB.',
  })
  @ApiBody({ type: CreateShopDto })
  @ApiResponse({
    status: 201,
    description: 'Shop created successfully.',
    schema: {
      example: {
        message: 'Shop created successfully',
        shop: {
          id: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'Aries Official Store',
          bio: 'The best products in town',
          category: 'Electronics',
          sellerId: '663e1a2b3c4d5e6f7a8b9c0c',
          createdAt: '2026-11-20T00:00:00.000Z',
          updatedAt: '2026-11-20T00:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Validation error: Missing shop name, seller account not found, or duplicate shop name.',
  })
  createShop(
    @Body() body: CreateShopDto,
    @Query() query: any,
    @Req()
    req: {
      cookies?: Record<string, string>;
      user?: any;
    },
  ) {
    const payload = { body, query, cookies: req.cookies, user: req.user };
    return this.appService.createShop(payload);
  }

  @Public()
  @Post('create-stripe-connect-account-link')
  @ApiOperation({
    summary: 'Create Stripe Connect Account Onboarding Link',
    description:
      'Generates a Stripe Connect Account Link URL for seller onboarding/payout setup.',
  })
  @ApiBody({ type: CreateStripeConnectAccountLinkDto })
  @ApiResponse({
    status: 201,
    description: 'Stripe Connect account link generated successfully.',
    schema: {
      example: {
        message: 'Stripe connect account link created successfully',
        url: 'https://connect.stripe.com/setup/s/sample_link',
        stripeAccountId: 'acct_1234567890',
        expiresAt: 1700000300,
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Validation error: Missing seller identification, seller not found, or Stripe API error.',
  })
  createStripeConnectAccountLink(
    @Body() body: CreateStripeConnectAccountLinkDto,
    @Query() query: any,
    @Req()
    req: {
      cookies?: Record<string, string>;
      user?: any;
    },
  ) {
    const payload = { body, query, cookies: req.cookies, user: req.user };
    return this.appService.createStripeConnectAccountLink(payload);
  }

  @Public()
  @Post('login')
  @ApiOperation({
    summary: 'User Login (Send OTP)',
    description:
      'Authenticates user email and password and sends a 6-digit login verification OTP to the user email.',
  })
  @ApiBody({ type: LoginUserDto })
  @ApiResponse({
    status: 201,
    description: 'Credentials verified and login OTP sent successfully.',
    schema: {
      example: {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'hejian911@gmail.com',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Missing fields, invalid password, or OTP restriction active.',
  })
  @ApiResponse({
    status: 401,
    description: 'User does not exist with this email.',
  })
  loginUser(
    @Body() body: LoginUserDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
    @Res({ passthrough: true }) res: ICookieResponse,
  ) {
    const cookies = req.cookies ?? {};
    const payload = { body, query, cookies };
    return this.appService.loginUser(payload).pipe(
      map((response: any) => {
        const presented = getPresentedRefreshToken(cookies, body);
        const accessToken = response?.accessToken;
        const refreshToken = response?.refreshToken || presented.token;
        const isSeller = resolveIsSeller(
          response,
          body,
          cookies,
          accessToken,
          refreshToken,
          false,
        );
        applyAuthCookies(res, {
          accessToken,
          refreshToken,
          isSeller,
          refreshCookieNames: presented.names,
        });
        return stripTokens(response);
      }),
    );
  }

  @Public()
  @Post('login-seller')
  @Post('login_seller')
  @ApiOperation({
    summary: 'Seller Login (Send OTP)',
    description:
      'Authenticates seller email and password and sends a 6-digit login verification OTP to the seller email.',
  })
  @ApiBody({ type: LoginSellerDto })
  @ApiResponse({
    status: 201,
    description: 'Credentials verified and login OTP sent successfully.',
    schema: {
      example: {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'seller@company.com',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Missing fields, invalid password, or OTP restriction active.',
  })
  @ApiResponse({
    status: 401,
    description: 'Seller does not exist with this email.',
  })
  loginSeller(
    @Body() body: LoginSellerDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
    @Res({ passthrough: true }) res: ICookieResponse,
  ) {
    const cookies = req.cookies ?? {};
    const payload = { body, query, cookies };
    return this.appService.loginSeller(payload).pipe(
      map((response: any) => {
        const presented = getPresentedRefreshToken(cookies, body);
        const accessToken = response?.accessToken;
        const refreshToken = response?.refreshToken || presented.token;
        const isSeller = resolveIsSeller(
          response,
          body,
          cookies,
          accessToken,
          refreshToken,
          true,
        );
        applyAuthCookies(res, {
          accessToken,
          refreshToken,
          isSeller,
          refreshCookieNames: presented.names,
        });
        return stripTokens(response);
      }),
    );
  }

  @Public()
  @Post('verify-login-otp')
  @ApiOperation({
    summary: 'Verify Login OTP',
    description:
      'Verifies the 6-digit login OTP and sets role-based HTTP-only access-token and refresh-token cookies.',
  })
  @ApiBody({ type: VerifyLoginOtpDto })
  @ApiResponse({
    status: 201,
    description: 'User logged in successfully.',
    schema: {
      example: {
        message: 'User logged in successfully',
        user: {
          id: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'John Doe',
          email: 'hejian911@gmail.com',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid/expired OTP or missing fields.',
  })
  @ApiResponse({
    status: 401,
    description: 'Login session expired or user not found.',
  })
  verifyLoginOtp(
    @Body() body: VerifyLoginOtpDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
    @Res({ passthrough: true }) res: ICookieResponse,
  ) {
    const cookies = req.cookies ?? {};
    const payload = { body, query, cookies };
    return this.appService.verifyLoginOtp(payload).pipe(
      map((response: any) => {
        const presented = getPresentedRefreshToken(cookies, body);
        const accessToken = response?.accessToken;
        const refreshToken = response?.refreshToken || presented.token;
        const isSeller = resolveIsSeller(
          response,
          body,
          cookies,
          accessToken,
          refreshToken,
        );
        applyAuthCookies(res, {
          accessToken,
          refreshToken,
          isSeller,
          refreshCookieNames: presented.names,
        });
        return stripTokens(response);
      }),
    );
  }

  @Public()
  @Post('forgot-password')
  @ApiOperation({
    summary: 'Forgot Password (Send OTP)',
    description:
      'Validates user email and sends a 6-digit OTP to reset the user password.',
  })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({
    status: 201,
    description: 'Password reset OTP sent successfully.',
    schema: {
      example: {
        message: 'OTP sent to your email. Please verify your account.',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Validation error, user not found, or OTP restriction active.',
    schema: {
      example: {
        status: 'error',
        statusCode: 400,
        message: 'user not found!',
      },
    },
  })
  forgotPassword(
    @Body() body: ForgotPasswordDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.forgotPassword(payload);
  }

  @Public()
  @Post('reset-password')
  @ApiOperation({
    summary: 'Reset Password (Verify OTP & Update Password)',
    description:
      'Verifies the 6-digit OTP and updates the user account with a new password.',
  })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({
    status: 201,
    description: 'Password reset successfully.',
    schema: {
      example: {
        message: 'Password reset successfully!',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description:
      'Invalid/expired OTP, missing fields, user not found, or new password matches current password.',
    schema: {
      example: {
        status: 'error',
        statusCode: 400,
        message: 'New password cannot be the same as the old password!',
      },
    },
  })
  resetPassword(
    @Body() body: ResetPasswordDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.resetPassword(payload);
  }

  @Public()
  @Post('refresh-token')
  @ApiOperation({
    summary: 'Refresh Access Token',
    description:
      'Verifies the refresh token cookie (or body.refreshToken) and issues a new role-based HTTP-only access token cookie.',
  })
  @ApiBody({ type: RefreshTokenDto, required: false })
  @ApiResponse({
    status: 201,
    description: 'Access token refreshed successfully.',
    schema: {
      example: {
        message: 'Access token refreshed successfully',
        user: {
          id: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'John Doe',
          email: 'hejian911@gmail.com',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Refresh token missing, invalid, or expired.',
  })
  refreshToken(
    @Body() body: RefreshTokenDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> },
    @Res({ passthrough: true }) res: ICookieResponse,
  ) {
    const cookies = req.cookies ?? {};
    const payload = {
      body,
      query,
      cookies: normalizeCookiesForAuthService(cookies),
    };
    const presented = getPresentedRefreshToken(cookies, body);

    return this.appService.refreshToken(payload).pipe(
      map((response: any) => {
        const accessToken = response?.accessToken;
        // Prefer a rotated token, but keep the presented one when the service
        // does not return a refresh token: the session must never lose it.
        const refreshToken = response?.refreshToken || presented.token;
        const isSeller = resolveIsSeller(
          response,
          body,
          cookies,
          accessToken,
          refreshToken,
        );
        applyAuthCookies(res, {
          accessToken,
          refreshToken,
          isSeller,
          refreshCookieNames: presented.names,
        });
        return stripTokens(response);
      }),
    );
  }

  @Get('current-user')
  @ApiOperation({
    summary: 'Get Current Logged In User',
    description:
      'Retrieves details of the currently authenticated user from access token cookie or bearer token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Current user details retrieved successfully.',
    schema: {
      example: {
        message: 'Current user fetched successfully',
        user: {
          id: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'John Doe',
          email: 'hejian911@gmail.com',
          avatar: null,
          following: [],
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized! Missing or invalid access token.',
  })
  currentUser(
    @Req()
    req: {
      user?: any;
      cookies?: Record<string, string>;
      headers?: Record<string, any>;
    },
  ) {
    const token =
      req.cookies?.['user-access-token'] ||
      req.cookies?.access_token ||
      req.cookies?.['seller-access-token'] ||
      (typeof req.headers?.authorization === 'string' &&
      req.headers.authorization.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : undefined);
    const payload = {
      user: req.user,
      cookies: req.cookies,
      token,
    };
    return this.appService.currentUser(payload);
  }

  @Get('current-seller')
  @ApiOperation({
    summary: 'Get Current Logged In Seller',
    description:
      'Retrieves details of the currently authenticated seller from access token cookie or bearer token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Current seller details retrieved successfully.',
    schema: {
      example: {
        message: 'Current seller fetched successfully',
        seller: {
          id: '663e1a2b3c4d5e6f7a8b9c0e',
          userId: '663e1a2b3c4d5e6f7a8b9c0d',
          name: 'Jane Doe',
          email: 'seller@company.com',
          phone_number: '+61412345678',
          isVerified: false,
          stripeId: null,
          shop: [],
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized! Missing or invalid access token, or user is not a registered seller.',
  })
  currentSeller(
    @Req()
    req: {
      user?: any;
      cookies?: Record<string, string>;
      headers?: Record<string, any>;
    },
  ) {
    const token =
      req.cookies?.['seller-access-token'] ||
      req.cookies?.access_token ||
      req.cookies?.['user-access-token'] ||
      (typeof req.headers?.authorization === 'string' &&
      req.headers.authorization.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : undefined);
    const payload = {
      user: req.user,
      cookies: req.cookies,
      token,
    };
    return this.appService.currentSeller(payload);
  }

  @Public()
  @Post('logout')
  @ApiOperation({
    summary: 'User Logout',
    description: 'Clears access_token and refresh_token cookies.',
  })
  @ApiResponse({
    status: 200,
    description: 'User logged out successfully.',
    schema: {
      example: {
        message: 'User logged out successfully',
      },
    },
  })
  logout(@Res({ passthrough: true }) res: any) {
    if (res && typeof res.cookie === 'function') {
      clearCookies(res, [
        ...ACTIVE_AUTH_COOKIE_NAMES,
        ...DEPRECATED_AUTH_COOKIE_NAMES,
      ]);
    }
    return { message: 'User logged out successfully' };
  }
}
