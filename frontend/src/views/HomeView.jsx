import React from 'react';
import { useApp } from '../store/AppContext';
import { VerticalGamePath } from '../components/game/VerticalGamePath';
import { 
  Play, 
  ScanLine, 
  Trophy, 
  Sparkles 
} from 'lucide-react';

export function HomeView() {
  const { user, setCurrentView, t } = useApp();

  const greetingName = (user.name || 'Athlete').split(' ')[0].toUpperCase();

  return (
    <div className="w-full space-y-6">
      
      {/* 1. COMPACT GREETING & ATHLETE IDENTITY (Functional Learning Header) */}
      <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft flex items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-base shrink-0">{user.sportIcon || '🏃'}</span>
            <span className="text-[10px] font-black font-outfit text-pc-orange-dark uppercase tracking-wider bg-pc-cream/60 px-2.5 py-0.5 rounded-full border border-[#e3d1b8] shrink-0">
              {user.sport} • {user.athleteLevel || 'State'}
            </span>
            <span className="text-[10px] font-bold font-outfit text-pc-brown-soft truncate">
              {user.levelTitle || 'Level 1 — Rookie'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black font-outfit text-pc-brown tracking-tight m-0 truncate">
            {t('home.greeting', 'GOOD MORNING')}, {greetingName}
          </h1>
        </div>

        {/* Compact Daily Goal Indicator */}
        <div className="hidden sm:flex items-center gap-3 shrink-0 pl-3 border-l border-pc-cream">
          <div className="text-right">
            <div className="text-[10px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
              {t('home.daily_goal', 'Daily Goal')}
            </div>
            <div className="text-xs font-black font-outfit text-pc-orange-dark">
              {Math.min(user.xp || 0, 50)} / 50 XP
            </div>
          </div>
          <div className="w-9 h-9 rounded-2xl bg-pc-cream/60 border border-[#e3d1b8] flex items-center justify-center text-pc-orange font-black font-outfit text-xs shadow-2xs">
            ⚡
          </div>
        </div>
      </div>

      {/* 2. TODAY'S MISSION (Primary Learning Action - Clear Visual Hierarchy) */}
      <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-7 shadow-soft relative overflow-hidden">
        
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-pc-orange text-white text-[10px] font-black font-outfit uppercase tracking-widest px-3 py-1 rounded-full shadow-xs">
              <Sparkles className="w-3 h-3 text-white" />
              {t('home.todays_mission', "TODAY'S MISSION")}
            </span>
            <span className="text-[10px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider hidden sm:inline">
              {t('home.daily_challenge', 'Daily Challenge')}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-black font-outfit text-pc-orange-dark bg-pc-cream/70 border border-[#e3d1b8] px-3 py-1 rounded-full">
            <span>+100 XP</span>
          </div>
        </div>

        {/* Mission Title */}
        <h2 className="text-xl sm:text-2xl font-black font-outfit text-pc-brown tracking-tight mb-2 m-0">
          Anti-Doping Essentials: Prohibited List & TUE
        </h2>

        {/* Short Explanation */}
        <p className="text-xs sm:text-sm text-pc-brown-soft max-w-xl font-normal leading-relaxed mb-4 m-0">
          Identify prohibited substances in everyday remedies, understand Therapeutic Use Exemptions (TUE), and protect your clean athlete status.
        </p>

        {/* Coach Tiger Guidance Card */}
        <div className="flex items-center gap-3 bg-pc-cream/25 border border-[#e3d1b8] rounded-2xl p-3 sm:p-3.5 mb-5 max-w-xl">
          <div className="w-9 h-9 rounded-xl bg-white border border-pc-orange/40 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
            <img 
              src="/assets/mascot/playclean-tiger.png" 
              alt="Coach Tiger" 
              className="w-full h-full object-contain" 
            />
          </div>
          <p className="text-xs text-pc-brown-soft m-0 font-medium leading-relaxed">
            <strong className="text-pc-brown font-outfit">{t('home.coach_tiger_title', 'Coach Tiger')}:</strong> "{t('home.coach_tip', 'Keep your clean streak alive today, athlete! Complete this quick drill to level up.')}"
          </p>
        </div>

        {/* Primary CTA and Time/Question Metadata */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-pc-cream">
          <button
            type="button"
            onClick={() => setCurrentView('journey')}
            className="w-full sm:w-auto bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-sm px-8 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 shadow-soft transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white stroke-none" />
            <span className="tracking-wider uppercase">{t('home.play_mission', 'PLAY MISSION')}</span>
          </button>
          
          <div className="flex items-center gap-3 text-xs font-bold font-outfit text-pc-brown-soft justify-center sm:justify-end">
            <span>⏱️ {t('home.est_time', '3 min drill')}</span>
            <span>•</span>
            <span>📝 5 questions</span>
          </div>
        </div>
      </div>

      {/* 3. JOURNEY / VERTICAL LEARNING MAP (The Core Game Progression System) */}
      <VerticalGamePath />

      {/* 4. QUICK ACTIONS (Equal Dimensions & Proper Grid Alignment) */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setCurrentView('scan')}
          className="w-full bg-white hover:bg-pc-cream/20 border-2 border-pc-cream p-4 sm:p-5 rounded-3xl text-left transition-all flex items-center gap-4 group shadow-soft cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-pc-cream/60 border border-[#e3d1b8] flex items-center justify-center text-pc-orange group-hover:scale-105 transition-transform shrink-0">
            <ScanLine className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-black font-outfit text-pc-brown uppercase tracking-wide truncate">
              {t('home.scanner_tool', 'Medicine Scanner')}
            </div>
            <div className="text-[11px] text-pc-brown-soft mt-0.5 truncate">
              {t('home.scanner_desc', 'Verify supplements & labels')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('profile')}
          className="w-full bg-white hover:bg-pc-cream/20 border-2 border-pc-cream p-4 sm:p-5 rounded-3xl text-left transition-all flex items-center gap-4 group shadow-soft cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-pc-cream/60 border border-[#e3d1b8] flex items-center justify-center text-pc-orange group-hover:scale-105 transition-transform shrink-0">
            <Trophy className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-black font-outfit text-pc-brown uppercase tracking-wide truncate">
              {t('home.profile_tool', 'Badges & Profile')}
            </div>
            <div className="text-[11px] text-pc-brown-soft mt-0.5 truncate">
              {t('home.profile_desc', 'Stats, badges & settings')}
            </div>
          </div>
        </button>
      </div>

    </div>
  );
}

export default HomeView;
