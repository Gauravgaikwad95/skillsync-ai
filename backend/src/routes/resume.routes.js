import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { uploadMiddleware } from '../config/cloudinary.js';
import { aiLimiter, uploadLimiter } from '../middleware/rateLimiter.js';
import {
  createResume, getResumes, getResume, updateResume, deleteResume,
  scanATS, getAIFeedback, generateSummary, uploadResume
} from '../controllers/resume.controller.js';

const router = Router();

router.use(authenticate);

router.get('/',    getResumes);
router.post('/',   createResume);
router.get('/:id', getResume);
router.put('/:id', updateResume);
router.delete('/:id', deleteResume);

// AI-powered routes — rate-limited
router.post('/:id/ats-scan',    aiLimiter, scanATS);
router.post('/:id/ai-feedback', aiLimiter, getAIFeedback);
router.post('/generate-summary', aiLimiter, generateSummary);

// File upload
router.post('/upload', uploadLimiter, uploadMiddleware.single('resume'), uploadResume);

export default router;
