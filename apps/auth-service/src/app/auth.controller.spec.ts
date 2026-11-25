import {
  ArgumentsHost,
  ExecutionContext,
  INestMicroservice,
} from '@nestjs/common';
import {
  RpcException,
  TcpContext,
  Transport,
} from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { firstValueFrom, isObservable } from 'rxjs';
import {
  AuthError,
  NotFoundError,
  TcpErrorFilter,
  ValidationError,
} from '@aries/error-handler';
import prisma from '@aries/database';
import redis from '@aries/redis';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AUTH_TCP_ROUTES, Role } from '@aries/contracts';
import { AppController } from './auth.controller';
import { AppService } from './auth.service';
import { OtpRestrictionGuard } from '../guards/otp-restriction.guard';

jest.mock('@aries/database', () => {
  const user = {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  const seller = {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  return {
    __esModule: true,
    default: {
      user,
      seller,
      users: user,
      sellers: seller,
    },
  };
});

jest.mock('@aries/redis', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  },
}));

jest.mock('../utils/sendMail', () => ({
  __esModule: true,
  sendEmail: jest.fn().mockResolvedValue(true),
}));

jest.mock('../utils/stripe', () => ({
  __esModule: true,
  stripe: {
    accounts: {
      create: jest.fn(),
    },
    accountLinks: {
      create: jest.fn(),
    },
  },
  getStripeClient: jest.fn(),
}));

