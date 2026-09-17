import React from 'react';
import { useApp } from '../store/AppContext';
import { Streak } from '../components/game/Streak';
import { HeartCounter } from '../components/game/HeartCounter';
import { XPBar } from '../components/game/XPBar';
import { LanguageSelector } from '../components/ui/LanguageSelector';
import { ProgressBar } from '../components/game/ProgressBar';
import { 
  Home, 
  Map, 
  ScanLine, 
  UserCircle, 
  Trophy, 
  Zap, 
  Flame, 
  Sparkles, 
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export function GameShell({ children }) {
  const { user, currentView, setCurrentView, t } = useApp();

  const navItems = [
    { id: 'home', icon: Home, label: t('nav.home', 'HOME') },
    { id: 'journey', icon: Map, label: t('nav.journey', 'JOURNEY') },
    { id: 'scan', icon: ScanLine, label: t('nav.scan', 'SCAN') },
    { id: 'profile', icon: UserCircle, label: t('nav.profile', 'PROFILE') },
  ];

  // Show right contextual sidebar on Home and Journey views
  const showRightSidebar = currentView === 'home' || currentView === 'journey';

  return (
    <div className="min-h-screen bg-pc-off-white flex flex-col md:flex-row font-sans selection:bg-pc-orange selection:text-white">
      
      {/* ─────────────────────────────────────────────────────────── */}
      {/* 1. DESKTOP PERSISTENT LEFT SIDEBAR                          */}
      {/* ─────────────────────────────────────────────────────────── */}
      <aside className="hidden md:flex w-64 flex-col justify-between border-r-2 border-pc-cream bg-white p-5 sticky top-0 h-screen z-40 shrink-0">
        <div className="space-y-6">
          
          {/* Brand Logo Header */}
          <div 
            className="flex items-center gap-2.5 px-3 py-2 cursor-pointer rounded-2xl hover:bg-pc-cream/40 transition-colors" 
            onClick={() => setCurrentView('home')}
          >
            <div className="w-10 h-10 rounded-2xl bg-pc-orange flex items-center justify-center text-xl shadow-xs border border-pc-orange-dark/20">
              🐯
            </div>
            <span className="text-xl font-black font-outfit text-pc-brown tracking-tight">
              PLAY<span className="text-pc-orange">CLEAN</span>
            </span>
          </div>

          {/* Primary Navigation Stack */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = currentView === item.id || (item.id === 'profile' && currentView === 'leaderboard');
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentView(item.id)}
                  className={clsx(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-black font-outfit text-xs tracking-wider uppercase transition-all text-left relative',
                    isActive
                      ? 'bg-pc-cream/80 text-pc-orange-dark border-2 border-[#e3d1b8] shadow-xs'
                      : 'text-pc-brown-soft hover:bg-pc-cream/30 hover:text-pc-brown border-2 border-transparent'
                  )}
                >
                  <Icon className={clsx('w-5 h-5', isActive ? 'text-pc-orange stroke-[2.5]' : 'text-pc-brown-soft')} />
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-dot"
                      className="absolute right-3 w-1.5 h-1.5 rounded-full bg-pc-orange"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer (Language & Athlete summary) */}
        <div className="border-t-2 border-pc-cream pt-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
              {t('profile.interface_lang', 'Language')}
            </span>
            <LanguageSelector variant="light" />
          </div>

          <div 
            onClick={() => setCurrentView('profile')}
            className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-pc-cream/40 transition-colors cursor-pointer border border-pc-cream/60"
          >
            <div className="w-8 h-8 rounded-xl bg-pc-cream flex items-center justify-center text-base shrink-0 border border-pc-orange/30">
              {user.sportIcon || '🏃'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-black font-outfit text-pc-brown truncate">
                {user.name}
              </div>
              <div className="text-[10px] font-bold font-outfit text-pc-orange-dark truncate">
                {user.levelTitle || 'Level 1 — Rookie'}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────── */}
      {/* 2. MAIN APPLICATION WORKSPACE & TOP HUD                    */}
      {/* ─────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Game HUD Bar */}
        <header className="bg-white/95 backdrop-blur-md border-b-2 border-pc-cream sticky top-0 z-30 px-4 sm:px-8 py-3 flex items-center justify-between">
          
          {/* Mobile Brand (visible only < 768px) */}
          <div 
            className="flex md:hidden items-center gap-2 cursor-pointer shrink-0" 
            onClick={() => setCurrentView('home')}
          >
            <div className="w-7 h-7 rounded-xl bg-pc-orange flex items-center justify-center text-white text-xs shadow-xs">
              🐯
            </div>
            <span className="text-base font-black font-outfit text-pc-brown tracking-tight">
              PLAY<span className="text-pc-orange">CLEAN</span>
            </span>
          </div>

          {/* Desktop Left Status Title */}
          <div className="hidden md:flex items-center gap-2">
            <span className="text-lg">{user.sportIcon || '🏃'}</span>
            <span className="text-xs font-black font-outfit text-pc-orange-dark uppercase tracking-wider bg-pc-cream/60 px-2.5 py-1 rounded-pill border border-[#e3d1b8]">
              {user.sport} • {user.athleteLevel || 'State'}
            </span>
          </div>

          {/* Right Game Resources (XP, Streak, Hearts, Language on mobile) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="md:hidden">
              <LanguageSelector variant="light" />
            </div>

            {/* Compact XP */}
            <div className="bg-pc-off-white px-2 sm:px-3 py-1 rounded-pill border border-pc-cream">
              <XPBar 
                currentXP={user.xp} 
                nextLevelXP={(user.levelNum || 1) * 1000} 
                level={user.levelNum || 1}
                compact={true}
              />
            </div>
            
            {/* Compact Streak */}
            <Streak days={user.streak || 1} className="py-1 px-2 sm:px-2.5 text-xs" />
            
            {/* Compact Hearts */}
            <HeartCounter currentHearts={3} maxHearts={3} className="py-1 px-2 hidden sm:flex" />
          </div>
        </header>

        {/* Dynamic Responsive Workspace */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 flex flex-col lg:flex-row gap-8 justify-center items-start">
          
          {/* Central Activity Column */}
          <div className="w-full max-w-3xl flex-1 min-w-0 pb-20 md:pb-8">
            {children}
          </div>

          {/* ─────────────────────────────────────────────────────────── */}
          {/* 3. CONTEXTUAL RIGHT SUPPORTING COLUMN (Duolingo model)      */}
          {/* ─────────────────────────────────────────────────────────── */}
          {showRightSidebar && (
            <div className="hidden lg:flex w-80 flex-col gap-5 sticky top-24 shrink-0">
              
              {/* Daily Quests Card */}
              <div className="bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pc-orange" />
                    <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                      {t('home.daily_quests_title', 'DAILY QUESTS')}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold font-outfit text-pc-orange-dark">
                    +100 XP
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-outfit">
                    <span className="font-bold text-pc-brown">
                      {t('home.earn_xp_quest', 'Earn 50 XP today')}
                    </span>
                    <span className="font-bold text-pc-orange-dark">
                      {Math.min(user.xp || 0, 50)} / 50 XP
                    </span>
                  </div>
                  <ProgressBar progress={Math.min(((user.xp || 0) / 50) * 100, 100)} color="orange" height="sm" />
                </div>

                <div className="pt-1 flex items-center justify-between text-xs border-t border-pc-cream pt-2">
                  <span className="text-pc-brown-soft font-medium">
                    {t('home.streak_bonus', '3-Day Streak Bonus')}
                  </span>
                  <span className="font-bold text-pc-orange">
                    🔥 {user.streak || 1} / 3
                  </span>
                </div>
              </div>

              {/* Clean Sport Rank Card */}
              <div className="bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft space-y-3">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-pc-orange" />
                  <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                    {t('home.leaderboard_teaser_title', 'CLEAN SPORT RANK')}
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-pc-cream/40 p-3 rounded-2xl border border-[#e3d1b8]">
                  <div className="w-10 h-10 rounded-xl bg-white border border-pc-orange flex items-center justify-center font-black font-outfit text-pc-orange text-lg shadow-xs">
                    #4
                  </div>
                  <div>
                    <div className="text-xs font-bold font-outfit text-pc-brown">
                      {user.sport} State Division
                    </div>
                    <div className="text-[10px] text-pc-brown-soft">
                      {user.knowledgeScore || 70}% Clean Knowledge
                    </div>
                  </div>
                </div>

                <p className="text-xs text-pc-brown-soft m-0">
                  {t('home.leaderboard_teaser_desc', 'Complete lessons to rise on the state leaderboard.')}
                </p>

                <button
                  type="button"
                  onClick={() => setCurrentView('profile')}
                  className="w-full bg-pc-cream hover:bg-[#e3d1b8] text-pc-brown-soft hover:text-pc-brown py-2.5 rounded-xl font-bold font-outfit text-xs uppercase tracking-wider transition-colors"
                >
                  {t('home.view_leaderboard', 'VIEW LEADERBOARD')}
                </button>
              </div>

              {/* Coach Tiger Advice Card */}
              <div className="bg-gradient-to-br from-pc-cream/50 to-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white border border-pc-orange flex items-center justify-center text-xl shrink-0 shadow-xs">
                  🐯
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-black font-outfit text-pc-brown uppercase">
                    {t('home.coach_tiger_title', 'COACH TIGER')}
                  </div>
                  <p className="text-xs text-pc-brown-soft leading-relaxed m-0 font-medium">
                    "{t('home.coach_tip', 'Keep your clean streak alive today, athlete! Complete this quick drill to level up.')}"
                  </p>
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* ─────────────────────────────────────────────────────────── */}
      {/* 4. MOBILE BOTTOM DOCK NAVIGATION                           */}
      {/* ─────────────────────────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t-2 border-pc-cream z-40 pb-safe shadow-lg">
        <div className="flex items-center justify-around px-2 py-1.5">
          {navItems.map((item) => {
            const isActive = currentView === item.id || (item.id === 'profile' && currentView === 'leaderboard');
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentView(item.id)}
                className={clsx(
                  'flex flex-col items-center py-1.5 px-3 rounded-xl transition-all min-w-[60px]',
                  isActive ? 'text-pc-orange' : 'text-pc-brown-soft hover:text-pc-brown'
                )}
              >
                <div className="relative">
                  <Icon className={clsx('w-5 h-5 mb-0.5', isActive && 'stroke-[2.5]')} />
                  {isActive && (
                    <motion.div 
                      layoutId="mobile-nav-dot"
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-pc-orange" 
                    />
                  )}
                </div>
                <span className="text-[9px] font-black font-outfit tracking-wider uppercase">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

    </div>
  );
}

export default GameShell;
