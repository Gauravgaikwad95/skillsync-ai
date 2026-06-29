import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  event: {
    type: String,
    enum: [
      'login', 'resume_created', 'resume_viewed', 'resume_downloaded',
      'ats_scan', 'ai_feedback', 'interview_started', 'interview_completed',
      'profile_updated', 'subscription_upgraded'
    ],
    required: true
  },
  metadata: mongoose.Schema.Types.Mixed,
  ip: String,
  userAgent: String,
  sessionId: String
}, {
  timestamps: true
});

analyticsSchema.index({ user: 1, event: 1, createdAt: -1 });
analyticsSchema.index({ createdAt: -1 });
// Auto-delete after 1 year
analyticsSchema.index({ createdAt: 1 }, { expireAfterSeconds: 31536000 });

const Analytics = mongoose.model('Analytics', analyticsSchema);
export default Analytics;
