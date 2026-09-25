import React from 'react';
import { useApp } from '../store/AppContext';
import { ProgressBar } from '../components/game/ProgressBar';
import { MODULE_GAMES } from '../data/moduleActivities';
import { 
  Play, 
  Map, 
  ScanLine, 
  Trophy, 
  Flame, 
  Zap, 
  ChevronRight, 
  Sparkles,
  Award,
  RotateCcw
} from 'lucide-react';

export function HomeView() {
  const { user, setCurrentView, t } = useApp();

  const greetingName = (user.name || 'Athlete').split(' ')[0].toUpperCase();

  // Dynamic modules progress derived from same source of truth as Journey
  const totalModules = Object.keys(MODULE_GAMES).length || 7;
  const completedIds = Array.isArray(user.moduleProgress) ? user.moduleProgress : [];
  const completedCount = Object.keys(MODULE_GAMES).filter(id => completedIds.includes(id)).length;
  const isChapterComplete = totalModules > 0 && completedCount >= totalModules;
  const progressPercent = totalModules > 0 ? Math.min(100, Math.round((completedCount / totalModules) * 100)) : 0;

  // Sport-personalized daily mission narrative
  const sportKey = (user.sport || '').toLowerCase();
  let missionTitle = 'Anti-Doping Essentials: Prohibited List & TUE';
  let missionDesc = 'Identify prohibited substances in everyday remedies, understand Therapeutic Use Exemptions, and protect your clean athlete status.';
  let coachTip = 'Keep your clean streak alive today, athlete! Complete this quick drill to level up.';

  if (sportKey.includes('football')) {
    missionTitle = 'Football Anti-Doping: Recovery & Matchday Safety';
    missionDesc = 'Identify prohibited stimulants in locker room remedies, understand TUE for acute injuries, and protect your clean player status.';
    coachTip = 'Every tackle counts, and so does every supplement check. Keep your matchday 100% clean!';
  } else if (sportKey.includes('swimming')) {
    missionTitle = 'Aquatics Anti-Doping: Cold Medicine & Inhaler Safety';
    missionDesc = 'Verify decongestants and asthma inhalers against the WADA list, understand TUE thresholds, and race with total confidence.';
    coachTip = 'Seconds count in the pool, and so do clean ingredients. Check every bottle before diving in!';
  } else if (sportKey.includes('cricket')) {
    missionTitle = 'Cricket Anti-Doping: Heat Recovery & Medical Rules';
    missionDesc = 'Examine rehydration powders, check prohibited stimulants in cough syrups, and keep your cricket career clean.';
    coachTip = 'Long days in the field require smart hydration. Stick to batch-tested products!';
  } else if (sportKey.includes('weightlifting')) {
    missionTitle = 'Strength Anti-Doping: Supplement Contamination & TUE';
    missionDesc = 'Inspect pre-workout powders for hidden DMAA, check anti-inflammatory medications, and protect your clean lifting record.';
    coachTip = 'Clean strength is true strength! Never take an unverified shaker bottle in the gym.';
  } else if (sportKey.includes('badminton')) {
    missionTitle = 'Badminton Anti-Doping: Tournament Medical Caution';
    missionDesc = 'Check pharmacy remedies for banned beta-blockers and stimulants before competitive rounds.';
    coachTip = 'Fast reflexes require a clear mind and clean nutrition. Stay sharp and check your meds!';
  } else if (sportKey.includes('box') || sportKey.includes('wrestl')) {
    missionTitle = 'Combat Anti-Doping: Weight Cutting & Diuretic Risks';
    missionDesc = 'Learn why water pills and rapid weight-cut powders are strictly prohibited under WADA S5 regulations.';
    coachTip = 'Make weight cleanly through sweat and discipline — never through banned diuretics!';
  }

  return (
    <div className="flex flex-col gap-6 w-full">
      
      {/* 1. GREETING & ATHLETE IDENTITY */}
      <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-7 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <div className="inline-flex items-center gap-2 bg-pc-cream/70 border border-[#e3d1b8] px-3 py-1 rounded-pill text-xs font-black font-outfit text-pc-orange-dark uppercase tracking-wider shadow-xs">
            <span className="text-base leading-none">{user.sportIcon || '🏃'}</span>
            <span>{user.sport || 'Athletics'} • {user.levelTitle || `LEVEL ${user.levelNum || 1} — ROOKIE`}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-pc-off-white border border-pc-cream px-3 py-1 rounded-pill text-xs font-bold font-outfit text-pc-brown">
              <span className="text-pc-orange font-black">•</span>
              <span>{user.streak || 1} {t('dashboard.streak', 'Streak')}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 bg-pc-off-white border border-pc-cream px-3 py-1 rounded-pill text-xs font-bold font-outfit text-pc-brown">
              <span className="text-pc-orange text-[10px]">✦</span>
              <span>{user.xp || 100} XP</span>
            </div>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black font-outfit text-pc-brown tracking-tight m-0 uppercase">
          {t('home.greeting', 'GOOD MORNING')}, {greetingName}
        </h1>
      </div>

      {/* 2. TODAY'S MISSION (The Core Game Entry Point) */}
      <div className="bg-gradient-to-br from-white via-white to-pc-cream/25 border-2 border-pc-orange/40 rounded-3xl p-6 sm:p-7 shadow-soft relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-pc-orange/5 rounded-bl-full pointer-events-none" />

        {/* Mission Card Header */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="bg-pc-orange text-white text-[10px] font-black font-outfit uppercase tracking-widest px-2.5 py-1 rounded-pill shadow-xs">
              {t('home.todays_mission', "TODAY'S MISSION")}
            </span>
            <span className="text-[11px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
              {t('home.daily_challenge', 'DAILY CHALLENGE')}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black font-outfit text-pc-orange-dark bg-pc-cream/80 border border-[#e3d1b8] px-3 py-1 rounded-pill">
            <span className="text-pc-orange text-[11px]">✦</span>
            <span>+100 XP</span>
          </div>
        </div>

        {/* Mission Title & Narrative */}
        <div className="space-y-2 mb-5">
          <h2 className="text-xl sm:text-2xl font-black font-outfit text-pc-brown tracking-tight m-0">
            {missionTitle}
          </h2>
          <p className="text-sm text-pc-brown-soft max-w-2xl font-normal leading-relaxed m-0">
            {missionDesc}
          </p>
        </div>

        {/* Coach Tiger Guide Callout */}
        <div className="flex items-center gap-3.5 bg-pc-off-white/90 border border-pc-cream rounded-2xl p-4 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-white border border-pc-orange/50 flex items-center justify-center text-lg shrink-0 shadow-xs">
            🐯
          </div>
          <p className="text-xs text-pc-brown-soft m-0 font-medium leading-relaxed">
            <strong className="text-pc-brown font-outfit uppercase">{t('home.coach_tiger_title', 'COACH TIGER')}:</strong> "{coachTip}"
          </p>
        </div>

        {/* Action Row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => setCurrentView('journey')}
            className="w-full sm:w-auto bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-sm px-8 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 shadow-soft transition-all transform hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white stroke-none" />
            <span className="tracking-wider uppercase">{t('home.play_mission', 'PLAY MISSION')}</span>
          </button>
          
          <span className="text-xs font-bold font-outfit text-pc-brown-soft">
            {t('home.est_time', 'Est. 3 min drill • 5 questions')}
          </span>
        </div>
      </div>

      {/* 3. YOUR JOURNEY (Progress Indicator Card - Single Source of Truth) */}
      <div className={`border-2 rounded-3xl p-6 sm:p-7 shadow-soft space-y-4 transition-all ${
        isChapterComplete 
          ? 'bg-gradient-to-br from-white via-pc-cream/20 to-pc-cream/40 border-pc-orange/50' 
          : 'bg-white border-pc-cream'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isChapterComplete ? (
              <span className="text-pc-orange text-base leading-none">🏆</span>
            ) : (
              <span className="text-pc-orange font-black text-sm">•</span>
            )}
            <span className="text-xs font-black font-outfit text-pc-brown uppercase tracking-wider">
              {isChapterComplete 
                ? t('home.current_journey_complete', 'CURRENT JOURNEY COMPLETE') 
                : t('home.your_journey', 'YOUR JOURNEY')}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('journey')}
            className="text-xs font-bold font-outfit text-pc-orange hover:text-pc-orange-dark flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{isChapterComplete ? t('home.replay_journey', 'Replay Journey') : t('home.view_map', 'View Learning Map')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm font-outfit">
            <span className="font-bold text-pc-brown">
              {t('home.chapter_1', 'Chapter 1: The Clean Athlete Foundation')}
            </span>
            <span className={`font-bold ${
              isChapterComplete ? 'text-emerald-800' : 'text-pc-orange-dark'
            }`}>
              {isChapterComplete 
                ? `${completedCount} / ${totalModules} ${t('home.modules_mastered', 'Modules Mastered')}` 
                : `${completedCount} / ${totalModules} ${t('home.nodes_completed', 'Modules Completed')}`}
            </span>
          </div>

          <div className="w-full">
            <ProgressBar progress={progressPercent} color="orange" height="sm" />
          </div>

          {/* Chapter completion messaging when all current modules are finished */}
          {isChapterComplete ? (
            <div className="pt-2 border-t border-pc-cream/80 flex items-start gap-2.5 animate-in fade-in duration-300">
              <span className="text-base leading-none shrink-0 mt-0.5">🌟</span>
              <div className="text-xs text-pc-brown-soft leading-relaxed">
                <span className="font-bold text-pc-brown font-outfit">Chapter Complete! </span>
                You've mastered the current journey. New anti-doping missions and challenges are coming soon.
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-pc-brown-soft font-medium">
              <span>Next up: Module {Math.min(totalModules, completedCount + 1)}</span>
              <span>{progressPercent}% Complete</span>
            </div>
          )}
        </div>
      </div>

      {/* 4. QUICK TOOLS DOCK */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <button
          type="button"
          onClick={() => setCurrentView('scan')}
          className="bg-white hover:bg-pc-cream/30 border-2 border-pc-cream p-5 rounded-3xl text-left transition-all flex items-center gap-4 group shadow-soft cursor-pointer h-full"
        >
          <div className="w-12 h-12 rounded-2xl bg-pc-cream/60 border border-[#e3d1b8] flex items-center justify-center text-pc-orange group-hover:scale-105 transition-transform shrink-0">
            <ScanLine className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black font-outfit text-pc-brown uppercase tracking-wide">
              {t('home.scanner_tool', 'MEDICINE SCANNER')}
            </div>
            <div className="text-xs text-pc-brown-soft mt-0.5">
              {t('home.scanner_desc', 'Verify supplements & labels')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setCurrentView('profile')}
          className="bg-white hover:bg-pc-cream/30 border-2 border-pc-cream p-5 rounded-3xl text-left transition-all flex items-center gap-4 group shadow-soft cursor-pointer h-full"
        >
          <div className="w-12 h-12 rounded-2xl bg-pc-cream/60 border border-[#e3d1b8] flex items-center justify-center text-pc-orange group-hover:scale-105 transition-transform shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black font-outfit text-pc-brown uppercase tracking-wide">
              {t('home.profile_tool', 'BADGES & PROFILE')}
            </div>
            <div className="text-xs text-pc-brown-soft mt-0.5">
              {t('home.profile_desc', 'Stats, badges & settings')}
            </div>
          </div>
        </button>
      </div>

    </div>
  );
}

export default HomeView;
