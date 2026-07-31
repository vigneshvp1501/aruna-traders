import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';
import { ApiResponse } from '../utils/ApiResponse';
import { catchAsync } from '../utils/catchAsync';
import { NotFoundError } from '../errors';

export class ProductController {
  constructor(private productService: ProductService) {}

  getProducts = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await this.productService.getProducts(req.query);
    res.status(200).json(ApiResponse.success(result, 'Products retrieved', (req as any).requestId));
  });

  getProductBySlug = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const product = await this.productService.getProductBySlug(req.params.slug as string);
    
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    res.status(200).json(ApiResponse.success(product, 'Product retrieved', (req as any).requestId));
  });
}
