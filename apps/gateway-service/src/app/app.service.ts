// src/app.service.ts
import {
  HttpException,
  Injectable,
  Inject,
  RequestTimeoutException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { timeout, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable()
export class AppService {
  constructor(
    @Inject('MICROSERVICE_CLIENT') private readonly client: ClientProxy,
  ) { }

  forwardData(payload: {
    body: any;
    query: any;
    cookies?: Record<string, string>;
  }) {
    // Returning the observable directly.
    // You can now easily chain RxJS operators for resilience.
    return this.client.send({ cmd: 'handle_data' }, payload).pipe(
      timeout(5000), // Drop request if microservice takes longer than 5 seconds
      catchError((err) => {
        if (err?.statusCode) {
          return throwError(() => new HttpException(err, err.statusCode));
        }
        return throwError(
          () => new RequestTimeoutException('Service unavailable'),
        );
      }),
    );
  }
  userRegistration(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'user_registration' }, payload).pipe(
      timeout(5000),
      catchError((err) => {
        if (err?.statusCode) {
          return throwError(() => new HttpException(err, err.statusCode));
        }
        return throwError(
          () => new RequestTimeoutException('Service unavailable'),
        );
      }),
    );
  }
}
