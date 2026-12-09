import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, RequestTimeoutException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { PRODUCT_TCP_ROUTES } from '@aries/contracts';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;
  const mockProductClient = {
    send: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: 'PRODUCT_SERVICE_CLIENT',
          useValue: mockProductClient,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should send product_health command', (done) => {
    const expected = { status: 'ok', service: 'product-service' };
    mockProductClient.send.mockReturnValue(of(expected));

    service.health({ query: {} }).subscribe({
      next: (res) => {
        expect(res).toEqual(expected);
        expect(mockProductClient.send).toHaveBeenCalledWith(
          { cmd: PRODUCT_TCP_ROUTES.HEALTH },
          { query: {} },
        );
        done();
      },
    });
  });

  it('should forward structured TCP error as HttpException', (done) => {
    const tcpError = {
      status: 'error',
      statusCode: 404,
      message: 'Product not found',
    };
    mockProductClient.send.mockReturnValue(throwError(() => tcpError));

    service.getProductById({ id: 'missing' }).subscribe({
      error: (err) => {
        expect(err).toBeInstanceOf(HttpException);
        expect(err.getStatus()).toBe(404);
        expect(err.getResponse()).toEqual(tcpError);
        done();
      },
    });
  });

  it('should throw RequestTimeoutException when product-service is unavailable', (done) => {
    mockProductClient.send.mockReturnValue(
      throwError(() => new Error('ECONNREFUSED')),
    );

    service.getProducts({ query: {} }).subscribe({
      error: (err) => {
        expect(err).toBeInstanceOf(RequestTimeoutException);
        expect(err.message).toBe('Product service unavailable');
        done();
      },
    });
  });
});
