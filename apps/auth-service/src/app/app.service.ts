import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {

  handleData(payload: { body: unknown; query: unknown }) {
    return {
      message: 'Auth service is running! handle Data',
      received: payload,
    };
  }
}
