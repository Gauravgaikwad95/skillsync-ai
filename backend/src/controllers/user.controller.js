import User from '../models/user.model.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginate, getPaginationParams } from '../utils/pagination.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, profile, preferences } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  if (name)        user.name        = name;
  if (profile)     user.profile     = { ...user.profile.toObject?.() ?? user.profile, ...profile };
  if (preferences) user.preferences = { ...user.preferences.toObject?.() ?? user.preferences, ...preferences };

  await user.save();
  res.json({ success: true, data: { user } });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No image uploaded', 400);

  const user = await User.findById(req.user._id);
  if (user.avatar?.publicId) await deleteFromCloudinary(user.avatar.publicId);

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'skillsync/avatars',
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
  });

  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save();

  res.json({ success: true, data: { avatar: user.avatar } });
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name avatar profile.headline profile.bio profile.skills profile.location stats.profileViews');
  if (!user) throw new AppError('User not found', 404);

  await User.findByIdAndUpdate(req.params.id, { $inc: { 'stats.profileViews': 1 } });
  res.json({ success: true, data: { user } });
});

// ── Admin controllers ─────────────────────────────────────────────────────────

export const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginationParams(req.query);
  const { role, search } = req.query;

  const query = {};
  if (role)   query.role = role;
  if (search) query.$or  = [
    { name:  { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const { data: users, pagination } = await paginate(User, query, {
    page, limit, sort: { createdAt: -1 },
  });

  res.json({ success: true, data: { users, pagination } });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const validRoles = ['user', 'premium', 'recruiter', 'admin'];
  if (!validRoles.includes(req.body.role)) throw new AppError('Invalid role', 400);

  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: { user } });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, data: { user } });
});
