import {
  HttpException,
  Inject,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import type { ClientProxy } from '@nestjs/microservices';
import { throwError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { PRODUCT_TCP_ROUTES } from '@aries/contracts';

const PRODUCT_SERVICE_TIMEOUT_MS = 15_000;

@Injectable()
export class ProductsService {
  constructor(
    @Inject('PRODUCT_SERVICE_CLIENT')
    private readonly productClient: ClientProxy,
  ) {}

  private send<TResponse = unknown>(cmd: string, payload: unknown) {
    return this.productClient.send<TResponse>({ cmd }, payload).pipe(
      timeout(PRODUCT_SERVICE_TIMEOUT_MS),
      catchError((err) => {
        if (err?.statusCode) {
          return throwError(() => new HttpException(err, err.statusCode));
        }
        return throwError(
          () => new RequestTimeoutException('Product service unavailable'),
        );
      }),
    );
  }

  health(payload: { query?: Record<string, unknown> }) {
    return this.send(PRODUCT_TCP_ROUTES.HEALTH, payload);
  }

  getProducts(payload: { query?: Record<string, unknown> }) {
    return this.send(PRODUCT_TCP_ROUTES.GET_PRODUCTS, payload);
  }

  getProductById(payload: { id: string }) {
    return this.send(PRODUCT_TCP_ROUTES.GET_PRODUCT_BY_ID, payload);
  }

  createProduct(payload: {
    body: Record<string, unknown>;
    user?: Record<string, unknown>;
  }) {
    return this.send(PRODUCT_TCP_ROUTES.CREATE_PRODUCT, payload);
  }

  updateProduct(payload: {
    id: string;
    body: Record<string, unknown>;
    user?: Record<string, unknown>;
  }) {
    return this.send(PRODUCT_TCP_ROUTES.UPDATE_PRODUCT, payload);
  }

  deleteProduct(payload: { id: string; user?: Record<string, unknown> }) {
    return this.send(PRODUCT_TCP_ROUTES.DELETE_PRODUCT, payload);
  }
}
