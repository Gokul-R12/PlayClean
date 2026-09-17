import React from 'react';
import { useApp } from '../store/AppContext';
import { ProgressBar } from '../components/game/ProgressBar';
import { 
  Play, 
  Map, 
  ScanLine, 
  Trophy, 
  Flame, 
  Zap, 
  ChevronRight, 
  Sparkles 
} from 'lucide-react';

export function HomeView() {
  const { user, setCurrentView, t } = useApp();

  const greetingName = (user.name || 'Athlete').split(' ')[0].toUpperCase();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      
      {/* 1. GREETING & ATHLETE IDENTITY */}
      <div className="bg-white border-2 border-pc-cream rounded-3xl p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">{user.sportIcon || '🏃'}</span>
            <span className="text-[11px] font-black font-outfit text-pc-orange-dark uppercase tracking-wider bg-pc-cream/60 px-2.5 py-0.5 rounded-pill border border-[#e3d1b8]">
              {user.sport} • {user.levelTitle || 'Level 1 — Rookie'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-outfit text-pc-brown tracking-tight m-0">
            {t('home.greeting', 'GOOD MORNING')}, {greetingName}
          </h1>
        </div>

        {/* Quick Identity Stats */}
        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-pc-cream">
          <div className="flex items-center gap-1.5 bg-pc-off-white px-3 py-1.5 rounded-xl border border-pc-cream text-xs font-bold font-outfit">
            <Flame className="w-4 h-4 text-pc-orange fill-pc-orange" />
            <span className="text-pc-brown">{user.streak || 1} {t('dashboard.streak', 'Day Streak')}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-pc-off-white px-3 py-1.5 rounded-xl border border-pc-cream text-xs font-bold font-outfit">
            <Zap className="w-4 h-4 text-pc-orange fill-pc-orange" />
            <span className="text-pc-brown">{user.xp || 0} XP</span>
          </div>
        </div>
      </div>

      {/* 2. TODAY'S MISSION (The Core Game Entry Point) */}
      <div className="bg-gradient-to-br from-white via-white to-pc-cream/25 border-2 border-pc-orange/40 rounded-3xl p-6 sm:p-8 shadow-soft relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-pc-orange/5 rounded-bl-full pointer-events-none" />

        {/* Mission Card Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <span className="bg-pc-orange text-white text-[10px] font-black font-outfit uppercase tracking-widest px-2.5 py-1 rounded-pill shadow-xs">
              {t('home.todays_mission', "TODAY'S MISSION")}
            </span>
            <span className="text-[11px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider hidden sm:inline">
              {t('home.daily_challenge', 'Daily Challenge')}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-black font-outfit text-pc-orange-dark bg-pc-cream/80 px-3 py-1 rounded-pill">
            <Sparkles className="w-3.5 h-3.5 text-pc-orange" />
            <span>+100 XP</span>
          </div>
        </div>

        {/* Mission Title & Narrative */}
        <div className="space-y-2 mb-6">
          <h2 className="text-xl sm:text-2xl font-black font-outfit text-pc-brown tracking-tight m-0">
            Anti-Doping Essentials: Prohibited List & TUE
          </h2>
          <p className="text-sm text-pc-brown-soft max-w-xl font-normal leading-relaxed m-0">
            Identify prohibited substances in everyday remedies, understand Therapeutic Use Exemptions, and protect your clean athlete status.
          </p>
        </div>

        {/* Subtle Coach Tiger Guide Presence */}
        <div className="flex items-center gap-3 bg-pc-off-white/90 border border-pc-cream rounded-2xl p-3.5 mb-6 max-w-lg">
          <div className="w-9 h-9 rounded-xl bg-white border border-pc-orange/50 flex items-center justify-center text-lg shrink-0 shadow-xs">
            🐯
          </div>
          <p className="text-xs text-pc-brown-soft m-0 font-medium">
            <strong className="text-pc-brown font-outfit">{t('home.coach_tiger_title', 'Coach Tiger')}:</strong> "{t('home.coach_tip', 'Keep your clean streak alive today, athlete! Complete this quick drill to level up.')}"
          </p>
        </div>

        {/* Big tactile Game Action button */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentView('journey')}
            className="w-full sm:w-auto bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-sm sm:text-base px-8 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 shadow-soft transition-all transform hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white stroke-none" />
            <span className="tracking-wider uppercase">{t('home.play_mission', 'PLAY MISSION')}</span>
          </button>
          
          <span className="text-xs font-bold font-outfit text-pc-brown-soft">
            {t('home.est_time', 'Est. 3 min drill • 5 questions')}
          </span>
        </div>
      </div>

      {/* 3. YOUR JOURNEY (Small Progress Indicator) */}
      <div className="bg-white border-2 border-pc-cream rounded-3xl p-5 sm:p-6 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Map className="w-4 h-4 text-pc-orange" />
            <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
              {t('home.your_journey', 'YOUR JOURNEY')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCurrentView('journey')}
            className="text-xs font-bold font-outfit text-pc-orange hover:text-pc-orange-dark flex items-center gap-1 transition-colors"
          >
            <span>{t('home.view_map', 'View Learning Map')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-outfit">
            <span className="font-bold text-pc-brown">{t('home.chapter_1', 'Chapter 1: The Clean Athlete Foundation')}</span>
            <span className="font-bold text-pc-orange-dark">2 / 5 {t('home.nodes_completed', 'Nodes Completed')}</span>
          </div>
          <ProgressBar progress={40} color="orange" height="sm" />
        </div>
      </div>

      {/* 4. QUICK TOOLS DOCK */}
      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setCurrentView('scan')}
          className="bg-white hover:bg-pc-cream/30 border-2 border-pc-cream p-4 rounded-2xl text-left transition-all flex items-center gap-3.5 group shadow-xs"
        >
          <div className="w-11 h-11 rounded-xl bg-pc-cream border border-[#e3d1b8] flex items-center justify-center text-pc-orange group-hover:scale-105 transition-transform shrink-0">
            <ScanLine className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-black font-outfit text-pc-brown uppercase tracking-wide">
              {t('home.scanner_tool', 'Medicine Scanner')}
            </div>
            <div className="text-[11px] text-pc-brown-soft hidden sm:block">
              {t('home.scanner_desc', 'Verify supplements & labels')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('profile')}
          className="bg-white hover:bg-pc-cream/30 border-2 border-pc-cream p-4 rounded-2xl text-left transition-all flex items-center gap-3.5 group shadow-xs"
        >
          <div className="w-11 h-11 rounded-xl bg-pc-cream border border-[#e3d1b8] flex items-center justify-center text-pc-orange group-hover:scale-105 transition-transform shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-black font-outfit text-pc-brown uppercase tracking-wide">
              {t('home.profile_tool', 'Badges & Profile')}
            </div>
            <div className="text-[11px] text-pc-brown-soft hidden sm:block">
              {t('home.profile_desc', 'Stats, badges & settings')}
            </div>
          </div>
        </button>
      </div>

    </div>
  );
}

export default HomeView;
