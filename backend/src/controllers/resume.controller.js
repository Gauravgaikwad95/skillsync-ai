import Resume from '../models/resume.model.js';
import User from '../models/user.model.js';
import Analytics from '../models/analytics.model.js';
import { analyzeResumeATS, generateResumeFeedback, generateResumeSummary } from '../services/gemini.service.js';
import { createNotification } from '../services/notification.service.js';
import { sendATSResultEmail } from '../services/email.service.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { cacheGet, cacheSet, cacheDel } from '../config/redis.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginate, getPaginationParams } from '../utils/pagination.js';
import logger from '../utils/logger.js';

export const createResume = asyncHandler(async (req, res) => {
  const { title, template, content, jobTargets } = req.body;
  const resume = await Resume.create({
    user: req.user._id, title, template: template || 'modern',
    content, jobTargets: jobTargets || [],
  });
  await User.findByIdAndUpdate(req.user._id, { $inc: { 'stats.resumesCreated': 1 } });
  Analytics.create({ user: req.user._id, event: 'resume_created', metadata: { resumeId: resume._id } }).catch(() => {});
  await cacheDel(`resumes:${req.user._id}`);
  res.status(201).json({ success: true, data: { resume } });
});

export const getResumes = asyncHandler(async (req, res) => {
  const { page, limit } = getPaginationParams(req.query);
  const { status } = req.query;
  const cacheKey = `resumes:${req.user._id}:${page}:${status || 'all'}`;

  const cached = await cacheGet(cacheKey);
  if (cached) return res.json(cached);

  const query = { user: req.user._id };
  if (status) query.status = status;

  const { data: resumes, pagination } = await paginate(Resume, query, {
    page, limit, sort: { updatedAt: -1 }, select: '-content -aiFeedback.suggestions',
  });

  const response = { success: true, data: { resumes, pagination } };
  await cacheSet(cacheKey, response, 300);
  res.json(response);
});

export const getResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) throw new AppError('Resume not found', 404);
  resume.views += 1;
  await resume.save();
  res.json({ success: true, data: { resume } });
});

export const updateResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) throw new AppError('Resume not found', 404);
  const { title, template, content, jobTargets, status } = req.body;
  if (title)      resume.title      = title;
  if (template)   resume.template   = template;
  if (content)    resume.content    = content;
  if (jobTargets) resume.jobTargets = jobTargets;
  if (status)     resume.status     = status;
  await resume.save();
  await cacheDel(`resumes:${req.user._id}`);
  res.json({ success: true, data: { resume } });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) throw new AppError('Resume not found', 404);
  if (resume.filePublicId) await deleteFromCloudinary(resume.filePublicId);
  await resume.deleteOne();
  await cacheDel(`resumes:${req.user._id}`);
  res.json({ success: true, message: 'Resume deleted' });
});

export const scanATS = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) throw new AppError('Resume not found', 404);
  const { jobDescription } = req.body;

  logger.info(`ATS scan: resume ${resume._id} user ${req.user._id}`);
  const analysis = await analyzeResumeATS(resume.content, jobDescription);

  resume.atsScore = { ...analysis, analyzedAt: new Date() };
  await resume.save();

  await User.findByIdAndUpdate(req.user._id, { $inc: { 'stats.atsScans': 1 } });
  Analytics.create({ user: req.user._id, event: 'ats_scan', metadata: { resumeId: resume._id, score: analysis.score } }).catch(() => {});

  createNotification(req.user._id, 'ats_score_ready', 'ATS Score Ready 📊',
    `Your resume "${resume.title}" scored ${analysis.score}/100.`, { resumeId: resume._id, score: analysis.score }).catch(() => {});
  sendATSResultEmail(req.user, resume, analysis.score).catch(() => {});

  res.json({ success: true, data: { atsScore: resume.atsScore } });
});

export const getAIFeedback = asyncHandler(async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) throw new AppError('Resume not found', 404);

  logger.info(`AI feedback: resume ${resume._id}`);
  const feedback = await generateResumeFeedback(resume.content);

  resume.aiFeedback = { ...feedback, generatedAt: new Date() };
  await resume.save();

  Analytics.create({ user: req.user._id, event: 'ai_feedback', metadata: { resumeId: resume._id } }).catch(() => {});
  createNotification(req.user._id, 'ai_feedback_ready', 'AI Feedback Ready 🤖',
    `Your resume "${resume.title}" scored ${feedback.score}/100.`, { resumeId: resume._id }).catch(() => {});

  res.json({ success: true, data: { feedback: resume.aiFeedback } });
});

export const generateSummary = asyncHandler(async (req, res) => {
  const { profileData } = req.body;
  const summaries = await generateResumeSummary(profileData);
  res.json({ success: true, data: summaries });
});

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'skillsync/resumes', resource_type: 'raw', format: 'pdf',
  });
  res.json({ success: true, data: { url: result.secure_url, publicId: result.public_id } });
});
