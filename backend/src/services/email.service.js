import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: { rejectUnauthorized: process.env.NODE_ENV === 'production' },
  });

  return transporter;
}

const FROM = process.env.EMAIL_FROM || 'SkillSync AI <noreply@skillsync.ai>';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// ── HTML template wrapper ────────────────────────────────────────────────────
function emailTemplate(title, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
           background: #0a0a1a; color: #e5e7eb; line-height: 1.6; }
    .wrapper { max-width: 580px; margin: 0 auto; padding: 40px 20px; }
    .card    { background: #1a1a2e; border: 1px solid rgba(255,255,255,0.08);
               border-radius: 16px; padding: 40px; }
    .logo    { display: flex; align-items: center; gap: 10px; margin-bottom: 32px; }
    .logo-icon { width: 36px; height: 36px; background: linear-gradient(135deg,#6366f1,#d946ef);
                 border-radius: 10px; display: inline-block; }
    .logo-text { font-size: 18px; font-weight: 700; color: #fff; }
    h1    { font-size: 24px; font-weight: 800; color: #fff; margin-bottom: 12px; }
    p     { color: #9ca3af; margin-bottom: 16px; font-size: 15px; }
    .btn  { display: inline-block; padding: 14px 28px; background: #6366f1;
            color: #fff !important; text-decoration: none; border-radius: 12px;
            font-weight: 600; font-size: 15px; margin: 8px 0 24px; }
    .divider { border: none; border-top: 1px solid rgba(255,255,255,0.06); margin: 24px 0; }
    .footer  { text-align: center; color: #4b5563; font-size: 12px; margin-top: 32px; }
    .badge   { display: inline-block; padding: 4px 12px; background: rgba(99,102,241,0.15);
               color: #818cf8; border: 1px solid rgba(99,102,241,0.3);
               border-radius: 999px; font-size: 12px; font-weight: 600; margin-bottom: 20px; }
    .stat    { background: rgba(255,255,255,0.04); border-radius: 10px; padding: 16px;
               margin-bottom: 12px; }
    .stat-label { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
    .stat-value { color: #fff; font-size: 22px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="card">
      <div class="logo">
        <span class="logo-icon"></span>
        <span class="logo-text">SkillSync AI</span>
      </div>
      ${content}
    </div>
    <div class="footer">
      <p>© 2025 SkillSync AI &nbsp;·&nbsp; <a href="${CLIENT_URL}" style="color:#6366f1;">skillsync.ai</a></p>
      <p style="margin-top:6px;">You're receiving this because you have an account on SkillSync AI.</p>
    </div>
  </div>
</body>
</html>`;
}

// ── Send helper ──────────────────────────────────────────────────────────────
async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    logger.warn(`[Email] SMTP not configured — would have sent "${subject}" to ${to}`);
    return;
  }
  try {
    const info = await getTransporter().sendMail({ from: FROM, to, subject, html });
    logger.info(`[Email] Sent "${subject}" to ${to} (${info.messageId})`);
    return info;
  } catch (error) {
    logger.error(`[Email] Failed to send "${subject}" to ${to}:`, error.message);
    // Non-fatal: don't throw, email failure shouldn't break app flow
  }
}

// ── Email templates ──────────────────────────────────────────────────────────

export async function sendWelcomeEmail(user) {
  await sendMail({
    to: user.email,
    subject: '🎉 Welcome to SkillSync AI — Let\'s land your dream job!',
    html: emailTemplate('Welcome to SkillSync AI', `
      <span class="badge">✨ Welcome aboard</span>
      <h1>Hi ${user.name.split(' ')[0]}, welcome!</h1>
      <p>You've just joined 50,000+ professionals using SkillSync AI to accelerate their careers with the power of AI.</p>
      <p>Here's what you can do right now:</p>
      <div class="stat">
        <div class="stat-label">Step 1</div>
        <p style="color:#e5e7eb;margin-bottom:0;">📄 <strong>Upload your resume</strong> — get an instant ATS compatibility score</p>
      </div>
      <div class="stat">
        <div class="stat-label">Step 2</div>
        <p style="color:#e5e7eb;margin-bottom:0;">🤖 <strong>Get AI feedback</strong> — expert-level critique in seconds</p>
      </div>
      <div class="stat">
        <div class="stat-label">Step 3</div>
        <p style="color:#e5e7eb;margin-bottom:0;">🎤 <strong>Practice interviews</strong> — AI-generated questions for your target role</p>
      </div>
      <a href="${CLIENT_URL}/dashboard" class="btn">Go to Dashboard →</a>
      <hr class="divider" />
      <p style="font-size:13px;">Questions? Reply to this email — we read every one.</p>
    `),
  });
}

export async function sendPasswordResetEmail(user, resetToken) {
  const resetUrl = `${CLIENT_URL}/reset-password?token=${resetToken}`;
  await sendMail({
    to: user.email,
    subject: '🔐 Reset your SkillSync AI password',
    html: emailTemplate('Reset Your Password', `
      <h1>Reset your password</h1>
      <p>We received a request to reset the password for your account (<strong>${user.email}</strong>).</p>
      <p>Click the button below to set a new password. This link expires in <strong>1 hour</strong>.</p>
      <a href="${resetUrl}" class="btn">Reset Password →</a>
      <hr class="divider" />
      <p style="font-size:13px;">If you didn't request this, you can safely ignore this email. Your password won't change.</p>
      <p style="font-size:12px;color:#4b5563;word-break:break-all;">Or copy this link: ${resetUrl}</p>
    `),
  });
}

export async function sendATSResultEmail(user, resume, score) {
  const scoreColor = score >= 75 ? '#22c55e' : score >= 50 ? '#eab308' : '#ef4444';
  const scoreLabel = score >= 75 ? '🟢 Excellent' : score >= 50 ? '🟡 Good' : '🔴 Needs Work';
  await sendMail({
    to: user.email,
    subject: `📊 Your ATS Score is ready — ${score}/100`,
    html: emailTemplate('ATS Score Ready', `
      <span class="badge">📊 ATS Analysis Complete</span>
      <h1>Your ATS score is ready</h1>
      <p>We've finished analyzing your resume "<strong>${resume.title}</strong>".</p>
      <div class="stat" style="text-align:center;">
        <div class="stat-label">ATS Compatibility Score</div>
        <div class="stat-value" style="color:${scoreColor};font-size:48px;">${score}<span style="font-size:24px;color:#6b7280;">/100</span></div>
        <p style="color:${scoreColor};margin-bottom:0;font-weight:600;">${scoreLabel}</p>
      </div>
      <a href="${CLIENT_URL}/resumes/${resume._id}" class="btn">View Full Report →</a>
      <hr class="divider" />
      <p style="font-size:13px;">Log in to see keyword analysis, section breakdown, and improvement suggestions.</p>
    `),
  });
}

export async function sendInterviewCompleteEmail(user, interview) {
  const scoreColor = interview.overallScore >= 75 ? '#22c55e' : interview.overallScore >= 50 ? '#eab308' : '#ef4444';
  await sendMail({
    to: user.email,
    subject: `🎯 Interview complete — You scored ${interview.overallScore}/100`,
    html: emailTemplate('Interview Complete', `
      <span class="badge">🎯 Interview Session Complete</span>
      <h1>Nice work, ${user.name.split(' ')[0]}!</h1>
      <p>You've completed your <strong>${interview.title}</strong> mock interview session.</p>
      <div class="stat" style="text-align:center;">
        <div class="stat-label">Overall Score</div>
        <div class="stat-value" style="color:${scoreColor};font-size:48px;">${interview.overallScore}<span style="font-size:24px;color:#6b7280;">/100</span></div>
      </div>
      <div class="stat">
        <div class="stat-label">Session Details</div>
        <p style="color:#e5e7eb;margin-bottom:4px;">📋 Role: <strong>${interview.jobTitle}</strong></p>
        <p style="color:#e5e7eb;margin-bottom:4px;">🏢 Company: <strong>${interview.company || 'General'}</strong></p>
        <p style="color:#e5e7eb;margin-bottom:0;">⏱️ Duration: <strong>${interview.duration || 0} minutes</strong></p>
      </div>
      <a href="${CLIENT_URL}/interviews/${interview._id}" class="btn">Review AI Feedback →</a>
    `),
  });
}

export async function sendEmailVerification(user, verifyToken) {
  const verifyUrl = `${CLIENT_URL}/verify-email?token=${verifyToken}`;
  await sendMail({
    to: user.email,
    subject: '✅ Verify your SkillSync AI email',
    html: emailTemplate('Verify Your Email', `
      <h1>Verify your email</h1>
      <p>One quick step — click the button below to verify your email address and unlock all features.</p>
      <a href="${verifyUrl}" class="btn">Verify Email →</a>
      <hr class="divider" />
      <p style="font-size:13px;">This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
    `),
  });
}
