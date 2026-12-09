import { Test, TestingModule } from '@nestjs/testing';
import { AuthError, NotFoundError, ValidationError } from '@aries/error-handler';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProductService],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  it('should return health status', () => {
    const payload = { query: { ping: '1' } };
    expect(service.health(payload)).toEqual({
      status: 'ok',
      service: 'product-service',
      message: 'Product service is running!',
      received: payload,
    });
  });

  it('should return an empty product list with query metadata', () => {
    expect(service.getProducts({ query: { category: 'electronics' } })).toEqual({
      message: 'Products fetched successfully',
      products: [],
      query: { category: 'electronics' },
    });
  });

  it('should reject getProductById when id is missing', () => {
    expect(() => service.getProductById({})).toThrow(ValidationError);
  });

  it('should throw NotFoundError for unknown product id', () => {
    expect(() => service.getProductById({ id: 'missing-id' })).toThrow(
      NotFoundError,
    );
  });

  it('should reject createProduct when unauthenticated', () => {
    expect(() =>
      service.createProduct({
        body: { title: 'Widget', category: 'Tech', regularPrice: 20, stock: 5 },
      }),
    ).toThrow(AuthError);
  });

  it('should reject createProduct when required fields are invalid', () => {
    expect(() =>
      service.createProduct({
        user: { id: 'seller-1' },
        body: { title: '', category: 'Tech', regularPrice: 0, stock: 5 },
      }),
    ).toThrow(ValidationError);
  });

  it('should validate and return normalized product payload on createProduct', () => {
    const result = service.createProduct({
      user: { id: 'seller-1' },
      body: {
        title: ' Wireless Mouse ',
        category: ' Electronics ',
        regularPrice: 49.99,
        stock: 10,
      },
    });

    expect(result).toEqual({
      message: 'Product validated successfully',
      product: {
        title: 'Wireless Mouse',
        category: 'Electronics',
        regularPrice: 49.99,
        stock: 10,
        sellerUserId: 'seller-1',
      },
    });
  });

  it('should reject updateProduct and deleteProduct when unauthenticated or missing id', () => {
    expect(() => service.updateProduct({ id: 'p-1', body: {} })).toThrow(
      AuthError,
    );
    expect(() =>
      service.updateProduct({ user: { id: 'seller-1' }, body: {} }),
    ).toThrow(ValidationError);
    expect(() => service.deleteProduct({ id: 'p-1' })).toThrow(AuthError);
    expect(() =>
      service.deleteProduct({ user: { id: 'seller-1' } }),
    ).toThrow(ValidationError);
  });
});
