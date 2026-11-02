import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @MessagePattern({ cmd: 'handle_data' })
  handleData(@Payload() payload: { body: unknown; query: unknown; cookies?: Record<string, string> }) {
    return this.appService.handleData(payload);
  }
}
