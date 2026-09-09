import React from 'react';
import { useApp } from '../store/AppContext';
import { Shield, Languages, Wifi, WifiOff, RefreshCw, Award, Flame, LogOut, Sparkles, Download } from 'lucide-react';

export const Navbar = ({ onOpenAiModal }) => {
  const { user, logoutUser, language, changeLanguage, syncStatus, currentView, setCurrentView, t, isInstallable, promptInstall } = useApp();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div 
          onClick={() => setCurrentView(user.role === 'coach' ? 'coach_dash' : user.role === 'admin' ? 'admin_dash' : 'dashboard')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Shield className="w-6 h-6 text-slate-950 font-black" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-xl tracking-tight text-white font-outfit">Play<span className="text-emerald-400">Clean</span></span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">AI Platform</span>
            </div>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">{t('tagline')}</p>
          </div>
        </div>

        {/* Desktop Navigation Links based on role */}
        <div className="hidden lg:flex items-center space-x-1 bg-slate-950/60 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
          {user.role === 'athlete' && (
            <>
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  currentView === 'dashboard' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('quiz')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  currentView === 'quiz' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Quizzes
              </button>
              <button
                onClick={() => setCurrentView('games')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  currentView === 'games' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Scenarios
              </button>
              <button
                onClick={() => setCurrentView('scan')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  currentView === 'scan' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Scanner
              </button>
              <button
                onClick={() => setCurrentView('substances')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  currentView === 'substances' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Substances
              </button>
              <button
                onClick={() => setCurrentView('profile')}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  currentView === 'profile' ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Leaderboard
              </button>
            </>
          )}
          {user.role === 'coach' && (
            <span className="px-3 py-1 text-emerald-400 font-extrabold uppercase tracking-wider text-[11px]">
              Academy Director Portal
            </span>
          )}
          {user.role === 'admin' && (
            <span className="px-3 py-1 text-purple-400 font-extrabold uppercase tracking-wider text-[11px]">
              System Administration
            </span>
          )}
        </div>

        {/* Status Indicators, XP Counter, Language Selector & LOGOUT Button */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          
          {/* Sync Status Badge */}
          <div className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
            syncStatus === 'ONLINE' ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/50' :
            syncStatus === 'SYNCING' ? 'bg-amber-950/60 text-amber-400 border-amber-800/50 animate-pulse' :
            'bg-rose-950/60 text-rose-400 border-rose-800/50'
          }`}>
            {syncStatus === 'ONLINE' ? <Wifi className="w-3.5 h-3.5 text-emerald-400" /> :
             syncStatus === 'SYNCING' ? <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin" /> :
             <WifiOff className="w-3.5 h-3.5 text-rose-400" />}
            <span className="uppercase text-[10px] tracking-wider font-bold">{syncStatus}</span>
          </div>

          {/* XP & Streak Counter */}
          {user.role === 'athlete' && (
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/60 text-xs font-bold">
              <div className="flex items-center space-x-1 text-amber-400">
                <Flame className="w-4 h-4 fill-amber-400" />
                <span>{user.streak}d</span>
              </div>
              <div className="h-3 w-px bg-slate-700" />
              <div className="flex items-center space-x-1 text-emerald-400">
                <Award className="w-4 h-4" />
                <span>{user.xp} XP</span>
              </div>
            </div>
          )}

          {/* PWA Install Button (Displays when install prompt is active) */}
          {isInstallable && (
            <button
              onClick={promptInstall}
              title="Install PlayClean on this device"
              className="flex items-center space-x-1.5 bg-gradient-to-r from-teal-500/20 to-emerald-500/20 hover:from-teal-500/30 border border-teal-500/40 text-teal-300 font-extrabold text-xs px-2.5 py-1.5 rounded-xl shadow transition-all hover:scale-105 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Install App</span>
            </button>
          )}

          {/* Ask AI Trigger Button */}
          <button
            onClick={onOpenAiModal}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs px-3 py-1.5 rounded-xl shadow transition-all hover:scale-105 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center space-x-1 bg-slate-800/90 rounded-xl p-1 border border-slate-700/60">
            <Languages className="w-4 h-4 text-slate-400 ml-1.5 hidden sm:inline-block" />
            {['en', 'ta', 'hi', 'ml'].map(lang => (
              <button
                key={lang}
                onClick={() => changeLanguage(lang)}
                className={`px-2 py-1 rounded-lg text-xs font-bold uppercase transition-colors ${
                  language === lang ? 'bg-emerald-500 text-slate-950 font-extrabold shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          {/* Top Right LOGOUT Button */}
          <button
            onClick={logoutUser}
            title="Logout"
            data-testid="logout-btn"
            className="flex items-center space-x-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 text-rose-300 font-extrabold text-xs px-3.5 py-1.5 rounded-xl shadow transition-all hover:scale-105 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span className="uppercase tracking-wider">{t('nav.logout')}</span>
          </button>

        </div>
      </div>
    </header>
  );
};
