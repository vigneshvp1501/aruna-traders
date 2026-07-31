import { Request, Response, NextFunction } from 'express';
import { CategoryService } from '../services/category.service';
import { ApiResponse } from '../utils/ApiResponse';
import { catchAsync } from '../utils/catchAsync';
import { NotFoundError } from '../errors';

export class CategoryController {
  constructor(private categoryService: CategoryService) {}

  getCategories = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await this.categoryService.getCategories();
    res.status(200).json(ApiResponse.success(result, 'Categories retrieved', (req as any).requestId));
  });

  getCategoryBySlug = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const category = await this.categoryService.getCategoryBySlug(req.params.slug as string);
    
    if (!category) {
      throw new NotFoundError('Category not found');
    }

    res.status(200).json(ApiResponse.success(category, 'Category retrieved', (req as any).requestId));
  });
}
