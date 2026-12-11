import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UTILITY_TCP_ROUTES } from '@aries/contracts';
import {
  UtilityService,
  type UtilityDataPayload,
  type UtilityHealthPayload,
} from './utility.service';

@Controller()
export class UtilityController {
  constructor(private readonly utilityService: UtilityService) {}

  @MessagePattern({ cmd: UTILITY_TCP_ROUTES.HEALTH })
  health(@Payload() payload: UtilityHealthPayload) {
    return this.utilityService.health(payload);
  }

  @MessagePattern({ cmd: UTILITY_TCP_ROUTES.GET_DATA })
  getData(@Payload() payload: UtilityDataPayload) {
    return this.utilityService.getData(payload);
  }
}
