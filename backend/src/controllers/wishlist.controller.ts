import { Response, NextFunction } from 'express';
import { WishlistService } from '../services/wishlist.service';
import { ApiResponse } from '../utils/ApiResponse';
import { AuthRequest } from '../middleware/auth.middleware';
import { catchAsync } from '../utils/catchAsync';
import { AuthorizationError, ValidationError } from '../errors';

export class WishlistController {
  constructor(private wishlistService: WishlistService) {}

  getWishlist = catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    if (!userId) {
      throw new AuthorizationError('Unauthorized');
    }

    const wishlist = await this.wishlistService.getWishlist(userId);
    res.status(200).json(ApiResponse.success(wishlist, 'Wishlist retrieved successfully', (req as any).requestId));
  });

  addItem = catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const { productVariantId } = req.body;

    if (!userId) throw new AuthorizationError('Unauthorized');
    if (!productVariantId) throw new ValidationError('productVariantId is required');

    const wishlist = await this.wishlistService.addItem(userId, productVariantId);
    res.status(200).json(ApiResponse.success(wishlist, 'Item added to wishlist', (req as any).requestId));
  });

  removeItem = catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const { productVariantId } = req.params;

    if (!userId) throw new AuthorizationError('Unauthorized');

    const wishlist = await this.wishlistService.removeItem(userId, productVariantId as string);
    res.status(200).json(ApiResponse.success(wishlist, 'Item removed from wishlist', (req as any).requestId));
  });

  clearWishlist = catchAsync(async (req: AuthRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    if (!userId) throw new AuthorizationError('Unauthorized');

    const wishlist = await this.wishlistService.clearWishlist(userId);
    res.status(200).json(ApiResponse.success(wishlist, 'Wishlist cleared', (req as any).requestId));
  });
}
