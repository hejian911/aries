import { Injectable } from '@nestjs/common';
import { AuthError, NotFoundError, ValidationError } from '@aries/error-handler';

export interface ProductHealthPayload {
  body?: unknown;
  query?: Record<string, unknown>;
}

export interface ProductListPayload {
  query?: Record<string, unknown>;
}

export interface ProductIdPayload {
  id?: string;
}

export interface ProductUserContext {
  id?: string;
  role?: string;
  sellerId?: string;
}

export interface CreateProductInput {
  title?: string;
  category?: string;
  regularPrice?: number | string;
  salePrice?: number | string;
  stock?: number | string;
  shortDescription?: string;
  detailedDescription?: string;
  brand?: string;
  sku?: string;
}

export interface ProductCreatePayload {
  body?: CreateProductInput;
  user?: ProductUserContext;
}

export interface ProductUpdatePayload {
  id?: string;
  body?: Partial<CreateProductInput>;
  user?: ProductUserContext;
}

export interface ProductDeletePayload {
  id?: string;
  user?: ProductUserContext;
}

@Injectable()
export class ProductService {
  health(payload?: ProductHealthPayload) {
    return {
      status: 'ok',
      service: 'product-service',
      message: 'Product service is running!',
      ...(payload !== undefined ? { received: payload } : {}),
    };
  }

  getProducts(payload?: ProductListPayload) {
    return {
      message: 'Products fetched successfully',
      products: [],
      query: payload?.query ?? {},
    };
  }

  getProductById(payload?: ProductIdPayload) {
    const id = payload?.id?.trim();
    if (!id) {
      throw new ValidationError('Product ID is required');
    }
    throw new NotFoundError(`Product not found: ${id}`);
  }

  createProduct(payload?: ProductCreatePayload) {
    const userId = payload?.user?.id;
    if (!userId) {
      throw new AuthError('Authentication required to create a product');
    }

    const body = payload?.body ?? {};
    const title = body.title?.trim();
    const category = body.category?.trim();
    const regularPrice = Number(body.regularPrice);
    const stock = Number(body.stock);

    if (!title || !category || Number.isNaN(regularPrice) || regularPrice <= 0) {
      throw new ValidationError(
        'Missing or invalid required product fields (title, category, regularPrice)',
      );
    }

    if (Number.isNaN(stock) || stock < 0) {
      throw new ValidationError('Stock must be a non-negative number');
    }

    return {
      message: 'Product validated successfully',
      product: {
        title,
        category,
        regularPrice,
        stock,
        sellerUserId: userId,
        ...(body.salePrice !== undefined ? { salePrice: Number(body.salePrice) } : {}),
        ...(body.brand ? { brand: body.brand.trim() } : {}),
        ...(body.sku ? { sku: body.sku.trim() } : {}),
      },
    };
  }

  updateProduct(payload?: ProductUpdatePayload) {
    if (!payload?.user?.id) {
      throw new AuthError('Authentication required to update a product');
    }

    const id = payload?.id?.trim();
    if (!id) {
      throw new ValidationError('Product ID is required');
    }

    throw new NotFoundError(`Product not found: ${id}`);
  }

  deleteProduct(payload?: ProductDeletePayload) {
    if (!payload?.user?.id) {
      throw new AuthError('Authentication required to delete a product');
    }

    const id = payload?.id?.trim();
    if (!id) {
      throw new ValidationError('Product ID is required');
    }

    throw new NotFoundError(`Product not found: ${id}`);
  }
}
