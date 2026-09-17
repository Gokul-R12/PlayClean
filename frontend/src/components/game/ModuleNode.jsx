import React from 'react';
import { motion } from 'framer-motion';
import { Star, Lock, Check } from 'lucide-react';
import { clsx } from 'clsx';

export function ModuleNode({ 
  status = 'locked', // 'locked', 'available', 'completed'
  label,
  icon: Icon = Star,
  isActive = false,
  onClick,
  className 
}) {
  
  const statusStyles = {
    completed: 'bg-pc-orange text-white border-pc-orange-dark',
    available: 'bg-pc-cream text-pc-orange-dark border-pc-orange shadow-glow-orange',
    locked: 'bg-gray-100 text-gray-400 border-gray-200',
  };

  return (
    <div className={clsx('relative flex flex-col items-center group', className)}>
      <motion.button
        whileHover={status !== 'locked' ? { scale: 1.1 } : {}}
        whileTap={status !== 'locked' ? { scale: 0.95 } : {}}
        onClick={status !== 'locked' ? onClick : undefined}
        disabled={status === 'locked'}
        className={clsx(
          'w-16 h-16 rounded-circular flex items-center justify-center border-b-4 focus:outline-none focus:ring-4 focus:ring-pc-orange/30 transition-colors z-10',
          statusStyles[status],
          isActive && status === 'available' ? 'animate-bounce' : ''
        )}
      >
        {status === 'locked' ? (
          <Lock className="w-6 h-6" />
        ) : status === 'completed' ? (
          <Check className="w-8 h-8" strokeWidth={3} />
        ) : (
          <Icon className="w-8 h-8" />
        )}
      </motion.button>
      
      {/* Label bubble on hover/active */}
      {(isActive || status !== 'locked') && label && (
        <div className="absolute top-full mt-3 px-3 py-1.5 bg-white border border-pc-cream rounded-xl shadow-soft text-game-label text-pc-brown whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
          {label}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-t border-l border-pc-cream rotate-45" />
        </div>
      )}
    </div>
  );
}
