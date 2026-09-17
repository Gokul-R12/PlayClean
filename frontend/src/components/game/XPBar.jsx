import React from 'react';
import { ProgressBar } from './ProgressBar';

export function XPBar({ currentXP, nextLevelXP, level, className, compact = false }) {
  const progress = Math.round(((currentXP || 0) / (nextLevelXP || 1000)) * 100);

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className || ''}`}>
        <span className="text-[10px] sm:text-xs font-black font-outfit text-pc-orange-dark uppercase tracking-wider whitespace-nowrap">
          LVL {level || 1}
        </span>
        <div className="w-16 sm:w-28">
          <ProgressBar progress={progress} color="orange" height="sm" />
        </div>
        <span className="text-[10px] sm:text-[11px] font-bold font-outfit text-pc-brown-soft whitespace-nowrap hidden md:inline">
          {currentXP || 0} / {nextLevelXP || 1000} XP
        </span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-2 ${className || ''}`}>
      <div className="flex justify-between items-end">
        <div>
          <span className="text-game-label text-pc-orange-dark block mb-1">Level {level}</span>
          <span className="text-xp leading-none">{currentXP}</span>
          <span className="text-body text-sm ml-1">/ {nextLevelXP} XP</span>
        </div>
      </div>
      <ProgressBar progress={progress} color="orange" height="md" />
    </div>
  );
}

export default XPBar;
