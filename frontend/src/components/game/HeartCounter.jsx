import React from 'react';
import { Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function HeartCounter({ maxHearts = 3, currentHearts = 3, className }) {
  const hearts = Array.from({ length: maxHearts }, (_, i) => i);

  return (
    <div className={`flex items-center gap-1 bg-pc-cream px-3 py-1.5 rounded-pill border border-[#e3d1b8] ${className || ''}`}>
      {hearts.map((index) => {
        const isFilled = index < currentHearts;
        return (
          <div key={index} className="relative w-5 h-5">
            <Heart 
              className="absolute inset-0 text-[#e3d1b8] w-5 h-5" 
              strokeWidth={3} 
            />
            <AnimatePresence>
              {isFilled && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute inset-0 text-red-500 fill-red-500"
                >
                  <Heart className="w-5 h-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
