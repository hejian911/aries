import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { PRODUCT_TCP_ROUTES } from '@aries/contracts';
import { TcpErrorFilter } from '@aries/error-handler';
import { ProductModule } from './app/product.module';

async function bootstrap() {
  const host = process.env.PRODUCT_SERVICE_HOST || process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PRODUCT_SERVICE_PORT || process.env.PORT) || 6002;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ProductModule,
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

  Logger.log(`🚀 Product Microservice is listening on TCP ${host}:${port}`);
  Logger.log('📋 Registered Product TCP Routes:');
  Object.entries(PRODUCT_TCP_ROUTES).forEach(([key, cmd]) => {
    Logger.log(`   -> { cmd: '${cmd}' } (${key})`);
  });
}

bootstrap();
