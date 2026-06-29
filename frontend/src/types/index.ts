export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'premium' | 'recruiter' | 'admin';
  avatar?: { url: string; publicId: string };
  profile: {
    headline?: string;
    bio?: string;
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
    skills: string[];
    experience: Experience[];
    education: Education[];
  };
  subscription: { plan: 'free' | 'pro' | 'enterprise'; expiresAt?: string };
  stats: {
    resumesCreated: number;
    interviewsCompleted: number;
    atsScans: number;
    profileViews: number;
  };
  preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    theme: 'light' | 'dark' | 'system';
  };
  createdAt: string;
  lastLoginAt?: string;
}

export interface Experience {
  title: string;
  company: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description?: string;
}

export interface Education {
  degree: string;
  field: string;
  institution: string;
  startDate: string;
  endDate?: string;
  gpa?: string;
}

export interface Resume {
  _id: string;
  user: string;
  title: string;
  template: 'modern' | 'classic' | 'minimal' | 'creative' | 'executive';
  content: ResumeContent;
  atsScore?: ATSScore;
  aiFeedback?: AIFeedback;
  fileUrl?: string;
  isPublic: boolean;
  views: number;
  downloads: number;
  jobTargets: string[];
  status: 'draft' | 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
}

export interface ResumeContent {
  personalInfo: {
    name: string;
    email: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
    github?: string;
    summary?: string;
  };
  experience: {
    title: string;
    company: string;
    location?: string;
    startDate: string;
    endDate?: string;
    current: boolean;
    description?: string;
    achievements: string[];
  }[];
  education: {
    degree: string;
    field: string;
    institution: string;
    startDate: string;
    endDate?: string;
    gpa?: string;
  }[];
  skills: {
    technical: string[];
    soft: string[];
    languages: string[];
    certifications: string[];
  };
  projects: {
    name: string;
    description?: string;
    technologies: string[];
    url?: string;
    github?: string;
  }[];
}

export interface ATSScore {
  score: number;
  keywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  breakdown: {
    formatting: number;
    keywords: number;
    experience: number;
    education: number;
    skills: number;
  };
  analyzedAt: string;
}

export interface AIFeedback {
  overall: string;
  score: number;
  strengths: string[];
  improvements: string[];
  suggestions: string[];
  generatedAt: string;
}

export interface Interview {
  _id: string;
  user: string;
  title: string;
  jobTitle: string;
  company?: string;
  type: 'behavioral' | 'technical' | 'system-design' | 'hr' | 'mixed';
  difficulty: 'entry' | 'mid' | 'senior' | 'staff';
  questions: InterviewQuestion[];
  status: 'pending' | 'in_progress' | 'completed';
  overallScore?: number;
  duration?: number;
  skills: string[];
  createdAt: string;
  completedAt?: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: string;
  expectedAnswer: string;
  tips: string[];
  userAnswer?: string;
  aiFeedback?: {
    score: number;
    strengths: string[];
    improvements: string[];
    betterAnswer: string;
    passed: boolean;
  };
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export interface Analytics {
  overview: {
    stats: User['stats'];
    subscription: string;
  };
  resumeStats: {
    total: number;
    active: number;
    avgAtsScore: number;
    totalViews: number;
    bestScore: number;
  };
  interviewStats: {
    total: number;
    completed: number;
    avgScore: number;
    bestScore: number;
    byType: Record<string, number>;
  };
  activityByDay: { _id: string; count: number }[];
  atsHistory: { date: string; score: number; title: string }[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: { total: number; page: number; pages: number; limit: number };
}
