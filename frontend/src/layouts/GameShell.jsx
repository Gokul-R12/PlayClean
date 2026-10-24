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
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import { PhoneConnectModal } from '../components/ui/PhoneConnectModal';

export function GameShell({ children }) {
  const { user, currentView, setCurrentView, t } = useApp();
  const [isPhoneModalOpen, setIsPhoneModalOpen] = React.useState(false);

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
            <div className="w-10 h-10 rounded-2xl bg-pc-orange flex items-center justify-center text-xl shadow-xs border border-pc-orange-dark/20 shrink-0">
              🐯
            </div>
            <span className="text-xl font-black font-outfit text-pc-brown tracking-tight">
              PLAY<span className="text-pc-orange">CLEAN</span>
            </span>
          </div>

          {/* Primary Navigation Stack */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = currentView === item.id || (item.id === 'profile' && currentView === 'leaderboard');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentView(item.id)}
                  className={clsx(
                    'w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl font-black font-outfit text-xs tracking-wider uppercase transition-all text-left relative cursor-pointer',
                    isActive
                      ? 'bg-pc-cream/80 text-pc-orange-dark border-2 border-[#e3d1b8] shadow-xs'
                      : 'text-pc-brown-soft hover:bg-pc-cream/30 hover:text-pc-brown border-2 border-transparent'
                  )}
                >
                  <span 
                    className={clsx(
                      'w-2 h-2 rounded-full shrink-0 transition-opacity',
                      isActive ? 'bg-pc-orange opacity-100' : 'opacity-0'
                    )} 
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer (Language selector + Mobile Access) */}
        <div className="border-t-2 border-pc-cream pt-4 pb-2 space-y-3">
          <div className="px-2 space-y-2">
            <span className="text-[10px] font-black font-outfit text-pc-brown-soft uppercase tracking-wider block">
              {t('profile.interface_lang', 'INTERFACE LANGUAGE')}
            </span>
            <LanguageSelector variant="light" className="w-full" />
          </div>

          <div className="px-2">
            <button
              type="button"
              onClick={() => setIsPhoneModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-pc-cream/60 hover:bg-pc-cream border border-[#e3d1b8] text-pc-brown text-xs font-black font-outfit tracking-wider uppercase transition-colors cursor-pointer shadow-xs"
            >
              <Smartphone className="w-4 h-4 text-pc-orange" />
              <span>Use on Phone</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────── */}
      {/* 2. MAIN APPLICATION WORKSPACE & TOP HUD                    */}
      {/* ─────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Game HUD Bar - Aligned to Dashboard Grid boundaries */}
        <header className="bg-white/95 backdrop-blur-md border-b-2 border-pc-cream sticky top-0 z-30 px-4 sm:px-8 py-3">
          <div className="w-full max-w-7xl mx-auto flex items-center justify-between gap-4">
            
            {/* Mobile Brand (visible only < 768px) */}
            <div 
              className="flex md:hidden items-center gap-2 cursor-pointer shrink-0" 
              onClick={() => setCurrentView('home')}
            >
              <div className="w-8 h-8 rounded-xl bg-pc-orange flex items-center justify-center text-white text-base shadow-xs">
                🐯
              </div>
              <span className="text-base font-black font-outfit text-pc-brown tracking-tight">
                PLAY<span className="text-pc-orange">CLEAN</span>
              </span>
            </div>

            {/* Desktop Left Status Title: Sport Badge pill */}
            <div className="hidden md:flex items-center gap-2">
              <div className="inline-flex items-center gap-2 bg-pc-cream/70 border border-[#e3d1b8] px-3.5 py-1.5 rounded-pill text-xs font-black font-outfit text-pc-orange-dark uppercase tracking-wider shadow-xs">
                <span className="text-base leading-none">{user.sportIcon || '🏃'}</span>
                <span>{user.sport || 'Athletics'} • {user.athleteLevel || 'STATE'}</span>
              </div>
            </div>

            {/* Right Game Resources: Level/XP, Streak, Hearts */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="md:hidden">
                <LanguageSelector variant="light" />
              </div>

              {/* Level & XP Progress Pill */}
              <div className="bg-white border-2 border-pc-cream px-3 sm:px-3.5 py-1.5 rounded-pill shadow-xs flex items-center gap-2 sm:gap-2.5">
                <span className="text-[11px] sm:text-xs font-black font-outfit text-pc-orange-dark uppercase tracking-wider whitespace-nowrap">
                  LVL {user.levelNum || 5}
                </span>
                <div className="w-20 sm:w-28 h-2.5 bg-pc-cream rounded-pill overflow-hidden">
                  <div 
                    className="h-full bg-pc-orange rounded-pill transition-all duration-500" 
                    style={{ 
                      width: `${Math.min(Math.round(((user.xp || 4070) / (((user.levelNum || 5) * 1000) || 5000)) * 100), 100)}%` 
                    }}
                  />
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold font-outfit text-pc-brown-soft whitespace-nowrap hidden sm:inline">
                  {user.xp || 4070} / {((user.levelNum || 5) * 1000) || 5000} XP
                </span>
              </div>
              
              {/* Streak Pill */}
              <div className="bg-white border-2 border-pc-cream px-3 py-1.5 rounded-pill shadow-xs flex items-center gap-1.5">
                <span className="text-sm sm:text-base leading-none">🔥</span>
                <span className="text-xs font-black font-outfit text-pc-orange-dark">
                  {user.streak || 9}
                </span>
              </div>
              
              {/* Hearts Pill */}
              <div className="bg-white border-2 border-pc-cream px-3 py-1.5 rounded-pill shadow-xs hidden sm:flex items-center gap-1 text-xs">
                <span className="text-sm leading-none text-red-400">🤍</span>
                <span className="text-sm leading-none text-red-400">🤍</span>
                <span className="text-sm leading-none text-red-400">🤍</span>
              </div>

              {/* Phone Access Pill */}
              <button
                type="button"
                onClick={() => setIsPhoneModalOpen(true)}
                title="Open and use on your phone"
                className="bg-pc-cream/70 hover:bg-pc-cream text-pc-brown border-2 border-[#e3d1b8] px-2.5 sm:px-3 py-1.5 rounded-pill shadow-xs flex items-center gap-1.5 text-xs font-black font-outfit uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-pc-orange shrink-0" />
                <span className="hidden sm:inline">Phone</span>
              </button>
            </div>

          </div>
        </header>

        {/* Dynamic Responsive Workspace - Main Grid */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full">
            
            {/* Central Activity Column: Dominant 8 cols on desktop (~67%) */}
            <div className={`w-full min-w-0 pb-16 md:pb-8 flex flex-col gap-6 ${showRightSidebar ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
              {children}
            </div>

            {/* ─────────────────────────────────────────────────────────── */}
            {/* 3. CONTEXTUAL RIGHT SUPPORTING COLUMN (4 cols ~33%)         */}
            {/* ─────────────────────────────────────────────────────────── */}
            {showRightSidebar && (
              <aside className="hidden lg:flex lg:col-span-4 flex-col gap-6 sticky top-20 shrink-0">
                
                {/* 1. Daily Quests Card */}
                <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-pc-orange font-black text-sm">•</span>
                      <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                        {t('home.daily_quests_title', 'DAILY QUESTS')}
                      </span>
                    </div>
                    <span className="text-xs font-black font-outfit text-pc-orange-dark bg-pc-cream/60 px-2.5 py-0.5 rounded-pill border border-[#e3d1b8]">
                      +100 XP
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-outfit">
                      <span className="font-bold text-pc-brown">
                        {t('home.earn_xp_quest', 'Earn 50 XP today')}
                      </span>
                      <span className="font-bold text-pc-orange-dark">
                        {Math.min(user.xp || 50, 50)} / 50 XP
                      </span>
                    </div>
                    <ProgressBar progress={Math.min(((user.xp || 50) / 50) * 100, 100)} color="orange" height="sm" />
                  </div>

                  <div className="flex items-center justify-between text-xs border-t border-pc-cream pt-3">
                    <span className="text-pc-brown-soft font-bold font-outfit">
                      {t('home.streak_bonus', '3-Day Streak Bonus')}
                    </span>
                    <span className="font-bold font-outfit text-pc-orange flex items-center gap-1">
                      <span>🔥</span>
                      <span>{user.streak || 9} / 3</span>
                    </span>
                  </div>
                </div>

                {/* 2. Clean Sport Rank Card */}
                <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-pc-orange font-black text-sm">•</span>
                    <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                      {t('home.leaderboard_teaser_title', 'CLEAN SPORT RANK')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 bg-pc-cream/40 p-3.5 rounded-2xl border border-[#e3d1b8]">
                    <div className="w-11 h-11 rounded-2xl bg-white border-2 border-pc-orange flex items-center justify-center font-black font-outfit text-pc-orange text-lg shadow-xs shrink-0">
                      #4
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black font-outfit text-pc-brown truncate">
                        {user.sport || 'Athletics'} State Division
                      </div>
                      <div className="text-[11px] font-bold text-pc-brown-soft">
                        {user.knowledgeScore || 100}% Clean Knowledge
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-pc-brown-soft leading-relaxed m-0">
                    {t('home.leaderboard_teaser_desc', 'Complete lessons to rise on the state leaderboard.')}
                  </p>

                  <button
                    type="button"
                    onClick={() => setCurrentView('profile')}
                    className="w-full bg-pc-cream hover:bg-[#e3d1b8] text-pc-brown-soft hover:text-pc-brown py-3 rounded-2xl font-bold font-outfit text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {t('home.view_leaderboard', 'VIEW LEADERBOARD')}
                  </button>
                </div>

                {/* 3. Coach Tiger Advice Card */}
                <div className="bg-gradient-to-br from-pc-cream/50 to-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-white border border-pc-orange/50 flex items-center justify-center text-xl shrink-0 shadow-xs">
                    🐯
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
                      {t('home.coach_tiger_title', 'COACH TIGER')}
                    </div>
                    <p className="text-xs text-pc-brown-soft leading-relaxed m-0 font-medium">
                      "{t('home.coach_tip', 'Keep your clean streak alive today, athlete! Complete this quick drill to level up.')}"
                    </p>
                  </div>
                </div>

              </aside>
            )}

          </div>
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

      {/* Phone Connect Modal */}
      <PhoneConnectModal 
        isOpen={isPhoneModalOpen} 
        onClose={() => setIsPhoneModalOpen(false)} 
      />

    </div>
  );
}

export default GameShell;
