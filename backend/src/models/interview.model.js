import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true },
  jobTitle: { type: String, required: true },
  company: String,
  type: {
    type: String,
    enum: ['behavioral', 'technical', 'system-design', 'hr', 'mixed'],
    default: 'mixed'
  },
  difficulty: {
    type: String,
    enum: ['entry', 'mid', 'senior', 'staff'],
    default: 'mid'
  },
  questions: [{
    id: String,
    question: String,
    category: String,
    difficulty: String,
    expectedAnswer: String,
    tips: [String],
    userAnswer: String,
    aiFeedback: {
      score: Number,
      strengths: [String],
      improvements: [String],
      betterAnswer: String
    },
    answeredAt: Date
  }],
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending'
  },
  overallScore: Number,
  summary: String,
  duration: Number, // minutes
  startedAt: Date,
  completedAt: Date,
  skills: [String],
  nextSteps: [String]
}, {
  timestamps: true
});

interviewSchema.index({ user: 1, status: 1 });
interviewSchema.index({ createdAt: -1 });

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
