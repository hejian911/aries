import { Test } from '@nestjs/testing';
import { Role } from '@aries/contracts';
import prisma from '@aries/database';
import redis from '@aries/redis';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AuthError, ValidationError } from '@aries/error-handler';
import { AppService } from './auth.service';
import { trackOtpRequests, verifyOtp } from '../utils/auth.helper';
import * as sendMailModule from '../utils/sendMail';
import { stripe } from '../utils/stripe';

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
  const shop = {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  };
  return {
    __esModule: true,
    default: {
      user,
      seller,
      shop,
      users: user,
      sellers: seller,
      shops: shop,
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

describe('AppService & Auth Helpers', () => {
  let service: AppService;

  beforeAll(async () => {
    const app = await Test.createTestingModule({
      providers: [AppService],
    }).compile();

    service = app.get<AppService>(AppService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (redis.get as jest.Mock).mockResolvedValue(null);
    (sendMailModule.sendEmail as jest.Mock).mockResolvedValue(true);
  });

  describe('handleData', () => {
    it('should return the handled data response with the received payload', () => {
      const mockPayload = { body: { user: 'test' }, query: { page: '1' } };

      expect(service.handleData(mockPayload)).toEqual({
        message: 'Auth service is running! handle Data',
        received: mockPayload,
      });
    });
  });

  describe('sendOtpForUserRegistration', () => {
    it('should check user, track OTP requests, and send OTP email', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      const payload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(service.sendOtpForUserRegistration(payload)).resolves.toEqual({
        message: 'User registration handled successfully',
        received: payload,
      });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(redis.set).toHaveBeenCalledWith(
        'otp_request_count:test@example.com',
        1,
        'EX',
        3600,
      );
      expect(sendMailModule.sendEmail).toHaveBeenCalledWith(
        'test@example.com',
        'Verify your email',
        'user-activation-mail',
        expect.objectContaining({
          name: 'Test User',
          otp: expect.stringMatching(/^\d{6}$/),
        }),
      );
      expect(redis.set).toHaveBeenCalledWith(
        'otp_cooldown:test@example.com',
        'true',
        'EX',
        60,
      );
    });

    it('should throw ValidationError if user already exists', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: '1',
        email: 'test@example.com',
      });
      const payload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(
        service.sendOtpForUserRegistration(payload),
      ).rejects.toThrow(
        new ValidationError('User already exists with this email!'),
      );
    });
  });

  describe('createUser', () => {
    it('should verify OTP, hash password, and create user in database', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );
      (prisma.user.create as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed_password',
      });

      const payload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
          otp: '123456',
        },
      };

      const result = await service.createUser(payload);
      expect(result).toEqual({
        message: 'New User have been created successfully',
        user: {
          id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          name: 'Test User',
          email: 'test@example.com',
          password: expect.any(String),
        },
      });
    });

    it('should throw ValidationError if required fields or OTP are missing', async () => {
      await expect(
        service.createUser({
          body: { name: 'Test User', email: 'test@example.com' },
        }),
      ).rejects.toThrow(
        new ValidationError('Please provide all the required fields'),
      );
    });

    it('should reject locked accounts before querying prisma.user.findUnique', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp_lock:test@example.com' ? 'locked' : null),
      );

      await expect(
        service.createUser({
          body: {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            otp: '123456',
          },
        }),
      ).rejects.toThrow(
        new ValidationError(
          'Account locked due to multiple failed attempts! Try again after 30 minutes',
        ),
      );
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    it('should throw ValidationError if OTP is invalid', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );

      await expect(
        service.createUser({
          body: {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            otp: '999999',
          },
        }),
      ).rejects.toThrow(new ValidationError('Invalid OTP! 2 attempts left.'));
    });
  });

  describe('createSeller', () => {
    it('should create user with SELLER role and linked seller record', async () => {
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

      const payload = {
        body: {
          name: 'Seller User',
          email: 'seller@example.com',
          password: 'Password123!',
          phone_number: '+61412345678',
          country: 'Australia',
          otp: '123456',
        },
      };

      const result = await service.createSeller(payload);
      expect(result).toEqual({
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
      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Seller User',
            email: 'seller@example.com',
            role: 'SELLER',
            seller: {
              create: expect.objectContaining({
                name: 'Seller User',
                email: 'seller@example.com',
                phone_number: '+61412345678',
              }),
            },
          }),
        }),
      );
    });

    it('should assign the SELLER role to an existing user', async () => {
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing-user',
        name: 'Seller User',
        email: 'seller@example.com',
        role: 'USER',
        seller: null,
      });
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:seller@example.com' ? '123456' : null),
      );
      (prisma.user.update as jest.Mock).mockResolvedValue({
        id: 'existing-user',
        name: 'Seller User',
        email: 'seller@example.com',
        role: 'SELLER',
        seller: null,
      });
      (prisma.seller.create as jest.Mock).mockResolvedValue({
        id: 'seller-rec-1',
        name: 'Seller User',
        email: 'seller@example.com',
        phone_number: '+61412345678',
      });

      const result = await service.createSeller({
        body: {
          name: 'Seller User',
          email: 'seller@example.com',
          password: 'Password123!',
          phone_number: '+61412345678',
          otp: '123456',
        },
      });

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'existing-user' },
        data: { role: 'SELLER' },
      });
      expect(result.user.role).toBe('SELLER');
    });

    it('should throw ValidationError if seller fields are missing', async () => {
      await expect(
        service.createSeller({
          body: {
            name: 'Seller User',
            email: 'seller@example.com',
            password: 'Password123!',
            otp: '123456',
          },
        }),
      ).rejects.toThrow(
        new ValidationError('Please provide all the required fields'),
      );
    });

    it('should throw ValidationError if seller already exists', async () => {
      (redis.get as jest.Mock).mockResolvedValue(null);
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing-seller-1',
        email: 'seller@example.com',
      });

      await expect(
        service.createSeller({
          body: {
            name: 'Seller User',
            email: 'seller@example.com',
            password: 'Password123!',
            phone_number: '+61412345678',
            country: 'Australia',
            otp: '123456',
          },
        }),
      ).rejects.toThrow(
        new ValidationError('Seller already exists with this email!'),
      );
    });
  });

  describe('trackOtpRequests', () => {
    it('should lock with otp_spam_lock for 1 hour when request count reaches 2', async () => {
      (redis.get as jest.Mock).mockResolvedValue('2');

      await expect(trackOtpRequests('test@example.com')).rejects.toThrow(
        new ValidationError(
          'Too many OTP requests! Please wait 1 hour before requesting again.',
        ),
      );
      expect(redis.set).toHaveBeenCalledWith(
        'otp_spam_lock:test@example.com',
        'locked',
        'EX',
        3600,
      );
    });
  });

  describe('verifyOtp', () => {
    it('should verify valid OTP and clear Redis keys', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );

      await expect(verifyOtp('test@example.com', '123456')).resolves.toBe(true);
      expect(redis.del).toHaveBeenCalledWith(
        'otp:test@example.com',
        'otp_attempts:test@example.com',
        'otp_cooldown:test@example.com',
        'otp_request_count:test@example.com',
      );
    });

    it('should lock account with otp_lock for 30 minutes on 3rd failed OTP attempt', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) => {
        if (key === 'otp:test@example.com') return Promise.resolve('123456');
        if (key === 'otp_attempts:test@example.com')
          return Promise.resolve('2');
        return Promise.resolve(null);
      });

      await expect(verifyOtp('test@example.com', '000000')).rejects.toThrow(
        new ValidationError(
          'Account locked due to multiple failed attempts! Try again after 30 minutes',
        ),
      );
      expect(redis.set).toHaveBeenCalledWith(
        'otp_lock:test@example.com',
        'locked',
        'EX',
        1800,
      );
      expect(redis.del).toHaveBeenCalledWith(
        'otp:test@example.com',
        'otp_attempts:test@example.com',
      );
    });
  });

  describe('loginUser', () => {
    it('should validate credentials, send login OTP, and set pending login flag', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
      });

      const result = await service.loginUser({
        body: {
          email: 'test@example.com',
          password: 'password123',
        },
      });

      expect(result).toEqual({
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'test@example.com',
      });
      expect(sendMailModule.sendEmail).toHaveBeenCalledWith(
        'test@example.com',
        'Verify your email',
        'login-verification-mail',
        expect.objectContaining({
          name: 'Test User',
          otp: expect.stringMatching(/^\d{6}$/),
        }),
      );
      expect(redis.set).toHaveBeenCalledWith(
        'login_otp_pending:test@example.com',
        'true',
        'EX',
        300,
      );
    });

    it('should throw AuthError when user does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.loginUser({
          body: { email: 'missing@example.com', password: 'password123' },
        }),
      ).rejects.toThrow(new AuthError('User does not exist with this email!'));
    });

    it('should throw ValidationError when password is invalid', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
      });

      await expect(
        service.loginUser({
          body: { email: 'test@example.com', password: 'wrongpassword' },
        }),
      ).rejects.toThrow(new ValidationError('Invalid password'));
    });
  });

  describe('loginSeller', () => {
    it('should authenticate seller and send login OTP', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-seller-1',
        name: 'Seller User',
        email: 'seller@example.com',
        password: hashedPassword,
        seller: {
          id: 'seller-1',
          name: 'Jane Store',
          email: 'seller@example.com',
        },
      });

      const result = await service.loginSeller({
        body: {
          email: 'seller@example.com',
          password: 'password123',
        },
      });

      expect(result).toEqual({
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'seller@example.com',
      });
      expect(sendMailModule.sendEmail).toHaveBeenCalledWith(
        'seller@example.com',
        'Verify your email',
        'login-verification-mail',
        expect.objectContaining({
          name: 'Jane Store',
          otp: expect.stringMatching(/^\d{6}$/),
        }),
      );
      expect(redis.set).toHaveBeenCalledWith(
        'login_otp_pending:seller@example.com',
        'true',
        'EX',
        300,
      );
    });

    it('should throw ValidationError when email or password is missing', async () => {
      await expect(
        service.loginSeller({
          body: { email: 'seller@example.com' },
        } as any),
      ).rejects.toThrow(new ValidationError('Please provide all the required fields'));
    });

    it('should throw AuthError when user does not exist with email', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.loginSeller({
          body: { email: 'missing@example.com', password: 'password123' },
        }),
      ).rejects.toThrow(new AuthError('Seller does not exist with this email!'));
    });

    it('should throw AuthError when user exists but has no seller record', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-regular-1',
        name: 'Regular User',
        email: 'regular@example.com',
        password: hashedPassword,
        seller: null,
      });

      await expect(
        service.loginSeller({
          body: { email: 'regular@example.com', password: 'password123' },
        }),
      ).rejects.toThrow(new AuthError('Seller does not exist with this email!'));
    });

    it('should throw ValidationError when password is invalid', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-seller-1',
        name: 'Seller User',
        email: 'seller@example.com',
        password: hashedPassword,
        seller: {
          id: 'seller-1',
          name: 'Jane Store',
        },
      });

      await expect(
        service.loginSeller({
          body: { email: 'seller@example.com', password: 'wrongpassword' },
        }),
      ).rejects.toThrow(new ValidationError('Invalid password'));
    });
  });

  describe('verifyLoginOtp', () => {
    it('should verify OTP, issue access_token and refresh_token, and set cookies', async () => {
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
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });

      const mockRes = { cookie: jest.fn() };
      const result = await service.verifyLoginOtp(
        {
          body: {
            email: 'test@example.com',
            otp: '123456',
          },
        },
        mockRes,
      );

      expect(result).toEqual({
        message: 'User logged in successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
      expect(redis.del).toHaveBeenCalledWith('login_otp_pending:test@example.com');
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-refresh-token',
        result.refreshToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-access-token',
        result.accessToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );
    });

    it('should throw AuthError when login session is not pending or expired', async () => {
      (redis.get as jest.Mock).mockResolvedValue(null);

      await expect(
        service.verifyLoginOtp({
          body: { email: 'test@example.com', otp: '123456' },
        }),
      ).rejects.toThrow(
        new AuthError('Login session expired. Please login again.'),
      );
    });

    it('should throw ValidationError when OTP is invalid', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) => {
        if (key === 'login_otp_pending:test@example.com') {
          return Promise.resolve('true');
        }
        if (key === 'otp:test@example.com') {
          return Promise.resolve('654321');
        }
        return Promise.resolve(null);
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });

      await expect(
        service.verifyLoginOtp({
          body: { email: 'test@example.com', otp: '123456' },
        }),
      ).rejects.toThrow(new ValidationError('Invalid OTP! 2 attempts left.'));
    });

    it('should verify OTP and issue role-aware tokens for seller login', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) => {
        if (key === 'login_otp_pending:seller@example.com') {
          return Promise.resolve('true');
        }
        if (key === 'login_otp_role:seller@example.com') {
          return Promise.resolve('seller');
        }
        if (key === 'otp:seller@example.com') {
          return Promise.resolve('123456');
        }
        return Promise.resolve(null);
      });
      const mockSeller = {
        id: 'seller-123',
        userId: 'user-1',
        name: 'Seller User',
        email: 'seller@example.com',
        phone_number: '+61412345678',
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Seller User',
        email: 'seller@example.com',
        role: 'SELLER',
        seller: mockSeller,
      });

      const mockRes = { cookie: jest.fn() };
      const result = await service.verifyLoginOtp(
        {
          body: {
            email: 'seller@example.com',
            otp: '123456',
          },
        },
        mockRes,
      );

      expect(result).toEqual({
        message: 'Seller logged in successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: 'user-1',
          name: 'Seller User',
          email: 'seller@example.com',
          role: 'SELLER',
        },
        seller: mockSeller,
      });

      expect(mockRes.cookie).toHaveBeenCalledWith(
        'seller-refresh-token',
        result.refreshToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'seller-access-token',
        result.accessToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );

      const decodedAccess: any = jwt.verify(
        result.accessToken,
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret',
      );
      const decodedRefresh: any = jwt.verify(
        result.refreshToken,
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
      );

      expect(decodedAccess.role).toBe('seller');
      expect(decodedAccess.sellerId).toBe('seller-123');
      expect(decodedRefresh.role).toBe('seller');
      expect(decodedRefresh.sellerId).toBe('seller-123');
    });

    it('should throw AuthError when seller role is expected but user has no seller account', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) => {
        if (key === 'login_otp_pending:test@example.com') {
          return Promise.resolve('true');
        }
        if (key === 'login_otp_role:test@example.com') {
          return Promise.resolve('seller');
        }
        if (key === 'otp:test@example.com') {
          return Promise.resolve('123456');
        }
        return Promise.resolve(null);
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Regular User',
        email: 'test@example.com',
        role: 'USER',
        seller: null,
      });

      await expect(
        service.verifyLoginOtp({
          body: { email: 'test@example.com', otp: '123456' },
        }),
      ).rejects.toThrow(new AuthError('Seller does not exist with this email!'));
    });
  });

  describe('userForgotPassword', () => {
    it('should verify user exists, track OTP requests, and send forgot-password OTP email', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });

      const result = await service.userForgotPassword({
        body: { email: 'test@example.com' },
      });

      expect(result).toEqual({
        message: 'OTP sent to your email. Please verify your account.',
      });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(sendMailModule.sendEmail).toHaveBeenCalledWith(
        'test@example.com',
        'Verify your email',
        'forgot-password-user-mail',
        expect.objectContaining({
          name: 'Test User',
          otp: expect.stringMatching(/^\d{6}$/),
        }),
      );
    });

    it('should throw ValidationError if email is missing or user is not found', async () => {
      await expect(service.userForgotPassword({ body: {} })).rejects.toThrow(
        new ValidationError('Email is required!'),
      );

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      await expect(
        service.userForgotPassword({ body: { email: 'missing@example.com' } }),
      ).rejects.toThrow(new ValidationError('user not found!'));
    });
  });

  describe('resetUserPassword', () => {
    it('should verify OTP, hash new password, and update user password', async () => {
      const oldHashedPassword = await bcrypt.hash('oldPassword123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        password: oldHashedPassword,
      });
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );
      (prisma.user.update as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });

      const result = await service.resetUserPassword({
        body: {
          email: 'test@example.com',
          otp: '123456',
          newPassword: 'newPassword123',
        },
      });

      expect(result).toEqual({
        message: 'Password reset successfully!',
      });
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        data: { password: expect.any(String) },
      });
    });

    it('should throw ValidationError if required fields are missing', async () => {
      await expect(
        service.resetUserPassword({
          body: { email: 'test@example.com' },
        }),
      ).rejects.toThrow(
        new ValidationError('Please provide all the required fields'),
      );
    });

    it('should throw ValidationError if account is locked with otp_lock', async () => {
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp_lock:test@example.com' ? 'locked' : null),
      );

      await expect(
        service.resetUserPassword({
          body: {
            email: 'test@example.com',
            otp: '123456',
            newPassword: 'newPassword123',
          },
        }),
      ).rejects.toThrow(
        new ValidationError(
          'Account locked due to multiple failed attempts! Try again after 30 minutes',
        ),
      );
    });

    it('should throw ValidationError if user does not exist', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.resetUserPassword({
          body: {
            email: 'missing@example.com',
            otp: '123456',
            newPassword: 'newPassword123',
          },
        }),
      ).rejects.toThrow(new ValidationError('User not found!'));
    });

    it('should throw ValidationError if new password matches the old password', async () => {
      const oldHashedPassword = await bcrypt.hash('samePassword123', 10);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        password: oldHashedPassword,
      });
      (redis.get as jest.Mock).mockImplementation((key: string) =>
        Promise.resolve(key === 'otp:test@example.com' ? '123456' : null),
      );

      await expect(
        service.resetUserPassword({
          body: {
            email: 'test@example.com',
            otp: '123456',
            newPassword: 'samePassword123',
          },
        }),
      ).rejects.toThrow(
        new ValidationError(
          'New password cannot be the same as the old password!',
        ),
      );
      expect(prisma.user.update).not.toHaveBeenCalled();
    });
  });

  describe('refreshToken', () => {
    it('should verify refresh_token cookie, issue new accessToken and refreshToken, and set cookies', async () => {
      const validRefreshToken = jwt.sign(
        { id: 'user-1', role: Role.User },
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });

      const mockRes = { cookie: jest.fn() };
      const result = await service.refreshToken(
        {
          cookies: { refresh_token: validRefreshToken },
        },
        mockRes,
      );

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        include: {
          seller: true,
        },
      });
      expect(result).toEqual({
        message: 'Access token refreshed successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-access-token',
        result.accessToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-refresh-token',
        result.refreshToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );
    });

    it('should accept refreshToken from request body when cookie is absent', async () => {
      const validRefreshToken = jwt.sign(
        { id: 'user-1', role: Role.User },
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });

      const result = await service.refreshToken({
        body: { refreshToken: validRefreshToken },
      });

      expect(result).toEqual({
        message: 'Access token refreshed successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
        },
      });
    });

    it('should refresh seller token with role awareness and preserve sellerId', async () => {
      const validSellerRefreshToken = jwt.sign(
        { id: 'user-1', role: 'seller', sellerId: 'seller-123' },
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
        { expiresIn: '7d' },
      );
      const mockSeller = {
        id: 'seller-123',
        userId: 'user-1',
        name: 'Seller User',
        email: 'seller@example.com',
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Seller User',
        email: 'seller@example.com',
        role: 'SELLER',
        seller: mockSeller,
      });

      const mockRes = { cookie: jest.fn() };
      const result = await service.refreshToken(
        {
          cookies: { refresh_token: validSellerRefreshToken },
        },
        mockRes,
      );

      expect(result).toEqual({
        message: 'Access token refreshed successfully',
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
        user: {
          id: 'user-1',
          name: 'Seller User',
          email: 'seller@example.com',
          role: 'SELLER',
        },
        seller: mockSeller,
      });

      expect(mockRes.cookie).toHaveBeenCalledWith(
        'seller-access-token',
        result.accessToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'seller-refresh-token',
        result.refreshToken,
        expect.objectContaining({
          httpOnly: true,
          secure: true,
          sameSite: 'none',
        }),
      );

      const decodedAccess: any = jwt.verify(
        result.accessToken,
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret',
      );
      const decodedRefresh: any = jwt.verify(
        result.refreshToken,
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
      );

      expect(decodedAccess.role).toBe('seller');
      expect(decodedAccess.sellerId).toBe('seller-123');
      expect(decodedRefresh.role).toBe('seller');
      expect(decodedRefresh.sellerId).toBe('seller-123');
    });

    // These cases pin the behaviour introduced in 9573967: body-token
    // precedence, body.role-based cookie ordering, and decoded.role taking
    // priority over a seller record in the database. Without them the suite
    // also passes under the previous implementation.
    it('should prefer body.refreshToken over an ambient refresh cookie', async () => {
      const secret =
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret';
      const cookieToken = jwt.sign(
        { id: 'cookie-user', role: Role.User },
        secret,
        { expiresIn: '7d' },
      );
      const bodyToken = jwt.sign(
        { id: 'body-user', role: Role.User, source: 'request-body' },
        secret,
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'body-user',
        name: 'Body User',
        email: 'body@example.com',
      });

      const result = await service.refreshToken({
        cookies: {
          refresh_token: cookieToken,
          'user-refresh-token': cookieToken,
        },
        body: { refreshToken: bodyToken },
      });

      // The verified token (and therefore the new session) comes from the
      // body, not from the cookies that are also present on the request.
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'body-user' },
        include: { seller: true },
      });
      const decodedRefresh: any = jwt.verify(result.refreshToken, secret);
      expect(decodedRefresh.id).toBe('body-user');
      expect(decodedRefresh.source).toBe('request-body');
    });

    it('should select the role-based refresh cookie matching body.role', async () => {
      const secret =
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret';
      const userCookie = jwt.sign(
        { id: 'user-1', role: Role.User, source: 'user-cookie' },
        secret,
        { expiresIn: '7d' },
      );
      const sellerCookie = jwt.sign(
        { id: 'user-1', role: Role.User, source: 'seller-cookie' },
        secret,
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
      });
      const cookies = {
        'user-refresh-token': userCookie,
        'seller-refresh-token': sellerCookie,
      };

      // body.role only decides which cookie is read first; the resulting
      // session role still comes from the token claims.
      const asUser = await service.refreshToken({
        cookies,
        body: { role: 'user' },
      });
      expect((jwt.verify(asUser.refreshToken, secret) as any).source).toBe(
        'user-cookie',
      );

      const asSeller = await service.refreshToken({
        cookies,
        body: { role: 'seller' },
      });
      expect((jwt.verify(asSeller.refreshToken, secret) as any).source).toBe(
        'seller-cookie',
      );
    });

    it('should respect decoded.role=user even when the database record is a seller', async () => {
      const secret =
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret';
      const accessSecret =
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret';
      const legacyUserToken = jwt.sign(
        { id: 'user-1', role: Role.User },
        secret,
        { expiresIn: '7d' },
      );
      // The account was elevated to seller in the database, but the presented
      // refresh token still carries the old `user` role. This pins the policy
      // chosen in 9573967: token claims win, so no seller session is minted.
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Elevated User',
        email: 'elevated@example.com',
        role: 'SELLER',
        seller: {
          id: 'seller-1',
          userId: 'user-1',
          name: 'Elevated User',
          email: 'elevated@example.com',
        },
      });

      const mockRes = { cookie: jest.fn() };
      const result = await service.refreshToken(
        { cookies: { refresh_token: legacyUserToken } },
        mockRes,
      );

      const decodedAccess: any = jwt.verify(result.accessToken, accessSecret);
      const decodedRefresh: any = jwt.verify(result.refreshToken, secret);
      expect(decodedAccess.role).toBe('user');
      expect(decodedRefresh.role).toBe('user');
      expect(result).not.toHaveProperty('seller');
      expect((result as any).user.role).toBe('SELLER');
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-access-token',
        result.accessToken,
        expect.objectContaining({ httpOnly: true }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-refresh-token',
        result.refreshToken,
        expect.objectContaining({ httpOnly: true }),
      );
    });

    it('should throw AuthError when refresh token is missing', async () => {
      await expect(service.refreshToken({ cookies: {} })).rejects.toThrow(
        new AuthError('Unauthorized! Refresh token is required.'),
      );
    });

    it('should throw AuthError when refresh token is invalid or expired', async () => {
      await expect(
        service.refreshToken({
          cookies: { refresh_token: 'invalid.token.value' },
        }),
      ).rejects.toThrow(
        new AuthError('Forbidden! Invalid or expired refresh token.'),
      );
    });

    it('should throw AuthError when user is not found', async () => {
      const validRefreshToken = jwt.sign(
        { id: 'missing-user', role: 'user' },
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.refreshToken({
          cookies: { refresh_token: validRefreshToken },
        }),
      ).rejects.toThrow(new AuthError('Forbidden! User not found.'));
    });

    it('should throw AuthError when seller refresh token is used but seller profile does not exist', async () => {
      const validSellerRefreshToken = jwt.sign(
        { id: 'user-1', role: 'seller', sellerId: 'seller-123' },
        process.env.REFRESH_TOKEN_SECRET || 'refresh_token_secret',
        { expiresIn: '7d' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        name: 'Regular User',
        email: 'user@example.com',
        role: 'USER',
        seller: null,
      });

      await expect(
        service.refreshToken({
          cookies: { refresh_token: validSellerRefreshToken },
        }),
      ).rejects.toThrow(new AuthError('Forbidden! Seller account not found.'));
    });
  });

  describe('getCurrentUser', () => {
    it('should return user details when payload contains user id', async () => {
      const mockUser = {
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        avatar: { id: 'img-1', url: 'http://avatar.url', file_id: 'f1' },
        following: ['user-456'],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getCurrentUser({ user: { id: 'user-123' } });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-123' },
      });
      expect(result).toEqual({
        message: 'Current user fetched successfully',
        user: {
          id: mockUser.id,
          name: mockUser.name,
          email: mockUser.email,
          avatar: mockUser.avatar,
          following: mockUser.following,
          createdAt: mockUser.createdAt,
          updatedAt: mockUser.updatedAt,
        },
      });
    });

    it('should return user details when token is provided in cookies', async () => {
      const validAccessToken = jwt.sign(
        { id: 'user-123', role: 'user' },
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret',
        { expiresIn: '15m' },
      );
      const mockUser = {
        id: 'user-123',
        name: 'John Doe',
        email: 'john@example.com',
        avatar: null,
        following: [],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      };
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.getCurrentUser({
        cookies: { access_token: validAccessToken },
      });

      expect(result.user.id).toBe('user-123');
      expect(result.user.name).toBe('John Doe');
    });

    it('should throw AuthError when token and user are missing', async () => {
      await expect(service.getCurrentUser({})).rejects.toThrow(
        new AuthError('Unauthorized! Access token is required.'),
      );
    });

    it('should throw AuthError when access token is invalid or expired', async () => {
      await expect(
        service.getCurrentUser({ cookies: { access_token: 'invalid_token' } }),
      ).rejects.toThrow(
        new AuthError('Forbidden! Invalid or expired access token.'),
      );
    });

    it('should throw AuthError when user is not found in database', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.getCurrentUser({ user: { id: 'non-existent-user' } }),
      ).rejects.toThrow(new AuthError('User not found!'));
    });
  });

  describe('getCurrentSeller', () => {
    const mockSeller = {
      id: 'seller-123',
      userId: 'user-123',
      name: 'Seller Name',
      email: 'seller@example.com',
      phone_number: '+61412345678',
      stripeId: 'acct_123',
      isVerified: true,
      shop: [],
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-02'),
    };

    it('should return seller details when user is authenticated as seller', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-123',
        seller: mockSeller,
      });

      const result = await service.getCurrentSeller({
        user: { id: 'user-123' },
      });

      expect(result).toEqual({
        message: 'Current seller fetched successfully',
        seller: mockSeller,
      });
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-123' },
        include: {
          seller: {
            include: {
              shop: true,
            },
          },
        },
      });
    });

    it('should return seller details when sellerId is provided directly', async () => {
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(mockSeller);

      const result = await service.getCurrentSeller({
        sellerId: 'seller-123',
      });

      expect(result).toEqual({
        message: 'Current seller fetched successfully',
        seller: mockSeller,
      });
      expect(prisma.seller.findUnique).toHaveBeenCalledWith({
        where: { id: 'seller-123' },
        include: {
          shop: true,
        },
      });
    });

    it('should return seller details when valid token is in cookies', async () => {
      const validAccessToken = jwt.sign(
        { id: 'user-123', role: 'seller' },
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret',
        { expiresIn: '15m' },
      );
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-123',
        seller: mockSeller,
      });

      const result = await service.getCurrentSeller({
        cookies: { access_token: validAccessToken },
      });

      expect(result.seller.id).toBe('seller-123');
    });

    it('should throw AuthError when token and user are missing', async () => {
      await expect(service.getCurrentSeller({})).rejects.toThrow(
        new AuthError('Unauthorized! Access token is required.'),
      );
    });

    it('should throw AuthError when access token is invalid or expired', async () => {
      await expect(
        service.getCurrentSeller({ cookies: { access_token: 'invalid_token' } }),
      ).rejects.toThrow(
        new AuthError('Forbidden! Invalid or expired access token.'),
      );
    });

    it('should throw AuthError when user is not found in database', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.getCurrentSeller({ user: { id: 'non-existent-user' } }),
      ).rejects.toThrow(new AuthError('User not found!'));
    });

    it('should throw AuthError when user exists but has no seller record', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-123',
        seller: null,
      });

      await expect(
        service.getCurrentSeller({ user: { id: 'user-123' } }),
      ).rejects.toThrow(new AuthError('Seller account not found!'));
    });

    it('should throw AuthError when sellerId is provided but seller not found', async () => {
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.getCurrentSeller({ sellerId: 'non-existent-seller' }),
      ).rejects.toThrow(new AuthError('Seller not found!'));
    });
  });

  describe('createStripeConnectAccountLink', () => {
    it('should throw ValidationError when seller identification is missing', async () => {
      await expect(
        service.createStripeConnectAccountLink({}),
      ).rejects.toThrow(
        new ValidationError(
          'Seller identification (sellerId, userId, or email) is required to create a Stripe Connect account link',
        ),
      );
    });

    it('should throw ValidationError when seller is not found', async () => {
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        service.createStripeConnectAccountLink({ sellerId: 'non-existent' }),
      ).rejects.toThrow(
        new ValidationError(
          'Seller account not found! Only registered sellers can connect a Stripe account.',
        ),
      );
    });

    it('should create Stripe account and onboarding account link when seller has no stripeId', async () => {
      const mockSeller = {
        id: 'seller-123',
        userId: 'user-123',
        name: 'Jane Seller',
        email: 'seller@example.com',
        phone_number: '+61412345678',
        stripeId: null,
      };
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(mockSeller);
      (stripe.accounts.create as jest.Mock).mockResolvedValue({
        id: 'acct_new123',
      });
      (prisma.seller.update as jest.Mock).mockResolvedValue({
        ...mockSeller,
        stripeId: 'acct_new123',
      });
      (stripe.accountLinks.create as jest.Mock).mockResolvedValue({
        url: 'https://connect.stripe.com/setup/s/test_link',
        expires_at: 1700000000,
      });

      const result = await service.createStripeConnectAccountLink({
        sellerId: 'seller-123',
        country: 'AU',
      });

      expect(stripe.accounts.create).toHaveBeenCalledWith({
        type: 'express',
        email: 'seller@example.com',
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: {
          sellerId: 'seller-123',
          userId: 'user-123',
        },
        country: 'AU',
      });
      expect(prisma.seller.update).toHaveBeenCalledWith({
        where: { id: 'seller-123' },
        data: { stripeId: 'acct_new123' },
      });
      expect(stripe.accountLinks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          account: 'acct_new123',
          type: 'account_onboarding',
        }),
      );
      expect(result).toEqual({
        message: 'Stripe connect account link created successfully',
        url: 'https://connect.stripe.com/setup/s/test_link',
        stripeAccountId: 'acct_new123',
        expiresAt: 1700000000,
      });
    });

    it('should reuse existing stripeId when seller already has a stripeId', async () => {
      const mockSeller = {
        id: 'seller-456',
        userId: 'user-456',
        name: 'Existing Seller',
        email: 'existing@example.com',
        stripeId: 'acct_existing999',
      };
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(mockSeller);
      (stripe.accountLinks.create as jest.Mock).mockResolvedValue({
        url: 'https://connect.stripe.com/setup/s/existing_link',
        expires_at: 1700000500,
      });

      const result = await service.createStripeConnectAccountLink({
        userId: 'user-456',
      });

      expect(stripe.accounts.create).not.toHaveBeenCalled();
      expect(prisma.seller.update).not.toHaveBeenCalled();
      expect(stripe.accountLinks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          account: 'acct_existing999',
          type: 'account_onboarding',
        }),
      );
      expect(result.stripeAccountId).toBe('acct_existing999');
      expect(result.url).toBe('https://connect.stripe.com/setup/s/existing_link');
    });

    it('should handle Stripe API error and throw ValidationError', async () => {
      const mockSeller = {
        id: 'seller-789',
        userId: 'user-789',
        email: 'error@example.com',
        stripeId: 'acct_err',
      };
      (prisma.seller.findUnique as jest.Mock).mockResolvedValue(mockSeller);
      (stripe.accountLinks.create as jest.Mock).mockRejectedValue(
        new Error('Stripe API network timeout'),
      );

      await expect(
        service.createStripeConnectAccountLink({ email: 'error@example.com' }),
      ).rejects.toThrow(
        new ValidationError('Stripe API network timeout'),
      );
    });
  });
});
