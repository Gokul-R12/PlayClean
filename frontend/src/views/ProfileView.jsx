import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Container } from '../components/ui/Container';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { LanguageSelector } from '../components/ui/LanguageSelector';
import { LeaderboardView } from './LeaderboardView';
import { 
  User, 
  Award, 
  Flame, 
  Zap, 
  ShieldCheck, 
  LogOut, 
  RotateCcw, 
  Globe, 
  Trophy 
} from 'lucide-react';

export function ProfileView() {
  const { user, logoutUser, resetOnboarding, language, t } = useApp();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'leaderboard'

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      {/* Sub-navigation tabs */}
      <div className="flex items-center gap-2 bg-pc-cream/60 p-1.5 rounded-2xl w-fit border border-[#e3d1b8]">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold font-outfit uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-white text-pc-orange-dark shadow-sm'
              : 'text-pc-brown-soft hover:text-pc-brown'
          }`}
        >
          <User className="w-4 h-4" />
          {t('profile.title', 'Athlete Profile')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('leaderboard')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold font-outfit uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'bg-white text-pc-orange-dark shadow-sm'
              : 'text-pc-brown-soft hover:text-pc-brown'
          }`}
        >
          <Trophy className="w-4 h-4" />
          {t('leaderboard.title', 'Leaderboard')}
        </button>
      </div>

      {activeTab === 'leaderboard' ? (
        <LeaderboardView />
      ) : (
        <div className="space-y-6">
          {/* Athlete Identity Card */}
          <Card className="border-2 border-pc-cream shadow-soft overflow-hidden">
            <div className="bg-gradient-to-r from-pc-cream/50 via-white to-pc-cream/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              <div className="relative">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-pc-cream border-2 border-pc-orange flex items-center justify-center text-4xl sm:text-5xl shadow-sm">
                  {user.sportIcon || '🏃'}
                </div>
                <div className="absolute -bottom-2 -right-2 bg-pc-orange text-white text-[10px] font-black px-2 py-0.5 rounded-pill font-outfit uppercase tracking-wider shadow">
                  Lvl {user.levelNum || 1}
                </div>
              </div>

              <div className="space-y-1 flex-1">
                <h2 className="text-2xl sm:text-3xl font-black font-outfit text-pc-brown m-0">
                  {user.name}
                </h2>
                <p className="text-xs font-bold text-pc-orange-dark font-outfit uppercase tracking-wider">
                  {user.levelTitle || 'Level 1 — Rookie'}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs text-pc-brown-soft">
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-pc-cream font-medium">
                    {user.sport}
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-pc-cream font-medium">
                    {user.athleteLevel || 'State'} Athlete
                  </span>
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-pc-cream font-mono">
                    {user.email}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-3 divide-x divide-pc-cream border-t border-pc-cream bg-white">
              <div className="p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-pc-orange mb-0.5">
                  <Zap className="w-4 h-4 fill-pc-orange" />
                  <span className="text-xl font-black font-outfit">{user.xp || 0}</span>
                </div>
                <span className="text-[10px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
                  {t('profile.totalXp', 'Total XP')}
                </span>
              </div>
              <div className="p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-pc-orange mb-0.5">
                  <Flame className="w-4 h-4 fill-pc-orange" />
                  <span className="text-xl font-black font-outfit">{user.streak || 1}</span>
                </div>
                <span className="text-[10px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
                  {t('profile.streak', 'Day Streak')}
                </span>
              </div>
              <div className="p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-pc-orange-dark mb-0.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span className="text-xl font-black font-outfit">{user.knowledgeScore || 70}%</span>
                </div>
                <span className="text-[10px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
                  {t('profile.cleanScore', 'Clean Score')}
                </span>
              </div>
            </div>
          </Card>

          {/* Preferences & Settings */}
          <Card className="border-2 border-pc-cream shadow-soft">
            <CardHeader className="border-b border-pc-cream pb-3">
              <h3 className="text-sm font-black font-outfit text-pc-brown uppercase tracking-wider flex items-center gap-2 m-0">
                <Globe className="w-4 h-4 text-pc-orange" />
                {t('profile.settings', 'Game Preferences & Language')}
              </h3>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              {/* Language Selector in Profile */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <div className="font-bold font-outfit text-sm text-pc-brown">
                    Interface Language
                  </div>
                  <p className="text-xs text-pc-brown-soft mt-0.5">
                    Select your preferred language. Changes apply immediately.
                  </p>
                </div>
                <LanguageSelector variant="light" />
              </div>

              {/* Dev / Testing State Helper */}
              <div className="border-t border-pc-cream pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-bold font-outfit text-sm text-pc-brown">
                    Testing: Replay Onboarding
                  </div>
                  <p className="text-xs text-pc-brown-soft mt-0.5">
                    Reset onboarding flag to test State B (Tiger onboarding flow).
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={resetOnboarding}
                  className="gap-2 shrink-0 border-pc-orange/50 text-pc-orange hover:bg-pc-cream cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Onboarding
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Badges Showcase */}
          <Card className="border-2 border-pc-cream shadow-soft">
            <CardHeader className="border-b border-pc-cream pb-3 flex items-center justify-between">
              <h3 className="text-sm font-black font-outfit text-pc-brown uppercase tracking-wider flex items-center gap-2 m-0">
                <Award className="w-4 h-4 text-pc-orange" />
                {t('profile.badges', 'Earned Badges')}
              </h3>
              <span className="text-xs font-bold font-outfit text-pc-orange-dark">
                {(user.badges || []).length} / 8 Unlocked
              </span>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'b-1', name: 'Clean Cadet', icon: '🛡️', unlocked: true, desc: 'Registered clean athlete' },
                  { id: 'b-2', name: 'Label Detective', icon: '🔍', unlocked: (user.badges || []).some(b => b.id === 'b-2'), desc: 'First medicine scan' },
                  { id: 'b-3', name: 'Knowledge Ace', icon: '🎯', unlocked: (user.badges || []).some(b => b.id === 'b-3'), desc: 'Perfect quiz score' },
                  { id: 'b-4', name: 'Streak Master', icon: '🔥', unlocked: (user.streak || 0) >= 3, desc: '3-day clean streak' },
                ].map(badge => (
                  <div 
                    key={badge.id}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      badge.unlocked
                        ? 'bg-white border-pc-orange/30 shadow-xs'
                        : 'bg-pc-off-white/70 border-pc-cream opacity-50 grayscale'
                    }`}
                  >
                    <div className="text-2xl mb-1">{badge.icon}</div>
                    <div className="text-xs font-bold font-outfit text-pc-brown truncate">{badge.name}</div>
                    <div className="text-[10px] text-pc-brown-soft mt-0.5">{badge.unlocked ? 'Unlocked' : 'Locked'}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Account Logout Action */}
          <Card className="border-2 border-red-100 bg-red-50/30">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold font-outfit text-red-900 m-0">
                  Athlete Account Session
                </h4>
                <p className="text-xs text-red-700/80 mt-0.5">
                  Sign out of your account on this device. Returns to the public landing experience.
                </p>
              </div>
              <Button
                variant="outline"
                size="md"
                onClick={logoutUser}
                className="gap-2 border-red-200 text-red-700 hover:bg-red-100 hover:text-red-900 shrink-0 font-bold cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {t('profile.logout', 'LOG OUT')}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default ProfileView;
