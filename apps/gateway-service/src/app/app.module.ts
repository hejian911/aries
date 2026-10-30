import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ThrottlerModule } from '@nestjs/throttler';
import { DynamicThrottlerGuard } from '../common/dynamic-throttler.guard';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 15 * 60 * 1000, // 15 minutes
      limit: 100, // Fallback limit
    }]),
  ],
  controllers: [AppController],
  providers: [AppService,
    /*     // Register AuthGuard FIRST
        {
          provide: APP_GUARD,
          useClass: JwtAuthGuard, 
        }, */
    // Register ThrottlerGuard SECOND so it has access to req.user
    {
      provide: APP_GUARD,
      useClass: DynamicThrottlerGuard,
    },
  ],
})
export class AppModule { }
