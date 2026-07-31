import { Router } from 'express';
import productRoutes from './product.routes';
import categoryRoutes from './category.routes';
import brandRoutes from './brand.routes';
import authRoutes from './auth.routes';
import orderRoutes from './order.routes';
import cartRoutes from './cart.routes';
import adminRoutes from './admin.routes';
import wishlistRoutes from './wishlist.routes';
import uploadRoutes from './upload.routes';
import healthRoutes from './health.routes';

const router = Router();

// Health, Liveness, Readiness, Version
router.use('/', healthRoutes);

// API Routes
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/brands', brandRoutes);
router.use('/orders', orderRoutes);
router.use('/cart', cartRoutes);
router.use('/admin', adminRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/uploads', uploadRoutes);

export default router;
