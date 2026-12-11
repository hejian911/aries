import 'dotenv/config';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { UTILITY_TCP_ROUTES } from '@aries/contracts';
import { TcpErrorFilter } from '@aries/error-handler';
import { UtilityModule } from './app/utility.module';

async function bootstrap() {
  const host =
    process.env.UTILITY_SERVICE_HOST || process.env.HOST || '127.0.0.1';
  const port =
    Number(process.env.UTILITY_SERVICE_PORT || process.env.PORT) || 6003;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    UtilityModule,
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

  Logger.log(`🚀 Utility Microservice is listening on TCP ${host}:${port}`);
  Logger.log('📋 Registered Utility TCP Routes:');
  Object.entries(UTILITY_TCP_ROUTES).forEach(([key, cmd]) => {
    Logger.log(`   -> { cmd: '${cmd}' } (${key})`);
  });
}

bootstrap();
