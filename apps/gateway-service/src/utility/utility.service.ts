import {
  HttpException,
  Inject,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { throwError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { UTILITY_TCP_ROUTES } from '@aries/contracts';

const UTILITY_SERVICE_TIMEOUT_MS = 15_000;

@Injectable()
export class UtilityService {
  constructor(
    @Inject('UTILITY_SERVICE_CLIENT')
    private readonly utilityClient: ClientProxy,
  ) {}

  private send<TResponse = unknown>(cmd: string, payload: unknown) {
    return this.utilityClient.send<TResponse>({ cmd }, payload).pipe(
      timeout(UTILITY_SERVICE_TIMEOUT_MS),
      catchError((err) => {
        if (err?.statusCode) {
          return throwError(() => new HttpException(err, err.statusCode));
        }
        return throwError(
          () => new RequestTimeoutException('Utility service unavailable'),
        );
      }),
    );
  }

  health(payload: { query?: Record<string, unknown> }) {
    return this.send(UTILITY_TCP_ROUTES.HEALTH, payload);
  }

  getData(payload: {
    body?: unknown;
    query?: Record<string, unknown>;
    cookies?: Record<string, string>;
  }) {
    return this.send(UTILITY_TCP_ROUTES.GET_DATA, payload);
  }
}
