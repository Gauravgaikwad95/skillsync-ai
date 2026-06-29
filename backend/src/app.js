import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';

import authRoutes         from './routes/auth.routes.js';
import userRoutes         from './routes/user.routes.js';
import resumeRoutes       from './routes/resume.routes.js';
import interviewRoutes    from './routes/interview.routes.js';
import analyticsRoutes    from './routes/analytics.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import adminRoutes        from './routes/admin.routes.js';
import { errorHandler }   from './middleware/errorHandler.js';
import { notFound }       from './middleware/notFound.js';
import { healthCheck, readinessCheck, livenessCheck } from './controllers/health.controller.js';
import logger from './utils/logger.js';

const app = express();

// ── Security ─────────────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // handled by nginx in prod
}));

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// ── Global rate limiter ───────────────────────────────────────────────────────
app.use('/api/', rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
}));

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── HTTP logging ──────────────────────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
  skip: (req) => req.url === '/health' || req.url === '/ready' || req.url === '/alive',
}));

// ── Health / readiness / liveness probes ────────────────────────────────────
app.get('/health', healthCheck);
app.get('/ready',  readinessCheck);
app.get('/alive',  livenessCheck);

// ── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/resumes',       resumeRoutes);
app.use('/api/interviews',    interviewRoutes);
app.use('/api/analytics',     analyticsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin',         adminRoutes);

// ── Error handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
