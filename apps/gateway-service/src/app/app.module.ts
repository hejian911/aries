import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppService } from './app.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { DynamicThrottlerGuard } from '../common/dynamic-throttler.guard';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { ProductsController } from '../products/products.controller';
import { ProductsService } from '../products/products.service';
import { UtilityController } from '../utility/utility.controller';
import { UtilityService } from '../utility/utility.service';

@Module({
  imports: [
    // 1. Configure the Rate Limiter (from your original Express rateLimit config)
    ThrottlerModule.forRoot([{
      ttl: 15 * 60 * 1000, // 15 minutes
      limit: 100, // Fallback limit
    }]),

    // Register TCP connections to background microservices
    ClientsModule.register([
      {
        name: 'MICROSERVICE_CLIENT',
        transport: Transport.TCP,
        options: {
          host: process.env.AUTH_SERVICE_HOST || '127.0.0.1',
          port: Number(process.env.AUTH_SERVICE_PORT) || 6001,
        },
      },
      {
        name: 'PRODUCT_SERVICE_CLIENT',
        transport: Transport.TCP,
        options: {
          host: process.env.PRODUCT_SERVICE_HOST || '127.0.0.1',
          port: Number(process.env.PRODUCT_SERVICE_PORT) || 6002,
        },
      },
      {
        name: 'UTILITY_SERVICE_CLIENT',
        transport: Transport.TCP,
        options: {
          host: process.env.UTILITY_SERVICE_HOST || '127.0.0.1',
          port: Number(process.env.UTILITY_SERVICE_PORT) || 6003,
        },
      },
    ]),
  ],
  controllers: [AppController, ProductsController, UtilityController],

  providers: [
    AppService,
    ProductsService,
    UtilityService,
    // Register AuthGuard FIRST
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Register ThrottlerGuard SECOND so it has access to req.user
    {
      provide: APP_GUARD,
      useClass: DynamicThrottlerGuard,
    },
  ],
})
export class AppModule { }
