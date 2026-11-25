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
    const payload = { body, query, cookies: req.cookies };
    return this.appService.loginUser(payload).pipe(
      map((response: any) => {
        if (response?.refreshToken) {
          setCookies(res, 'user-refresh-token', response.refreshToken);
        }
        if (response?.accessToken) {
          setCookies(res, 'user-access-token', response.accessToken);
        }
        const { accessToken, refreshToken, ...rest } = response || {};
        return rest;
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
    const payload = { body, query, cookies: req.cookies };
    return this.appService.loginSeller(payload).pipe(
      map((response: any) => {
        if (response?.refreshToken) {
          setCookies(res, 'seller-refresh-token', response.refreshToken);
        }
        if (response?.accessToken) {
          setCookies(res, 'seller-access-token', response.accessToken);
        }
        const { accessToken, refreshToken, ...rest } = response || {};
        return rest;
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
    const payload = { body, query, cookies: req.cookies };
    return this.appService.verifyLoginOtp(payload).pipe(
      map((response: any) => {
        const isSeller =
          response?.role?.toLowerCase() === Role.Seller.toLowerCase() ||
          response?.role?.toLowerCase() === 'seller' ||
          body?.role?.toLowerCase() === Role.Seller.toLowerCase() ||
          body?.role?.toLowerCase() === 'seller' ||
          Boolean(response?.seller);

        const accessCookieName = isSeller
          ? 'seller-access-token'
          : 'user-access-token';
        const refreshCookieName = isSeller
          ? 'seller-refresh-token'
          : 'user-refresh-token';

        if (response?.refreshToken) {
          setCookies(res, refreshCookieName, response.refreshToken);
        }
        if (response?.accessToken) {
          setCookies(res, accessCookieName, response.accessToken);
        }
        const { accessToken, refreshToken, ...rest } = response || {};
        return rest;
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
    const payload = { body, query, cookies: req.cookies };
    return this.appService.refreshToken(payload).pipe(
      map((response: any) => {
        const isSeller =
          response?.role?.toLowerCase() === Role.Seller.toLowerCase() ||
          response?.role?.toLowerCase() === 'seller' ||
          Boolean(response?.seller) ||
          Boolean(req.cookies?.['seller-refresh-token']);

        const accessCookieName = isSeller
          ? 'seller-access-token'
          : 'user-access-token';
        const refreshCookieName = isSeller
          ? 'seller-refresh-token'
          : 'user-refresh-token';

        if (response?.refreshToken) {
          setCookies(res, refreshCookieName, response.refreshToken);
        }
        if (response?.accessToken) {
          setCookies(res, accessCookieName, response.accessToken);
        }
        const { accessToken, refreshToken, ...rest } = response || {};
        return rest;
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
      const cookieOptions = {
        httpOnly: true,
        secure: true,
        sameSite: 'none' as const,
        expires: new Date(0),
      };
      res.cookie('user-access-token', '', cookieOptions);
      res.cookie('user-refresh-token', '', cookieOptions);
      res.cookie('seller-access-token', '', cookieOptions);
      res.cookie('seller-refresh-token', '', cookieOptions);
      res.cookie('access_token', '', cookieOptions);
      res.cookie('refresh_token', '', cookieOptions);
    }
    return { message: 'User logged out successfully' };
  }
}
