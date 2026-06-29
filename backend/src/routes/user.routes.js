import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadMiddleware } from '../config/cloudinary.js';
import { updateProfile, uploadAvatar, getPublicProfile } from '../controllers/user.controller.js';

const router = Router();
router.use(authenticate);
router.patch('/profile', updateProfile);
router.post('/avatar', uploadMiddleware.single('avatar'), uploadAvatar);
router.get('/:id/public', getPublicProfile);
export default router;
