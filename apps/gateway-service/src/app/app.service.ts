import {
  HttpException,
  Injectable,
  Inject,
  RequestTimeoutException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { timeout, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { AUTH_TCP_ROUTES } from '@aries/contracts';

// Auth-service calls can involve outbound SMTP (OTP emails) and Redis round-trips.
// Gmail SMTP has been measured at >5s, so 5s caused intermittent 408s on OTP routes.
const MICROSERVICE_TIMEOUT_MS = 15_000;

@Injectable()
export class AppService {
  constructor(
    @Inject('MICROSERVICE_CLIENT') private readonly client: ClientProxy,
  ) {}

  forwardData(payload: {
    body: any;
    query: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.HANDLE_DATA }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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
    return this.client.send({ cmd: AUTH_TCP_ROUTES.USER_REGISTRATION }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  createUser(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.CREATE_USER }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  createSeller(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.CREATE_SELLER }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  createShop(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
    user?: any;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.CREATE_SHOP }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  createStripeConnectAccountLink(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
    user?: any;
  }) {
    return this.client
      .send(
        { cmd: AUTH_TCP_ROUTES.CREATE_STRIPE_CONNECT_ACCOUNT_LINK },
        payload,
      )
      .pipe(
        timeout(MICROSERVICE_TIMEOUT_MS),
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

  loginUser(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.LOGIN_USER }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  loginSeller(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.LOGIN_SELLER }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  verifyLoginOtp(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.VERIFY_LOGIN_OTP }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  forgotPassword(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.FORGOT_PASSWORD }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  resetPassword(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.RESET_PASSWORD }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  refreshToken(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.REFRESH_TOKEN }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  currentUser(payload: {
    user?: any;
    cookies?: Record<string, string>;
    token?: string;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.GET_CURRENT_USER }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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

  currentSeller(payload: {
    user?: any;
    cookies?: Record<string, string>;
    token?: string;
  }) {
    return this.client.send({ cmd: AUTH_TCP_ROUTES.GET_CURRENT_SELLER }, payload).pipe(
      timeout(MICROSERVICE_TIMEOUT_MS),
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
