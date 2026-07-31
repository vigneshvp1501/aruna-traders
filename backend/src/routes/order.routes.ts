import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { OrderService } from '../services/order.service';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { CreateOrderRequestSchema } from '../dto/order/order.request.dto';

const router = Router();

// DI Wiring
const orderService = new OrderService();
const orderController = new OrderController(orderService);

// Create order (Customer or Admin)
router.post('/', authenticate, validateRequest({ body: CreateOrderRequestSchema }), orderController.createOrder);

// Get my orders (Customer) or all orders (Admin)
router.get('/', authenticate, orderController.getOrders);

// Get single order
router.get('/:id', authenticate, orderController.getOrderById);

// Update order status (Admin only)
router.patch('/:id/status', authenticate, requireRole(['admin', 'super_admin', 'warehouse', 'sales']), orderController.updateOrderStatus);

// Delete order (Customer/Admin, for cancelled/completed orders)
router.delete('/:id', authenticate, orderController.deleteOrder);

export default router;
