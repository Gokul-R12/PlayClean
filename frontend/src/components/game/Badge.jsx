import React from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';

export function Badge({ 
  icon: Icon = Shield, 
  name, 
  isEarned = false, 
  color = 'orange',
  className 
}) {
  const colors = {
    orange: 'bg-gradient-to-br from-pc-orange-light to-pc-orange-dark border-pc-orange-dark',
    gold: 'bg-gradient-to-br from-yellow-300 to-yellow-600 border-yellow-700',
    silver: 'bg-gradient-to-br from-gray-200 to-gray-400 border-gray-500',
    bronze: 'bg-gradient-to-br from-orange-300 to-orange-500 border-orange-700',
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${className || ''}`}>
      <motion.div
        whileHover={isEarned ? { scale: 1.1, rotate: [0, -10, 10, 0] } : {}}
        className={`relative w-20 h-20 rounded-circular flex items-center justify-center border-4 shadow-md ${
          isEarned 
            ? colors[color] 
            : 'bg-pc-cream border-[#e3d1b8] grayscale opacity-60'
        }`}
      >
        <Icon className={`w-10 h-10 ${isEarned ? 'text-white drop-shadow-md' : 'text-gray-400'}`} />
        
        {/* Shine effect */}
        {isEarned && (
          <div className="absolute inset-0 rounded-circular overflow-hidden">
            <div className="absolute -inset-full top-0 left-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent -rotate-45 translate-x-[-100%] hover:translate-x-[200%] transition-transform duration-1000" />
          </div>
        )}
      </motion.div>
      <span className={`text-game-label text-center max-w-[100px] ${isEarned ? 'text-pc-brown' : 'text-gray-500'}`}>
        {name}
      </span>
    </div>
  );
}
