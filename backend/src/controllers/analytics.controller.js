import Analytics from '../models/analytics.model.js';
import Resume from '../models/resume.model.js';
import Interview from '../models/interview.model.js';
import User from '../models/user.model.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUserAnalytics = asyncHandler(async (req, res) => {
  const userId   = req.user._id;
  const cacheKey = `analytics:user:${userId}`;

  const cached = await cacheGet(cacheKey);
  if (cached) return res.json(cached);

  const [user, resumes, interviews, recentActivity] = await Promise.all([
    User.findById(userId),
    Resume.find({ user: userId }),
    Interview.find({ user: userId }),
    Analytics.find({ user: userId }).sort({ createdAt: -1 }).limit(50),
  ]);

  // Resume stats
  const scoredResumes = resumes.filter(r => r.atsScore?.score != null);
  const resumeStats = {
    total:      resumes.length,
    active:     resumes.filter(r => r.status === 'active').length,
    avgAtsScore: scoredResumes.length
      ? Math.round(scoredResumes.reduce((s, r) => s + r.atsScore.score, 0) / scoredResumes.length)
      : 0,
    bestScore:  scoredResumes.length ? Math.max(...scoredResumes.map(r => r.atsScore.score)) : 0,
    totalViews: resumes.reduce((s, r) => s + (r.views || 0), 0),
  };

  // Interview stats
  const completed = interviews.filter(i => i.status === 'completed');
  const interviewStats = {
    total:     interviews.length,
    completed: completed.length,
    avgScore:  completed.length
      ? Math.round(completed.reduce((s, i) => s + (i.overallScore || 0), 0) / completed.length)
      : 0,
    bestScore: completed.length ? Math.max(...completed.map(i => i.overallScore || 0)) : 0,
    byType:    interviews.reduce((acc, i) => { acc[i.type] = (acc[i.type] || 0) + 1; return acc; }, {}),
  };

  // Activity by day (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const activityByDay = await Analytics.aggregate([
    { $match: { user: userId, createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  // ATS score history
  const atsHistory = resumes
    .filter(r => r.atsScore?.score != null && r.atsScore?.analyzedAt)
    .map(r => ({ date: r.atsScore.analyzedAt, score: r.atsScore.score, title: r.title }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const response = {
    success: true,
    data: {
      overview:       { stats: user.stats, subscription: user.subscription.plan },
      resumeStats,
      interviewStats,
      activityByDay,
      atsHistory,
      recentActivity: recentActivity.slice(0, 10),
    },
  };

  await cacheSet(cacheKey, response, 300);
  res.json(response);
});

export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const cacheKey = 'analytics:admin';
  const cached   = await cacheGet(cacheKey);
  if (cached) return res.json(cached);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [totalUsers, activeUsers, totalResumes, totalInterviews, usersByRole, userGrowth, topEvents] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ lastLoginAt: { $gte: sevenDaysAgo } }),
      Resume.countDocuments(),
      Interview.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      User.aggregate([
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]),
      Analytics.aggregate([
        { $group: { _id: '$event', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

  const response = {
    success: true,
    data: {
      overview:    { totalUsers, activeUsers, totalResumes, totalInterviews },
      usersByRole: usersByRole.reduce((acc, r) => { acc[r._id] = r.count; return acc; }, {}),
      userGrowth,
      topEvents,
    },
  };

  await cacheSet(cacheKey, response, 600);
  res.json(response);
});
