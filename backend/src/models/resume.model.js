import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  template: {
    type: String,
    enum: ['modern', 'classic', 'minimal', 'creative', 'executive'],
    default: 'modern'
  },
  content: {
    personalInfo: {
      name: String,
      email: String,
      phone: String,
      location: String,
      website: String,
      linkedin: String,
      github: String,
      summary: String
    },
    experience: [{
      title: String,
      company: String,
      location: String,
      startDate: String,
      endDate: String,
      current: Boolean,
      description: String,
      achievements: [String]
    }],
    education: [{
      degree: String,
      field: String,
      institution: String,
      startDate: String,
      endDate: String,
      gpa: String,
      honors: String
    }],
    skills: {
      technical: [String],
      soft: [String],
      languages: [String],
      certifications: [String]
    },
    projects: [{
      name: String,
      description: String,
      technologies: [String],
      url: String,
      github: String,
      startDate: String,
      endDate: String
    }],
    awards: [{
      title: String,
      issuer: String,
      date: String,
      description: String
    }]
  },
  atsScore: {
    score: { type: Number, min: 0, max: 100 },
    keywords: [String],
    missingKeywords: [String],
    suggestions: [String],
    breakdown: {
      formatting: Number,
      keywords: Number,
      experience: Number,
      education: Number,
      skills: Number
    },
    analyzedAt: Date
  },
  aiFeedback: {
    overall: String,
    strengths: [String],
    improvements: [String],
    suggestions: [String],
    score: Number,
    generatedAt: Date
  },
  fileUrl: String,
  filePublicId: String,
  isPublic: { type: Boolean, default: false },
  views: { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
  jobTargets: [String], // Job titles this resume targets
  status: {
    type: String,
    enum: ['draft', 'active', 'archived'],
    default: 'draft'
  }
}, {
  timestamps: true
});

resumeSchema.index({ user: 1, status: 1 });
resumeSchema.index({ createdAt: -1 });

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
