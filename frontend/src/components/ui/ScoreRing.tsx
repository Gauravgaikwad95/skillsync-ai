import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  colorThresholds?: { good: number; warning: number };
  animate?: boolean;
}

export default function ScoreRing({
  score,
  size = 120,
  strokeWidth = 8,
  label,
  sublabel,
  colorThresholds = { good: 75, warning: 50 },
  animate: shouldAnimate = true,
}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const count = useMotionValue(0);
  const displayScore = useTransform(count, (v) => Math.round(v));
  const dashoffset = useTransform(count, (v) => circumference - (v / 100) * circumference);

  useEffect(() => {
    if (shouldAnimate) {
      const controls = animate(count, score, { duration: 1.4, ease: 'easeOut' });
      return controls.stop;
    } else {
      count.set(score);
    }
  }, [score, shouldAnimate, count]);

  const getColor = (s: number) => {
    if (s >= colorThresholds.good) return { stroke: '#22c55e', text: 'text-green-400', glow: '#22c55e' };
    if (s >= colorThresholds.warning) return { stroke: '#eab308', text: 'text-yellow-400', glow: '#eab308' };
    return { stroke: '#ef4444', text: 'text-red-400', glow: '#ef4444' };
  };

  const colors = getColor(score);
  const center = size / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background track */}
          <circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
          />
          {/* Glow filter */}
          <defs>
            <filter id={`glow-${size}`}>
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Progress arc */}
          <motion.circle
            cx={center} cy={center} r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            style={{ strokeDashoffset: dashoffset }}
            filter={`url(#glow-${size})`}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className={`font-bold ${colors.text} leading-none`} style={{
            fontSize: size * 0.22
          }}>
            {displayScore}
          </motion.span>
          <span className="text-gray-500 text-xs mt-0.5">/ 100</span>
        </div>
      </div>

      {label && (
        <div className="text-center">
          <p className="text-sm font-semibold text-white">{label}</p>
          {sublabel && <p className="text-xs text-gray-500 mt-0.5">{sublabel}</p>}
        </div>
      )}
    </div>
  );
}
