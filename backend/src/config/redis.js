import Redis from 'ioredis';
import logger from '../utils/logger.js';

let redisClient = null;

export async function connectRedis() {
  try {
    redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    });

    redisClient.on('connect', () => logger.info('✅ Redis connected'));
    redisClient.on('error', (err) => logger.error('Redis error:', err));
    redisClient.on('reconnecting', () => logger.warn('Redis reconnecting...'));

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error('Redis connection failed:', error.message);
    // Non-fatal - app can work without Redis (degraded mode)
  }
}

export function getRedis() {
  return redisClient;
}

export async function cacheGet(key) {
  if (!redisClient) return null;
  try {
    const value = await redisClient.get(key);
    return value ? JSON.parse(value) : null;
  } catch { return null; }
}

export async function cacheSet(key, value, ttlSeconds = 3600) {
  if (!redisClient) return;
  try {
    await redisClient.setex(key, ttlSeconds, JSON.stringify(value));
  } catch { /* silent */ }
}

export async function cacheDel(key) {
  if (!redisClient) return;
  try {
    await redisClient.del(key);
  } catch { /* silent */ }
}

export async function cacheDelPattern(pattern) {
  if (!redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) await redisClient.del(...keys);
  } catch { /* silent */ }
}
