// ── Password ──────────────────────────────────────────────────────────────────

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  color: string;
  rules: { label: string; passed: boolean }[];
}

export function checkPasswordStrength(password: string): PasswordStrength {
  const rules = [
    { label: 'At least 8 characters',  passed: password.length >= 8 },
    { label: 'Uppercase letter',        passed: /[A-Z]/.test(password) },
    { label: 'Lowercase letter',        passed: /[a-z]/.test(password) },
    { label: 'Number',                  passed: /[0-9]/.test(password) },
    { label: 'Special character',       passed: /[^A-Za-z0-9]/.test(password) },
  ];
  const passed = rules.filter(r => r.passed).length;
  const scores = [
    { score: 0 as const, label: 'Very Weak' as const, color: 'bg-red-500' },
    { score: 1 as const, label: 'Weak'      as const, color: 'bg-orange-500' },
    { score: 2 as const, label: 'Fair'      as const, color: 'bg-yellow-500' },
    { score: 3 as const, label: 'Strong'    as const, color: 'bg-blue-500' },
    { score: 4 as const, label: 'Very Strong' as const, color: 'bg-green-500' },
  ];
  const index = Math.min(Math.floor((passed / rules.length) * 4), 4) as 0|1|2|3|4;
  return { ...scores[index], rules };
}

// ── Email ─────────────────────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ── URL ───────────────────────────────────────────────────────────────────────

export function isValidUrl(url: string): boolean {
  try {
    new URL(url.startsWith('http') ? url : `https://${url}`);
    return true;
  } catch {
    return false;
  }
}

export function normalizeUrl(url: string): string {
  if (!url) return '';
  return url.startsWith('http') ? url : `https://${url}`;
}

// ── File ──────────────────────────────────────────────────────────────────────

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ALLOWED_RESUME_TYPES = ['application/pdf'];
export const MAX_AVATAR_SIZE = 5 * 1024 * 1024;   // 5 MB
export const MAX_RESUME_SIZE = 10 * 1024 * 1024;  // 10 MB

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Please upload a JPEG, PNG, WebP, or GIF image.';
  if (file.size > MAX_AVATAR_SIZE) return 'Image must be smaller than 5 MB.';
  return null;
}

export function validateResumeFile(file: File): string | null {
  if (!ALLOWED_RESUME_TYPES.includes(file.type)) return 'Please upload a PDF file.';
  if (file.size > MAX_RESUME_SIZE) return 'Resume must be smaller than 10 MB.';
  return null;
}

// ── Resume content ────────────────────────────────────────────────────────────

export function isResumeComplete(content: any): { complete: boolean; missing: string[] } {
  const missing: string[] = [];
  const info = content?.personalInfo ?? {};
  if (!info.name?.trim())    missing.push('Full name');
  if (!info.email?.trim())   missing.push('Email address');
  if (!info.summary?.trim()) missing.push('Professional summary');
  if (!content?.experience?.length) missing.push('Work experience');
  if (!content?.education?.length)  missing.push('Education');
  if (!content?.skills?.technical?.length && !content?.skills?.soft?.length)
    missing.push('Skills');
  return { complete: missing.length === 0, missing };
}

// ── String ────────────────────────────────────────────────────────────────────

export function isBlank(value: string | null | undefined): boolean {
  return !value || value.trim().length === 0;
}

export function hasMinWords(text: string, min: number): boolean {
  return text.trim().split(/\s+/).filter(Boolean).length >= min;
}
