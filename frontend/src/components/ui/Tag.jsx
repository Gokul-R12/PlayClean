import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Tag({ children, variant = 'default', size = 'md', className, ...props }) {
  const baseStyles = 'inline-flex items-center justify-center font-bold font-outfit uppercase tracking-wider rounded-pill select-none';
  
  const variants = {
    default: 'bg-pc-cream text-pc-brown',
    orange: 'bg-pc-orange text-white',
    success: 'bg-green-100 text-green-800',
    danger: 'bg-red-100 text-red-800',
    outline: 'bg-transparent border-2 border-pc-brown text-pc-brown',
  };

  const sizes = {
    sm: 'text-[10px] px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5',
  };

  return (
    <span 
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))} 
      {...props}
    >
      {children}
    </span>
  );
}
