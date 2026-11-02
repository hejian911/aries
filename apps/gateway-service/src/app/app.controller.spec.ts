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
    it('should construct the payload and call appService.forwardData', (done) => {
      // Arrange: Setup mock request data
      const mockBody = { name: 'NestJS' };
      const mockQuery = { version: '10' };
      const mockCookies = { session: 'test-session' };
      const mockRequest = { cookies: mockCookies } as unknown as Parameters<
        AppController['proxyRequest']
      >[2];
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockCookies,
      };

      // Act: Call the controller method
      const result = appController.proxyRequest(mockBody, mockQuery, mockRequest);

      // Assert: Verify the service was called with the exact payload structure
      expect(appService.forwardData).toHaveBeenCalledWith(expectedPayload);
      expect(appService.forwardData).toHaveBeenCalledTimes(1);

      // Assert: Verify the Observable resolves correctly
      result.subscribe({
        next: (value) => {
          expect(value.success).toBe(true);
          done(); // Tell Jest the async observable test is complete
        },
      });
    });
  });
});
