import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

// ── Date ─────────────────────────────────────────────────────────────────────

export function formatDate(date: string | Date | undefined | null, pattern = 'MMM d, yyyy'): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? format(d, pattern) : '—';
}

export function formatRelative(date: string | Date | undefined | null): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return isValid(d) ? formatDistanceToNow(d, { addSuffix: true }) : '—';
}

export function formatDuration(minutes: number | undefined | null): string {
  if (!minutes) return '—';
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// ── Score ─────────────────────────────────────────────────────────────────────

export function scoreLabel(score: number): string {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Needs Work';
}

export function scoreColor(score: number): string {
  if (score >= 75) return 'text-green-400';
  if (score >= 50) return 'text-yellow-400';
  return 'text-red-400';
}

export function scoreBgColor(score: number): string {
  if (score >= 75) return 'bg-green-500/15 border-green-500/25 text-green-400';
  if (score >= 50) return 'bg-yellow-500/15 border-yellow-500/25 text-yellow-400';
  return 'bg-red-500/15 border-red-500/25 text-red-400';
}

// ── Text ──────────────────────────────────────────────────────────────────────

export function truncate(str: string, length = 60): string {
  if (!str) return '';
  return str.length <= length ? str : `${str.slice(0, length)}…`;
}

export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function titleCase(str: string): string {
  return str
    .split(/[\s_-]+/)
    .map(word => capitalize(word))
    .join(' ');
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── Numbers ───────────────────────────────────────────────────────────────────

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ── Interview / Resume specifics ──────────────────────────────────────────────

export function interviewTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    behavioral: 'Behavioral',
    technical: 'Technical',
    'system-design': 'System Design',
    hr: 'HR',
    mixed: 'Mixed',
  };
  return labels[type] ?? titleCase(type);
}

export function difficultyLabel(difficulty: string): string {
  const labels: Record<string, string> = {
    entry: 'Entry Level',
    mid: 'Mid Level',
    senior: 'Senior Level',
    staff: 'Staff / Principal',
  };
  return labels[difficulty] ?? titleCase(difficulty);
}

export function resumeStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Draft',
    active: 'Active',
    archived: 'Archived',
  };
  return labels[status] ?? capitalize(status);
}
