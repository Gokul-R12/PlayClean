import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Card({ children, className, variant = 'default', ...props }) {
  const baseStyles = 'rounded-lg overflow-hidden';
  
  const variants = {
    default: 'bg-white shadow-soft border border-pc-cream',
    warm: 'bg-pc-off-white shadow-soft border border-pc-cream',
    glass: 'glass-card-warm',
  };

  return (
    <div className={twMerge(clsx(baseStyles, variants[variant], className))} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div className={twMerge(clsx('px-6 py-4 border-b border-pc-cream', className))} {...props}>
      {children}
    </div>
  );
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={twMerge(clsx('px-6 py-4', className))} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className, ...props }) {
  return (
    <div className={twMerge(clsx('px-6 py-4 bg-pc-off-white border-t border-pc-cream', className))} {...props}>
      {children}
    </div>
  );
}
