import { Test, TestingModule } from '@nestjs/testing';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

describe('ProductController', () => {
  let controller: ProductController;
  let service: ProductService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [ProductService],
    }).compile();

    controller = module.get<ProductController>(ProductController);
    service = module.get<ProductService>(ProductService);
  });

  it('should delegate health to ProductService', () => {
    const spy = jest.spyOn(service, 'health');
    const payload = { body: { ping: true } };
    const result = controller.health(payload);

    expect(spy).toHaveBeenCalledWith(payload);
    expect(result).toMatchObject({
      status: 'ok',
      service: 'product-service',
      message: 'Product service is running!',
    });
  });

  it('should delegate getProducts to ProductService', () => {
    const spy = jest.spyOn(service, 'getProducts');
    const result = controller.getProducts({ query: { page: '1' } });

    expect(spy).toHaveBeenCalledWith({ query: { page: '1' } });
    expect(result.products).toEqual([]);
  });

  it('should delegate createProduct to ProductService', () => {
    const payload = {
      user: { id: 'seller-1' },
      body: {
        title: 'Keyboard',
        category: 'Accessories',
        regularPrice: 99,
        stock: 3,
      },
    };
    const result = controller.createProduct(payload);

    expect(result.product.title).toBe('Keyboard');
  });
});
