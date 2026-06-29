import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'resume_analyzed', 'interview_completed', 'ats_score_ready',
      'ai_feedback_ready', 'profile_view', 'achievement_unlocked',
      'subscription_expiring', 'system_update', 'welcome'
    ],
    required: true
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  data: mongoose.Schema.Types.Mixed, // Extra data (e.g., resumeId, score)
  isRead: { type: Boolean, default: false },
  readAt: Date,
  icon: String,
  actionUrl: String
}, {
  timestamps: true
});

notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ user: 1, createdAt: -1 });

// Auto-delete notifications older than 90 days
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
