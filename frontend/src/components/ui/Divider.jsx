import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Divider({ className, orientation = 'horizontal', ...props }) {
  const baseStyles = 'bg-pc-cream';
  
  const orientations = {
    horizontal: 'h-px w-full',
    vertical: 'h-full w-px',
  };

  return (
    <div 
      className={twMerge(clsx(baseStyles, orientations[orientation], className))} 
      role="separator"
      {...props}
    />
  );
}
