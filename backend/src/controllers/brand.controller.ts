import { Request, Response, NextFunction } from 'express';
import { BrandService } from '../services/brand.service';
import { ApiResponse } from '../utils/ApiResponse';
import { catchAsync } from '../utils/catchAsync';
import { NotFoundError } from '../errors';

export class BrandController {
  constructor(private brandService: BrandService) {}

  getBrands = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await this.brandService.getBrands();
    res.status(200).json(ApiResponse.success(result, 'Brands retrieved', (req as any).requestId));
  });

  getBrandBySlug = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const brand = await this.brandService.getBrandBySlug(req.params.slug as string);
    
    if (!brand) {
      throw new NotFoundError('Brand not found');
    }

    res.status(200).json(ApiResponse.success(brand, 'Brand retrieved', (req as any).requestId));
  });
}
