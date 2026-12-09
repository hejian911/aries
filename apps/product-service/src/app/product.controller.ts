import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PRODUCT_TCP_ROUTES } from '@aries/contracts';
import {
  ProductService,
  type ProductCreatePayload,
  type ProductDeletePayload,
  type ProductHealthPayload,
  type ProductIdPayload,
  type ProductListPayload,
  type ProductUpdatePayload,
} from './product.service';

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @MessagePattern({ cmd: PRODUCT_TCP_ROUTES.HEALTH })
  health(@Payload() payload: ProductHealthPayload) {
    return this.productService.health(payload);
  }

  @MessagePattern({ cmd: PRODUCT_TCP_ROUTES.GET_PRODUCTS })
  getProducts(@Payload() payload: ProductListPayload) {
    return this.productService.getProducts(payload);
  }

  @MessagePattern({ cmd: PRODUCT_TCP_ROUTES.GET_PRODUCT_BY_ID })
  getProductById(@Payload() payload: ProductIdPayload) {
    return this.productService.getProductById(payload);
  }

  @MessagePattern({ cmd: PRODUCT_TCP_ROUTES.CREATE_PRODUCT })
  createProduct(@Payload() payload: ProductCreatePayload) {
    return this.productService.createProduct(payload);
  }

  @MessagePattern({ cmd: PRODUCT_TCP_ROUTES.UPDATE_PRODUCT })
  updateProduct(@Payload() payload: ProductUpdatePayload) {
    return this.productService.updateProduct(payload);
  }

  @MessagePattern({ cmd: PRODUCT_TCP_ROUTES.DELETE_PRODUCT })
  deleteProduct(@Payload() payload: ProductDeletePayload) {
    return this.productService.deleteProduct(payload);
  }
}
