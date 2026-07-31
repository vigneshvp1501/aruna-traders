import { Router } from 'express';
import { CartController } from '../controllers/cart.controller';
import { CartService } from '../services/cart.service';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const cartService = new CartService();
const cartController = new CartController(cartService);

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', cartController.addToCart);
router.put('/items/:variantId', cartController.updateQuantity);
router.delete('/items/:variantId', cartController.removeFromCart);
router.delete('/', cartController.clearCart);

export default router;
