import User from '../models/user.model.js';
import {
  generateAccessToken, generateRefreshToken,
  verifyRefreshToken, setTokenCookies, clearTokenCookies
} from '../utils/tokens.js';
import { cacheSet } from '../config/redis.js';
import { createNotification } from '../services/notification.service.js';
import { sendWelcomeEmail } from '../services/email.service.js';
import Analytics from '../models/analytics.model.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await User.findOne({ email });
  if (existingUser) throw new AppError('Email already registered', 409);

  const user = await User.create({ name, email, password });
  const accessToken  = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshTokens = [refreshToken];
  user.lastLoginAt   = new Date();
  await user.save();

  setTokenCookies(res, accessToken, refreshToken);

  // Fire-and-forget side effects
  createNotification(user._id, 'welcome', 'Welcome to SkillSync AI! 🎉',
    'Start by building your resume and let AI help you land your dream job.').catch(() => {});
  sendWelcomeEmail(user).catch(() => {});
  Analytics.create({ user: user._id, event: 'login', metadata: { isNewUser: true } }).catch(() => {});

  logger.info(`New user registered: ${email}`);
  res.status(201).json({ success: true, message: 'Account created successfully', data: { user, accessToken } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new AppError('Invalid email or password', 401);
  if (!user.isActive) throw new AppError('Account has been deactivated', 401);

  const accessToken  = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshTokens = [refreshToken, ...(user.refreshTokens || [])].slice(0, 5);
  user.lastLoginAt   = new Date();
  await user.save();

  setTokenCookies(res, accessToken, refreshToken);
  Analytics.create({ user: user._id, event: 'login', metadata: { ip: req.ip } }).catch(() => {});
  res.json({ success: true, message: 'Login successful', data: { user, accessToken } });
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) throw new AppError('Refresh token required', 401);

  const decoded = verifyRefreshToken(token);
  const user    = await User.findById(decoded.id);
  if (!user || !user.refreshTokens.includes(token)) throw new AppError('Invalid refresh token', 401);

  const newAccessToken  = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  user.refreshTokens = [newRefreshToken, ...user.refreshTokens.filter(t => t !== token)].slice(0, 5);
  await user.save();

  setTokenCookies(res, newAccessToken, newRefreshToken);
  res.json({ success: true, data: { accessToken: newAccessToken } });
});

export const logout = asyncHandler(async (req, res) => {
  const { token, user } = req;
  await cacheSet(`blacklist:${token}`, true, 15 * 60);
  const rfToken = req.cookies?.refreshToken;
  if (rfToken) { user.refreshTokens = user.refreshTokens.filter(t => t !== rfToken); await user.save(); }
  clearTokenCookies(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password is incorrect', 400);
  user.password      = newPassword;
  user.refreshTokens = [];
  await user.save();
  clearTokenCookies(res);
  res.json({ success: true, message: 'Password changed. Please log in again.' });
});
