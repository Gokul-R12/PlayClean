import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

export function IconButton({ 
  icon: Icon, 
  onClick, 
  className, 
  variant = 'ghost', 
  size = 'md',
  disabled,
  ...props 
}) {
  const baseStyles = 'inline-flex items-center justify-center rounded-circular transition-colors focus:outline-none focus:ring-2 focus:ring-pc-orange focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    primary: 'bg-pc-orange text-white hover:bg-pc-orange-light shadow-soft',
    secondary: 'bg-pc-cream text-pc-brown hover:bg-pc-off-white',
    ghost: 'bg-transparent text-pc-brown hover:bg-pc-cream hover:text-pc-orange',
  };

  const sizes = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  };

  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  const classes = twMerge(
    clsx(
      baseStyles,
      variants[variant],
      sizes[size],
      className
    )
  );

  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.05 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      <Icon size={iconSizes[size]} />
    </motion.button>
  );
}
