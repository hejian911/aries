import { Controller, All, Body, Query, Get, Post, Req } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @SkipThrottle()
  @Get('health')
  healthCheck() {
    return { message: 'Gateway API Service is up and running!' };
  }

  @All('data')
  proxyRequest(@Body() body: any, @Query() query: any, @Req() req: { cookies?: Record<string, string> }) {
    // The payload is cleanly constructed without tying to the Express Request object
    const payload = { body, query, cookies: req.cookies };

    // The controller delegates execution to the service
    return this.appService.forwardData(payload);
  }

  @Post('register')
  userRegistration(@Body() body: any, @Query() query: any, @Req() req: { cookies?: Record<string, string> }) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.userRegistration(payload);
  }
}
