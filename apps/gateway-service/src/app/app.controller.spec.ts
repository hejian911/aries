import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { Role } from '@aries/contracts';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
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
      createSeller: jest.fn().mockImplementation((payload) => {
        return of({
          message: 'Seller account created successfully',
          seller: {
            id: 'seller-1',
            name: payload.body.name,
            email: payload.body.email,
            phone_number: payload.body.phone_number,
            country: payload.body.country,
          },
          user: {
            id: '1',
            name: payload.body.name,
            email: payload.body.email,
            role: 'SELLER',
          },
        });
      }),
      createStripeConnectAccountLink: jest.fn().mockImplementation((payload) => {
        return of({
          message: 'Stripe connect account link created successfully',
          url: 'https://connect.stripe.com/setup/s/sample_link',
          stripeAccountId: 'acct_123',
          expiresAt: 1700000000,
        });
      }),
      loginUser: jest.fn().mockImplementation((payload) => {
        return of({
          message: 'OTP sent to your email. Please verify your login.',
          requiresOtp: true,
          email: payload.body.email,
        });
      }),
      loginSeller: jest.fn().mockImplementation((payload) => {
        return of({
          message: 'OTP sent to your email. Please verify your login.',
          requiresOtp: true,
          email: payload.body.email,
        });
      }),
      verifyLoginOtp: jest.fn().mockImplementation((payload) => {
        const isSeller =
          payload?.body?.role === 'seller' ||
          payload?.body?.role === Role.Seller;
        return of({
          message: `${isSeller ? 'Seller' : 'User'} logged in successfully`,
          accessToken: 'mock_access_token',
          refreshToken: 'mock_refresh_token',
          user: {
            id: '1',
            name: isSeller ? 'Seller User' : 'Test User',
            email: payload.body.email,
          },
          ...(isSeller ? { seller: { id: 'seller-1' } } : {}),
        });
      }),
      forgotPassword: jest.fn().mockImplementation(() => {
        return of({
          message: 'OTP sent to your email. Please verify your account.',
        });
      }),
      resetPassword: jest.fn().mockImplementation(() => {
        return of({
          message: 'Password reset successfully!',
        });
      }),
      refreshToken: jest.fn().mockImplementation(() => {
        return of({
          message: 'Access token refreshed successfully',
          accessToken: 'new_mock_access_token',
          user: {
            id: '1',
            name: 'Test User',
            email: 'test@example.com',
          },
        });
      }),
      currentUser: jest.fn().mockImplementation(() => {
        return of({
          message: 'Current user fetched successfully',
          user: {
            id: '1',
            name: 'Test User',
            email: 'test@example.com',
          },
        });
      }),
      currentSeller: jest.fn().mockImplementation(() => {
        return of({
          message: 'Current seller fetched successfully',
          seller: {
            id: 'seller-1',
            userId: '1',
            name: 'Test Seller',
            email: 'seller@example.com',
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

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('createStripeConnectAccountLink', () => {
    it('should construct the payload and call appService.createStripeConnectAccountLink', (done) => {
      const mockBody = {
        sellerId: 'seller-1',
      };
      const mockQuery = {};
      const mockReq = { cookies: {}, user: { id: 'user-1' } };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
        user: mockReq.user,
      };

      appController
        .createStripeConnectAccountLink(mockBody, mockQuery, mockReq)
        .subscribe({
          next: (response) => {
            expect(
              appService.createStripeConnectAccountLink,
            ).toHaveBeenCalledWith(expectedPayload);
            expect(response).toEqual({
              message: 'Stripe connect account link created successfully',
              url: 'https://connect.stripe.com/setup/s/sample_link',
              stripeAccountId: 'acct_123',
              expiresAt: 1700000000,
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

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('loginUser', () => {
    it('should call appService.loginUser and return OTP prompt without setting cookies', (done) => {
      const mockBody = {
        email: 'test@example.com',
        password: 'password123',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const mockRes = { cookie: jest.fn() };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.loginUser(
        mockBody,
        mockQuery,
        mockReq,
        mockRes,
      );

      expect(appService.loginUser).toHaveBeenCalledWith(expectedPayload);
      expect(appService.loginUser).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(mockRes.cookie).not.toHaveBeenCalled();
          expect(value).toEqual({
            message: 'OTP sent to your email. Please verify your login.',
            requiresOtp: true,
            email: 'test@example.com',
          });
          done();
        },
      });
    });
  });

  describe('loginSeller', () => {
    it('should construct the payload and call appService.loginSeller', (done) => {
      const mockBody = {
        email: 'seller@example.com',
        password: 'password123',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const mockRes = { cookie: jest.fn() };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.loginSeller(
        mockBody,
        mockQuery,
        mockReq,
        mockRes,
      );

      expect(appService.loginSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.loginSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(mockRes.cookie).not.toHaveBeenCalled();
          expect(value).toEqual({
            message: 'OTP sent to your email. Please verify your login.',
            requiresOtp: true,
            email: 'seller@example.com',
          });
          done();
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('verifyLoginOtp', () => {
    it('should call appService.verifyLoginOtp and set user-refresh-token and user-access-token cookies for user', (done) => {
      const mockBody = {
        email: 'test@example.com',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const mockRes = { cookie: jest.fn() };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.verifyLoginOtp(
        mockBody,
        mockQuery,
        mockReq,
        mockRes,
      );

      expect(appService.verifyLoginOtp).toHaveBeenCalledWith(expectedPayload);
      expect(appService.verifyLoginOtp).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(mockRes.cookie).toHaveBeenCalledWith(
            'user-refresh-token',
            'mock_refresh_token',
            expect.objectContaining({
              httpOnly: true,
              secure: true,
              sameSite: 'none',
            }),
          );
          expect(mockRes.cookie).toHaveBeenCalledWith(
            'user-access-token',
            'mock_access_token',
            expect.objectContaining({
              httpOnly: true,
              secure: true,
              sameSite: 'none',
            }),
          );
          expect(value).toEqual({
            message: 'User logged in successfully',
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

    it('should call appService.verifyLoginOtp and set seller-refresh-token and seller-access-token cookies for seller', (done) => {
      const mockBody = {
        email: 'seller@example.com',
        otp: '123456',
        role: 'seller',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const mockRes = { cookie: jest.fn() };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.verifyLoginOtp(
        mockBody,
        mockQuery,
        mockReq,
        mockRes,
      );

      expect(appService.verifyLoginOtp).toHaveBeenCalledWith(expectedPayload);

      result.subscribe({
        next: (value) => {
          expect(mockRes.cookie).toHaveBeenCalledWith(
            'seller-refresh-token',
            'mock_refresh_token',
            expect.objectContaining({
              httpOnly: true,
              secure: true,
              sameSite: 'none',
            }),
          );
          expect(mockRes.cookie).toHaveBeenCalledWith(
            'seller-access-token',
            'mock_access_token',
            expect.objectContaining({
              httpOnly: true,
              secure: true,
              sameSite: 'none',
            }),
          );
          expect(value).toEqual({
            message: 'Seller logged in successfully',
            seller: { id: 'seller-1' },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
            },
          });
          done();
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('forgotPassword', () => {
    it('should construct the payload and call appService.forgotPassword', (done) => {
      const mockBody = {
        email: 'test@example.com',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.forgotPassword(mockBody, mockQuery, mockReq);

      expect(appService.forgotPassword).toHaveBeenCalledWith(expectedPayload);
      expect(appService.forgotPassword).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'OTP sent to your email. Please verify your account.',
          });
          done();
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('resetPassword', () => {
    it('should construct the payload and call appService.resetPassword', (done) => {
      const mockBody = {
        email: 'test@example.com',
        otp: '123456',
        newPassword: 'newPassword123',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.resetPassword(mockBody, mockQuery, mockReq);

      expect(appService.resetPassword).toHaveBeenCalledWith(expectedPayload);
      expect(appService.resetPassword).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Password reset successfully!',
          });
          done();
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('refreshToken', () => {
    it('should call appService.refreshToken and set user-access-token cookie for user', (done) => {
      const mockBody = {};
      const mockQuery = {};
      const mockReq = { cookies: { 'user-refresh-token': 'mock_refresh_token' } };
      const mockRes = { cookie: jest.fn() };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.refreshToken(
        mockBody,
        mockQuery,
        mockReq,
        mockRes,
      );

      expect(appService.refreshToken).toHaveBeenCalledWith(expectedPayload);
      expect(appService.refreshToken).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(mockRes.cookie).toHaveBeenCalledWith(
            'user-access-token',
            'new_mock_access_token',
            expect.objectContaining({
              httpOnly: true,
              secure: true,
              sameSite: 'none',
            }),
          );
          expect(value).toEqual({
            message: 'Access token refreshed successfully',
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

    it('should call appService.refreshToken and set seller-access-token cookie for seller', (done) => {
      const mockBody = {};
      const mockQuery = {};
      const mockReq = { cookies: { 'seller-refresh-token': 'mock_seller_refresh_token' } };
      const mockRes = { cookie: jest.fn() };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.refreshToken(
        mockBody,
        mockQuery,
        mockReq,
        mockRes,
      );

      expect(appService.refreshToken).toHaveBeenCalledWith(expectedPayload);

      result.subscribe({
        next: (value) => {
          expect(mockRes.cookie).toHaveBeenCalledWith(
            'seller-access-token',
            'new_mock_access_token',
            expect.objectContaining({
              httpOnly: true,
              secure: true,
              sameSite: 'none',
            }),
          );
          done();
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('currentUser', () => {
    it('should forward request to appService.currentUser and return user details', (done) => {
      const mockReq = {
        user: { id: '1', role: Role.User },
        cookies: { access_token: 'valid_token' },
        headers: { authorization: 'Bearer valid_token' },
      };

      appController.currentUser(mockReq).subscribe({
        next: (value) => {
          expect(appService.currentUser).toHaveBeenCalledWith({
            user: mockReq.user,
            cookies: mockReq.cookies,
            token: 'valid_token',
          });
          expect(value).toEqual({
            message: 'Current user fetched successfully',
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

  describe('currentSeller', () => {
    it('should forward request to appService.currentSeller and return seller details', (done) => {
      const mockReq = {
        user: { id: '1', role: Role.Seller },
        cookies: { access_token: 'valid_seller_token' },
        headers: { authorization: 'Bearer valid_seller_token' },
      };

      appController.currentSeller(mockReq).subscribe({
        next: (value) => {
          expect(appService.currentSeller).toHaveBeenCalledWith({
            user: mockReq.user,
            cookies: mockReq.cookies,
            token: 'valid_seller_token',
          });
          expect(value).toEqual({
            message: 'Current seller fetched successfully',
            seller: {
              id: 'seller-1',
              userId: '1',
              name: 'Test Seller',
              email: 'seller@example.com',
            },
          });
          done();
        },
      });
    });
  });

  describe('createSeller', () => {
    it('should construct the payload and call appService.createSeller', (done) => {
      const mockBody = {
        name: 'Seller User',
        email: 'seller@example.com',
        password: 'Password123!',
        phone_number: '+61412345678',
        country: 'Australia',
        otp: '123456',
      };
      const mockQuery = {};
      const mockReq = { cookies: {} };
      const expectedPayload = {
        body: mockBody,
        query: mockQuery,
        cookies: mockReq.cookies,
      };

      const result = appController.createSeller(mockBody, mockQuery, mockReq);

      expect(appService.createSeller).toHaveBeenCalledWith(expectedPayload);
      expect(appService.createSeller).toHaveBeenCalledTimes(1);

      result.subscribe({
        next: (value) => {
          expect(value).toEqual({
            message: 'Seller account created successfully',
            seller: {
              id: 'seller-1',
              name: 'Seller User',
              email: 'seller@example.com',
              phone_number: '+61412345678',
              country: 'Australia',
            },
            user: {
              id: '1',
              name: 'Seller User',
              email: 'seller@example.com',
              role: 'SELLER',
            },
          });
          done();
        },
      });
    });
  });

  describe('logout', () => {
    it('should clear access_token and refresh_token cookies', () => {
      const mockRes = {
        cookie: jest.fn(),
      };

      const result = appController.logout(mockRes);

      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-access-token',
        '',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'user-refresh-token',
        '',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'seller-access-token',
        '',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'seller-refresh-token',
        '',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'access_token',
        '',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
      expect(mockRes.cookie).toHaveBeenCalledWith(
        'refresh_token',
        '',
        expect.objectContaining({
          httpOnly: true,
          expires: expect.any(Date),
        }),
      );
      expect(result).toEqual({ message: 'User logged out successfully' });
    });
  });

  describe('JwtAuthGuard', () => {
    const createMockHttpContext = (
      req: Record<string, any>,
    ): ExecutionContext =>
      ({
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => req,
        }),
      }) as unknown as ExecutionContext;

    it('should populate req.user when a valid JWT is present in cookies or Authorization header', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const guard = new JwtAuthGuard(reflector);
      const token = jwt.sign(
        { id: 'user-123', role: Role.User },
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret',
      );
      const req: Record<string, any> = {
        cookies: { 'user-access-token': token },
      };

      expect(guard.canActivate(createMockHttpContext(req))).toBe(true);
      expect(req.user).toMatchObject({ id: 'user-123', role: Role.User });
    });

    it('should populate req.user when seller-access-token is present', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const guard = new JwtAuthGuard(reflector);
      const token = jwt.sign(
        { id: 'seller-123', role: Role.Seller, sellerId: 's-1' },
        process.env.ACCESS_TOKEN_SECRET || 'access_token_secret',
      );
      const req: Record<string, any> = {
        url: '/current-seller',
        cookies: { 'seller-access-token': token },
      };

      expect(guard.canActivate(createMockHttpContext(req))).toBe(true);
      expect(req.user).toMatchObject({ id: 'seller-123', role: Role.Seller });
    });

    it('should allow unauthenticated requests on @Public() routes while leaving req.user undefined', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(true),
      } as unknown as Reflector;
      const guard = new JwtAuthGuard(reflector);
      const req: Record<string, any> = { cookies: {}, headers: {} };

      expect(guard.canActivate(createMockHttpContext(req))).toBe(true);
      expect(req.user).toBeUndefined();
    });

    it('should throw UnauthorizedException on non-public routes when no token is provided', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const guard = new JwtAuthGuard(reflector);
      const req: Record<string, any> = { cookies: {}, headers: {} };

      expect(() => guard.canActivate(createMockHttpContext(req))).toThrow(
        UnauthorizedException,
      );
    });
  });
});
