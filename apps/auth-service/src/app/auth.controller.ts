import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service';
import { validationRegistrationData } from '../utils/auth.helper';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @MessagePattern({ cmd: 'handle_data' })
  handleData(@Payload() payload: { body: unknown; query: unknown; cookies?: Record<string, string> }) {
    return this.appService.handleData(payload);
  }

  @MessagePattern({ cmd: 'user_registration' })
  userRegistration(@Payload() payload: { body?: unknown; query?: unknown; cookies?: Record<string, string>; [key: string]: unknown }) {
    validationRegistrationData(payload?.body ?? payload, 'user');
    return this.appService.userRegistration(payload);
  }
}
