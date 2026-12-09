import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

const PRODUCT_TCP_ROUTES = {
  HEALTH: 'product_health',
  GET_PRODUCTS: 'get_products',
  GET_PRODUCT_BY_ID: 'get_product_by_id',
  CREATE_PRODUCT: 'create_product',
  UPDATE_PRODUCT: 'update_product',
  DELETE_PRODUCT: 'delete_product',
} as const;

describe('Product Microservice (TCP) E2E', () => {
  let client: ClientProxy;

  beforeAll(async () => {
    const host =
      process.env.PRODUCT_SERVICE_HOST ?? process.env.HOST ?? '127.0.0.1';
    const port = Number(
      process.env.PRODUCT_SERVICE_PORT ?? process.env.PORT ?? 6002,
    );
    client = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: { host, port },
    });
    await client.connect();
  });

  afterAll(async () => {
    await client.close();
  });

  it('should respond to product_health message pattern', async () => {
    const payload = { body: { ping: true }, query: {} };
    const res = await firstValueFrom(
      client.send({ cmd: PRODUCT_TCP_ROUTES.HEALTH }, payload),
    );

    expect(res).toEqual({
      status: 'ok',
      service: 'product-service',
      message: 'Product service is running!',
      received: payload,
    });
  });

  it('should respond to get_products message pattern', async () => {
    const res = await firstValueFrom(
      client.send(
        { cmd: PRODUCT_TCP_ROUTES.GET_PRODUCTS },
        { query: { category: 'electronics' } },
      ),
    );

    expect(res).toEqual({
      message: 'Products fetched successfully',
      products: [],
      query: { category: 'electronics' },
    });
  });

  it('should return structured ValidationError when get_product_by_id id is missing', async () => {
    await expect(
      firstValueFrom(
        client.send({ cmd: PRODUCT_TCP_ROUTES.GET_PRODUCT_BY_ID }, {}),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 400,
      message: 'Product ID is required',
    });
  });

  it('should return structured NotFoundError for unknown product id', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: PRODUCT_TCP_ROUTES.GET_PRODUCT_BY_ID },
          { id: 'nonexistent-id' },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 404,
      message: 'Product not found: nonexistent-id',
    });
  });

  it('should reject unauthenticated create_product with AuthError', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: PRODUCT_TCP_ROUTES.CREATE_PRODUCT },
          {
            body: {
              title: 'Laptop',
              category: 'Electronics',
              regularPrice: 1200,
              stock: 5,
            },
          },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 401,
      message: 'Authentication required to create a product',
    });
  });

  it('should validate and accept authenticated create_product payload', async () => {
    const res = await firstValueFrom(
      client.send(
        { cmd: PRODUCT_TCP_ROUTES.CREATE_PRODUCT },
        {
          user: { id: 'seller-123' },
          body: {
            title: 'Mechanical Keyboard',
            category: 'Electronics',
            regularPrice: 149.99,
            stock: 15,
          },
        },
      ),
    );

    expect(res).toEqual({
      message: 'Product validated successfully',
      product: {
        title: 'Mechanical Keyboard',
        category: 'Electronics',
        regularPrice: 149.99,
        stock: 15,
        sellerUserId: 'seller-123',
      },
    });
  });
});
