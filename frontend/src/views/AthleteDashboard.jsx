import React from 'react';
import { useApp } from '../store/AppContext';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { getLocalizedText } from '../data/sportSpecificContent';
import { Flame, Award, Zap, Camera, BookOpen, Gamepad2, AlertTriangle, ArrowRight, ShieldCheck, ChevronRight } from 'lucide-react';

export const AthleteDashboard = () => {
  const { user, setCurrentView, t, activeSportContent, language } = useApp();

  const dailyQuest = activeSportContent.dailyQuest;

  // Localized quest title & scenario
  const questTitle = getLocalizedText(dailyQuest.title, '', language) || dailyQuest.title.en || dailyQuest.title;
  const questScenario = getLocalizedText(dailyQuest.scenario, '', language) || dailyQuest.scenario.en || dailyQuest.scenario;
  const highRiskText = getLocalizedText(activeSportContent.highRiskCategory, '', language) || activeSportContent.highRiskCategory.en || activeSportContent.highRiskCategory;

  // Level title translation
  const translateLevelTitle = (titleStr) => {
    if (!titleStr) return 'Level 1 — Rookie';
    if (language === 'hi') return titleStr.replace('Level', 'स्तर').replace('Clean Competitor', 'स्वच्छ प्रतियोगी').replace('Clean Champion', 'स्वच्छ चैंपियन').replace('Rookie', 'नवागंतुक');
    if (language === 'ta') return titleStr.replace('Level', 'நிலை').replace('Clean Competitor', 'தூய்மை போட்டியாளர்').replace('Clean Champion', 'தூய்மை சாம்பியன்').replace('Rookie', 'தொடக்க வீரர்');
    if (language === 'ml') return titleStr.replace('Level', 'ലെവൽ').replace('Clean Competitor', 'ക്ലീൻ മത്സരാർത്ഥി').replace('Clean Champion', 'ക്ലീൻ ചാമ്പ്യൻ').replace('Rookie', 'തുടക്കക്കാരൻ');
    return titleStr;
  };

  return (
    <div className="space-y-6 pb-24 md:pb-8">
      
      {/* Educational Compliance Disclaimer */}
      <DisclaimerBanner />

      {/* Hero Welcome & Stats Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-emerald-900/60 via-slate-900 to-slate-900 border border-emerald-800/50 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-extrabold uppercase tracking-widest mb-1">
              <span>{user.sportIcon} {user.sport} {t('dashboard.player_title')}</span>
              <span>•</span>
              <span className="text-slate-300">{user.athleteLevel || t('dashboard.level_title')}</span>
              {user.weightKg && (
                <>
                  <span>•</span>
                  <span className="text-amber-400 font-bold">{user.weightKg} kg</span>
                </>
              )}
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-outfit">
              {t('dashboard.greeting')}, <span className="text-emerald-400">{user.name}</span>
            </h1>

            <p className="text-xs text-slate-300 mt-1">
              {t('dashboard.streak_active')}
            </p>

            <p className="text-xs text-slate-400 mt-1 font-semibold">
              Focus: <span className="text-amber-300">{highRiskText}</span>
            </p>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-amber-400 mb-1">
                <Flame className="w-4 h-4 fill-amber-400" />
                <span className="font-extrabold text-base">{user.streak}d</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.streak')}</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-emerald-400 mb-1">
                <Award className="w-4 h-4" />
                <span className="font-extrabold text-base">{user.xp}</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.xp_earned')}</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-blue-400 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span className="font-extrabold text-base">{user.knowledgeScore}%</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.knowledge_score')}</span>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-xs font-bold mb-1.5">
            <span className="text-emerald-400">{translateLevelTitle(user.levelTitle)}</span>
            <span className="text-slate-400">{user.xp} / 4000 XP</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${(user.xp / 4000) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Featured Dynamic Sport Daily Quest Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-emerald-500/40 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-400">
              {user.sportIcon} {t('dashboard.daily_quest')} ({user.sport})
            </span>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            {t('dashboard.estimated_time')} • {t('dashboard.reward')}
          </span>
        </div>

        <h3 className="text-2xl font-bold text-white mb-2 font-outfit">
          {questTitle}
        </h3>
        {dailyQuest.recommendationReason && (
          <p className="text-xs font-bold text-emerald-400 mb-2 border border-emerald-900/50 bg-emerald-950/30 p-2 rounded-lg inline-block">
            Why this quest? "{dailyQuest.recommendationReason}"
          </p>
        )}
        <p className="text-sm text-slate-300 mb-6 leading-relaxed mt-2">
          {questScenario}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => setCurrentView('quiz')}
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-2xl flex items-center justify-center space-x-2 text-sm shadow-lg shadow-emerald-500/25 transition-all"
          >
            <span>{t('dashboard.start_quest')}</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
          
          <button
            onClick={() => setCurrentView('games')}
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3.5 rounded-2xl flex items-center justify-center space-x-2 text-sm border border-slate-700 transition-all"
          >
            <Gamepad2 className="w-4 h-4 text-emerald-400" />
            <span>{t('dashboard.try_scenario')}</span>
          </button>
        </div>
      </div>

      {/* Main Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Scanner Card */}
        <div 
          onClick={() => setCurrentView('scan')}
          className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-5 cursor-pointer transition-all group shadow-lg"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Camera className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-white font-outfit mb-1">{t('dashboard.scanner_title')}</h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            {t('dashboard.scanner_desc')}
          </p>
          <div className="flex items-center text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
            <span>{t('dashboard.open_scanner')}</span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </div>
        </div>

        {/* Learning Map Card */}
        <div 
          onClick={() => setCurrentView('learn')}
          className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-blue-500/50 rounded-3xl p-5 cursor-pointer transition-all group shadow-lg"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-950/80 text-blue-400 border border-blue-800/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <BookOpen className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-white font-outfit mb-1">{t('dashboard.learn_map_title')}</h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            {t('dashboard.learn_map_desc')}
          </p>
          <div className="flex items-center text-xs font-bold text-blue-400 group-hover:translate-x-1 transition-transform">
            <span>{t('dashboard.explore_map')}</span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </div>
        </div>

        {/* Substance Explorer Card */}
        <div 
          onClick={() => setCurrentView('substances')}
          className="bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/50 rounded-3xl p-5 cursor-pointer transition-all group shadow-lg"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-950/80 text-amber-400 border border-amber-800/60 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Zap className="w-6 h-6" />
          </div>
          <h4 className="text-lg font-bold text-white font-outfit mb-1">{t('dashboard.substance_title')}</h4>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            {t('dashboard.substance_desc')}
          </p>
          <div className="flex items-center text-xs font-bold text-amber-400 group-hover:translate-x-1 transition-transform">
            <span>{t('dashboard.search_db')}</span>
            <ChevronRight className="w-4 h-4 ml-1" />
          </div>
        </div>

      </div>

      {/* Knowledge Scores Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-white font-outfit">{t('dashboard.knowledge_profile')}</h3>
            <p className="text-xs text-slate-400">{t('dashboard.knowledge_analysis')}</p>
          </div>
          <span className="text-xs font-extrabold text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-800/60 flex items-center space-x-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{t('dashboard.tue_attention')}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <span className="text-xs font-semibold text-slate-400 block mb-1">{t('dashboard.medicine_safety')}</span>
            <div className="text-2xl font-black text-emerald-400 font-outfit">82%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '82%' }} />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-amber-500/40 rounded-2xl p-4">
            <span className="text-xs font-semibold text-amber-300 block mb-1">{t('dashboard.tue_rules')}</span>
            <div className="text-2xl font-black text-amber-400 font-outfit">54%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: '54%' }} />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <span className="text-xs font-semibold text-slate-400 block mb-1">{t('dashboard.testing_procedures')}</span>
            <div className="text-2xl font-black text-emerald-400 font-outfit">91%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '91%' }} />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <span className="text-xs font-semibold text-slate-400 block mb-1">{t('dashboard.prohibited_substances')}</span>
            <div className="text-2xl font-black text-blue-400 font-outfit">71%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: '71%' }} />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
