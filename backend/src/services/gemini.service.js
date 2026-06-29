import { GoogleGenerativeAI } from '@google/generative-ai';
import logger from '../utils/logger.js';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function getModel(modelName = 'gemini-1.5-flash') {
  return genAI.getGenerativeModel({ model: modelName });
}

// ATS Resume Scanner
export async function analyzeResumeATS(resumeContent, jobDescription = null) {
  const model = getModel();

  const prompt = `
You are an expert ATS (Applicant Tracking System) analyzer. Analyze this resume and provide a detailed ATS compatibility report.

RESUME:
${JSON.stringify(resumeContent, null, 2)}

${jobDescription ? `TARGET JOB DESCRIPTION:\n${jobDescription}` : ''}

Respond ONLY with valid JSON in this exact structure:
{
  "score": <number 0-100>,
  "keywords": [<array of keywords found in resume>],
  "missingKeywords": [<array of important missing keywords>],
  "suggestions": [<array of specific actionable suggestions>],
  "breakdown": {
    "formatting": <number 0-100>,
    "keywords": <number 0-100>,
    "experience": <number 0-100>,
    "education": <number 0-100>,
    "skills": <number 0-100>
  },
  "strengths": [<array of resume strengths>],
  "criticalIssues": [<array of critical problems to fix>]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    logger.error('ATS analysis error:', error);
    throw new Error('Failed to analyze resume. Please try again.');
  }
}

// AI Resume Feedback
export async function generateResumeFeedback(resumeContent) {
  const model = getModel();

  const prompt = `
You are a senior career coach and professional resume writer with 15+ years of experience. 
Provide comprehensive, actionable feedback on this resume.

RESUME:
${JSON.stringify(resumeContent, null, 2)}

Respond ONLY with valid JSON:
{
  "overall": "<2-3 sentence overall assessment>",
  "score": <number 0-100>,
  "strengths": [<array of 3-5 specific strengths>],
  "improvements": [<array of 3-5 specific areas to improve>],
  "suggestions": [<array of 5-7 actionable suggestions with examples>],
  "impactStatements": [<array of suggestions for quantifiable achievements>],
  "toneAnalysis": "<assessment of professional tone>",
  "readabilityScore": <number 0-100>,
  "sectionFeedback": {
    "summary": "<feedback on professional summary>",
    "experience": "<feedback on work experience section>",
    "skills": "<feedback on skills section>",
    "education": "<feedback on education section>"
  }
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    logger.error('Resume feedback error:', error);
    throw new Error('Failed to generate feedback. Please try again.');
  }
}

// AI Interview Question Generator
export async function generateInterviewQuestions(params) {
  const { jobTitle, company, type, difficulty, skills = [] } = params;
  const model = getModel();

  const prompt = `
You are an expert technical interviewer and career coach. Generate a comprehensive interview question set.

Job Title: ${jobTitle}
Company: ${company || 'Tech company'}
Interview Type: ${type}
Difficulty Level: ${difficulty}
Key Skills: ${skills.join(', ')}

Generate exactly 10 interview questions. Respond ONLY with valid JSON:
{
  "questions": [
    {
      "id": "<unique-id>",
      "question": "<the interview question>",
      "category": "<behavioral|technical|situational|culture-fit>",
      "difficulty": "<easy|medium|hard>",
      "expectedAnswer": "<what a great answer would cover>",
      "tips": [<array of 2-3 tips for answering this question>],
      "followUpQuestions": [<array of 1-2 follow-up questions>]
    }
  ],
  "interviewTips": [<array of 5 general tips for this specific interview>],
  "commonMistakes": [<array of 3 common mistakes to avoid>]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    logger.error('Interview generation error:', error);
    throw new Error('Failed to generate interview questions. Please try again.');
  }
}

// AI Interview Answer Feedback
export async function evaluateInterviewAnswer(question, userAnswer, jobContext) {
  const model = getModel();

  const prompt = `
You are an expert interviewer. Evaluate this interview answer objectively and constructively.

Job Context: ${jobContext}
Question: ${question.question}
Category: ${question.category}
Expected Coverage: ${question.expectedAnswer}

User's Answer: ${userAnswer}

Respond ONLY with valid JSON:
{
  "score": <number 0-100>,
  "strengths": [<array of 2-3 things done well>],
  "improvements": [<array of 2-3 areas to improve>],
  "betterAnswer": "<a significantly improved version of the answer using STAR method if applicable>",
  "keyMissed": [<array of key points that were missed>],
  "communication": "<assessment of clarity and communication>",
  "confidence": "<assessment of confidence and professionalism>",
  "passed": <boolean - would this answer pass in a real interview>
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    logger.error('Answer evaluation error:', error);
    throw new Error('Failed to evaluate answer. Please try again.');
  }
}

// Generate Resume Summary
export async function generateResumeSummary(profileData) {
  const model = getModel();

  const prompt = `
Based on this professional profile, write 3 different professional summary options for a resume.
Make them compelling, specific, and achievement-focused.

Profile: ${JSON.stringify(profileData, null, 2)}

Respond ONLY with valid JSON:
{
  "summaries": [
    {
      "style": "executive",
      "text": "<executive style summary 2-3 sentences>"
    },
    {
      "style": "achievement-focused",
      "text": "<achievement focused summary 2-3 sentences>"
    },
    {
      "style": "skill-focused",
      "text": "<skill focused summary 2-3 sentences>"
    }
  ]
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');
    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    logger.error('Summary generation error:', error);
    throw new Error('Failed to generate summary. Please try again.');
  }
}
