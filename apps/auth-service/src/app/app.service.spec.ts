import { Test } from '@nestjs/testing';
import prisma from '@aries/database';
import redis from '@aries/redis';
import { ValidationError } from '@aries/error-handler';
import { AppService } from './app.service';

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

describe('AppService', () => {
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
    it('should register user when email does not exist and no OTP restrictions exist', async () => {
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
});
