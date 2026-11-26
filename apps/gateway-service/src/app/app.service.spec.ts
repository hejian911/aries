import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, RequestTimeoutException } from '@nestjs/common';
import { Role } from '@aries/contracts';
import { AppService } from './app.service';
import { of, throwError } from 'rxjs';

describe('AppService', () => {
  let service: AppService;

  // 1. Create a mock for the ClientProxy
  const mockClientProxy = {
    send: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppService,
        // 2. Inject the mock whenever MICROSERVICE_CLIENT is requested
        {
          provide: 'MICROSERVICE_CLIENT',
          useValue: mockClientProxy,
        },
      ],
    }).compile();

    service = module.get<AppService>(AppService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('forwardData', () => {
    const mockPayload = { body: { user: 1 }, query: { lang: 'en' } };

    it('should return the microservice response successfully', (done) => {
      // Arrange: Simulate a successful response from the TCP microservice
      const expectedResponse = { success: true, message: 'Processed' };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      // Act: Call the service method
      service.forwardData(mockPayload).subscribe({
        next: (result) => {
          // Assert: Verify the result and that the correct message pattern was sent
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'handle_data' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done(); // Complete the async RxJS test
        },
      });
    });

    it('should forward structured TCP errors from TcpErrorFilter as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 400,
        message: 'Invalid request data',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.forwardData(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(400);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });

    it('should throw a RequestTimeoutException if the microservice fails or times out', (done) => {
      // Arrange: Simulate an error or timeout from the microservice stream
      mockClientProxy.send.mockReturnValue(
        throwError(() => new Error('Microservice is down')),
      );

      // Act: Call the service method
      service.forwardData(mockPayload).subscribe({
        error: (error) => {
          // Assert: Verify the catchError pipe mapped it to the correct HTTP exception
          expect(error).toBeInstanceOf(RequestTimeoutException);
          expect(error.message).toBe('Service unavailable');
          done(); // Complete the async RxJS test
        },
      });
    });
  });

  describe('userRegistration', () => {
    const mockPayload = {
      body: {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      },
      query: {},
    };

    it('should send user_registration command and return the response', (done) => {
      const expectedResponse = {
        message: 'User registration handled successfully',
        received: mockPayload,
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.userRegistration(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'user_registration' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });

    it('should forward structured TCP ValidationError as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 400,
        message: 'Missing required fields for user type: user',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.userRegistration(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(400);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('createUser', () => {
    const mockPayload = {
      body: {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        otp: '123456',
      },
      query: {},
    };

    it('should send create_user command and return the response', (done) => {
      const expectedResponse = {
        message: 'New User have been created successfully',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.createUser(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'create_user' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });
  });

  describe('loginUser', () => {
    const mockPayload = {
      body: {
        email: 'test@example.com',
        password: 'password123',
      },
      query: {},
    };

    it('should send login_user command and return the response', (done) => {
      const expectedResponse = {
        message: 'User logged in successfully',
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.loginUser(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'login_user' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });

    it('should forward structured TCP AuthError as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 401,
        message: 'User does not exist with this email!',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.loginUser(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(401);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('loginSeller', () => {
    const mockPayload = {
      body: {
        email: 'seller@example.com',
        password: 'password123',
      },
      query: {},
    };

    it('should send login_seller command and return the response', (done) => {
      const expectedResponse = {
        message: 'OTP sent to your email. Please verify your login.',
        requiresOtp: true,
        email: 'seller@example.com',
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.loginSeller(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'login_seller' },
            mockPayload,
          );
          done();
        },
      });
    });

    it('should forward structured TCP AuthError as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 401,
        message: 'Seller does not exist with this email!',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.loginSeller(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(401);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('verifyLoginOtp', () => {
    const mockPayload = {
      body: {
        email: 'test@example.com',
        otp: '123456',
      },
      query: {},
    };

    it('should send verify_login_otp command and return the response', (done) => {
      const expectedResponse = {
        message: 'User logged in successfully',
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.verifyLoginOtp(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'verify_login_otp' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });

    it('should forward structured TCP ValidationError as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 400,
        message: 'Invalid OTP! 2 attempts left.',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.verifyLoginOtp(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(400);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('forgotPassword', () => {
    const mockPayload = {
      body: { email: 'test@example.com' },
      query: {},
    };

    it('should send forgot_password command and return the response', (done) => {
      const expectedResponse = {
        message: 'OTP sent to your email. Please verify your account.',
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.forgotPassword(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'forgot_password' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });
  });

  describe('resetPassword', () => {
    const mockPayload = {
      body: {
        email: 'test@example.com',
        otp: '123456',
        newPassword: 'newPassword123',
      },
      query: {},
    };

    it('should send reset_password command and return the response', (done) => {
      const expectedResponse = {
        message: 'Password reset successfully!',
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.resetPassword(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'reset_password' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });
  });

  describe('refreshToken', () => {
    const mockPayload = {
      body: {},
      query: {},
      cookies: { refresh_token: 'mock-refresh-token' },
    };

    it('should send refresh_token command and return the response', (done) => {
      const expectedResponse = {
        message: 'Access token refreshed successfully',
        accessToken: 'new-access-token',
        user: {
          id: '1',
          name: 'Test User',
          email: 'test@example.com',
        },
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.refreshToken(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'refresh_token' },
            mockPayload,
          );
          expect(mockClientProxy.send).toHaveBeenCalledTimes(1);
          done();
        },
      });
    });

    it('should forward structured TCP AuthError as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 401,
        message: 'Unauthorized! Refresh token is required.',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.refreshToken(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(401);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('currentUser', () => {
    const mockPayload = {
      user: { id: 'user-123', role: Role.User },
      cookies: { access_token: 'mock_token' },
      token: 'mock_token',
    };

    it('should return current user response from microservice', (done) => {
      const expectedResponse = {
        message: 'Current user fetched successfully',
        user: {
          id: 'user-123',
          name: 'John Doe',
          email: 'john@example.com',
        },
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.currentUser(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'get_current_user' },
            mockPayload,
          );
          done();
        },
      });
    });

    it('should forward structured TCP error as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 401,
        message: 'Forbidden! Invalid or expired access token.',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.currentUser(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(401);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('currentSeller', () => {
    const mockPayload = {
      user: { id: 'user-123', role: Role.Seller },
      cookies: { access_token: 'mock_token' },
      token: 'mock_token',
    };

    it('should return current seller response from microservice', (done) => {
      const expectedResponse = {
        message: 'Current seller fetched successfully',
        seller: {
          id: 'seller-123',
          userId: 'user-123',
          name: 'Jane Doe',
          email: 'seller@example.com',
        },
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.currentSeller(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'get_current_seller' },
            mockPayload,
          );
          done();
        },
      });
    });

    it('should forward structured TCP error as HttpException', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 401,
        message: 'Seller account not found!',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.currentSeller(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(401);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });

  describe('createStripeConnectAccountLink', () => {
    const mockPayload = {
      body: { sellerId: 'seller-1' },
      query: {},
      cookies: {},
    };

    it('should return stripe connect account link response successfully', (done) => {
      const expectedResponse = {
        message: 'Stripe connect account link created successfully',
        url: 'https://connect.stripe.com/setup/s/test',
        stripeAccountId: 'acct_123',
        expiresAt: 1700000000,
      };
      mockClientProxy.send.mockReturnValue(of(expectedResponse));

      service.createStripeConnectAccountLink(mockPayload).subscribe({
        next: (result) => {
          expect(result).toEqual(expectedResponse);
          expect(mockClientProxy.send).toHaveBeenCalledWith(
            { cmd: 'create_stripe_connect_account_link' },
            mockPayload,
          );
          done();
        },
      });
    });

    it('should handle HttpException when microservice returns an error', (done) => {
      const tcpError = {
        status: 'error',
        statusCode: 400,
        message: 'Seller account not found!',
      };
      mockClientProxy.send.mockReturnValue(throwError(() => tcpError));

      service.createStripeConnectAccountLink(mockPayload).subscribe({
        error: (error) => {
          expect(error).toBeInstanceOf(HttpException);
          expect(error.getStatus()).toBe(400);
          expect(error.getResponse()).toEqual(tcpError);
          done();
        },
      });
    });
  });
});
