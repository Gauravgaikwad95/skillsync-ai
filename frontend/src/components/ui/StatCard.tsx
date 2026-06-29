import { type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: { value: number; label: string };
  subtitle?: string;
  delay?: number;
}

export default function StatCard({
  title, value, icon: Icon,
  iconColor = 'text-primary-400',
  iconBg = 'bg-primary-500/10',
  trend, subtitle, delay = 0
}: StatCardProps) {
  const trendIcon = trend
    ? trend.value > 0 ? TrendingUp : trend.value < 0 ? TrendingDown : Minus
    : null;
  const trendColor = trend
    ? trend.value > 0 ? 'text-green-400' : trend.value < 0 ? 'text-red-400' : 'text-gray-400'
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card group hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
          {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
        </div>
        <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0
          group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>

      {trend && trendIcon && (
        <div className={`flex items-center gap-1.5 mt-3 pt-3 border-t border-white/5 ${trendColor}`}>
          {(() => { const TIcon = trendIcon; return <TIcon className="w-3.5 h-3.5" />; })()}
          <span className="text-xs font-medium">
            {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
          </span>
        </div>
      )}
    </motion.div>
  );
}
