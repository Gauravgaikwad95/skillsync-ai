import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/user.model.js';
import Resume from '../models/resume.model.js';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillsync_test';

let accessToken;
let userId;

const testUser = { name: 'Resume Tester', email: 'resume@test.com', password: 'TestPass1!' };

const sampleResume = {
  title: 'My Test Resume',
  template: 'modern',
  content: {
    personalInfo: {
      name: 'Resume Tester',
      email: 'resume@test.com',
      summary: 'A test resume for unit testing.',
    },
    experience: [],
    education: [],
    skills: { technical: ['JavaScript', 'React'], soft: ['Communication'], languages: [], certifications: [] },
    projects: [],
  },
};

beforeAll(async () => {
  await mongoose.connect(MONGO_URI);
  const res = await request(app).post('/api/auth/register').send(testUser);
  accessToken = res.body.data.accessToken;
  userId = res.body.data.user._id;
});

afterAll(async () => {
  await User.deleteMany({ email: testUser.email });
  await Resume.deleteMany({ user: userId });
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Resume.deleteMany({ user: userId });
});

describe('POST /api/resumes', () => {
  it('creates a resume successfully', async () => {
    const res = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(sampleResume);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.resume.title).toBe(sampleResume.title);
    expect(res.body.data.resume.user).toBe(userId);
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/resumes').send(sampleResume);
    expect(res.status).toBe(401);
  });
});

describe('GET /api/resumes', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(sampleResume);
  });

  it('lists user resumes', async () => {
    const res = await request(app)
      .get('/api/resumes')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.resumes).toHaveLength(1);
    expect(res.body.data.pagination.total).toBe(1);
  });

  it('filters by status', async () => {
    const res = await request(app)
      .get('/api/resumes?status=active')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.resumes)).toBe(true);
  });
});

describe('GET /api/resumes/:id', () => {
  let resumeId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(sampleResume);
    resumeId = res.body.data.resume._id;
  });

  it('gets a specific resume', async () => {
    const res = await request(app)
      .get(`/api/resumes/${resumeId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.resume._id).toBe(resumeId);
  });

  it('returns 404 for non-existent resume', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/resumes/${fakeId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/resumes/:id', () => {
  let resumeId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(sampleResume);
    resumeId = res.body.data.resume._id;
  });

  it('updates a resume', async () => {
    const res = await request(app)
      .put(`/api/resumes/${resumeId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ title: 'Updated Title', status: 'active' });

    expect(res.status).toBe(200);
    expect(res.body.data.resume.title).toBe('Updated Title');
    expect(res.body.data.resume.status).toBe('active');
  });
});

describe('DELETE /api/resumes/:id', () => {
  let resumeId;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/resumes')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(sampleResume);
    resumeId = res.body.data.resume._id;
  });

  it('deletes a resume', async () => {
    const res = await request(app)
      .delete(`/api/resumes/${resumeId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await request(app)
      .get(`/api/resumes/${resumeId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(check.status).toBe(404);
  });
});
