import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, RequestTimeoutException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { UTILITY_TCP_ROUTES } from '@aries/contracts';
import { UtilityService } from './utility.service';

describe('UtilityService', () => {
  let service: UtilityService;
  const mockUtilityClient = {
    send: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UtilityService,
        {
          provide: 'UTILITY_SERVICE_CLIENT',
          useValue: mockUtilityClient,
        },
      ],
    }).compile();

    service = module.get<UtilityService>(UtilityService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send utility_health command', (done) => {
    const expected = { status: 'ok', service: 'utility-service' };
    mockUtilityClient.send.mockReturnValue(of(expected));

    service.health({ query: {} }).subscribe({
      next: (res) => {
        expect(res).toEqual(expected);
        expect(mockUtilityClient.send).toHaveBeenCalledWith(
          { cmd: UTILITY_TCP_ROUTES.HEALTH },
          { query: {} },
        );
        done();
      },
    });
  });

  it('should send utility_get_data command', (done) => {
    const payload = { body: { ping: true }, query: {}, cookies: {} };
    const expected = {
      message: 'Utility service data handled successfully',
      received: payload,
    };
    mockUtilityClient.send.mockReturnValue(of(expected));

    service.getData(payload).subscribe({
      next: (res) => {
        expect(res).toEqual(expected);
        expect(mockUtilityClient.send).toHaveBeenCalledWith(
          { cmd: UTILITY_TCP_ROUTES.GET_DATA },
          payload,
        );
        done();
      },
    });
  });

  it('should forward structured TCP error as HttpException', (done) => {
    const tcpError = {
      status: 'error',
      statusCode: 400,
      message: 'Invalid utility request',
    };
    mockUtilityClient.send.mockReturnValue(throwError(() => tcpError));

    service.getData({ body: {} }).subscribe({
      error: (err) => {
        expect(err).toBeInstanceOf(HttpException);
        expect(err.getStatus()).toBe(400);
        expect(err.getResponse()).toEqual(tcpError);
        done();
      },
    });
  });

  it('should throw RequestTimeoutException when utility-service is unavailable', (done) => {
    mockUtilityClient.send.mockReturnValue(
      throwError(() => new Error('ECONNREFUSED')),
    );

    service.health({ query: {} }).subscribe({
      error: (err) => {
        expect(err).toBeInstanceOf(RequestTimeoutException);
        expect(err.message).toBe('Utility service unavailable');
        done();
      },
    });
  });
});
