import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/user.model.js';
import Interview from '../models/interview.model.js';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillsync_test';

let accessToken;
let userId;

const testUser = { name: 'Interview Tester', email: 'interview@test.com', password: 'TestPass1!' };

const sampleInterview = {
  jobTitle:   'Frontend Developer',
  company:    'Test Corp',
  type:       'technical',
  difficulty: 'mid',
  skills:     ['React', 'TypeScript', 'CSS'],
};

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
  const res   = await request(app).post('/api/auth/register').send(testUser);
  accessToken = res.body.data.accessToken;
  userId      = res.body.data.user._id;
});

afterAll(async () => {
  await User.deleteMany({ email: testUser.email });
  await Interview.deleteMany({ user: userId });
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Interview.deleteMany({ user: userId });
});

describe('POST /api/interviews', () => {
  it('requires jobTitle', async () => {
    const res = await request(app)
      .post('/api/interviews')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ type: 'technical', difficulty: 'mid' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/interviews').send(sampleInterview);
    expect(res.status).toBe(401);
  });

  // Note: Full creation test omitted to avoid calling Gemini AI in unit tests.
  // Integration with actual AI calls is tested in E2E test suite.
});

describe('GET /api/interviews', () => {
  it('returns empty list when no interviews', async () => {
    const res = await request(app)
      .get('/api/interviews')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data.interviews)).toBe(true);
    expect(res.body.data.interviews).toHaveLength(0);
    expect(res.body.data.pagination).toBeDefined();
  });

  it('supports pagination params', async () => {
    const res = await request(app)
      .get('/api/interviews?page=1&limit=5')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.pagination.limit).toBe(5);
  });

  it('filters by status', async () => {
    // Create a mock interview directly in DB (bypass AI)
    await Interview.create({
      user:       userId,
      title:      'Test Interview',
      jobTitle:   'Developer',
      type:       'technical',
      difficulty: 'mid',
      questions:  [],
      status:     'completed',
    });

    const res = await request(app)
      .get('/api/interviews?status=completed')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.interviews.every((i: any) => i.status === 'completed')).toBe(true);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/interviews');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/interviews/:id', () => {
  let interviewId: string;

  beforeEach(async () => {
    const iv = await Interview.create({
      user:       userId,
      title:      'Get Test Interview',
      jobTitle:   'Developer',
      type:       'mixed',
      difficulty: 'entry',
      questions:  [],
      status:     'pending',
    });
    interviewId = iv._id.toString();
  });

  it('gets an interview and sets status to in_progress', async () => {
    const res = await request(app)
      .get(`/api/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.interview._id).toBe(interviewId);
    expect(res.body.data.interview.status).toBe('in_progress');
  });

  it('returns 404 for non-existent interview', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res    = await request(app)
      .get(`/api/interviews/${fakeId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(404);
  });

  it('cannot access another user\'s interview', async () => {
    const otherUser = await User.create({
      name: 'Other', email: 'other@test.com', password: 'TestPass1!',
    });
    const otherIV = await Interview.create({
      user: otherUser._id, title: 'Other IV', jobTitle: 'Dev',
      type: 'hr', difficulty: 'mid', questions: [], status: 'pending',
    });

    const res = await request(app)
      .get(`/api/interviews/${otherIV._id}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(404); // Should not be visible to other user

    await User.findByIdAndDelete(otherUser._id);
    await Interview.findByIdAndDelete(otherIV._id);
  });
});

describe('POST /api/interviews/:id/complete', () => {
  let interviewId: string;

  beforeEach(async () => {
    const iv = await Interview.create({
      user:       userId,
      title:      'Complete Test',
      jobTitle:   'Engineer',
      type:       'behavioral',
      difficulty: 'senior',
      questions:  [
        {
          id: 'q1', question: 'Tell me about yourself.',
          category: 'behavioral', difficulty: 'easy',
          expectedAnswer: 'Background summary.',
          tips: [],
          userAnswer:  'I am a developer.',
          aiFeedback:  { score: 80, strengths: ['Clear'], improvements: [], betterAnswer: '', passed: true },
          answeredAt:  new Date(),
        },
      ],
      status:     'in_progress',
      startedAt:  new Date(Date.now() - 10 * 60 * 1000), // 10 min ago
    });
    interviewId = iv._id.toString();
  });

  it('completes the interview and calculates score', async () => {
    const res = await request(app)
      .post(`/api/interviews/${interviewId}/complete`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.interview.status).toBe('completed');
    expect(res.body.data.interview.overallScore).toBe(80);
    expect(res.body.data.interview.duration).toBeGreaterThanOrEqual(0);
  });

  it('is idempotent — completing twice returns same result', async () => {
    await request(app)
      .post(`/api/interviews/${interviewId}/complete`)
      .set('Authorization', `Bearer ${accessToken}`);

    const res = await request(app)
      .post(`/api/interviews/${interviewId}/complete`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.interview.status).toBe('completed');
  });
});

describe('DELETE /api/interviews/:id', () => {
  let interviewId: string;

  beforeEach(async () => {
    const iv = await Interview.create({
      user:       userId,
      title:      'Delete Me',
      jobTitle:   'PM',
      type:       'hr',
      difficulty: 'entry',
      questions:  [],
      status:     'pending',
    });
    interviewId = iv._id.toString();
  });

  it('deletes an interview', async () => {
    const res = await request(app)
      .delete(`/api/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await request(app)
      .get(`/api/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(check.status).toBe(404);
  });
});
