/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
import { writeFileSync } from 'fs';
import { join } from 'path';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

async function bootstrap() {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    new NodeAdapter({ trustProxy: true }),
    { bodyParser: false },
  );

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  const port = process.env.PORT || 8080;

  app.enableCors({
    origin: true,
    allowedHeaders: ['Authorization', 'Content-Type', 'Accept'],
    credentials: true,
  });
  app.use(morgan('dev'));
  app.use(bodyParser.json({ limit: '100mb' }));
  app.use(bodyParser.urlencoded({ limit: '100mb', extended: true }));
  app.use(cookieParser());

  // Setup Swagger Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Aries API Gateway')
    .setDescription(
      'HTTP Gateway routing public API requests to background TCP microservices (auth-service, etc.)',
    )
    .setVersion('1.0')
    .addServer(`http://localhost:${port}`)
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  writeFileSync(
    join(process.cwd(), 'apps/gateway-service/swagger-output.json'),
    JSON.stringify(document, null, 2),
  );
  SwaggerModule.setup('api-docs', app, document, {
    useGlobalPrefix: true,
  });

  await app.listen(port);
  // Set when Nx waits for this server to be ready
  if (process.env.NX_READY_SIGNAL_SOCKET) {
    try {
      // Function keeps TypeScript and bundlers from rewriting or bundling the import
      const load = new Function('s', 'return import(s)') as (
        s: string,
      ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
      (await load('@nx/js/ready-signal')).emitReadySignal(app.getHttpServer());
    } catch {
      // @nx/js isn't installed
    }
  }
  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`,
  );
  Logger.log(
    `📖 Swagger documentation available at: http://localhost:${port}/${globalPrefix}/api-docs`,
  );
}

bootstrap();
