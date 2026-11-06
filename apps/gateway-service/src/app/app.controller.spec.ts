import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { of } from 'rxjs';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  beforeEach(async () => {
    // 1. Create a mock implementation of the AppService
    const mockAppService = {
      forwardData: jest.fn().mockImplementation((payload) => {
        // Return an Observable simulating the microservice response
        return of({ success: true, received: payload });
      }),
      userRegistration: jest.fn().mockImplementation((payload) => {
        return of({
          message: 'User registration handled successfully',
          received: payload,
        });
      }),
      createUser: jest.fn().mockImplementation((payload) => {
        return of({
          message: 'New User have been created successfully',
          user: {
            id: '1',
            name: payload.body.name,
            email: payload.body.email,
          },
        });
      }),
    };

    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        // 2. Override the real AppService with the mock
        {
          provide: AppService,
          useValue: mockAppService,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  it('should be defined', () => {
    expect(appController).toBeDefined();
  });

  describe('healthCheck', () => {
    it('should return health status message', () => {
      expect(appController.healthCheck()).toEqual({
        message: 'Gateway API Service is up and running!',
      });
    });
  });

  describe('proxyRequest', () => {
    it('should construct the payload (including cookies) and call appService.forwardData', (done) => {
      // Arrange: Setup mock request data
      const mockBody = { name: 'NestJS' };
      const mockQuery = { version: '12' };
      const mockReq = { cookies: { session_id: 'abc123' } };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      // Act: Call the controller method
      const result = appController.proxyRequest(mockBody, mockQuery, mockReq);

      // Assert: Verify the service was called with the exact payload structure
      expect(appService.forwardData).toHaveBeenCalledWith(expectedPayload);
      expect(appService.forwardData).toHaveBeenCalledTimes(1);

      // Assert: Verify the Observable resolves correctly
      result.subscribe({
        next: (value) => {
          expect(value.success).toBe(true);
          expect(value.received.cookies).toEqual({ session_id: 'abc123' });
          done(); // Tell Jest the async observable test is complete
        },
      });
    });
  });

  describe('userRegistration', () => {
    it('should construct the payload and call appService.userRegistration', (done) => {
      const mockBody = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.userRegistration(
        mockBody,
        mockQuery,
        mockReq,
      );

      expect(appService.userRegistration).toHaveBeenCalledWith(expectedPayload);
      expect(appService.userRegistration).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'User registration handled successfully',
            received: expectedPayload,
          });
          done();
        },
      });
    });
  });

  describe('createUser', () => {
    it('should construct the payload and call appService.createUser', (done) => {
      const mockBody = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createUser(mockBody, mockQuery, mockReq);

      expect(appService.createUser).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createUser).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'New User have been created successfully',
            user: {
              id: '1',
              name: 'Test User',
              email: 'test@example.com',
            },
          });
          done();
        },
      });
    });
  });
});
