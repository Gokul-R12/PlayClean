import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className, 
  disabled, 
  fullWidth,
  onClick,
  ...props 
}) {
  const baseStyles = 'inline-flex items-center justify-center font-bold font-outfit uppercase tracking-wide rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none';
  
  const variants = {
    primary: 'bg-pc-orange text-white hover:bg-pc-orange-light focus:ring-pc-orange border-b-4 border-pc-orange-dark active:border-b-0 active:translate-y-1',
    secondary: 'bg-pc-cream text-pc-brown hover:bg-pc-off-white focus:ring-pc-brown border-b-4 border-[#e3d1b8] active:border-b-0 active:translate-y-1',
    ghost: 'bg-transparent text-pc-brown hover:bg-pc-cream focus:ring-pc-brown active:bg-[#e3d1b8]',
    danger: 'bg-red-500 text-white hover:bg-red-400 focus:ring-red-500 border-b-4 border-red-700 active:border-b-0 active:translate-y-1',
    success: 'bg-green-500 text-white hover:bg-green-400 focus:ring-green-500 border-b-4 border-green-700 active:border-b-0 active:translate-y-1',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-base px-6 py-3',
  };

  const classes = twMerge(
    clsx(
      baseStyles,
      variants[variant],
      sizes[size],
      fullWidth && 'w-full',
      className
    )
  );

  return (
    <motion.button
      whileHover={disabled || variant === 'ghost' ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      <span className={variant !== 'ghost' && !disabled ? 'mb-[-2px]' : ''}>{children}</span>
    </motion.button>
  );
}
