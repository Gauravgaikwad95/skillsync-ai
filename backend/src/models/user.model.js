import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['user', 'premium', 'recruiter', 'admin'],
    default: 'user'
  },
  avatar: {
    url: String,
    publicId: String
  },
  profile: {
    headline: String,
    bio: String,
    location: String,
    website: String,
    linkedin: String,
    github: String,
    skills: [{ type: String, trim: true }],
    experience: [{
      title: String,
      company: String,
      location: String,
      startDate: Date,
      endDate: Date,
      current: { type: Boolean, default: false },
      description: String
    }],
    education: [{
      degree: String,
      field: String,
      institution: String,
      startDate: Date,
      endDate: Date,
      gpa: String
    }]
  },
  subscription: {
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    expiresAt: Date,
    stripeCustomerId: String
  },
  stats: {
    resumesCreated: { type: Number, default: 0 },
    interviewsCompleted: { type: Number, default: 0 },
    atsScans: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 }
  },
  refreshTokens: [String],
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  lastLoginAt: Date,
  isActive: { type: Boolean, default: true },
  preferences: {
    emailNotifications: { type: Boolean, default: true },
    pushNotifications: { type: Boolean, default: true },
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' }
  }
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.password;
      delete ret.refreshTokens;
      delete ret.emailVerificationToken;
      delete ret.passwordResetToken;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ createdAt: -1 });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check permissions
userSchema.methods.hasPermission = function(permission) {
  const permissions = {
    user: ['read_own', 'write_own', 'ai_basic'],
    premium: ['read_own', 'write_own', 'ai_basic', 'ai_advanced', 'ats_scan'],
    recruiter: ['read_own', 'write_own', 'ai_basic', 'ai_advanced', 'ats_scan', 'view_candidates'],
    admin: ['*']
  };

  const userPerms = permissions[this.role] || [];
  return userPerms.includes('*') || userPerms.includes(permission);
};

const User = mongoose.model('User', userSchema);
export default User;