describe('AppController & TcpErrorFilter', () => {
  let app: TestingModule;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService, OtpRestrictionGuard],
    }).compile();
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (redis.get as jest.Mock).mockResolvedValue(null);
  });

  describe('handleData', () => {
    it('should return the handled data response with the received payload', () => {
      const appController = app.get<AppController>(AppController);
      const mockPayload = { body: { user: 'test' }, query: { page: '1' } };

      expect(appController.handleData(mockPayload)).toEqual({
        message: 'Auth service is running! handle Data',
        received: mockPayload,
      });
    });
  });

  describe('userRegistration', () => {
    it('should validate registration data and delegate to AppService.sendOtpForUserRegistration', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(
        appController.userRegistration(validPayload),
      ).resolves.toEqual({
        message: 'User registration handled successfully',
        received: validPayload,
      });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should throw ValidationError when user already exists', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        email: 'test@example.com',
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(
        appController.userRegistration(validPayload),
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError when required fields are missing', () => {
      const appController = app.get<AppController>(AppController);
      const invalidPayload = {
        body: {
          email: 'test@example.com',
        },
      };

      expect(() => appController.userRegistration(invalidPayload)).toThrow(
        ValidationError,
      );
    });
  });

  describe('createUser', () => {
    it('should verify OTP and create user via AppService.createUser', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed_password',
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          otp: '123456',
        },
      };

      await expect(appController.createUser(validPayload)).resolves.toEqual({
        message: 'New User have been created successfully',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should create seller via AppService.createSeller', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(null);
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:seller@example.com' ? '123456' : null),
      );
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 'seller-user-1',
        name: 'Seller User',
        email: 'seller@example.com',
        role: 'SELLER',
        seller: {
          id: 'seller-rec-1',
          userId: 'seller-user-1',
          name: 'Seller User',
          email: 'seller@example.com',
          phone_number: '+61412345678',
        },
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          name: 'Seller User',
          email: 'seller@example.com',
          password: 'Password123!',
          phone_number: '+61412345678',
          country: 'Australia',
          otp: '123456',
        },
      };

      await expect(appController.createSeller(validPayload)).resolves.toEqual({
        message: 'Seller account created successfully',
        seller: {
          id: 'seller-rec-1',
          name: 'Seller User',
          email: 'seller@example.com',
          phone_number: '+61412345678',
          country: 'Australia',
        },
        user: {
          id: 'seller-user-1',
          name: 'Seller User',
          email: 'seller@example.com',
          role: 'SELLER',
        },
      });
    });
  });

  describe('loginUser', () => {
    it('should authenticate user and send login OTP via AppService.loginUser', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(appController.loginUser(validPayload)).resolves.toEqual({
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'test@example.com',
      });
    });
  });

  describe('loginSeller', () => {
    it('should authenticate seller and send login OTP via AppService.loginSeller', async () => {
      const appController = app.get<AppController>(AppController);
      const service = app.get<AppService>(AppService);
      const mockResult = {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'seller@example.com',
      };
      jest.spyOn(service, 'loginSeller').mockResolvedValue(mockResult);

      const validPayload = {
        body: {
          email: 'seller@example.com',
          password: 'password123',
        },
      };

      await expect(appController.loginSeller(validPayload)).resolves.toEqual(
        mockResult,
      );
    });
  });

  describe('verifyLoginOtp', () => {
    it('should verify login OTP and return tokens via AppService.verifyLoginOtp', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) => {
        if (key === 'login_otp_pending:test@example.com') {
          return Promise.resolve('true');
        }
        if (key === 'otp:test@example.com') {
          return Promise.resolve('123456');
        }
        return Promise.resolve(null);
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          email: 'test@example.com',
          otp: '123456',
        },
      };

      await expect(appController.verifyLoginOtp(validPayload)).resolves.toEqual({
        message: 'User logged in successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
    });
  });

  describe('forgotPassword', () => {
    it('should delegate to AppService.userForgotPassword and send OTP', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          email: 'test@example.com',
        },
      };

      await expect(appController.forgotPassword(validPayload)).resolves.toEqual(
        {
          message: 'OTP sent to your email. Please verify your account.',
        },
      );
    });
  });

  describe('resetPassword', () => {
    it('should delegate to AppService.resetUserPassword and update password', async () => {
      const oldHashedPassword = await bcrypt.hash('oldPassword123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        password: oldHashedPassword,
      });
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );
      (prisma.user.update as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          email: 'test@example.com',
          otp: '123456',
          newPassword: 'newPassword123',
        },
      };

      await expect(appController.resetPassword(validPayload)).resolves.toEqual({
        message: 'Password reset successfully!',
      });
    });
  });

  describe('refreshToken', () => {
    it('should delegate to AppService.refreshToken and return new accessToken and refreshToken', async () => {
      const validRefreshToken = jwt.sign(
        { id: '1', role: Role.User },
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
      });
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        cookies: { refresh_token: validRefreshToken },
      };

      await expect(appController.refreshToken(validPayload)).resolves.toEqual({
        message: 'Access token refreshed successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
    });
  });

  describe('getCurrentUser', () => {
    it('should delegate to AppService.getCurrentUser and return user details', async () => {
      const mockUser = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        avatar: null,
        following: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const appController = app.get<AppController>(AppController);
      const validPayload = { user: { id: '1' } };

      await expect(
        appController.getCurrentUser(validPayload),
      ).resolves.toEqual({
        message: 'Current user fetched successfully',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
          avatar: null,
          following: [],
          createdAt: mockUser.createdAt,
          updatedAt: mockUser.updatedAt,
        },
      });
    });
  });

  describe('getCurrentSeller', () => {
    it('should delegate to AppService.getCurrentSeller and return seller details', async () => {
      const mockSeller = {
        id: 'seller-1',
        userId: '1',
        name: 'Seller User',
        email: 'seller@example.com',
        phone_number: '+61412345678',
        isVerified: true,
        stripeId: null,
        shop: [],
      };
      const appController = app.get<AppController>(AppController);
      const service = app.get<AppService>(AppService);
      jest.spyOn(service, 'getCurrentSeller').mockResolvedValue({
        message: 'Current seller fetched successfully',
        seller: mockSeller as any,
      });

      const validPayload = { user: { id: '1' } };

      await expect(
        appController.getCurrentSeller(validPayload),
      ).resolves.toEqual({
        message: 'Current seller fetched successfully',
        seller: mockSeller,
      });
    });
  });

  describe('OtpRestrictionGuard', () => {
    const createMockRpcContext = (payload: unknown): ExecutionContext =>
      ({
        switchToRpc: () => ({
          getData: () => payload,
        }),
      }) as unknown as ExecutionContext;

    it('should allow access when no OTP restrictions exist in Redis', async () => {
      const guard = app.get<OtpRestrictionGuard>(OtpRestrictionGuard);
      const context = createMockRpcContext({
        body: { email: 'test@example.com' },
      });

      await expect(guard.canActivate(context)).resolves.toBe(true);
      expect(redis.get).toHaveBeenCalledWith('otp_lock:test@example.com');
      expect(redis.get).toHaveBeenCalledWith('otp_spam_lock:test@example.com');
      expect(redis.get).toHaveBeenCalledWith('otp_cooldown:test@example.com');
    });

    it('should throw ValidationError when otp_lock is active', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp_lock:test@example.com' ? 'true' : null),
      );
      const guard = app.get<OtpRestrictionGuard>(OtpRestrictionGuard);
      const context = createMockRpcContext({
        body: { email: 'test@example.com' },
      });

      await expect(guard.canActivate(context)).rejects.toThrow(
        new ValidationError(
          'Account locked due to multiple failed attempts! Try again after 30 minutes',
        ),
      );
    });

    it('should throw ValidationError when otp_spam_lock is active', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(
          key === 'otp_spam_lock:test@example.com' ? 'locked' : null,
        ),
      );
      const guard = app.get<OtpRestrictionGuard>(OtpRestrictionGuard);
      const context = createMockRpcContext({
        body: { email: 'test@example.com' },
      });

      await expect(guard.canActivate(context)).rejects.toThrow(
        new ValidationError(
          'Too many OTP requests! Please wait 1 hour before requesting again.',
        ),
      );
    });

    it('should throw ValidationError when otp_cooldown is active', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(
          key === 'otp_cooldown:test@example.com' ? 'true' : null,
        ),
      );
      const guard = app.get<OtpRestrictionGuard>(OtpRestrictionGuard);
      const context = createMockRpcContext({
        body: { email: 'test@example.com' },
      });

      await expect(guard.canActivate(context)).rejects.toThrow(
        new ValidationError(
          'Please wait 1 minute before requesting a new OTP!',
        ),
      );
    });
  });

  describe('TcpErrorFilter', () => {
    const filter = new TcpErrorFilter();
    const mockHost = {
      switchToRpc: () => ({
        getContext: () => ({
          getPattern: () => '{"cmd":"user_registration"}',
        }),
      }),
    } as unknown as ArgumentsHost;

    it('should format ValidationError (AppError) with statusCode 400 and details', (done) => {
      const err = new ValidationError('Invalid email', { field: 'email' });

      filter.catch(err, mockHost).subscribe({
        error: (rpcErr) => {
          expect(rpcErr).toEqual({
            status: 'error',
            statusCode: 400,
            message: 'Invalid email',
            details: { field: 'email' },
          });
          done();
        },
      });
    });

    it('should format AuthError (401), NotFoundError (404), and RpcException (403)', (done) => {
      const authErr = new AuthError('Invalid token');
      const notFoundErr = new NotFoundError('User not found');
      const forbiddenRpcErr = new RpcException('Forbidden resource');

      filter.catch(authErr, mockHost).subscribe({
        error: (rpcAuthErr) => {
          expect(rpcAuthErr).toEqual({
            status: 'error',
            statusCode: 401,
            message: 'Invalid token',
          });

          filter.catch(notFoundErr, mockHost).subscribe({
            error: (rpcNotFoundErr) => {
              expect(rpcNotFoundErr).toEqual({
                status: 'error',
                statusCode: 404,
                message: 'User not found',
              });

              filter.catch(forbiddenRpcErr, mockHost).subscribe({
                error: (rpcForbidden) => {
                  expect(rpcForbidden).toEqual({
                    status: 'error',
                    statusCode: 403,
                    message: 'Forbidden resource',
                  });
                  done();
                },
              });
            },
          });
        },
      });
    });

    it('should format unhandled errors with statusCode 500', (done) => {
      const err = new Error('Unexpected crash');

      filter.catch(err, mockHost).subscribe({
        error: (rpcErr) => {
          expect(rpcErr).toEqual({
            status: 'error',
            statusCode: 500,
            error: 'Something went wrong, please try again!',
          });
          done();
        },
      });
    });
  });

  describe('NestJS TCP Microservice Pipeline (Guards -> Controller -> Service -> TcpErrorFilter)', () => {
    let microservice: INestMicroservice;
    let invokeTcpPattern: (
      pattern: Record<string, string>,
      payload: unknown,
    ) => Promise<unknown>;

    beforeAll(async () => {
      microservice = app.createNestMicroservice({
        transport: Transport.TCP,
      });
      microservice.useGlobalFilters(new TcpErrorFilter());
      await microservice.init();

      const server = (microservice as any).serverInstance;
      invokeTcpPattern = async (patternObj, payload) => {
        const normalizedPattern = JSON.stringify(patternObj);
        const handler = server.getHandlerByPattern(normalizedPattern);
        const tcpContext = new TcpContext([{} as any, normalizedPattern]);
        const resultOrStream = await handler(payload, tcpContext);
        return isObservable(resultOrStream)
          ? firstValueFrom(resultOrStream)
          : resultOrStream;
      };
    });

    afterAll(async () => {
      await microservice?.close();
    });

    it('should return structured 400 TCP error when OtpRestrictionGuard blocks request (otp_cooldown)', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(
          key === 'otp_cooldown:locked@example.com' ? 'true' : null,
        ),
      );

      await expect(
        invokeTcpPattern(
          { cmd: 'user_registration' },
          {
            body: {
              name: 'Locked User',
              email: 'locked@example.com',
              password: 'password123',
            },
          },
        ),
      ).rejects.toEqual({
        status: 'error',
        statusCode: 400,
        message: 'Please wait 1 minute before requesting a new OTP!',
      });
    });

    it('should return structured 400 TCP error when controller validation fails (invalid email)', async () => {
      await expect(
        invokeTcpPattern(
          { cmd: 'user_registration' },
          {
            body: {
              name: 'Test User',
              email: 'invalid-email',
              password: 'password123',
            },
          },
        ),
      ).rejects.toEqual({
        status: 'error',
        statusCode: 400,
        message: 'Invalid email!',
      });
    });

    it('should return structured 400 TCP error when service throws ValidationError (existing user)', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        email: 'existing@example.com',
      });

      await expect(
        invokeTcpPattern(
          { cmd: 'user_registration' },
          {
            body: {
              name: 'Existing User',
              email: 'existing@example.com',
              password: 'password123',
            },
          },
        ),
      ).rejects.toEqual({
        status: 'error',
        statusCode: 400,
        message: 'User already exists with this email!',
      });
    });

    it('should return structured 400 TCP error when create_user fails OTP check', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (redis.get as jest.Mock).mockResolvedValue(null);

      await expect(
        invokeTcpPattern(
          { cmd: 'create_user' },
          {
            body: {
              name: 'Test User',
              email: 'test@example.com',
              password: 'password123',
              otp: '123456',
            },
          },
        ),
      ).rejects.toEqual({
        status: 'error',
        statusCode: 400,
        message: 'OTP has expired!',
      });
    });

    it('should return structured 500 TCP error when an unhandled database error occurs', async () => {
      (prisma.user.findUnique as jest.Mock).mockRejectedValue(
        new Error('Mongo network timeout'),
      );

      await expect(
        invokeTcpPattern(
          { cmd: 'user_registration' },
          {
            body: {
              name: 'Test User',
              email: 'crash@example.com',
              password: 'password123',
            },
          },
        ),
      ).rejects.toEqual({
        status: 'error',
        statusCode: 500,
        error: 'Something went wrong, please try again!',
      });
    });

    it('should route create_stripe_connect_account_link to createStripeConnectAccountLink', async () => {
      const service = app.get<AppService>(AppService);
      const mockResult = {
        message: 'Stripe connect account link created successfully',
        url: 'https://connect.stripe.com/setup/s/test_link',
        stripeAccountId: 'acct_123',
        expiresAt: 1700000000,
      };
      jest
        .spyOn(service, 'createStripeConnectAccountLink')
        .mockResolvedValue(mockResult);

      await expect(
        invokeTcpPattern(
          { cmd: AUTH_TCP_ROUTES.CREATE_STRIPE_CONNECT_ACCOUNT_LINK },
          {
            body: {
              sellerId: 'seller-123',
            },
          },
        ),
      ).resolves.toEqual(mockResult);
    });

    it('should route login_seller to loginSeller', async () => {
      const service = app.get<AppService>(AppService);
      const mockResult = {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'seller@example.com',
      };
      jest.spyOn(service, 'loginSeller').mockResolvedValue(mockResult);

      await expect(
        invokeTcpPattern(
          { cmd: AUTH_TCP_ROUTES.LOGIN_SELLER },
          {
            body: {
              email: 'seller@example.com',
              password: 'password123',
            },
          },
        ),
      ).resolves.toEqual(mockResult);
    });

    it('should route get_current_seller to getCurrentSeller', async () => {
      const service = app.get<AppService>(AppService);
      const mockResult = {
        message: 'Current seller fetched successfully',
        seller: {
          id: 'seller-1',
          name: 'Seller User',
        },
      };
      jest
        .spyOn(service, 'getCurrentSeller')
        .mockResolvedValue(mockResult as any);

      await expect(
        invokeTcpPattern(
          { cmd: AUTH_TCP_ROUTES.GET_CURRENT_SELLER },
          {
            user: { id: 'user-1' },
          },
        ),
      ).resolves.toEqual(mockResult);
    });
  });
});