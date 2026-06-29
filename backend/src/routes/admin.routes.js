import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { adminLimiter } from '../middleware/rateLimiter.js';
import { getAllUsers, updateUserRole, toggleUserStatus } from '../controllers/user.controller.js';

const router = Router();

// All admin routes: must be authenticated + admin role + rate limited
router.use(authenticate, authorize('admin'), adminLimiter);

router.get('/users',               getAllUsers);
router.patch('/users/:id/role',    updateUserRole);
router.patch('/users/:id/status',  toggleUserStatus);

export default router;
