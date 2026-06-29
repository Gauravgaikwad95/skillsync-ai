import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import {
  createInterview, getInterviews, getInterview,
  submitAnswer, completeInterview, deleteInterview
} from '../controllers/interview.controller.js';

const router = Router();

router.use(authenticate);

router.get('/',    getInterviews);
router.post('/',   aiLimiter, createInterview);   // AI generates questions
router.get('/:id', getInterview);
router.post('/:id/answer',   aiLimiter, submitAnswer);   // AI evaluates answer
router.post('/:id/complete', completeInterview);
router.delete('/:id',        deleteInterview);

export default router;
