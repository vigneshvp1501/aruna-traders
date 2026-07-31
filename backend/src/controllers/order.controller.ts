import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order.service';
import { ApiResponse } from '../utils/ApiResponse';
import { catchAsync } from '../utils/catchAsync';
import { AuthorizationError, NotFoundError } from '../errors';

export class OrderController {
  constructor(private orderService: OrderService) {}

  createOrder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user?.id;
    if (!userId) {
      throw new AuthorizationError('Unauthorized');
    }

    const order = await this.orderService.createOrder(userId, req.body);
    res.status(201).json(ApiResponse.success(order, 'Order created successfully', (req as any).requestId));
  });

  updateOrderStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id as string;
    const { status, remarks } = req.body;
    const userId = (req as any).user?.id;

    const order = await this.orderService.updateOrderStatus(id, status, userId, remarks);
    res.json(ApiResponse.success(order, 'Order status updated', (req as any).requestId));
  });

  getOrders = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).user?.role;
    const userId = (req as any).user?.id;
    
    const query: any = { ...req.query };
    
    // If customer, only fetch their own orders
    if (role === 'customer') {
      query.user_id = userId;
    }

    const orders = await this.orderService.getOrders(query);
    res.json(ApiResponse.success(orders, 'Orders retrieved', (req as any).requestId));
  });

  getOrderById = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id as string;
    const role = (req as any).user?.role;
    const userId = (req as any).user?.id;

    const order = await this.orderService.getOrderById(id);
    
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    // Ensure customer can only view their own order
    if (role === 'customer' && order.user_id !== userId) {
      throw new AuthorizationError('Forbidden');
    }

    res.json(ApiResponse.success(order, 'Order retrieved', (req as any).requestId));
  });

  deleteOrder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id as string;
    const role = (req as any).user?.role;
    const userId = (req as any).user?.id;

    const order = await this.orderService.getOrderById(id);
    
    if (!order) {
      throw new NotFoundError('Order not found');
    }

    // Ensure customer can only delete their own order
    if (role === 'customer' && order.user_id !== userId) {
      throw new AuthorizationError('Forbidden');
    }
    
    // Allow delete only if cancelled or completed
    if (order.status !== 'CANCELLED' && order.status !== 'COMPLETED') {
      throw new AuthorizationError('Can only delete cancelled or completed orders');
    }

    await this.orderService.deleteOrder(id);
    res.json(ApiResponse.success(null, 'Order deleted successfully', (req as any).requestId));
  });
}
