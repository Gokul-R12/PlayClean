import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function GamePanel({ children, className, ...props }) {
  return (
    <div 
      className={twMerge(clsx(
        'w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-soft border-2 border-pc-cream overflow-hidden flex flex-col',
        className
      ))} 
      {...props}
    >
      {children}
    </div>
  );
}

export function GamePanelHeader({ children, className, ...props }) {
  return (
    <div className={twMerge(clsx('px-6 py-4 bg-pc-off-white border-b-2 border-pc-cream flex items-center justify-between', className))} {...props}>
      {children}
    </div>
  );
}

export function GamePanelContent({ children, className, ...props }) {
  return (
    <div className={twMerge(clsx('p-6 sm:p-8 flex-1 flex flex-col', className))} {...props}>
      {children}
    </div>
  );
}
