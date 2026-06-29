// analytics.routes.js
import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { getUserAnalytics, getAdminAnalytics } from '../controllers/analytics.controller.js';

const router = Router();
router.use(authenticate);
router.get('/me', getUserAnalytics);
router.get('/admin', authorize('admin'), getAdminAnalytics);
export default router;
