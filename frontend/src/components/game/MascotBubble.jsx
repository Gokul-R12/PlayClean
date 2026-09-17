import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function MascotBubble({ 
  message, 
  emotion = 'friendly', // 'friendly', 'excited', 'thinking', 'calm'
  position = 'left',
  className 
}) {
  // We use the uploaded tiger mascot image from public assets
  const mascotImg = '/assets/mascot/playclean-tiger.png';

  // For a real implementation, you might have different emotion images
  // (e.g., playclean-tiger-excited.png) but we'll use one for now.

  return (
    <div className={twMerge(clsx('flex items-end gap-4', position === 'right' ? 'flex-row-reverse' : 'flex-row', className))}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', delay: 0.1 }}
        className="w-24 h-24 sm:w-32 sm:h-32 shrink-0"
      >
        <img 
          src={mascotImg} 
          alt="PlayClean Tiger Mascot" 
          className="w-full h-full object-contain"
          onError={(e) => {
            // Fallback if image isn't there yet
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
        <div style={{ display: 'none' }} className="w-full h-full bg-pc-orange rounded-full items-center justify-center text-4xl shadow-md border-4 border-white">
          🐯
        </div>
      </motion.div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', delay: 0.2 }}
        className={clsx(
          'relative bg-white px-5 py-4 rounded-2xl shadow-soft border-2 border-pc-cream max-w-md',
          position === 'left' ? 'rounded-bl-none' : 'rounded-br-none'
        )}
      >
        <p className="text-body text-pc-brown font-medium m-0">
          {message}
        </p>
        
        {/* Tail */}
        <div className={clsx(
          'absolute bottom-0 w-4 h-4 bg-white border-b-2 border-pc-cream translate-y-[2px]',
          position === 'left' ? 'left-0 -translate-x-full border-l-2 rounded-bl-lg' : 'right-0 translate-x-full border-r-2 rounded-br-lg'
        )} />
      </motion.div>
    </div>
  );
}
