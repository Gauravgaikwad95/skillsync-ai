import mongoose from 'mongoose';
import { getRedis } from '../config/redis.js';
import { isUserOnline } from '../config/socket.js';

const startTime = Date.now();

export async function healthCheck(req, res) {
  const checks = {};
  let overallStatus = 'healthy';

  // ── MongoDB ────────────────────────────────────────────────────────────────
  try {
    const start = Date.now();
    await mongoose.connection.db.admin().ping();
    checks.mongodb = {
      status: 'connected',
      latencyMs: Date.now() - start,
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      readyState: mongoose.connection.readyState,
    };
  } catch (err) {
    checks.mongodb = { status: 'error', error: err.message };
    overallStatus = 'degraded';
  }

  // ── Redis ──────────────────────────────────────────────────────────────────
  const redis = getRedis();
  if (redis) {
    try {
      const start = Date.now();
      await redis.ping();
      const info = await redis.info('server');
      const version = info.match(/redis_version:(.+)/)?.[1]?.trim();
      checks.redis = {
        status: 'connected',
        latencyMs: Date.now() - start,
        version,
      };
    } catch (err) {
      checks.redis = { status: 'error', error: err.message };
      overallStatus = 'degraded';
    }
  } else {
    checks.redis = { status: 'not_configured' };
  }

  // ── Memory ─────────────────────────────────────────────────────────────────
  const mem = process.memoryUsage();
  checks.memory = {
    rss:      `${Math.round(mem.rss / 1024 / 1024)} MB`,
    heapUsed: `${Math.round(mem.heapUsed / 1024 / 1024)} MB`,
    heapTotal:`${Math.round(mem.heapTotal / 1024 / 1024)} MB`,
    external: `${Math.round(mem.external / 1024 / 1024)} MB`,
  };

  // ── Environment ────────────────────────────────────────────────────────────
  checks.environment = {
    nodeVersion: process.version,
    env: process.env.NODE_ENV,
    geminiConfigured: !!process.env.GEMINI_API_KEY,
    cloudinaryConfigured: !!process.env.CLOUDINARY_CLOUD_NAME,
    emailConfigured: !!process.env.SMTP_USER,
  };

  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const hours   = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = uptimeSeconds % 60;

  const statusCode = overallStatus === 'healthy' ? 200 : 503;

  res.status(statusCode).json({
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptime: `${hours}h ${minutes}m ${seconds}s`,
    uptimeSeconds,
    version: process.env.npm_package_version || '1.0.0',
    checks,
  });
}

export async function readinessCheck(req, res) {
  const dbReady = mongoose.connection.readyState === 1;
  if (!dbReady) {
    return res.status(503).json({ ready: false, reason: 'Database not connected' });
  }
  res.json({ ready: true });
}

export async function livenessCheck(req, res) {
  res.json({ alive: true, timestamp: new Date().toISOString() });
}
