import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/ApiResponse';
import { CartService } from '../services/cart.service';
import { catchAsync } from '../utils/catchAsync';
import { ValidationError } from '../errors';

export class CartController {
  constructor(private cartService: CartService) {}

  getCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.id;
    const cart = await this.cartService.getCart(userId);
    res.json(ApiResponse.success(cart, 'Cart retrieved successfully', (req as any).requestId));
  });

  addToCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.id;
    const { variantId, quantity } = req.body;

    if (!variantId || typeof quantity !== 'number' || quantity <= 0) {
      throw new ValidationError('Invalid variantId or quantity');
    }

    try {
      const cart = await this.cartService.addToCart(userId, variantId, quantity);
      res.json(ApiResponse.success(cart, 'Item added to cart', (req as any).requestId));
    } catch (error: any) {
      if (error.message.includes('Insufficient stock')) {
        throw new ValidationError(error.message);
      }
      throw error;
    }
  });

  updateQuantity = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.id;
    const variantId = req.params.variantId as string;
    const { quantity } = req.body;

    if (typeof quantity !== 'number') {
      throw new ValidationError('Invalid quantity');
    }

    try {
      const cart = await this.cartService.updateQuantity(userId, variantId, quantity);
      res.json(ApiResponse.success(cart, 'Cart updated', (req as any).requestId));
    } catch (error: any) {
      if (error.message.includes('Insufficient stock')) {
        throw new ValidationError(error.message);
      }
      throw error;
    }
  });

  removeFromCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.id;
    const variantId = req.params.variantId as string;

    const cart = await this.cartService.removeFromCart(userId, variantId);
    res.json(ApiResponse.success(cart, 'Item removed from cart', (req as any).requestId));
  });

  clearCart = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.id;
    const cart = await this.cartService.clearCart(userId);
    res.json(ApiResponse.success(cart, 'Cart cleared', (req as any).requestId));
  });
}
