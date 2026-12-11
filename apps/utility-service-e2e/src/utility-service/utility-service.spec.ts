import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

const UTILITY_TCP_ROUTES = {
  HEALTH: 'utility_health',
  GET_DATA: 'utility_get_data',
} as const;

describe('Utility Microservice (TCP) E2E', () => {
  let client: ClientProxy;

  beforeAll(async () => {
    const host =
      process.env.UTILITY_SERVICE_HOST ?? process.env.HOST ?? '127.0.0.1';
    const port = Number(
      process.env.UTILITY_SERVICE_PORT ?? process.env.PORT ?? 6003,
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

  it('should respond to utility_health message pattern', async () => {
    const payload = { body: { ping: true }, query: {} };
    const res = await firstValueFrom(
      client.send({ cmd: UTILITY_TCP_ROUTES.HEALTH }, payload),
    );

    expect(res).toEqual({
      status: 'ok',
      service: 'utility-service',
      message: 'Utility service is running!',
      received: payload,
    });
  });

  it('should respond to utility_get_data message pattern', async () => {
    const payload = { body: { key: 'value' }, query: { lang: 'en' } };
    const res = await firstValueFrom(
      client.send({ cmd: UTILITY_TCP_ROUTES.GET_DATA }, payload),
    );

    expect(res).toEqual({
      message: 'Utility service data handled successfully',
      received: payload,
    });
  });
});
