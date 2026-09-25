import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import apiService from '../services/api';
import { ProgressBar } from '../components/game/ProgressBar';
import { BookOpen, CheckCircle2, Lock, Play, Award, Sparkles, ChevronRight, Check, X, RotateCcw, Gamepad2 } from 'lucide-react';
import { ModuleActivityPlayer } from '../components/game/ModuleActivityPlayer';
import { getModuleGameData } from '../data/moduleActivities';

export const LearningMapView = () => {
  const { user, setCurrentView, completeLearningModule, t } = useApp();
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModuleModal, setActiveModuleModal] = useState(null);
  const [activeGameModule, setActiveGameModule] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [completionSuccess, setCompletionSuccess] = useState(null);
  const [groundedLesson, setGroundedLesson] = useState(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);

  useEffect(() => {
    fetchModules();
  }, []);

  const handlePlayGame = (node) => {
    const game = getModuleGameData(node.id, user.sport);
    setActiveGameModule(game);
  };

  const handleCompleteActiveGame = async ({ moduleId, xpEarned, accuracy }) => {
    try {
      const res = await completeLearningModule(moduleId, {
        xp_earned: xpEarned,
        score: accuracy,
        completed_via: 'gamified_activity_run'
      });

      setModules(prev => {
        const updated = prev.map(m => {
          if (m.id === moduleId) return { ...m, status: 'completed' };
          return m;
        });

        const nextIdx = updated.findIndex(m => m.id === moduleId) + 1;
        if (nextIdx < updated.length && updated[nextIdx].status === 'locked') {
          updated[nextIdx].status = 'current';
        }
        return updated;
      });

      const currentMod = modules.find(m => m.id === moduleId);
      setCompletionSuccess({
        title: currentMod?.title || 'Anti-Doping Activity',
        xp: xpEarned,
        badges: res?.updated_athlete?.newly_unlocked_badges || []
      });
    } catch (err) {
      console.warn('Could not complete module via game:', err);
    }
  };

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
      const completedFromProfile = Array.isArray(user.moduleProgress) ? user.moduleProgress : [];
      if (res && res.success && res.modules) {
        const synced = res.modules.map((m, idx) => {
          const isDone = m.status === 'completed' || completedFromProfile.includes(m.id);
          let status = 'locked';
          if (isDone) status = 'completed';
          else if (idx === 0 || completedFromProfile.includes(res.modules[idx - 1]?.id)) status = 'current';
          return { ...m, status };
        });
        setModules(synced);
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
      { id: 'mod-1', slug: 'strict_liability', order: 1, title: 'Anti-Doping Basics', gameplay_title: 'Meet the Rules', desc: 'Strict Liability principle & athlete personal duty under NADA India Code', topic: 'strict_liability', authority: 'NADA India Anti-Doping Rules 2021', xp_reward: 120, lessons_count: 4 },
      { id: 'mod-2', slug: 'prohibited_list', order: 2, title: 'Prohibited Substances', gameplay_title: 'Spot the Risk', desc: 'Visual identification game spotting high-risk items and stimulants', topic: 'prohibited_list', authority: 'WADA 2026 Prohibited List', xp_reward: 130, lessons_count: 4 },
      { id: 'mod-3', slug: 'medicine_safety', order: 3, title: 'Medicine Safety & OCR', gameplay_title: 'The Medicine Check', desc: 'Interactive scan, analyze, and decide investigation with OCR', topic: 'medicine_safety', authority: 'WADA Athlete Advisory 2026', xp_reward: 140, lessons_count: 3 },
      { id: 'mod-4', slug: 'supplements', order: 4, title: 'Supplements & Contamination', gameplay_title: 'Supplement Detective', desc: 'Inspect supplement labels, uncover hidden DMAA, and identify risks', topic: 'supplements', authority: 'Informed Sport & WADA Advisory', xp_reward: 140, lessons_count: 3 },
      { id: 'mod-5', slug: 'tue_process', order: 5, title: 'TUE & Medical Situations', gameplay_title: "Coach's Decision", desc: 'Branching scenario making critical medical decisions and seeing consequences', topic: 'tue', authority: 'NADA TUE Guidelines', xp_reward: 150, lessons_count: 3 },
      { id: 'mod-6', slug: 'testing_procedures', order: 6, title: 'Testing & Athlete Responsibilities', gameplay_title: 'Competition Day', desc: 'Mini-game stepping through competition day, chaperone, sample collection & DCF', topic: 'testing', authority: 'WADA ISTI 2026', xp_reward: 160, lessons_count: 4 },
      { id: 'mod-7', slug: 'clean_champion', order: 7, title: 'Final Challenge', gameplay_title: 'Clean Champion Run', desc: 'Fast-paced mission combining speed identification, missing words, and scenario pledge', topic: 'clean_champion', authority: 'PlayClean Championship Code', xp_reward: 200, lessons_count: 4 }
    ];

    const completedFromProfile = Array.isArray(user.moduleProgress) ? user.moduleProgress : [];
    const formatted = defaultList.map((m, idx) => {
      const isDone = completedFromProfile.includes(m.id);
      let status = 'locked';
      if (isDone) status = 'completed';
      else if (idx === 0 || completedFromProfile.includes(defaultList[idx - 1]?.id)) status = 'current';

      return {
        ...m,
        status,
        authority: m.authority || 'WADA / NADA India Code'
      };
    });

    setModules(formatted);
  };

  const handleCompleteActive = async (node) => {
    setCompletingId(node.id);
    try {
      const res = await completeLearningModule(node.id, {
        xp_earned: node.xp_reward || 120,
        completed_via: 'grounded_study_node'
      });

      setModules(prev => {
        const updated = prev.map(m => {
          if (m.id === node.id) return { ...m, status: 'completed' };
          return m;
        });

        const nextIdx = updated.findIndex(m => m.id === node.id) + 1;
        if (nextIdx < updated.length && updated[nextIdx].status === 'locked') {
          updated[nextIdx].status = 'current';
        }
        return updated;
      });

      setCompletionSuccess({
        title: node.title,
        xp: node.xp_reward || 120,
        badges: res?.updated_athlete?.newly_unlocked_badges || []
      });
      setActiveModuleModal(null);
    } catch (err) {
      console.warn('Could not complete module:', err);
    } finally {
      setCompletingId(null);
    }
  };

  const completedCount = modules.filter(m => m.status === 'completed').length;
  const progressPercent = modules.length > 0 ? Math.round((completedCount / modules.length) * 100) : 0;

  if (activeGameModule) {
    return (
      <ModuleActivityPlayer
        moduleData={activeGameModule}
        onClose={() => setActiveGameModule(null)}
        onCompleteModule={handleCompleteActiveGame}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="bg-white border-2 border-pc-cream p-6 rounded-3xl shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-pc-cream text-pc-orange-dark border border-[#e3d1b8]">
                {t('map.progression', 'Progression')}
              </span>
              <span className="text-xs text-pc-brown-soft font-medium">WADA 2026 Code</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-pc-brown font-outfit mt-1">
              {t('map.title', 'Gamified Learning Map')}
            </h2>
            <p className="text-xs text-pc-brown-soft mt-0.5">
              {t('map.subtitle', 'Complete modules sequentially to level up from Rookie to Clean Sport Leader')}
            </p>
          </div>
          
          <div className="bg-pc-cream/40 border border-[#e3d1b8] p-3.5 rounded-2xl flex items-center space-x-3 self-start sm:self-auto">
            <div className="w-12 h-12 rounded-xl bg-pc-cream border border-pc-orange flex items-center justify-center font-black text-pc-orange-dark font-outfit text-sm shadow-xs">
              {progressPercent}%
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-pc-brown-soft">
                {t('map.progression', 'Progression')}
              </p>
              <p className="text-sm font-black font-outfit text-pc-brown">
                {completedCount} of {modules.length} {t('map.completed', 'Completed')}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <ProgressBar progress={progressPercent} color="orange" height="sm" />
        </div>
      </div>

      {/* Completion Toast Notification */}
      {completionSuccess && (
        <div className="bg-gradient-to-br from-pc-cream via-white to-pc-cream border-2 border-pc-orange/50 p-5 rounded-3xl shadow-soft flex items-start justify-between animate-in fade-in duration-300">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-pc-orange flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-pc-brown font-outfit text-base">Module Completed Successfully!</h4>
              <p className="text-xs text-pc-brown-soft font-medium mt-0.5">
                You mastered <span className="font-bold text-pc-brown">{completionSuccess.title}</span> and claimed <span className="font-bold text-pc-orange">+{completionSuccess.xp} XP</span>.
              </p>
              {completionSuccess.badges && completionSuccess.badges.length > 0 && (
                <div className="mt-2 flex items-center space-x-2">
                  <span className="text-[10px] uppercase font-bold text-pc-brown-soft">Badge Unlocked:</span>
                  {completionSuccess.badges.map(b => (
                    <span key={b.id || b.code} className="inline-flex items-center space-x-1 bg-pc-cream border border-[#e3d1b8] px-2 py-0.5 rounded-lg text-xs text-pc-orange-dark font-bold">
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
            className="text-xs text-pc-brown-soft hover:text-pc-brown px-2 py-1 rounded-lg bg-white border border-pc-cream"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sequential Module Timeline */}
      <div className="relative border-l-2 border-pc-cream ml-5 sm:ml-6 space-y-6 pl-6 sm:pl-8">
        {modules.map((node, index) => {
          const isCompleted = node.status === 'completed';
          const isCurrent = node.status === 'current';
          const isLocked = node.status === 'locked';

          return (
            <div key={node.id} className="relative group">
              {/* Node Circle Pin */}
              <div className={`absolute -left-[37px] sm:-left-[45px] top-5 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                isCompleted ? 'bg-pc-orange border-pc-orange-dark text-white shadow-sm' :
                isCurrent ? 'bg-white border-2 border-pc-orange text-pc-orange ring-4 ring-pc-orange/20 animate-pulse shadow-sm' :
                'bg-pc-cream border-[#e3d1b8] text-pc-brown-soft/60'
              }`}>
                {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> :
                 isCurrent ? <Play className="w-3.5 h-3.5 fill-pc-orange" /> :
                 <Lock className="w-3.5 h-3.5" />}
              </div>

              {/* Node Card */}
              <div 
                onClick={() => {
                  if (isCurrent || isCompleted) handlePlayGame(node);
                }}
                className={`p-5 rounded-3xl border-2 transition-all ${
                  isCompleted ? 'bg-white border-pc-cream hover:border-pc-orange/50 cursor-pointer shadow-soft' :
                  isCurrent ? 'bg-gradient-to-r from-pc-cream/60 via-white to-white border-pc-orange shadow-soft cursor-pointer hover:scale-[1.01]' :
                  'bg-pc-off-white/80 border-pc-cream opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-pc-orange">
                      {t('map.module', 'Module')} 0{index + 1}
                    </span>
                    {node.gameplay_title && (
                      <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-pc-orange/10 text-pc-orange-dark border border-pc-orange/25">
                        🎮 {node.gameplay_title}
                      </span>
                    )}
                    {node.authority && (
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-pc-cream text-pc-brown-soft border border-[#e3d1b8] hidden sm:inline-block">
                        {node.authority}
                      </span>
                    )}
                    {isCompleted && (
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-green-100 text-green-800 border border-green-200">
                        Completed
                      </span>
                    )}
                    {isCurrent && (
                      <span className="text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-pc-orange/15 text-pc-orange-dark border border-pc-orange/30 animate-pulse">
                        Active Step
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-pc-brown-soft flex items-center space-x-1 shrink-0">
                    <Award className="w-3.5 h-3.5 text-pc-orange" />
                    <span className="text-pc-orange font-black">+{node.xp_reward || 120} XP</span>
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-black text-pc-brown font-outfit mt-1">{node.title}</h3>
                <p className="text-xs text-pc-brown-soft mt-1 leading-relaxed">{node.desc}</p>

                {/* Card Actions / State Details */}
                <div className="mt-4 pt-3 border-t border-pc-cream flex items-center justify-between text-xs">
                  <span className="text-pc-brown-soft font-medium">Topic: <strong className="text-pc-brown">{node.topic || 'General'}</strong></span>
                  {isCurrent && (
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          openStudyModal(node);
                        }}
                        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-pc-cream bg-white hover:bg-pc-cream text-pc-brown-soft font-bold text-xs shadow-xs cursor-pointer transition-colors"
                        title="Read Grounded Study Notes"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Notes</span>
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayGame(node);
                        }}
                        className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-xs shadow-xs transition-transform active:scale-95 cursor-pointer uppercase tracking-wider"
                      >
                        <Gamepad2 className="w-3.5 h-3.5" />
                        <span>Play Challenge</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {isCompleted && (
                    <div className="flex items-center space-x-2">
                      <span className="text-green-700 font-bold flex items-center space-x-1 font-outfit">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mastered</span>
                      </span>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlayGame(node);
                        }}
                        className="inline-flex items-center space-x-1 px-3 py-1 rounded-xl border border-pc-cream bg-pc-cream/40 hover:bg-pc-cream text-pc-orange-dark font-bold text-[11px] cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Replay</span>
                      </button>
                    </div>
                  )}
                  {isLocked && (
                    <span className="text-pc-brown-soft/70 font-semibold flex items-center space-x-1 text-[11px]">
                      <Lock className="w-3 h-3" />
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-pc-cream w-full max-w-xl rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] uppercase font-black tracking-widest px-2.5 py-0.5 rounded-full bg-pc-cream text-pc-orange-dark border border-[#e3d1b8]">
                  Interactive Module Study
                </span>
                <span className="text-[10px] uppercase font-bold text-pc-brown-soft">
                  WADA / NADA Grounded
                </span>
              </div>
              <button 
                onClick={() => setActiveModuleModal(null)}
                className="text-pc-brown-soft hover:text-pc-brown text-lg font-bold px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <h3 className="text-xl font-black text-pc-brown font-outfit">{activeModuleModal.title}</h3>
              <p className="text-xs text-pc-brown-soft mt-1">{activeModuleModal.desc}</p>
            </div>

            {/* RAG Content Section */}
            {isLoadingLesson ? (
              <div className="bg-pc-off-white border-2 border-pc-cream rounded-2xl p-6 text-center space-y-3">
                <div className="w-6 h-6 border-2 border-pc-orange border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-bold text-pc-brown">Retrieving official regulatory passages...</p>
                <p className="text-[11px] text-pc-brown-soft">Querying vector store across official WADA & NADA India documents</p>
              </div>
            ) : groundedLesson && groundedLesson.is_available ? (
              <div className="space-y-4">
                {/* Official Takeaways */}
                <div className="bg-pc-cream/40 border border-[#e3d1b8] rounded-2xl p-4 space-y-3 text-xs text-pc-brown">
                  <div className="flex items-center justify-between border-b border-[#e3d1b8] pb-2">
                    <p className="font-black text-pc-orange-dark uppercase tracking-wider text-[10px] font-outfit">
                      Official Regulatory Takeaways:
                    </p>
                    <span className="text-[10px] font-bold text-pc-orange-dark bg-pc-cream px-2 py-0.5 rounded-full border border-[#e3d1b8]">
                      {groundedLesson.citations_count || 1} Verified Sources
                    </span>
                  </div>

                  {groundedLesson.key_takeaways && groundedLesson.key_takeaways.map((point, idx) => (
                    <div key={idx} className="space-y-1 pt-1 border-b border-pc-cream/80 last:border-none pb-2">
                      <div className="flex items-start space-x-2">
                        <span className="text-pc-orange font-bold">•</span>
                        <span className="text-pc-brown font-medium">{point.summary}</span>
                      </div>
                      {point.grounding_quote && (
                        <blockquote className="ml-4 pl-2 border-l-2 border-pc-orange text-[11px] italic text-pc-brown-soft">
                          "{point.grounding_quote}"
                        </blockquote>
                      )}
                      <div className="ml-4 text-[10px] font-bold text-pc-orange-dark flex items-center space-x-1">
                        <span>📜</span>
                        <span>{point.official_citation}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Primary Citations List */}
                {groundedLesson.citations && groundedLesson.citations.length > 0 && (
                  <div className="bg-white border border-pc-cream rounded-2xl p-3 space-y-1.5">
                    <p className="text-[10px] uppercase font-bold text-pc-brown-soft tracking-wider font-outfit">
                      Authoritative References Indexed:
                    </p>
                    <div className="space-y-1">
                      {groundedLesson.citations.map((c, i) => (
                        <div key={i} className="flex items-center justify-between text-[11px] text-pc-brown bg-pc-off-white px-2.5 py-1 rounded-lg border border-pc-cream">
                          <span className="font-medium text-pc-brown">{c.official_citation}</span>
                          <span className="text-[10px] text-pc-orange-dark font-bold">{c.organization}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Regulatory Disclaimer */}
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[10px] text-amber-900 leading-relaxed">
                  <strong>Notice:</strong> {groundedLesson.disclaimer}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-2">
                <p className="font-bold uppercase tracking-wider text-[10px] text-amber-900">Official Evidence Unavailable</p>
                <p className="text-xs text-amber-800">
                  {groundedLesson?.reason || 'No verified official document passages currently indexed for this curriculum query.'}
                </p>
                <p className="text-[11px] text-amber-700 italic">
                  PlayClean strictly enforces source grounding and refuses to fabricate unverified advice.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-pc-cream gap-2">
              <button
                onClick={() => {
                  const target = activeModuleModal;
                  setActiveModuleModal(null);
                  handlePlayGame(target);
                }}
                className="px-4 py-2.5 rounded-xl bg-pc-cream border border-[#e3d1b8] text-pc-orange-dark hover:bg-pc-cream/80 text-xs font-black font-outfit uppercase tracking-wider transition-colors cursor-pointer flex items-center space-x-1.5"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Play Game Challenge</span>
              </button>

              <button
                onClick={() => handleCompleteActive(activeModuleModal)}
                disabled={completingId === activeModuleModal.id}
                className="px-5 py-2.5 rounded-xl bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-xs shadow-soft transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50 uppercase tracking-wider"
              >
                {completingId === activeModuleModal.id ? (
                  <span>Recording Progress...</span>
                ) : (
                  <>
                    <span>Complete & Claim +{activeModuleModal.xp_reward || 120} XP</span>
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

export default LearningMapView;
