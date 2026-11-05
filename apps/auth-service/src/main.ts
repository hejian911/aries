/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { BusinessModule } from './app/auth.module';
import { TcpErrorFilter } from '@aries/error-handler';

async function bootstrap() {
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT) || 6001;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    BusinessModule,
    {
      transport: Transport.TCP,
      options: {
        host,
        port,
      },
    },
  );
  app.useGlobalFilters(new TcpErrorFilter());
  await app.listen();

  Logger.log(
    `🚀 Auth Microservice is listening on TCP ${host}:${port}`,
  );
}

bootstrap();
