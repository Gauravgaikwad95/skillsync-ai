import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { cacheGet } from '../config/redis.js';
import { AppError } from '../utils/AppError.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) throw new AppError('Authentication required', 401);

    // Check if token is blacklisted (Redis)
    const isBlacklisted = await cacheGet(`blacklist:${token}`);
    if (isBlacklisted) throw new AppError('Token has been revoked', 401);

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id).select('+isActive');

    if (!user) throw new AppError('User not found', 401);
    if (!user.isActive) throw new AppError('Account has been deactivated', 401);

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') return next(new AppError('Invalid token', 401));
    if (error.name === 'TokenExpiredError') return next(new AppError('Token expired', 401));
    next(error);
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError(`Role '${req.user.role}' is not authorized for this action`, 403));
    }
    next();
  };
};

export const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user.hasPermission(permission)) {
      return next(new AppError('Insufficient permissions. Please upgrade your plan.', 403));
    }
    next();
  };
};

function extractToken(req) {
  if (req.headers.authorization?.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}
