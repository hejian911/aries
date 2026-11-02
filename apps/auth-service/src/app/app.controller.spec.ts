import { ArgumentsHost } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import {
  AuthenticError,
  NotFoundError,
  TcpErrorFilter,
  ValidationError,
} from '@aries/error-handler';
import prisma from '@aries/database';
import { AppController } from './auth.controller';
import { AppService } from './app.service';

jest.mock('@aries/database', () => ({
  __esModule: true,
  default: {
    users: {
      findUnique: jest.fn(),
    },
  },
}));

describe('AppController & TcpErrorFilter', () => {
  let app: TestingModule;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();
  });

  beforeEach(() => {
    jest.clearAllMocks();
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
    it('should validate registration data and delegate to AppService.userRegistration', async () => {
      (prisma.users.findUnique as jest.Mock).mockResolvedValue(null);
      const appController = app.get<AppController>(AppController);
      const validPayload = {
        body: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        },
      };

      await expect(appController.userRegistration(validPayload)).resolves.toEqual({
        message: 'User registration handled successfully',
        received: validPayload,
      });
      expect(prisma.users.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
    });

    it('should throw ValidationError when user already exists', async () => {
      (prisma.users.findUnique as jest.Mock).mockResolvedValue({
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

      await expect(appController.userRegistration(validPayload)).rejects.toThrow(
        ValidationError,
      );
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

  describe('TcpErrorFilter', () => {
    const filter = new TcpErrorFilter();
    const mockHost = {
      switchToRpc: () => ({
        getContext: () => '{"cmd":"handle_data"}',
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

    it('should format AuthenticError (401) and NotFoundError (404)', (done) => {
      const authErr = new AuthenticError('Invalid token');
      const notFoundErr = new NotFoundError('User not found');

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
              done();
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
});
