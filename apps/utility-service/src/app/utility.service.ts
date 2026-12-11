import { Injectable } from '@nestjs/common';

export interface UtilityHealthPayload {
  body?: unknown;
  query?: Record<string, unknown>;
}

export interface UtilityDataPayload {
  body?: unknown;
  query?: Record<string, unknown>;
  cookies?: Record<string, string>;
}

@Injectable()
export class UtilityService {
  health(payload?: UtilityHealthPayload) {
    return {
      status: 'ok',
      service: 'utility-service',
      message: 'Utility service is running!',
      ...(payload !== undefined ? { received: payload } : {}),
    };
  }

  getData(payload?: UtilityDataPayload) {
    return {
      message: 'Utility service data handled successfully',
      ...(payload !== undefined ? { received: payload } : {}),
    };
  }
}
