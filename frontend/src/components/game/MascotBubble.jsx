import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function MascotBubble({ 
  message, 
  emotion = 'friendly', // 'friendly', 'excited', 'thinking', 'calm'
  position = 'left',
  size = 'md', // 'sm', 'md', 'lg'
  className 
}) {
  const mascotImg = '/assets/mascot/playclean-tiger.png';

  const avatarSizes = {
    sm: 'w-12 h-12 text-xl',
    md: 'w-16 h-16 sm:w-20 sm:h-20 text-3xl',
    lg: 'w-20 h-20 sm:w-24 sm:h-24 text-4xl'
  };

  const emotionEmojis = {
    friendly: '👋',
    excited: '🎉',
    thinking: '🤔',
    calm: '🐯'
  };

  return (
    <div 
      className={twMerge(
        clsx(
          'relative inline-flex items-center gap-3 sm:gap-4 max-w-full',
          position === 'right' ? 'flex-row-reverse' : 'flex-row',
          className
        )
      )}
    >
      {/* 1. Tiger Mascot Avatar (Fades/slides in first) */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0, x: position === 'right' ? 8 : -8 }}
        animate={{ scale: 1, opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative shrink-0 select-none"
      >
        <div 
          className={clsx(
            avatarSizes[size] || avatarSizes.md,
            'rounded-2xl bg-white border-2 border-pc-orange shadow-soft flex items-center justify-center relative overflow-hidden'
          )}
        >
          <img 
            src={mascotImg} 
            alt="Coach Tiger" 
            className="w-full h-full object-contain p-1"
            onError={(e) => {
              e.target.style.display = 'none';
              if (e.target.nextSibling) {
                e.target.nextSibling.style.display = 'flex';
              }
            }}
          />
          <span style={{ display: 'none' }} className="w-full h-full items-center justify-center">
            🐯
          </span>
        </div>

        {/* Emotion/State Mini Badge */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-pc-cream shadow-xs flex items-center justify-center text-xs">
          <span>{emotionEmojis[emotion] || '🐯'}</span>
        </div>
      </motion.div>
      
      {/* 2. Conversational Speech Bubble (Appears slightly after Tiger with subtle scale) */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0, x: position === 'right' ? -10 : 10 }}
        animate={{ scale: 1, opacity: 1, x: 0 }}
        transition={{ delay: 0.18, duration: 0.28, ease: 'easeOut' }}
        className="relative bg-white px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl shadow-soft border-2 border-pc-cream max-w-xs sm:max-w-md min-w-[200px]"
      >
        {/* Coach Tiger Header Label */}
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[10px] font-black font-outfit uppercase tracking-wider text-pc-orange">
            COACH TIGER
          </span>
        </div>

        {/* Main Dialogue Message */}
        <p className="text-xs sm:text-sm text-pc-brown font-semibold leading-relaxed m-0 font-outfit">
          {message}
        </p>
        
        {/* Seamless Speech Bubble Tail directed toward Tiger */}
        {position === 'left' ? (
          <>
            <div 
              className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 
                         border-y-[7px] border-y-transparent 
                         border-r-[8px] border-r-pc-cream pointer-events-none" 
            />
            <div 
              className="absolute -left-[5.5px] top-1/2 -translate-y-1/2 w-0 h-0 
                         border-y-[6px] border-y-transparent 
                         border-r-[7px] border-r-white pointer-events-none" 
            />
          </>
        ) : (
          <>
            <div 
              className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 
                         border-y-[7px] border-y-transparent 
                         border-l-[8px] border-l-pc-cream pointer-events-none" 
            />
            <div 
              className="absolute -right-[5.5px] top-1/2 -translate-y-1/2 w-0 h-0 
                         border-y-[6px] border-y-transparent 
                         border-l-[7px] border-l-white pointer-events-none" 
            />
          </>
        )}
      </motion.div>
    </div>
  );
}

export default MascotBubble;
