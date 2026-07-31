import { Router } from 'express';
import { WishlistController } from '../controllers/wishlist.controller';
import { WishlistService } from '../services/wishlist.service';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const wishlistService = new WishlistService();
const wishlistController = new WishlistController(wishlistService);

router.use(authenticate);

router.get('/', wishlistController.getWishlist);
router.post('/items', wishlistController.addItem);
router.delete('/items/:productVariantId', wishlistController.removeItem);
router.delete('/', wishlistController.clearWishlist);

export default router;
