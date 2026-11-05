import { Controller, All, Body, Query, Get, Post, Req } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { AppService } from './app.service';
import { RegisterUserDto } from '../dto/register.dto';

@ApiTags('Gateway')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @SkipThrottle()
  @Get('health')
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns the health status of the Gateway API Service.',
  })
  @ApiResponse({
    status: 200,
    description: 'Gateway service is healthy.',
    schema: {
      example: { message: 'Gateway API Service is up and running!' },
    },
  })
  healthCheck() {
    return { message: 'Gateway API Service is up and running!' };
  }

  @All('data')
  @ApiOperation({
    summary: 'Proxy generic data request',
    description: 'Forwards arbitrary request payload to microservices via TCP.',
  })
  proxyRequest(
    @Body() body: any,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> }
  ) {
    // The payload is cleanly constructed without tying to the Express Request object
    const payload = { body, query, cookies: req.cookies };

    // The controller delegates execution to the service
    return this.appService.forwardData(payload);
  }

  @Post('register')
  @ApiOperation({
    summary: 'User Registration',
    description:
      'Registers a new user and sends an activation OTP. Validated and processed by auth-service over TCP.',
  })
  @ApiBody({ type: RegisterUserDto })
  @ApiResponse({
    status: 201,
    description: 'User registration initiated successfully.',
    schema: {
      example: {
        message: 'User registration handled successfully',
        received: {
          body: {
            name: 'John Doe',
            email: 'john.doe@example.com',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error, user already exists, or OTP restriction active.',
    schema: {
      example: {
        status: 'error',
        statusCode: 400,
        message: 'User already exists with this email!',
      },
    },
  })
  userRegistration(
    @Body() body: RegisterUserDto,
    @Query() query: any,
    @Req() req: { cookies?: Record<string, string> }
  ) {
    const payload = { body, query, cookies: req.cookies };
    return this.appService.userRegistration(payload);
  }
}
