import { Test } from '@nestjs/testing';
import prisma from '@aries/database';
import redis from '@aries/redis';
import { ValidationError } from '@aries/error-handler';
import { AppService } from './auth.service';
import { trackOtpRequests, verifyOtp } from '../utils/auth.helper';
import * as sendMailModule from '../utils/sendMail';

jest.mock('@aries/database', () => ({
  __esModule: true,
  default: {
    users: {
      findUnique: jest.fn(),
    },
  },
}));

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

  describe('userRegistration', () => {
    it('should register user, track OTP requests, and send OTP email', async () => {
      (prisma.users.findUnique as jest.Mock).mockResolvedValue(null);
      const payload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(service.userRegistration(payload)).resolves.toEqual({
        message: 'User registration handled successfully',
        received: payload,
      });
      expect(prisma.users.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(redis.get).toHaveBeenCalledWith('otp_lock:test@example.com');
      expect(redis.get).toHaveBeenCalledWith('otp_spam_lock:test@example.com');
      expect(redis.get).toHaveBeenCalledWith('otp_cooldown:test@example.com');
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
      (prisma.users.findUnique as jest.Mock).mockResolvedValue({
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

      await expect(service.userRegistration(payload)).rejects.toThrow(
        new ValidationError('User already exists with this email!'),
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
});
