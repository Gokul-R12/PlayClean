import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { getLocalizedText } from '../data/sportSpecificContent';
import apiService from '../services/api';
import { Flame, Award, Zap, Camera, BookOpen, Gamepad2, AlertTriangle, ArrowRight, ShieldCheck, ChevronRight, Sparkles, RefreshCw } from 'lucide-react';

export const AthleteDashboard = () => {
  const { user, setCurrentView, t, activeSportContent, language, updateAthleteStats } = useApp();
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState('');
  const [aiGapAnalysis, setAiGapAnalysis] = useState(null);
  const [isAnalyzingGaps, setIsAnalyzingGaps] = useState(false);
  const [gapError, setGapError] = useState('');

  const loadDashboard = () => {
    setIsLoading(true);
    setDashboardError('');

    apiService.athlete.getDashboard()
      .then(res => {
        if (res && res.success && res.athlete) {
          setDashboardData(res.athlete);
          if (updateAthleteStats) {
            updateAthleteStats({
              xp: res.athlete.xp,
              levelNum: res.athlete.level_num,
              levelTitle: res.athlete.level_title,
              streak: res.athlete.streak_count,
              knowledgeScore: res.athlete.knowledge_score,
              badges: res.athlete.badges
            });
          }
        } else {
          setDashboardError(res.message || 'Failed to load athlete dashboard');
        }
      })
      .catch(err => {
        console.warn('Could not load dynamic athlete dashboard:', err.message);
        setDashboardError(err.message || 'Unable to connect to backend API server');
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleAnalyzeGaps = async () => {
    setIsAnalyzingGaps(true);
    setGapError('');
    try {
      const res = await apiService.ai.analyzeGap({
        athlete_id: user.id || 'usr-ath-1',
        medicine_safety: scores.medicine_safety ?? 70,
        tue: scores.tue ?? 60,
        testing: scores.testing ?? 75,
        prohibited_substances: scores.prohibited_substances ?? 65
      });

      if (res && res.success) {
        setAiGapAnalysis(res);
      } else {
        setGapError('AI gap analysis service currently offline. Focus on your lowest score area: TUE rules.');
      }
    } catch (err) {
      setGapError('AI analysis service currently unavailable. Focus on your lowest score area: TUE rules.');
    } finally {
      setIsAnalyzingGaps(false);
    }
  };

  const athleteInfo = dashboardData || {};
  const currentXp = athleteInfo.xp !== undefined ? athleteInfo.xp : user.xp;
  const streakCount = athleteInfo.streak_count !== undefined ? athleteInfo.streak_count : user.streak;
  const knowledgeScore = athleteInfo.knowledge_score !== undefined ? athleteInfo.knowledge_score : user.knowledgeScore;
  const levelTitle = athleteInfo.level_title || user.levelTitle;

  const scores = athleteInfo.scores || {
    medicine_safety: 82,
    tue: 54,
    testing: 91,
    prohibited_substances: 71
  };

  const dailyQuest = athleteInfo.daily_quest || activeSportContent.dailyQuest;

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

      {/* Loading or Error Banners */}
      {isLoading && !dashboardData && (
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3 text-xs text-slate-300">
          <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin shrink-0" />
          <span>Syncing athlete profile with PlayClean backend...</span>
        </div>
      )}

      {dashboardError && (
        <div className="p-4 bg-rose-950/80 border border-rose-800 rounded-2xl flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{dashboardError}</span>
          </div>
          <button
            onClick={loadDashboard}
            className="px-3 py-1 bg-rose-900 hover:bg-rose-800 text-white rounded-xl font-bold cursor-pointer transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Hero Welcome & Stats Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-emerald-900/60 via-slate-900 to-slate-900 border border-emerald-800/50 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 text-xs font-extrabold uppercase tracking-widest mb-1">
              <span>{user.sportIcon} {athleteInfo.sport || user.sport} {t('dashboard.player_title')}</span>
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
              {t('dashboard.greeting')}, <span className="text-emerald-400">{athleteInfo.name || user.name}</span>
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
                <span className="font-extrabold text-base">{streakCount}d</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.streak')}</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-emerald-400 mb-1">
                <Award className="w-4 h-4" />
                <span className="font-extrabold text-base">{currentXp}</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.xp_earned')}</span>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
              <div className="flex items-center justify-center space-x-1 text-blue-400 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span className="font-extrabold text-base">{knowledgeScore}%</span>
              </div>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{t('dashboard.knowledge_score')}</span>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-xs font-bold mb-1.5">
            <span className="text-emerald-400">{translateLevelTitle(levelTitle)}</span>
            <span className="text-slate-400">{currentXp} / 4000 XP</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, (currentXp / 4000) * 100)}%` }}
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
              {user.sportIcon} {t('dashboard.daily_quest')} ({athleteInfo.sport || user.sport})
            </span>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            {t('dashboard.estimated_time')} • {dailyQuest.xp_reward || 100} XP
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
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 py-3.5 rounded-2xl flex items-center justify-center space-x-2 text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
          >
            <span>{t('dashboard.start_quest')}</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
          
          <button
            onClick={() => setCurrentView('games')}
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3.5 rounded-2xl flex items-center justify-center space-x-2 text-sm border border-slate-700 transition-all cursor-pointer"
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
            <div className="text-2xl font-black text-emerald-400 font-outfit">{scores.medicine_safety}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: `${scores.medicine_safety}%` }} />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-amber-500/40 rounded-2xl p-4">
            <span className="text-xs font-semibold text-amber-300 block mb-1">{t('dashboard.tue_rules')}</span>
            <div className="text-2xl font-black text-amber-400 font-outfit">{scores.tue}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-amber-400 h-1.5 rounded-full" style={{ width: `${scores.tue}%` }} />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <span className="text-xs font-semibold text-slate-400 block mb-1">{t('dashboard.testing_procedures')}</span>
            <div className="text-2xl font-black text-emerald-400 font-outfit">{scores.testing}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: `${scores.testing}%` }} />
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
            <span className="text-xs font-semibold text-slate-400 block mb-1">{t('dashboard.prohibited_substances')}</span>
            <div className="text-2xl font-black text-blue-400 font-outfit">{scores.prohibited_substances}%</div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
              <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: `${scores.prohibited_substances}%` }} />
            </div>
          </div>
        </div>

        {/* AI Gap Analysis Trigger & Report */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>AI Anti-Doping Readiness Assessment</span>
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">Evaluate competition compliance risks across all 4 knowledge domains</p>
            </div>
            <button
              onClick={handleAnalyzeGaps}
              disabled={isAnalyzingGaps}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow transition-all cursor-pointer self-start sm:self-auto"
            >
              {isAnalyzingGaps ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{isAnalyzingGaps ? 'ANALYZING...' : 'RUN AI GAP ANALYSIS'}</span>
            </button>
          </div>

          {gapError && (
            <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-amber-200 text-xs flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{gapError}</span>
            </div>
          )}

          {aiGapAnalysis && (
            <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/40 space-y-3 text-xs animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-emerald-400 uppercase tracking-wider text-[11px]">
                  AI Assessment: Primary Risk Area — {aiGapAnalysis.weakest_topic || 'Therapeutic Use Exemption (TUE)'}
                </span>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">
                  Score: {aiGapAnalysis.weakest_score ?? scores.tue}%
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                {aiGapAnalysis.actionable_recommendation || 'Focus on learning TUE retroactive rules and prohibited decongestants prior to state competition.'}
              </p>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Recommended Next Step: {aiGapAnalysis.recommended_module || 'TUE Simulator'}</span>
                <button
                  onClick={() => setCurrentView('learn')}
                  className="text-emerald-400 font-bold hover:underline flex items-center space-x-1"
                >
                  <span>Go to Module</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
export default AthleteDashboard;
