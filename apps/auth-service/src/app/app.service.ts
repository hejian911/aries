import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getData(): { message: string } {
    return { message: 'Auth service is running!' };
  }

  handleData(payload: { body: unknown; query: unknown }) {
    return {
      message: 'Auth service is running!',
      received: payload,
    };
  }
}
