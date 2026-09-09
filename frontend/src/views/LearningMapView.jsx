import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import apiService from '../services/api';
import { BookOpen, CheckCircle2, Lock, Play, Award, Sparkles, ChevronRight, Check } from 'lucide-react';

export const LearningMapView = () => {
  const { user, setCurrentView, completeLearningModule } = useApp();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModuleModal, setActiveModuleModal] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [completionSuccess, setCompletionSuccess] = useState(null);
  const [groundedLesson, setGroundedLesson] = useState(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);

  useEffect(() => {
    fetchModules();
  }, []);

  const openStudyModal = async (node) => {
    setActiveModuleModal(node);
    setIsLoadingLesson(true);
    setGroundedLesson(null);

    const topicSlug = node.slug || node.topic?.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'strict_liability';
    try {
      const res = await apiService.ai.getGroundedModule(topicSlug);
      if (res && res.success && res.module) {
        setGroundedLesson(res.module);
      } else {
        setGroundedLesson({ is_available: false, reason: 'Failed to retrieve grounded module.' });
      }
    } catch (err) {
      console.warn('Could not fetch grounded module:', err);
      setGroundedLesson({ is_available: false, reason: 'AI Knowledge service currently unreachable.' });
    } finally {
      setIsLoadingLesson(false);
    }
  };

  const fetchModules = async () => {
    try {
      setLoading(true);
      const res = await apiService.athlete.getModules();
      if (res && res.success && res.modules) {
        setModules(res.modules);
      } else {
        fallbackModules();
      }
    } catch (err) {
      console.warn('Failed to load modules from server, using local state:', err);
      fallbackModules();
    } finally {
      setLoading(false);
    }
  };

  const fallbackModules = () => {
    const defaultList = [
      { id: 'mod-1', slug: 'strict_liability', order: 1, title: 'Anti-Doping Basics & Strict Liability', desc: 'Strict Liability principle & athlete personal duty under NADA India Code', topic: 'strict_liability', authority: 'NADA India Anti-Doping Rules 2021', xp_reward: 100, lessons_count: 3 },
      { id: 'mod-2', slug: 'prohibited_list', order: 2, title: 'WADA Prohibited List & Categories', desc: 'S1-S9 substance classes, diuretics, stimulants & in-competition rules', topic: 'prohibited_list', authority: 'WADA 2025 Prohibited List', xp_reward: 100, lessons_count: 3 },
      { id: 'mod-3', slug: 'supplements', order: 3, title: 'Nutritional Supplements & Contamination', desc: 'Managing contamination risk, batch testing & label warnings', topic: 'supplements', authority: 'NADA Supplement Advisory', xp_reward: 120, lessons_count: 3 },
      { id: 'mod-4', slug: 'tue', order: 4, title: 'Therapeutic Use Exemptions (TUE)', desc: 'Official NADA application guidelines, 30-day rule & medical review', topic: 'tue', authority: 'NADA TUE Guidelines', xp_reward: 150, lessons_count: 3 },
      { id: 'mod-5', slug: 'sample_collection', order: 5, title: 'Sample Collection & DCO Walkthrough', desc: 'Doping control officer protocol, Bottle A/B division & sealing', topic: 'sample_collection', authority: 'NADA Athlete Guide 2026', xp_reward: 150, lessons_count: 3 },
      { id: 'mod-6', slug: 'testing_procedures', order: 6, title: 'Testing & Chain of Custody', desc: 'In-competition vs out-of-competition testing selection & rights', topic: 'testing_procedures', authority: 'NADA Rules Article 5', xp_reward: 180, lessons_count: 3 },
      { id: 'mod-7', slug: 'whereabouts', order: 7, title: 'Athlete Whereabouts & Testing Pool', desc: '60-minute testing window, filing failures & RTP requirements', topic: 'whereabouts', authority: 'NADA Rules Article 2.4', xp_reward: 200, lessons_count: 3 },
      { id: 'mod-8', slug: 'sanctions', order: 8, title: 'Sanctions & Results Management', desc: 'Anti-Doping Rule Violations (ADRVs), ineligibility & hearings', topic: 'sanctions', authority: 'NADA Rules Article 10', xp_reward: 250, lessons_count: 3 }
    ];

    let prevCompleted = true;
    const computed = defaultList.map(m => {
      const isCompleted = user.moduleProgress?.modules?.find(u => u.id === m.id)?.status === 'completed';
      let status = 'locked';
      if (isCompleted) {
        status = 'completed';
      } else if (prevCompleted) {
        status = 'current';
      }
      prevCompleted = isCompleted;
      return { ...m, status };
    });
    setModules(computed);
  };

  const handleCompleteActive = async (module) => {
    setCompletingId(module.id);
    try {
      const res = await completeLearningModule(module.id, {
        score: 100,
        xp_earned: module.xp_reward
      });
      if (res && res.success) {
        setCompletionSuccess({
          title: module.title,
          xp: module.xp_reward,
          badges: res.updated_athlete?.newly_unlocked_badges || []
        });
        setActiveModuleModal(null);
        await fetchModules();
      }
    } catch (err) {
      console.error('Error completing module:', err);
    } finally {
      setCompletingId(null);
    }
  };

  const completedCount = modules.filter(m => m.status === 'completed').length;
  const progressPercent = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-8">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
                Curriculum Progression
              </span>
              <span className="text-xs text-slate-400 font-medium">WADA 2026 Code</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white font-outfit mt-1">Gamified Learning Map</h2>
            <p className="text-xs text-slate-400">Complete modules sequentially to unlock advanced modules and level up your athlete rank.</p>
          </div>
          
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl flex items-center space-x-3 self-start sm:self-auto">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-black text-emerald-400 font-outfit text-sm">
              {progressPercent}%
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Progression</p>
              <p className="text-sm font-extrabold text-white">{completedCount} of {modules.length} Completed</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-5">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Completion Toast Modal */}
      {completionSuccess && (
        <div className="bg-gradient-to-br from-emerald-950/90 to-slate-900 border border-emerald-500/50 p-5 rounded-3xl shadow-2xl flex items-start justify-between animate-in fade-in duration-300">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/40">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-white font-outfit text-base">Module Completed Successfully!</h4>
              <p className="text-xs text-emerald-300 font-medium mt-0.5">
                You mastered <span className="font-bold text-white">{completionSuccess.title}</span> and claimed <span className="font-bold text-amber-400">+{completionSuccess.xp} XP</span>.
              </p>
              {completionSuccess.badges && completionSuccess.badges.length > 0 && (
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Badge Unlocked:</span>
                  {completionSuccess.badges.map(b => (
                    <span key={b.id || b.code} className="inline-flex items-center space-x-1 bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded-lg text-xs text-amber-300 font-bold">
                      <span>{b.icon || '🏅'}</span>
                      <span>{b.name}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button 
            onClick={() => setCompletionSuccess(null)}
            className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg bg-slate-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sequential Module Timeline */}
      <div className="relative border-l-2 border-slate-800 ml-6 space-y-6 pl-8">
        {modules.map((node, index) => {
          const isCompleted = node.status === 'completed';
          const isCurrent = node.status === 'current';
          const isLocked = node.status === 'locked';

          return (
            <div key={node.id} className="relative group">
              {/* Node Circle Pin */}
              <div className={`absolute -left-[45px] top-6 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                isCompleted ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/30' :
                isCurrent ? 'bg-emerald-950 border-emerald-400 text-emerald-400 ring-4 ring-emerald-500/20 animate-pulse' :
                'bg-slate-900 border-slate-700 text-slate-500'
              }`}>
                {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> :
                 isCurrent ? <Play className="w-3.5 h-3.5 fill-emerald-400" /> :
                 <Lock className="w-3.5 h-3.5" />}
              </div>

              {/* Node Card */}
              <div 
                onClick={() => {
                  if (isCurrent) openStudyModal(node);
                  else if (isCompleted) setCurrentView('quiz');
                }}
                className={`p-5 rounded-3xl border transition-all ${
                  isCompleted ? 'bg-slate-900/90 border-slate-800/90 hover:border-emerald-500/40 cursor-pointer shadow-md' :
                  isCurrent ? 'bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900 border-emerald-500/70 shadow-xl shadow-emerald-500/10 cursor-pointer hover:scale-[1.01]' :
                  'bg-slate-950/40 border-slate-800/50 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                      Module 0{index + 1}
                    </span>
                    {node.authority && (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                        {node.authority}
                      </span>
                    )}
                    {isCompleted && (
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Completed
                      </span>
                    )}
                    {isCurrent && (
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                        Active Step
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-400 flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-amber-300 font-extrabold">+{node.xp_reward || 100} XP</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white font-outfit mt-1">{node.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{node.desc}</p>

                {/* Card Actions / State Details */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Topic: <strong className="text-slate-200">{node.topic || 'General'}</strong></span>
                  {isCurrent && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openStudyModal(node);
                      }}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition-transform active:scale-95 cursor-pointer"
                    >
                      <span>Study & Complete</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {isCompleted && (
                    <span className="text-emerald-400 font-semibold flex items-center space-x-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mastered</span>
                    </span>
                  )}
                  {isLocked && (
                    <span className="text-slate-400 font-semibold flex items-center space-x-1">
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Complete Module 0{index} to unlock</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Module Action Modal */}
      {activeModuleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-xl rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                  Interactive Module Study
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  WADA / NADA Grounded
                </span>
              </div>
              <button 
                onClick={() => setActiveModuleModal(null)}
                className="text-slate-400 hover:text-white text-lg font-bold px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <h3 className="text-xl font-black text-white font-outfit">{activeModuleModal.title}</h3>
              <p className="text-xs text-slate-400 mt-1">{activeModuleModal.desc}</p>
            </div>

            {/* RAG Content Section */}
            {isLoadingLesson ? (
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
                <div className="w-6 h-6 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-bold text-slate-300">Retrieving official regulatory passages...</p>
                <p className="text-[11px] text-slate-500">Querying ChromaDB vector store across official WADA & NADA India documents</p>
              </div>
            ) : groundedLesson && groundedLesson.is_available ? (
              <div className="space-y-4">
                {/* Official Takeaways */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <p className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">
                      Official Regulatory Takeaways:
                    </p>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800/50">
                      {groundedLesson.citations_count || 1} Verified Sources
                    </span>
                  </div>

                  {groundedLesson.key_takeaways && groundedLesson.key_takeaways.map((point, idx) => (
                    <div key={idx} className="space-y-1 pt-1 border-b border-slate-900 last:border-none pb-2">
                      <div className="flex items-start space-x-2">
                        <span className="text-emerald-400 font-bold">•</span>
                        <span className="text-slate-200 font-medium">{point.summary}</span>
                      </div>
                      {point.grounding_quote && (
                        <blockquote className="ml-4 pl-2 border-l-2 border-emerald-500/40 text-[11px] italic text-slate-400">
                          "{point.grounding_quote}"
                        </blockquote>
                      )}
                      <div className="ml-4 text-[10px] font-semibold text-emerald-400/90 flex items-center space-x-1">
                        <span>📜</span>
                        <span>{point.official_citation}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Primary Citations List */}
                {groundedLesson.citations && groundedLesson.citations.length > 0 && (
                  <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl p-3 space-y-1.5">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Authoritative References Indexed:
                    </p>
                    <div className="space-y-1">
                      {groundedLesson.citations.map((c, i) => (
                        <div key={i} className="flex items-center justify-between text-[11px] text-slate-300 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-800">
                          <span className="font-medium text-slate-200">{c.official_citation}</span>
                          <span className="text-[10px] text-emerald-400 font-bold">{c.organization}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Regulatory Disclaimer */}
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-[10px] text-amber-300 leading-relaxed">
                  <strong>Notice:</strong> {groundedLesson.disclaimer}
                </div>
              </div>
            ) : (
              <div className="bg-amber-950/30 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200 space-y-2">
                <p className="font-bold uppercase tracking-wider text-[10px] text-amber-400">Official Evidence Unavailable</p>
                <p className="text-xs text-slate-300">
                  {groundedLesson?.reason || 'No verified official document passages currently indexed for this curriculum query.'}
                </p>
                <p className="text-[11px] text-slate-400 italic">
                  PlayClean strictly enforces source grounding and refuses to fabricate unverified advice.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setActiveModuleModal(null);
                  setCurrentView('quiz');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Practice Quiz on Topic
              </button>

              <button
                onClick={() => handleCompleteActive(activeModuleModal)}
                disabled={completingId === activeModuleModal.id}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {completingId === activeModuleModal.id ? (
                  <span>Recording Progress...</span>
                ) : (
                  <>
                    <span>Complete & Claim +{activeModuleModal.xp_reward || 100} XP</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

