import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Avatar({ src, alt, size = 'md', className, fallback, ...props }) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-base',
    xl: 'w-24 h-24 text-xl',
  };

  const [error, setError] = React.useState(false);

  return (
    <div 
      className={twMerge(clsx('relative rounded-circular overflow-hidden bg-pc-cream flex items-center justify-center font-bold font-outfit text-pc-brown border-2 border-white shadow-sm', sizes[size], className))}
      {...props}
    >
      {src && !error ? (
        <img 
          src={src} 
          alt={alt} 
          onError={() => setError(true)}
          className="w-full h-full object-cover" 
        />
      ) : (
        <span className="uppercase">{fallback || alt?.charAt(0) || '?'}</span>
      )}
    </div>
  );
}
