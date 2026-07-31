import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { AdminService } from '../services/admin.service';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();
const adminService = new AdminService();
const adminController = new AdminController(adminService);

// All routes here require the user to be logged in and have the correct role
router.use(authenticate, requireRole(['admin', 'super_admin', 'sales', 'warehouse']));

// Dashboard Stats
router.get('/stats', adminController.getDashboardStats);

// Users Management
router.get('/users', adminController.getUsers);

export default router;
