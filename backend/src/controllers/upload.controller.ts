import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { ValidationError } from '../errors/ValidationError';
import { ApiResponse } from '../utils/ApiResponse';
import { catchAsync } from '../utils/catchAsync';

export class UploadController {
  uploadProductImage = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      throw new ValidationError('No file uploaded');
    }

    const imageUrl = `/uploads/products/${req.file.filename}`;

    res.status(200).json(ApiResponse.success({ imageUrl }, 'Image uploaded successfully', (req as any).requestId));
  });
}
