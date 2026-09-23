import React from 'react';
import { useApp } from '../store/AppContext';
import { LanguageSelector } from '../components/ui/LanguageSelector';
import { ProgressBar } from '../components/game/ProgressBar';
import { 
  Home, 
  Map, 
  ScanLine, 
  UserCircle, 
  Trophy, 
  Flame, 
  Heart,
  Sparkles 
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
            className="flex items-center gap-3 px-3 py-2 cursor-pointer rounded-2xl hover:bg-pc-cream/40 transition-colors" 
            onClick={() => setCurrentView('home')}
          >
            <div className="w-10 h-10 rounded-2xl bg-pc-cream border border-pc-orange flex items-center justify-center overflow-hidden shadow-xs shrink-0">
              <img 
                src="/assets/mascot/playclean-tiger.png" 
                alt="PlayClean Tiger" 
                className="w-full h-full object-contain" 
              />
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
                    'w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl font-black font-outfit text-xs tracking-wider uppercase transition-all text-left relative cursor-pointer',
                    isActive
                      ? 'bg-pc-cream/70 text-pc-orange-dark border-2 border-[#e3d1b8] shadow-xs'
                      : 'text-pc-brown-soft hover:bg-pc-cream/30 hover:text-pc-brown border-2 border-transparent'
                  )}
                >
                  <div className="w-6 h-6 flex items-center justify-center shrink-0">
                    <Icon className={clsx('w-5 h-5', isActive ? 'text-pc-orange stroke-[2.5]' : 'text-pc-brown-soft')} />
                  </div>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active-dot"
                      className="absolute right-3.5 w-1.5 h-1.5 rounded-full bg-pc-orange"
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
        <header className="bg-white/95 backdrop-blur-md border-b-2 border-pc-cream sticky top-0 z-30 px-4 sm:px-8 h-16 flex items-center justify-between">
          
          {/* Mobile Brand (visible only < 768px) */}
          <div 
            className="flex md:hidden items-center gap-2 cursor-pointer shrink-0" 
            onClick={() => setCurrentView('home')}
          >
            <div className="w-8 h-8 rounded-xl bg-pc-cream border border-pc-orange flex items-center justify-center overflow-hidden shadow-xs">
              <img 
                src="/assets/mascot/playclean-tiger.png" 
                alt="PlayClean Tiger" 
                className="w-full h-full object-contain" 
              />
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

          {/* Right Game Resources: Level, XP, Streak, Hearts (Single clean horizontal status area) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mobile Language */}
            <div className="md:hidden">
              <LanguageSelector variant="light" />
            </div>

            {/* Level & XP */}
            <div className="h-9 px-3 bg-pc-cream/40 border border-[#e3d1b8] rounded-full flex items-center gap-2.5 shadow-2xs">
              <span className="text-[11px] font-black font-outfit text-pc-orange-dark uppercase tracking-wider whitespace-nowrap">
                LVL {user.levelNum || 1}
              </span>
              <div className="w-16 sm:w-24 h-2 bg-white rounded-full overflow-hidden border border-[#e3d1b8] p-[1px]">
                <div 
                  className="h-full bg-pc-orange rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(Math.round(((user.xp || 0) % 1000) / 10), 100)}%` }} 
                />
              </div>
              <span className="text-[11px] font-bold font-outfit text-pc-brown-soft whitespace-nowrap hidden sm:inline">
                {user.xp || 0} / {(user.levelNum || 1) * 1000} XP
              </span>
            </div>

            {/* Streak */}
            <div className="h-9 px-3 bg-pc-cream/40 border border-[#e3d1b8] rounded-full flex items-center gap-1.5 shadow-2xs">
              <motion.div
                animate={{ scale: [1, 1.15, 1], rotate: [-4, 4, -4, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Flame className="w-4 h-4 text-pc-orange fill-pc-orange" />
              </motion.div>
              <span className="text-xs font-black font-outfit text-pc-orange-dark">
                {user.streak || 1}
              </span>
            </div>

            {/* Hearts */}
            <div className="h-9 px-3 bg-pc-cream/40 border border-[#e3d1b8] rounded-full flex items-center gap-1 shadow-2xs">
              {[0, 1, 2].map((idx) => (
                <Heart 
                  key={idx} 
                  className="w-4 h-4 text-red-500 fill-red-500" 
                  strokeWidth={2}
                />
              ))}
            </div>
          </div>
        </header>

        {/* Dynamic Responsive Workspace (3-Column Layout Model) */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col lg:flex-row gap-8 items-start justify-center">
          
          {/* Central Learning Column (Controlled Width with Shared Left Edge) */}
          <div className="w-full lg:max-w-[620px] xl:max-w-[660px] flex-1 min-w-0 pb-20 md:pb-8">
            {children}
          </div>

          {/* ─────────────────────────────────────────────────────────── */}
          {/* 3. RIGHT UTILITY RAIL (Consistent Column)                   */}
          {/* ─────────────────────────────────────────────────────────── */}
          {showRightSidebar && (
            <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-5 sticky top-20">
              
              {/* Daily Quests Card */}
              <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pc-orange" />
                    <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                      {t('home.daily_quests_title', 'DAILY QUESTS')}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold font-outfit text-pc-orange-dark bg-pc-cream/70 border border-[#e3d1b8] px-2 py-0.5 rounded-full">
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

                <div className="pt-2 flex items-center justify-between text-xs border-t border-pc-cream">
                  <span className="text-pc-brown-soft font-medium">
                    {t('home.streak_bonus', '3-Day Streak Bonus')}
                  </span>
                  <span className="font-bold text-pc-orange">
                    🔥 {user.streak || 1} / 3
                  </span>
                </div>
              </div>

              {/* Clean Sport Rank Card */}
              <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft space-y-3.5">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-pc-orange" />
                  <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                    {t('home.leaderboard_teaser_title', 'CLEAN SPORT RANK')}
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-pc-cream/40 p-3 rounded-2xl border border-[#e3d1b8]">
                  <div className="w-10 h-10 rounded-xl bg-white border border-pc-orange flex items-center justify-center font-black font-outfit text-pc-orange text-lg shadow-xs shrink-0">
                    #4
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold font-outfit text-pc-brown truncate">
                      {user.sport} State Division
                    </div>
                    <div className="text-[10px] text-pc-brown-soft truncate">
                      {user.knowledgeScore || 70}% Clean Knowledge
                    </div>
                  </div>
                </div>

                <p className="text-xs text-pc-brown-soft m-0 leading-relaxed">
                  {t('home.leaderboard_teaser_desc', 'Complete lessons to rise on the state leaderboard.')}
                </p>

                <button
                  type="button"
                  onClick={() => setCurrentView('profile')}
                  className="w-full bg-pc-cream hover:bg-[#e3d1b8] text-pc-brown-soft hover:text-pc-brown py-2.5 rounded-xl font-bold font-outfit text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t('home.view_leaderboard', 'VIEW LEADERBOARD')}
                </button>
              </div>

              {/* Coach Tiger Advice Card */}
              <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-pc-cream border border-pc-orange flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      <img 
                        src="/assets/mascot/playclean-tiger.png" 
                        alt="Coach Tiger" 
                        className="w-full h-full object-contain" 
                      />
                    </div>
                    <div>
                      <div className="text-xs font-black font-outfit text-pc-brown uppercase">
                        {t('home.coach_tiger_title', 'COACH TIGER')}
                      </div>
                      <div className="text-[10px] font-bold font-outfit text-pc-orange-dark">
                        PlayClean Advisor
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold font-outfit text-pc-brown-soft uppercase bg-pc-cream/60 px-2 py-0.5 rounded-full border border-[#e3d1b8]">
                    Daily Tip
                  </span>
                </div>

                <p className="text-xs text-pc-brown-soft leading-relaxed m-0 font-medium bg-pc-cream/25 border border-[#e3d1b8] p-3 rounded-2xl">
                  "{t('home.coach_tip', 'Keep your clean streak alive today, athlete! Complete this quick drill to level up.')}"
                </p>
              </div>

            </aside>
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
