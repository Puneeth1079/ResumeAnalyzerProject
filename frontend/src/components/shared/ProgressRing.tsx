import React from 'react';
import { motion } from 'framer-motion';

interface ProgressRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  score = 0,
  size = 120,
  strokeWidth = 10,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min(Math.max(score, 0), 100);
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine color based on threshold
  let strokeColor = '#EF4444'; // Red (0-40)
  if (percentage > 40 && percentage <= 70) {
    strokeColor = '#F59E0B'; // Yellow (41-70)
  } else if (percentage > 70) {
    strokeColor = '#22C55E'; // Green (71-100)
  }

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background Circle */}
        <circle
          className="stroke-surface-border"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        {/* Animated Progress Circle */}
        <motion.circle
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeLinecap="round"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      {/* Center Label */}
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold font-mono text-text-primary">
          {percentage}
        </span>
        <span className="text-[10px] uppercase font-mono tracking-widest text-text-muted">
          Score
        </span>
      </div>
    </div>
  );
};
