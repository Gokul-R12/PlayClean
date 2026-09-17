import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function SectionHeader({ title, subtitle, action, className, ...props }) {
  return (
    <div className={twMerge(clsx('flex items-center justify-between gap-4 mb-4', className))} {...props}>
      <div className="flex-1">
        <h2 className="text-h2 m-0">{title}</h2>
        {subtitle && <p className="text-body mt-1">{subtitle}</p>}
      </div>
      {action && (
        <div className="flex-shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}
