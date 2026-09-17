import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function ActivityOption({ 
  label, 
  number,
  isSelected = false, 
  isCorrect = null, // true, false, or null
  onClick, 
  disabled = false,
  className 
}) {
  const getStyles = () => {
    if (isCorrect === true) return 'bg-green-100 border-green-500 text-green-900 border-b-4';
    if (isCorrect === false) return 'bg-red-100 border-red-500 text-red-900 border-b-4';
    if (isSelected) return 'bg-pc-cream border-pc-orange-light text-pc-orange-dark border-b-4';
    return 'bg-white border-pc-cream text-pc-brown border-b-4 hover:bg-pc-off-white';
  };

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.01 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={twMerge(
        clsx(
          'w-full flex items-center p-4 rounded-xl border-2 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-pc-orange focus:ring-offset-2',
          getStyles(),
          disabled && isCorrect === null && !isSelected ? 'opacity-50 cursor-not-allowed' : '',
          className
        )
      )}
    >
      {number && (
        <div className="flex-shrink-0 w-8 h-8 rounded-md bg-white/50 border border-current flex items-center justify-center font-bold mr-4">
          {number}
        </div>
      )}
      <span className="text-body font-medium flex-1">{label}</span>
    </motion.button>
  );
}
