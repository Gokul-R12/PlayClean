import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, HelpCircle, Lightbulb, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

const STATE_CONFIG = {
  idle: {
    emoji: '🐯',
    badge: 'Guide',
    badgeBg: 'bg-pc-cream text-pc-brown',
    animate: { y: [0, -3, 0] },
    transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' }
  },
  greeting: {
    emoji: '👋',
    badge: 'Welcome!',
    badgeBg: 'bg-pc-cream text-pc-orange-dark',
    animate: { rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] },
    transition: { duration: 1.2 }
  },
  thinking: {
    emoji: '🤔',
    badge: 'Analyzing',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
    animate: { rotate: [-3, 3, -3] },
    transition: { repeat: Infinity, duration: 2, ease: 'easeInOut' }
  },
  pointing: {
    emoji: '👉',
    badge: 'Inspect This',
    badgeBg: 'bg-pc-orange text-white',
    animate: { x: [0, 6, 0] },
    transition: { repeat: Infinity, duration: 1.4 }
  },
  celebrating: {
    emoji: '🎉',
    badge: 'Awesome!',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    animate: { y: [0, -12, 0], scale: [1, 1.1, 1] },
    transition: { duration: 0.8, repeat: 2 }
  },
  encouraging: {
    emoji: '👊',
    badge: 'Keep Going!',
    badgeBg: 'bg-pc-cream text-pc-orange-dark',
    animate: { scale: [1, 1.06, 1] },
    transition: { duration: 1.5, repeat: Infinity }
  },
  surprised: {
    emoji: '⚡',
    badge: 'Watch Out!',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-300',
    animate: { scale: [1, 1.15, 1], rotate: [-4, 4, 0] },
    transition: { duration: 0.6 }
  },
  explaining: {
    emoji: '📜',
    badge: 'WADA Rule',
    badgeBg: 'bg-pc-cream text-pc-brown border-[#e3d1b8]',
    animate: { y: [0, -4, 0] },
    transition: { duration: 2, repeat: Infinity }
  }
};

export function TigerCompanion({
  state = 'idle',
  message,
  hint,
  size = 'md',
  position = 'left',
  showHint = false,
  onToggleHint,
  className = ''
}) {
  const config = STATE_CONFIG[state] || STATE_CONFIG.idle;

  const sizeClasses = {
    sm: 'w-10 h-10 text-xl',
    md: 'w-14 h-14 text-2xl',
    lg: 'w-20 h-20 text-4xl'
  };

  return (
    <div className={`flex items-start gap-3 sm:gap-4 ${position === 'right' ? 'flex-row-reverse' : 'flex-row'} ${className}`}>
      
      {/* Animated Tiger Avatar */}
      <motion.div
        animate={config.animate}
        transition={config.transition}
        className="relative shrink-0 select-none cursor-pointer"
        onClick={onToggleHint}
        title="Coach Tiger (Click for guidance)"
      >
        <div className={`${sizeClasses[size] || sizeClasses.md} rounded-2xl bg-white border-2 border-pc-orange shadow-soft flex items-center justify-center relative overflow-hidden`}>
          <img 
            src="/assets/mascot/playclean-tiger.png" 
            alt="Coach Tiger"
            className="w-full h-full object-contain p-1"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
          <span style={{ display: 'none' }} className="w-full h-full items-center justify-center text-3xl">
            🐯
          </span>
        </div>

        {/* State Badge Icon */}
        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white border border-pc-cream shadow-xs flex items-center justify-center text-xs">
          <span>{config.emoji}</span>
        </div>
      </motion.div>

      {/* Speech / Guidance Bubble */}
      <div className="flex-1 min-w-0">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative bg-white border-2 border-pc-cream rounded-2xl p-3.5 sm:p-4 shadow-soft"
        >
          {/* Speech Bubble Pointer directed toward Tiger */}
          {position === 'left' ? (
            <>
              <div 
                className="absolute -left-2 top-5 w-0 h-0 
                           border-y-[7px] border-y-transparent 
                           border-r-[8px] border-r-pc-cream pointer-events-none" 
              />
              <div 
                className="absolute -left-[5.5px] top-5 w-0 h-0 
                           border-y-[6px] border-y-transparent 
                           border-r-[7px] border-r-white pointer-events-none" 
              />
            </>
          ) : (
            <>
              <div 
                className="absolute -right-2 top-5 w-0 h-0 
                           border-y-[7px] border-y-transparent 
                           border-l-[8px] border-l-pc-cream pointer-events-none" 
              />
              <div 
                className="absolute -right-[5.5px] top-5 w-0 h-0 
                           border-y-[6px] border-y-transparent 
                           border-l-[7px] border-l-white pointer-events-none" 
              />
            </>
          )}

          {/* Header pill & Coach label */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black font-outfit uppercase tracking-wider text-pc-orange">
                COACH TIGER
              </span>
              <span className={`text-[9px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
                {config.badge}
              </span>
            </div>

            {hint && (
              <button
                type="button"
                onClick={onToggleHint}
                className="text-[10px] font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Lightbulb className="w-3 h-3 text-pc-orange" />
                <span>{showHint ? 'Hide Hint' : 'Need Hint?'}</span>
              </button>
            )}
          </div>

          {/* Main Message */}
          <p className="text-xs sm:text-sm text-pc-brown font-medium leading-relaxed m-0">
            {message}
          </p>

          {/* Expandable Hint Box */}
          <AnimatePresence>
            {showHint && hint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2.5 pt-2.5 border-t border-pc-cream/80 text-xs bg-amber-50/70 border-amber-200 p-2.5 rounded-xl text-amber-900 flex items-start gap-2"
              >
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span className="leading-snug">{hint}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

    </div>
  );
}

export default TigerCompanion;
