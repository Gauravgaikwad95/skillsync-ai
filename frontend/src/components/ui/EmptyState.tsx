import { type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
    variant?: 'primary' | 'secondary';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  size = 'md',
  className,
}: EmptyStateProps) {
  const sizes = {
    sm: { icon: 'w-8 h-8',  iconWrap: 'w-14 h-14 rounded-xl', title: 'text-base', py: 'py-8'  },
    md: { icon: 'w-10 h-10', iconWrap: 'w-18 h-18 rounded-2xl', title: 'text-lg',  py: 'py-14' },
    lg: { icon: 'w-12 h-12', iconWrap: 'w-20 h-20 rounded-2xl', title: 'text-xl',  py: 'py-20' },
  };
  const s = sizes[size];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn('flex flex-col items-center justify-center text-center', s.py, className)}
    >
      {/* Icon */}
      <div className={cn(
        'flex items-center justify-center mb-4 bg-white/5 border border-white/8',
        s.iconWrap
      )}>
        <Icon className={cn(s.icon, 'text-gray-500')} />
      </div>

      {/* Text */}
      <h3 className={cn('font-bold text-white mb-2', s.title)}>{title}</h3>
      {description && (
        <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6">{description}</p>
      )}

      {/* Actions */}
      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          {action && (() => {
            const ActionIcon = action.icon;
            return (
              <button
                onClick={action.onClick}
                className={action.variant === 'secondary' ? 'btn-secondary text-sm' : 'btn-primary text-sm'}
              >
                <span className="flex items-center gap-2">
                  {ActionIcon && <ActionIcon className="w-4 h-4" />}
                  {action.label}
                </span>
              </button>
            );
          })()}
          {secondaryAction && (
            <button onClick={secondaryAction.onClick} className="btn-ghost text-sm">
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
