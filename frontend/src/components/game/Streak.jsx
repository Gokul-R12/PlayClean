import React from 'react';
import { Flame } from 'lucide-react';
import { motion } from 'framer-motion';

export function Streak({ days, isActive = true, className }) {
  return (
    <div className={`flex items-center gap-1.5 bg-pc-cream px-3 py-1.5 rounded-pill border border-[#e3d1b8] ${className || ''}`}>
      <motion.div
        animate={isActive ? { 
          scale: [1, 1.2, 1],
          rotate: [-5, 5, -5, 0]
        } : {}}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          repeatType: "reverse",
          ease: "easeInOut"
        }}
      >
        <Flame 
          className={`w-5 h-5 ${isActive ? 'text-pc-orange fill-pc-orange' : 'text-gray-400 fill-gray-400'}`} 
        />
      </motion.div>
      <span className={`font-bold font-outfit ${isActive ? 'text-pc-orange-dark' : 'text-gray-500'}`}>
        {days}
      </span>
    </div>
  );
}
