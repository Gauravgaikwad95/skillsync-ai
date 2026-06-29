/**
 * SkillSync AI — Database Seed Script
 * Run: node src/scripts/seed.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import Resume from '../models/resume.model.js';
import Interview from '../models/interview.model.js';
import Notification from '../models/notification.model.js';
import logger from '../utils/logger.js';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillsync';

async function seed() {
  try {
    logger.info('🌱 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    logger.info('✅ Connected');

    // ── Wipe existing seed data ─────────────────────────────
    logger.info('🗑️  Clearing seed collections...');
    await Promise.all([
      User.deleteMany({ email: /@skillsync\.ai$/ }),
      Resume.deleteMany({}),
      Interview.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    // ── Users ───────────────────────────────────────────────
    logger.info('👤 Creating users...');
    const hashedPw = async (pw) => bcrypt.hash(pw, 12);

    const [admin, premiumUser, freeUser] = await User.insertMany([
      {
        name: 'Admin User',
        email: 'admin@skillsync.ai',
        password: await hashedPw('Admin123!'),
        role: 'admin',
        isEmailVerified: true,
        subscription: { plan: 'enterprise' },
        profile: {
          headline: 'SkillSync AI Administrator',
          bio: 'Platform administrator with full system access.',
          location: 'San Francisco, CA',
          skills: ['Node.js', 'React', 'MongoDB', 'DevOps'],
        },
        stats: { resumesCreated: 12, interviewsCompleted: 8, atsScans: 25, profileViews: 340 },
        lastLoginAt: new Date(),
      },
      {
        name: 'Alex Johnson',
        email: 'alex@skillsync.ai',
        password: await hashedPw('User1234!'),
        role: 'premium',
        isEmailVerified: true,
        subscription: { plan: 'pro', expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
        profile: {
          headline: 'Senior Full Stack Developer',
          bio: 'Passionate about building scalable web applications with modern tech stacks.',
          location: 'New York, NY',
          linkedin: 'https://linkedin.com/in/alexjohnson',
          github: 'https://github.com/alexjohnson',
          skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker'],
          experience: [
            {
              title: 'Senior Software Engineer',
              company: 'TechCorp Inc.',
              startDate: new Date('2021-03-01'),
              current: true,
              description: 'Leading frontend architecture for a SaaS platform serving 100K+ users.',
            },
            {
              title: 'Software Engineer',
              company: 'StartupXYZ',
              startDate: new Date('2019-06-01'),
              endDate: new Date('2021-02-28'),
              description: 'Built React + Node.js microservices handling 1M+ daily requests.',
            },
          ],
          education: [
            {
              degree: "Bachelor's",
              field: 'Computer Science',
              institution: 'MIT',
              startDate: new Date('2015-09-01'),
              endDate: new Date('2019-05-31'),
              gpa: '3.8',
            },
          ],
        },
        stats: { resumesCreated: 5, interviewsCompleted: 12, atsScans: 18, profileViews: 120 },
        lastLoginAt: new Date(),
      },
      {
        name: 'Jordan Lee',
        email: 'user@skillsync.ai',
        password: await hashedPw('User1234!'),
        role: 'user',
        isEmailVerified: true,
        subscription: { plan: 'free' },
        profile: {
          headline: 'Junior Web Developer',
          bio: 'Recent bootcamp grad looking to break into the industry.',
          location: 'Austin, TX',
          skills: ['JavaScript', 'React', 'CSS', 'HTML', 'Git'],
        },
        stats: { resumesCreated: 2, interviewsCompleted: 3, atsScans: 4, profileViews: 28 },
        lastLoginAt: new Date(),
      },
    ]);

    // ── Resumes ─────────────────────────────────────────────
    logger.info('📄 Creating resumes...');
    const resumeContent = {
      personalInfo: {
        name: 'Alex Johnson',
        email: 'alex@skillsync.ai',
        phone: '+1 (555) 012-3456',
        location: 'New York, NY',
        linkedin: 'https://linkedin.com/in/alexjohnson',
        github: 'https://github.com/alexjohnson',
        summary:
          'Results-driven Senior Full Stack Developer with 5+ years of experience building scalable SaaS applications. Proven track record of delivering high-performance React/Node.js systems serving 100K+ users. Expert in cloud architecture, CI/CD pipelines, and agile methodologies.',
      },
      experience: [
        {
          title: 'Senior Software Engineer',
          company: 'TechCorp Inc.',
          location: 'New York, NY',
          startDate: 'Mar 2021',
          current: true,
          description: 'Lead frontend architecture for a B2B SaaS platform.',
          achievements: [
            'Reduced page load time by 60% through code splitting and lazy loading',
            'Architected a real-time notification system handling 500K events/day',
            'Led a team of 5 engineers delivering quarterly releases on schedule',
          ],
        },
        {
          title: 'Software Engineer',
          company: 'StartupXYZ',
          location: 'San Francisco, CA',
          startDate: 'Jun 2019',
          endDate: 'Feb 2021',
          current: false,
          description: 'Built React + Node.js microservices.',
          achievements: [
            'Delivered 3 major product features that drove 40% MRR growth',
            'Implemented automated testing, increasing code coverage from 12% to 87%',
          ],
        },
      ],
      education: [
        {
          degree: "Bachelor's of Science",
          field: 'Computer Science',
          institution: 'Massachusetts Institute of Technology',
          startDate: 'Sep 2015',
          endDate: 'May 2019',
          gpa: '3.8/4.0',
        },
      ],
      skills: {
        technical: ['React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Redis', 'AWS', 'Docker', 'Kubernetes', 'GraphQL', 'REST APIs'],
        soft: ['Leadership', 'Mentoring', 'Agile/Scrum', 'Communication', 'Problem Solving'],
        languages: ['JavaScript', 'TypeScript', 'Python', 'SQL'],
        certifications: ['AWS Solutions Architect Associate', 'Google Cloud Professional'],
      },
      projects: [
        {
          name: 'SkillSync AI',
          description: 'An AI-powered career platform with ATS scanning, resume feedback, and mock interviews.',
          technologies: ['React 19', 'Node.js', 'MongoDB', 'Redis', 'Gemini AI', 'Socket.io'],
          github: 'https://github.com/alexjohnson/skillsync',
          url: 'https://skillsync.ai',
        },
      ],
    };

    await Resume.insertMany([
      {
        user: premiumUser._id,
        title: 'Senior Developer — Tech Companies',
        template: 'modern',
        content: resumeContent,
        status: 'active',
        jobTargets: ['Senior Software Engineer', 'Staff Engineer', 'Tech Lead'],
        atsScore: {
          score: 87,
          keywords: ['React', 'Node.js', 'TypeScript', 'MongoDB', 'AWS', 'Docker', 'REST API', 'Agile'],
          missingKeywords: ['Kubernetes', 'System Design'],
          suggestions: [
            'Add measurable impact numbers to each bullet point',
            'Include "Kubernetes" in skills since it appears in many JDs',
            'Add a certifications section to highlight AWS credential',
          ],
          breakdown: { formatting: 92, keywords: 84, experience: 90, education: 88, skills: 85 },
          analyzedAt: new Date(),
        },
        aiFeedback: {
          overall:
            'This is a strong resume with excellent quantifiable achievements. The experience section effectively demonstrates impact, and the skills section is well-aligned with current market demand.',
          score: 83,
          strengths: [
            'Exceptional use of quantified achievements (60% load time reduction, 500K events/day)',
            'Clear career progression from Engineer to Senior Engineer',
            'Diverse and in-demand technical skill set',
            'Strong educational background from MIT',
          ],
          improvements: [
            'Professional summary could be more targeted to specific roles',
            'Projects section could include more measurable outcomes',
            'Consider adding LinkedIn profile views or GitHub stars for social proof',
          ],
          suggestions: [
            'Tailor the summary for each application by referencing the specific company',
            'Add the impact of the SkillSync AI project (e.g., users, GitHub stars)',
            'Consider adding a "Key Achievements" section at the top',
          ],
          generatedAt: new Date(),
        },
        views: 42,
        downloads: 8,
      },
      {
        user: premiumUser._id,
        title: 'Full Stack Resume — Startups',
        template: 'minimal',
        content: { ...resumeContent, personalInfo: { ...resumeContent.personalInfo, summary: 'Startup-focused full stack engineer.' } },
        status: 'draft',
        jobTargets: ['Full Stack Developer', 'Frontend Engineer'],
        views: 12,
      },
      {
        user: freeUser._id,
        title: 'Junior Dev Resume',
        template: 'classic',
        content: {
          personalInfo: { name: 'Jordan Lee', email: 'user@skillsync.ai', location: 'Austin, TX', summary: 'Motivated junior developer.' },
          experience: [],
          education: [{ degree: "Bachelor's", field: 'Information Technology', institution: 'UT Austin', startDate: '2020', endDate: '2024' }],
          skills: { technical: ['JavaScript', 'React', 'CSS', 'HTML', 'Git'], soft: ['Teamwork', 'Communication'], languages: ['JavaScript'], certifications: [] },
          projects: [{ name: 'Portfolio Site', description: 'Personal portfolio', technologies: ['React', 'CSS'], url: 'https://jordanlee.dev' }],
        },
        status: 'active',
        atsScore: {
          score: 52,
          keywords: ['JavaScript', 'React', 'Git'],
          missingKeywords: ['TypeScript', 'Node.js', 'Testing', 'APIs'],
          suggestions: ['Add more technical projects', 'Include backend skills', 'Add metrics to any achievements'],
          breakdown: { formatting: 70, keywords: 45, experience: 30, education: 75, skills: 55 },
          analyzedAt: new Date(),
        },
        views: 5,
      },
    ]);

    // ── Interviews ──────────────────────────────────────────
    logger.info('🎤 Creating interviews...');
    const sampleQuestions = [
      {
        id: 'q1',
        question: 'Tell me about a time you had to optimize a slow application. What was your approach?',
        category: 'behavioral',
        difficulty: 'medium',
        expectedAnswer: 'Should cover: identifying bottleneck, profiling tools, specific optimizations, measurable results.',
        tips: ['Use the STAR method', 'Include specific metrics', 'Mention tools like Chrome DevTools or Lighthouse'],
        userAnswer: 'At TechCorp, our dashboard took 8 seconds to load. I profiled with Chrome DevTools and found we were fetching 40 unnecessary API calls. I implemented query batching and lazy-loading, reducing load time to under 2 seconds — a 75% improvement.',
        aiFeedback: {
          score: 88,
          strengths: ['Excellent use of STAR method', 'Specific metric: 75% improvement', 'Named concrete tools and techniques'],
          improvements: ['Could mention team collaboration', 'Add business impact (user retention, etc.)'],
          betterAnswer: 'At TechCorp, our analytics dashboard had an 8-second load time causing a 35% drop-off rate. Using Chrome DevTools and Lighthouse, I identified 40 redundant API calls on initial load. I designed a query batching system and implemented route-based lazy loading with React.lazy(). This reduced load time to under 2 seconds — a 75% improvement — and increased dashboard engagement by 28%.',
          passed: true,
        },
        answeredAt: new Date(),
      },
      {
        id: 'q2',
        question: 'How do you approach system design for a real-time notification system?',
        category: 'technical',
        difficulty: 'hard',
        expectedAnswer: 'Should cover: WebSockets/SSE, message queues, fan-out strategies, scalability considerations.',
        tips: ['Start with requirements clarification', 'Discuss trade-offs', 'Mention scalability from the start'],
        userAnswer: 'I would use WebSockets for real-time delivery, a message queue like Redis Pub/Sub for fan-out, and MongoDB for persistence. For scale, I\'d add load balancing with sticky sessions.',
        aiFeedback: {
          score: 74,
          strengths: ['Correct technology choices (WebSockets, Redis)', 'Mentioned persistence layer', 'Considered scalability'],
          improvements: ['Didn\'t clarify requirements first', 'Missing: push notifications for mobile', 'No mention of delivery guarantees or retry logic'],
          betterAnswer: 'First I\'d clarify: expected volume, delivery guarantees, and client types. For architecture: clients connect via Socket.io with Redis adapter for horizontal scaling. Events publish to Redis Pub/Sub, consumed by notification workers that fan out to connected clients and store in MongoDB with TTL indexes. For offline users: push via Firebase Cloud Messaging. For reliability: idempotent delivery with acknowledgement tracking and exponential backoff retries.',
          passed: true,
        },
        answeredAt: new Date(),
      },
    ];

    await Interview.insertMany([
      {
        user: premiumUser._id,
        title: 'Senior React Developer Interview',
        jobTitle: 'Senior React Developer',
        company: 'Google',
        type: 'mixed',
        difficulty: 'senior',
        questions: sampleQuestions,
        status: 'completed',
        overallScore: 81,
        duration: 45,
        skills: ['React', 'System Design', 'JavaScript', 'Node.js'],
        startedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        completedAt: new Date(),
      },
      {
        user: premiumUser._id,
        title: 'Staff Engineer Behavioral Interview',
        jobTitle: 'Staff Engineer',
        company: 'Stripe',
        type: 'behavioral',
        difficulty: 'staff',
        questions: sampleQuestions.map(q => ({ ...q, userAnswer: undefined, aiFeedback: undefined, answeredAt: undefined })),
        status: 'pending',
        skills: ['Leadership', 'System Design', 'Cross-team collaboration'],
      },
      {
        user: freeUser._id,
        title: 'Junior Developer Interview',
        jobTitle: 'Junior Web Developer',
        company: 'Local Startup',
        type: 'technical',
        difficulty: 'entry',
        questions: sampleQuestions.slice(0, 1),
        status: 'in_progress',
        startedAt: new Date(),
        skills: ['JavaScript', 'React', 'HTML', 'CSS'],
      },
    ]);

    // ── Notifications ────────────────────────────────────────
    logger.info('🔔 Creating notifications...');
    await Notification.insertMany([
      {
        user: premiumUser._id,
        type: 'welcome',
        title: 'Welcome to SkillSync AI! 🎉',
        message: 'Start by uploading your resume and let AI help you land your dream job.',
        isRead: true,
        readAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        user: premiumUser._id,
        type: 'ats_score_ready',
        title: 'ATS Score Ready 📊',
        message: 'Your resume "Senior Developer — Tech Companies" scored 87/100 on ATS compatibility.',
        data: { score: 87 },
        isRead: false,
      },
      {
        user: premiumUser._id,
        type: 'ai_feedback_ready',
        title: 'AI Feedback Ready 🤖',
        message: 'Expert AI analysis complete. Your resume scored 83/100 with 4 key strengths identified.',
        isRead: false,
      },
      {
        user: premiumUser._id,
        type: 'interview_completed',
        title: 'Interview Completed! 🎯',
        message: 'You scored 81/100 on your Senior React Developer interview. Great performance!',
        data: { score: 81 },
        isRead: false,
      },
      {
        user: freeUser._id,
        type: 'welcome',
        title: 'Welcome to SkillSync AI! 🎉',
        message: 'Your career journey starts now. Create your first resume to get an ATS score.',
        isRead: false,
      },
    ]);

    // ── Summary ─────────────────────────────────────────────
    logger.info('\n✅ Seed complete!\n');
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.info('  Demo Credentials');
    logger.info('  ───────────────────────────────────────');
    logger.info('  Admin:   admin@skillsync.ai / Admin123!');
    logger.info('  Premium: alex@skillsync.ai  / User1234!');
    logger.info('  Free:    user@skillsync.ai  / User1234!');
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    logger.error('Seed failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
