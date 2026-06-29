import { rateLimit } from 'express-rate-limit';
import { getRedis } from '../config/redis.js';

// ── Redis store for rate limiting (optional, falls back to memory) ────────────
function makeStore() {
  const redis = getRedis();
  if (!redis) return undefined; // use default in-memory store

  return {
    async increment(key) {
      const replies = await redis
        .multi()
        .incr(key)
        .pexpire(key, 60000)
        .exec();
      return {
        totalHits: replies[0][1],
        resetTime: new Date(Date.now() + 60000),
      };
    },
    async decrement(key) {
      await redis.decr(key);
    },
    async resetKey(key) {
      await redis.del(key);
    },
  };
}

const defaultResponse = (req, res) => {
  res.status(429).json({
    success: false,
    message: 'Too many requests — please slow down and try again shortly.',
    retryAfter: res.getHeader('Retry-After'),
  });
};

// ── Auth limiter — 10 attempts per 15 min ────────────────────────────────────
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  handler: defaultResponse,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
});

// ── Registration limiter — 5 per hour per IP ─────────────────────────────────
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: defaultResponse,
  message: { success: false, message: 'Too many accounts created from this IP. Try again in 1 hour.' },
});

// ── AI route limiter — 20 requests per hour per user ─────────────────────────
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'AI request limit reached (20/hour). Upgrade to Pro for unlimited access.',
      upgradeUrl: `${process.env.CLIENT_URL}/upgrade`,
    });
  },
});

// ── Upload limiter — 10 uploads per hour ─────────────────────────────────────
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  handler: defaultResponse,
});

// ── Password reset limiter — 3 per hour ──────────────────────────────────────
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  handler: defaultResponse,
  message: { success: false, message: 'Too many password reset attempts. Try again in 1 hour.' },
});

// ── Strict API limiter for sensitive admin routes — 50 per 15 min ────────────
export const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  handler: defaultResponse,
});
