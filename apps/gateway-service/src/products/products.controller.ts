import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/public.decorator';
import { ProductsService } from './products.service';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @SkipThrottle()
  @Get('health')
  @ApiOperation({
    summary: 'Product service health check',
    description: 'Proxies a TCP health check to product-service.',
  })
  health(@Query() query: Record<string, unknown>) {
    return this.productsService.health({ query });
  }

  @Public()
  @Get()
  @ApiOperation({
    summary: 'List products',
    description: 'Fetches products from product-service.',
  })
  getProducts(@Query() query: Record<string, unknown>) {
    return this.productsService.getProducts({ query });
  }

  @Public()
  @Get(':id')
  @ApiOperation({
    summary: 'Get product by ID',
    description: 'Fetches a single product by ID from product-service.',
  })
  getProductById(@Param('id') id: string) {
    return this.productsService.getProductById({ id });
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create product',
    description: 'Creates a product via product-service (requires authentication).',
  })
  createProduct(
    @Body() body: Record<string, unknown>,
    @Req() req: { user?: Record<string, unknown> },
  ) {
    return this.productsService.createProduct({ body, user: req.user });
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update product',
    description: 'Updates a product via product-service (requires authentication).',
  })
  updateProduct(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @Req() req: { user?: Record<string, unknown> },
  ) {
    return this.productsService.updateProduct({ id, body, user: req.user });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Delete product',
    description: 'Deletes a product via product-service (requires authentication).',
  })
  deleteProduct(
    @Param('id') id: string,
    @Req() req: { user?: Record<string, unknown> },
  ) {
    return this.productsService.deleteProduct({ id, user: req.user });
  }
}
