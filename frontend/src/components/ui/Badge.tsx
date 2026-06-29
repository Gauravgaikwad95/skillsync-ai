import { cn } from '../../utils/cn';

type BadgeVariant =
  | 'primary' | 'success' | 'warning' | 'error'
  | 'purple' | 'blue' | 'cyan' | 'gray' | 'yellow';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'xs' | 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

const VARIANTS: Record<BadgeVariant, string> = {
  primary: 'bg-primary-500/15 text-primary-300 border-primary-500/25',
  success: 'bg-green-500/15   text-green-400  border-green-500/25',
  warning: 'bg-yellow-500/15  text-yellow-400 border-yellow-500/25',
  error:   'bg-red-500/15     text-red-400    border-red-500/25',
  purple:  'bg-purple-500/15  text-purple-400 border-purple-500/25',
  blue:    'bg-blue-500/15    text-blue-400   border-blue-500/25',
  cyan:    'bg-cyan-500/15    text-cyan-400   border-cyan-500/25',
  gray:    'bg-gray-500/15    text-gray-400   border-gray-500/25',
  yellow:  'bg-yellow-500/15  text-yellow-300 border-yellow-500/25',
};

const DOT_COLORS: Record<BadgeVariant, string> = {
  primary: 'bg-primary-400',
  success: 'bg-green-400',
  warning: 'bg-yellow-400',
  error:   'bg-red-400',
  purple:  'bg-purple-400',
  blue:    'bg-blue-400',
  cyan:    'bg-cyan-400',
  gray:    'bg-gray-400',
  yellow:  'bg-yellow-300',
};

const SIZES = {
  xs: 'text-[10px] px-2 py-0.5',
  sm: 'text-xs    px-2.5 py-1',
  md: 'text-sm    px-3 py-1.5',
};

export default function Badge({
  children,
  variant = 'gray',
  size = 'sm',
  dot = false,
  className,
}: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 font-semibold rounded-full border',
      VARIANTS[variant],
      SIZES[size],
      className
    )}>
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', DOT_COLORS[variant])} />
      )}
      {children}
    </span>
  );
}

// ── Convenience exports ───────────────────────────────────────────────────────

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    active:      { label: 'Active',       variant: 'success' },
    draft:       { label: 'Draft',        variant: 'warning' },
    archived:    { label: 'Archived',     variant: 'gray'    },
    pending:     { label: 'Pending',      variant: 'gray'    },
    in_progress: { label: 'In Progress',  variant: 'yellow'  },
    completed:   { label: 'Completed',    variant: 'success' },
  };
  const config = map[status] ?? { label: status, variant: 'gray' as BadgeVariant };
  return <Badge variant={config.variant} dot>{config.label}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  const map: Record<string, { variant: BadgeVariant }> = {
    admin:     { variant: 'error'   },
    premium:   { variant: 'yellow' },
    recruiter: { variant: 'blue'   },
    user:      { variant: 'gray'   },
  };
  const config = map[role] ?? { variant: 'gray' as BadgeVariant };
  return (
    <Badge variant={config.variant} className="uppercase tracking-wider text-[10px]">
      {role}
    </Badge>
  );
}

export function PlanBadge({ plan }: { plan: string }) {
  const map: Record<string, { variant: BadgeVariant }> = {
    enterprise: { variant: 'error'   },
    pro:        { variant: 'primary' },
    free:       { variant: 'gray'    },
  };
  const config = map[plan] ?? { variant: 'gray' as BadgeVariant };
  return <Badge variant={config.variant}>{plan.charAt(0).toUpperCase() + plan.slice(1)}</Badge>;
}
