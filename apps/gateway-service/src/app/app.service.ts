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
  ) {}

  forwardData(payload: {
    body: any;
    query: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'handle_data' }, payload).pipe(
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

  createUser(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'create_user' }, payload).pipe(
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

  createSeller(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'create_seller' }, payload).pipe(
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

  loginUser(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'login_user' }, payload).pipe(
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

  verifyLoginOtp(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'verify_login_otp' }, payload).pipe(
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

  forgotPassword(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'forgot_password' }, payload).pipe(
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

  resetPassword(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'reset_password' }, payload).pipe(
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

  refreshToken(payload: {
    body: any;
    query?: any;
    cookies?: Record<string, string>;
  }) {
    return this.client.send({ cmd: 'refresh_token' }, payload).pipe(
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

  currentUser(payload: {
    user?: any;
    cookies?: Record<string, string>;
    token?: string;
  }) {
    return this.client.send({ cmd: 'get_current_user' }, payload).pipe(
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
