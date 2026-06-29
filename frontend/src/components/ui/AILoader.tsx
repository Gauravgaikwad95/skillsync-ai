import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface AILoaderProps {
  message?: string;
  submessage?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function AILoader({
  message = 'AI is analyzing...',
  submessage = 'This may take a few seconds',
  size = 'md'
}: AILoaderProps) {
  const dotSizes = { sm: 'w-1.5 h-1.5', md: 'w-2 h-2', lg: 'w-2.5 h-2.5' };
  const iconSizes = { sm: 'w-5 h-5', md: 'w-7 h-7', lg: 'w-10 h-10' };
  const containerSizes = { sm: 'w-10 h-10', md: 'w-14 h-14', lg: 'w-20 h-20' };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      {/* Animated icon */}
      <div className="relative">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className={`${containerSizes[size]} rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20
            border border-primary-500/30 flex items-center justify-center`}
        >
          <Sparkles className={`${iconSizes[size]} text-primary-400`} />
        </motion.div>

        {/* Orbiting dots */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={`absolute ${dotSizes[size]} rounded-full bg-primary-400`}
            animate={{
              rotate: [0, 360],
              x: [0, Math.cos((i * 2 * Math.PI) / 3) * 28, 0],
              y: [0, Math.sin((i * 2 * Math.PI) / 3) * 28, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'linear',
            }}
            style={{
              top: '50%',
              left: '50%',
              marginTop: '-4px',
              marginLeft: '-4px',
            }}
          />
        ))}
      </div>

      {/* Pulsing message */}
      <div className="text-center">
        <motion.p
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-white font-semibold text-sm"
        >
          {message}
        </motion.p>
        {submessage && (
          <p className="text-gray-500 text-xs mt-1">{submessage}</p>
        )}
      </div>

      {/* Progress shimmer bar */}
      <div className="w-48 h-1 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  );
}
