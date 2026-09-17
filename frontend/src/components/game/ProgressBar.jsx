import React from 'react';
import { motion } from 'framer-motion';

export function ProgressBar({ 
  progress, // 0 to 100
  color = 'orange', 
  height = 'md',
  showLabel = false,
  className 
}) {
  const heights = {
    sm: 'h-2',
    md: 'h-4',
    lg: 'h-6'
  };

  const colors = {
    orange: 'bg-pc-orange',
    green: 'bg-green-500',
    blue: 'bg-blue-500', // Only if needed for specific sports representation, otherwise avoid
  };

  return (
    <div className={`w-full bg-pc-cream rounded-pill overflow-hidden shadow-inner ${heights[height]} ${className || ''}`}>
      <motion.div 
        className={`${colors[color]} h-full rounded-pill relative`}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
        transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      >
        {showLabel && height === 'lg' && (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-md">
            {progress}%
          </div>
        )}
        {/* Shine effect for premium feel */}
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-white/20 rounded-t-pill" />
      </motion.div>
    </div>
  );
}
