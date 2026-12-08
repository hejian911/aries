import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

const AUTH_TCP_ROUTES = {
  HANDLE_DATA: 'handle_data',
  USER_REGISTRATION: 'user_registration',
  LOGIN_USER: 'login_user',
  LOGIN_SELLER: 'login_seller',
  RESET_PASSWORD: 'reset_password',
  REFRESH_TOKEN: 'refresh_token',
  GET_CURRENT_USER: 'get_current_user',
  GET_CURRENT_SELLER: 'get_current_seller',
  CREATE_STRIPE_CONNECT_ACCOUNT_LINK: 'create_stripe_connect_account_link',
} as const;

describe('Auth Microservice (TCP) E2E', () => {
  let client: ClientProxy;

  beforeAll(async () => {
    const host = process.env.HOST ?? '127.0.0.1';
    const port = process.env.PORT ? Number(process.env.PORT) : 6001;
    client = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: { host, port },
    });
    await client.connect();
  });

  afterAll(async () => {
    await client.close();
  });

  it('should handle handle_data message pattern', async () => {
    const payload = { body: { test: true }, query: {} };
    const res = await firstValueFrom(
      client.send({ cmd: AUTH_TCP_ROUTES.HANDLE_DATA }, payload),
    );

    expect(res).toEqual({
      message: 'Auth service is running! handle Data',
      received: payload,
    });
  });

  it('should reject user_registration when required fields are missing', async () => {
    await expect(
      firstValueFrom(
        client.send({ cmd: AUTH_TCP_ROUTES.USER_REGISTRATION }, { body: {} }),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 400,
      message: 'Missing required fields for user type: user',
    });
  });

  it('should reject login_user when credentials are missing', async () => {
    await expect(
      firstValueFrom(
        client.send({ cmd: AUTH_TCP_ROUTES.LOGIN_USER }, { body: {} }),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 400,
      message: 'Please provide all the required fields',
    });
  });

  it('should reject login_seller when credentials are missing', async () => {
    await expect(
      firstValueFrom(
        client.send({ cmd: AUTH_TCP_ROUTES.LOGIN_SELLER }, { body: {} }),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 400,
      message: 'Please provide all the required fields',
    });
  });

  it('should reject reset_password when required fields are missing', async () => {
    await expect(
      firstValueFrom(
        client.send({ cmd: AUTH_TCP_ROUTES.RESET_PASSWORD }, { body: {} }),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 400,
      message: 'Please provide all the required fields',
    });
  });

  it('should reject refresh_token when no token is provided', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: AUTH_TCP_ROUTES.REFRESH_TOKEN },
          { body: {}, cookies: {} },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 401,
      message: 'Unauthorized! Refresh token is required.',
    });
  });

  it('should reject refresh_token when token is invalid', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: AUTH_TCP_ROUTES.REFRESH_TOKEN },
          { body: { refreshToken: 'invalid.jwt.token' } },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 401,
      message: 'Forbidden! Invalid or expired refresh token.',
    });
  });

  it('should reject get_current_user when no access token is provided', async () => {
    await expect(
      firstValueFrom(
        client.send({ cmd: AUTH_TCP_ROUTES.GET_CURRENT_USER }, { cookies: {} }),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 401,
      message: 'Unauthorized! Access token is required.',
    });
  });

  it('should reject get_current_user when access token is invalid', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: AUTH_TCP_ROUTES.GET_CURRENT_USER },
          { token: 'invalid.jwt.token' },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 401,
      message: 'Forbidden! Invalid or expired access token.',
    });
  });

  it('should reject get_current_seller when no access token is provided', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: AUTH_TCP_ROUTES.GET_CURRENT_SELLER },
          { cookies: {} },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 401,
      message: 'Unauthorized! Access token is required.',
    });
  });

  it('should reject create_stripe_connect_account_link when seller identification is missing', async () => {
    await expect(
      firstValueFrom(
        client.send(
          { cmd: AUTH_TCP_ROUTES.CREATE_STRIPE_CONNECT_ACCOUNT_LINK },
          { body: {} },
        ),
      ),
    ).rejects.toMatchObject({
      status: 'error',
      statusCode: 400,
      message:
        'Seller identification (sellerId, userId, or email) is required to create a Stripe Connect account link',
    });
  });
});
