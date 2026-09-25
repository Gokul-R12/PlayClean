import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowRight, Award, Zap, Flame, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '../ui/Button';

export function calculatePerformanceTier(score, total) {
  const safeTotal = Math.max(1, total);
  const accuracy = Math.round((score / safeTotal) * 100);

  if (accuracy <= 20) {
    return {
      tier: 'needs_work',
      title: "Let's Learn From This!",
      subtitle: "Every mistake is a step forward.",
      description: "Anti-doping rules take time to master. Review the mistakes below, keep your head high, and let's go again!",
      icon: "🌱",
      badgeText: "Learning Opportunity",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-200",
      mascotEmotion: "encouraging",
      tigerSaying: "Don't sweat it! Even Olympic champions had to learn the rules from scratch. Ready for another run?",
      baseXp: Math.max(15, score * 15), // Effort reward
      showConfetti: false,
      accuracy
    };
  }
  if (accuracy <= 49) {
    return {
      tier: 'getting_there',
      title: "Good Try!",
      subtitle: "You're getting there.",
      description: "A little more practice and you'll have these anti-doping principles completely locked in.",
      icon: "📘",
      badgeText: "Building Basics",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-200",
      mascotEmotion: "thinking",
      tigerSaying: "Nice effort! You're making progress. Take a quick second to review and let's aim for 75%+ next round.",
      baseXp: Math.max(30, score * 20),
      showConfetti: false,
      accuracy
    };
  }
  if (accuracy <= 74) {
    return {
      tier: 'solid',
      title: "Nice Work!",
      subtitle: "You're building strong anti-doping knowledge.",
      description: "Solid decision making! You are building clean sport habits that protect your athletic integrity.",
      icon: "🎯",
      badgeText: "Clean Athlete Focus",
      badgeColor: "bg-pc-cream text-pc-orange-dark border-[#e3d1b8]",
      mascotEmotion: "friendly",
      tigerSaying: "Great hustle! You're making sound choices. A few tweaks and you'll be hitting champion tier.",
      baseXp: Math.max(60, score * 25),
      showConfetti: false,
      accuracy
    };
  }
  if (accuracy <= 89) {
    return {
      tier: 'sharp',
      title: "Great Work!",
      subtitle: "You're getting really sharp!",
      description: "Outstanding performance! You spotted the risks and demonstrated high-level regulatory awareness.",
      icon: "⚡",
      badgeText: "Sharp Competitor",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      mascotEmotion: "excited",
      tigerSaying: "Boom! That was sharp! You navigated those tricky decisions like a seasoned pro!",
      baseXp: Math.max(90, score * 30),
      showConfetti: true,
      accuracy
    };
  }
  return {
    tier: 'champion',
    title: "Perfect Run!",
    subtitle: "Outstanding! Champion Level!",
    description: "Flawless compliance! You scored 100% and proved you possess gold-medal anti-doping knowledge.",
    icon: "🏆",
    badgeText: "Clean Champion",
    badgeColor: "bg-pc-orange text-white border-pc-orange-dark",
    mascotEmotion: "celebrating",
    tigerSaying: "PERFECT SCORE! You're an inspiration to clean athletics! Total mastery unlocked!",
    baseXp: Math.max(120, score * 35),
    showConfetti: true,
    accuracy
  };
}

export function ActivityResultView({
  score = 0,
  total = 5,
  moduleTitle = 'Anti-Doping Activity',
  sport = 'Athletics',
  sportIcon = '🏃',
  streak = 1,
  onRetry,
  onContinue
}) {
  const result = calculatePerformanceTier(score, total);

  useEffect(() => {
    if (result.showConfetti) {
      confetti({
        particleCount: result.accuracy === 100 ? 100 : 50,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [result]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-lg mx-auto bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-soft my-6"
    >
      {/* Mascot & Main Icon */}
      <div className="relative inline-block mx-auto">
        <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto rounded-3xl bg-pc-cream/60 border-2 border-pc-orange flex items-center justify-center text-4xl sm:text-5xl shadow-sm">
          {result.icon}
        </div>
        <div className="absolute -bottom-2 -right-2 bg-white border-2 border-pc-cream px-2 py-0.5 rounded-full text-xs font-black font-outfit shadow-xs">
          {result.accuracy}%
        </div>
      </div>

      {/* Dynamic Header Texts */}
      <div className="space-y-1">
        <div className="flex items-center justify-center gap-2">
          <span className={`text-[10px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-full border ${result.badgeColor}`}>
            {result.badgeText}
          </span>
          <span className="text-xs font-bold font-outfit text-pc-brown-soft">
            {sportIcon} {sport}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-pc-brown font-outfit tracking-tight pt-1">
          {result.title}
        </h2>
        
        <p className="text-sm font-bold text-pc-orange font-outfit">
          {result.subtitle}
        </p>

        <p className="text-xs text-pc-brown-soft leading-relaxed max-w-sm mx-auto pt-1">
          {result.description}
        </p>
      </div>

      {/* Tiger Mascot Encouragement Quote */}
      <div className="bg-pc-off-white border-2 border-pc-cream rounded-2xl p-3.5 flex items-start gap-3 text-left">
        <div className="w-10 h-10 rounded-xl bg-pc-orange flex items-center justify-center text-lg shrink-0 border border-pc-orange-dark/20 shadow-xs">
          🐯
        </div>
        <div className="space-y-0.5">
          <span className="text-[10px] font-black uppercase tracking-wider text-pc-brown font-outfit block">
            Coach Tiger Says:
          </span>
          <p className="text-xs text-pc-brown-soft font-medium leading-snug m-0">
            "{result.tigerSaying}"
          </p>
        </div>
      </div>

      {/* Metrics Breakdown Grid */}
      <div className="grid grid-cols-3 divide-x divide-pc-cream border-2 border-pc-cream rounded-2xl bg-pc-cream/20">
        <div className="p-3">
          <span className="text-[10px] uppercase font-bold text-pc-brown-soft font-outfit block">
            Score
          </span>
          <span className="text-lg font-black font-outfit text-pc-brown">
            {score} <span className="text-xs text-pc-brown-soft font-normal">/ {total}</span>
          </span>
        </div>

        <div className="p-3">
          <span className="text-[10px] uppercase font-bold text-pc-brown-soft font-outfit block">
            XP Earned
          </span>
          <span className="text-lg font-black font-outfit text-pc-orange flex items-center justify-center gap-0.5">
            <Zap className="w-4 h-4 fill-pc-orange" />
            <span>+{result.baseXp}</span>
          </span>
        </div>

        <div className="p-3">
          <span className="text-[10px] uppercase font-bold text-pc-brown-soft font-outfit block">
            Clean Streak
          </span>
          <span className="text-lg font-black font-outfit text-pc-orange flex items-center justify-center gap-0.5">
            <Flame className="w-4 h-4 fill-pc-orange" />
            <span>{streak}d</span>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={onRetry}
          className="flex-1 bg-white hover:bg-pc-cream/50 text-pc-brown font-bold font-outfit py-3 rounded-2xl flex items-center justify-center gap-2 text-xs border-2 border-pc-cream transition-all cursor-pointer uppercase tracking-wider shadow-xs"
        >
          <RotateCcw className="w-4 h-4 text-pc-brown-soft" />
          <span>Practice Again</span>
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="flex-1 bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit py-3 rounded-2xl text-xs uppercase tracking-wider transition-all shadow-soft cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Continue Journey</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export default ActivityResultView;
