import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  handleData(payload: {
    body: unknown;
    query: unknown;
    cookies?: Record<string, string>;
  }) {
    return {
      message: 'Auth service is running! handle Data',
      received: payload,
    };
  }

  userRegistration(payload: {
    body?: unknown;
    query?: unknown;
    cookies?: Record<string, string>;
    [key: string]: unknown;
  }) {
    return {
      message: 'User registration handled successfully',
      received: payload,
    };
  }
}
