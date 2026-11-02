import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

describe('Auth Microservice (TCP)', () => {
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

  it('should handle_data message pattern', async () => {
    const payload = { body: { test: true }, query: {} };
    const res = await firstValueFrom(client.send({ cmd: 'handle_data' }, payload));

    expect(res).toEqual({
      message: 'Auth service is running! handle Data',
      received: payload,
    });
  });

  it('should handle user_registration message pattern', async () => {
    const payload = {
      body: {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      },
      query: {},
    };
    const res = await firstValueFrom(client.send({ cmd: 'user_registration' }, payload));

    expect(res).toEqual({
      message: 'User registration handled successfully',
      received: payload,
    });
  });
});
