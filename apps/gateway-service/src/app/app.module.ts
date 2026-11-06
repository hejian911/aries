import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppService } from './app.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { DynamicThrottlerGuard } from '../common/dynamic-throttler.guard';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    // 1. Configure the Rate Limiter (from your original Express rateLimit config)
    ThrottlerModule.forRoot([{
      ttl: 15 * 60 * 1000, // 15 minutes
      limit: 100, // Fallback limit
    }]),

    // Register the TCP connection to your microservice on port 6001
    ClientsModule.register([
      {
        name: 'MICROSERVICE_CLIENT',
        transport: Transport.TCP,
        options: {
          host: '127.0.0.1',
          port: 6001,
        },
      },
    ]),
  ],
  controllers: [AppController],



  providers: [
    AppService,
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
