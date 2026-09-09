import React from 'react';
import { useApp } from '../store/AppContext';
import { Home, BookOpen, Camera, Gamepad2, User, Trophy, Database } from 'lucide-react';

export const BottomNav = () => {
  const { currentView, setCurrentView, user, t } = useApp();

  if (user.role !== 'athlete') return null;

  const navItems = [
    { id: 'dashboard', label: t('nav.home'), icon: Home },
    { id: 'learn', label: t('nav.learn'), icon: BookOpen },
    { id: 'scan', label: t('nav.scan'), icon: Camera, highlight: true },
    { id: 'games', label: t('nav.games'), icon: Gamepad2 },
    { id: 'profile', label: t('nav.profile'), icon: User }
  ];

  return (
    <nav 
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0.5rem))' }}
      className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 pt-2 px-3 md:hidden"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex flex-col items-center justify-center transition-all ${
                item.highlight ? 'relative -top-3' : ''
              }`}
            >
              {item.highlight ? (
                <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-transform ${
                  isActive ? 'bg-emerald-400 text-slate-950 scale-110 shadow-emerald-500/50' : 'bg-emerald-600 text-slate-950 hover:bg-emerald-500 shadow-emerald-600/30'
                }`}>
                  <Icon className="w-7 h-7 stroke-[2.5]" />
                </div>
              ) : (
                <div className={`p-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-emerald-400 bg-emerald-950/60' : 'text-slate-400 hover:text-slate-200'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
              )}
              <span className={`text-[10px] font-bold tracking-wider mt-0.5 ${
                isActive ? 'text-emerald-400 font-extrabold' : 'text-slate-400'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
