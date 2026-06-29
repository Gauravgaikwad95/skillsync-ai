import Interview from '../models/interview.model.js';
import User from '../models/user.model.js';
import Analytics from '../models/analytics.model.js';
import { generateInterviewQuestions, evaluateInterviewAnswer } from '../services/gemini.service.js';
import { createNotification } from '../services/notification.service.js';
import { sendInterviewCompleteEmail } from '../services/email.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginate, getPaginationParams } from '../utils/pagination.js';
import logger from '../utils/logger.js';

export const createInterview = asyncHandler(async (req, res) => {
  const { jobTitle, company, type, difficulty, skills, title } = req.body;
  if (!jobTitle) throw new AppError('Job title is required', 400);

  logger.info(`Generating interview for: ${jobTitle} (user ${req.user._id})`);
  const generated = await generateInterviewQuestions({ jobTitle, company, type, difficulty, skills });

  const interview = await Interview.create({
    user:      req.user._id,
    title:     title || `${jobTitle} Interview`,
    jobTitle, company, type, difficulty,
    skills:    Array.isArray(skills) ? skills : (skills || '').split(',').map(s => s.trim()).filter(Boolean),
    questions: generated.questions,
    status:    'pending',
  });

  Analytics.create({
    user: req.user._id, event: 'interview_started',
    metadata: { interviewId: interview._id, jobTitle },
  }).catch(() => {});

  res.status(201).json({
    success: true,
    data: {
      interview,
      tips:           generated.interviewTips,
      commonMistakes: generated.commonMistakes,
    },
  });
});

export const getInterviews = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginationParams(req.query);
  const query = { user: req.user._id };
  if (req.query.status) query.status = req.query.status;

  const { data: interviews, pagination } = await paginate(Interview, query, {
    page, limit,
    sort:   { createdAt: -1 },
    select: '-questions.expectedAnswer -questions.aiFeedback',
  });

  res.json({ success: true, data: { interviews, pagination } });
});

export const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) throw new AppError('Interview not found', 404);

  if (interview.status === 'pending') {
    interview.status    = 'in_progress';
    interview.startedAt = new Date();
    await interview.save();
  }

  res.json({ success: true, data: { interview } });
});

export const submitAnswer = asyncHandler(async (req, res) => {
  const { questionId, answer } = req.body;
  if (!answer?.trim()) throw new AppError('Answer cannot be empty', 400);

  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) throw new AppError('Interview not found', 404);

  const question = interview.questions.find(q => q.id === questionId);
  if (!question) throw new AppError('Question not found', 404);

  const jobContext = `${interview.jobTitle}${interview.company ? ` at ${interview.company}` : ''}`;
  logger.info(`Evaluating answer for question ${questionId} (interview ${interview._id})`);

  const feedback = await evaluateInterviewAnswer(question, answer, jobContext);

  question.userAnswer = answer;
  question.aiFeedback = feedback;
  question.answeredAt = new Date();
  await interview.save();

  res.json({ success: true, data: { feedback, question } });
});

export const completeInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, user: req.user._id });
  if (!interview) throw new AppError('Interview not found', 404);
  if (interview.status === 'completed') {
    return res.json({ success: true, data: { interview } });
  }

  const answered = interview.questions.filter(q => q.aiFeedback);
  const total    = answered.reduce((sum, q) => sum + (q.aiFeedback?.score || 0), 0);
  const avgScore = answered.length > 0 ? Math.round(total / answered.length) : 0;

  interview.status       = 'completed';
  interview.completedAt  = new Date();
  interview.overallScore = avgScore;
  interview.duration     = interview.startedAt
    ? Math.round((Date.now() - new Date(interview.startedAt).getTime()) / 60000)
    : 0;
  await interview.save();

  // Update user stats
  await User.findByIdAndUpdate(req.user._id, { $inc: { 'stats.interviewsCompleted': 1 } });

  // Fire-and-forget
  Analytics.create({
    user: req.user._id, event: 'interview_completed',
    metadata: { interviewId: interview._id, score: avgScore },
  }).catch(() => {});

  createNotification(
    req.user._id, 'interview_completed',
    'Interview Complete! 🎯',
    `You scored ${avgScore}/100 on your ${interview.jobTitle} interview.`,
    { interviewId: interview._id, score: avgScore }
  ).catch(() => {});

  sendInterviewCompleteEmail(req.user, interview).catch(() => {});

  res.json({ success: true, data: { interview } });
});

export const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!interview) throw new AppError('Interview not found', 404);
  res.json({ success: true, message: 'Interview deleted' });
});
