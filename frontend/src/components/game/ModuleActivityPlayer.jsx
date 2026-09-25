import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, X, Sparkles, ArrowRight, ShieldCheck, HelpCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { TigerCompanion } from './TigerCompanion';
import { ActivityResultView } from './ActivityResultView';

// Reusable Activity Components
import { VisualIdentifyActivity } from '../activities/VisualIdentifyActivity';
import { MissingWordActivity } from '../activities/MissingWordActivity';
import { MatchingActivity } from '../activities/MatchingActivity';
import { SortingActivity } from '../activities/SortingActivity';
import { MedicineCheckActivity } from '../activities/MedicineCheckActivity';
import { SupplementDetectiveActivity } from '../activities/SupplementDetectiveActivity';
import { ScenarioDecisionActivity } from '../activities/ScenarioDecisionActivity';

// Defensive Error Boundary for activities
class ActivityErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('❌ [ActivityErrorBoundary] Caught render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-8 text-center space-y-4 my-6">
          <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
          <h4 className="text-base font-black text-amber-900 font-outfit">
            This challenge is temporarily unavailable.
          </h4>
          <p className="text-xs text-amber-800 max-w-sm mx-auto">
            Please try another challenge or return to the learning map.
          </p>
          <button
            onClick={this.props.onBack}
            className="px-5 py-2.5 bg-pc-orange hover:bg-pc-orange-dark text-white rounded-2xl text-xs font-black font-outfit uppercase tracking-wider transition-all cursor-pointer shadow-soft"
          >
            Back to Journey
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const ModuleActivityPlayer = ({
  moduleData,
  onClose,
  onCompleteModule
}) => {
  const activities = moduleData?.activities || [];
  const totalSteps = activities.length;

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [history, setHistory] = useState([]);
  const [stepFeedback, setStepFeedback] = useState(null); // { isCorrect, explanation, customTitle, earnedXp }
  const [isCompleted, setIsCompleted] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [mascotState, setMascotState] = useState('greeting');
  const [mascotMessage, setMascotMessage] = useState(
    moduleData?.mascotIntro || `Let's tackle ${moduleData?.gameTitle || moduleData?.title} together!`
  );

  const currentActivity = activities[currentStepIndex];
  const progressPercent = totalSteps > 0 ? Math.round(((currentStepIndex) / totalSteps) * 100) : 0;
  const stepXpReward = Math.round((moduleData?.xp_reward || 120) / Math.max(1, totalSteps));

  // Handle athlete answering the current activity
  const handleAnswer = (result) => {
    const isCorrect = Boolean(result.isCorrect);

    if (isCorrect) {
      setMascotState('celebrating');
      setMascotMessage(
        result.mascotPraise || "Boom! That's clean athlete precision right there!"
      );
    } else {
      setHearts(prev => Math.max(0, prev - 1));
      setMascotState('encouraging');
      setMascotMessage(
        result.mascotHelp || "Careful! Look closely at the rule — every mistake makes your anti-doping radar sharper."
      );
    }

    setStepFeedback({
      isCorrect,
      explanation: result.explanation || result.consequence || result.detail || 'Review the official WADA guideline.',
      title: isCorrect ? 'Outstanding!' : 'Learning Moment',
      earnedXp: isCorrect ? stepXpReward : 0
    });

    setHistory(prev => [
      ...prev,
      {
        activityId: currentActivity?.id || `act-${currentStepIndex}`,
        isCorrect,
        detail: result
      }
    ]);
  };

  const handleNextStep = () => {
    setStepFeedback(null);

    if (currentStepIndex + 1 < totalSteps) {
      setIsTransitioning(true);
      const nextIdx = currentStepIndex + 1;
      const nextAct = activities[nextIdx];

      setTimeout(() => {
        setCurrentStepIndex(nextIdx);
        setIsTransitioning(false);
        setMascotState('pointing');
        setMascotMessage(nextAct?.tigerPrompt || "Next challenge ready! Let's see what you've got.");
      }, 400);
    } else {
      // Finished all activities!
      finishModuleRun();
    }
  };

  const finishModuleRun = () => {
    setIsCompleted(true);
    const correctCount = history.filter(h => h.isCorrect).length;
    const accuracy = totalSteps > 0 ? Math.round((correctCount / totalSteps) * 100) : 0;

    // Calculate XP proportionally
    let earnedXp = 0;
    const maxXp = moduleData.xp_reward || 120;

    if (accuracy >= 90) earnedXp = maxXp;
    else if (accuracy >= 75) earnedXp = Math.round(maxXp * 0.85);
    else if (accuracy >= 50) earnedXp = Math.round(maxXp * 0.65);
    else if (accuracy >= 21) earnedXp = Math.round(maxXp * 0.35);
    else earnedXp = 15; // Minimum encouragement XP

    if (onCompleteModule) {
      onCompleteModule({
        moduleId: moduleData.id,
        accuracy,
        correctCount,
        totalQuestions: totalSteps,
        xpEarned: earnedXp
      });
    }
  };

  const handleRetry = () => {
    setCurrentStepIndex(0);
    setHearts(5);
    setHistory([]);
    setStepFeedback(null);
    setIsCompleted(false);
    setIsTransitioning(false);
    setMascotState('greeting');
    setMascotMessage(moduleData?.mascotIntro || "Fresh run! You've got this, Champion.");
  };

  // Render Result Screen when complete
  if (isCompleted) {
    const correctCount = history.filter(h => h.isCorrect).length;
    const accuracy = totalSteps > 0 ? Math.round((correctCount / totalSteps) * 100) : 0;
    const maxXp = moduleData.xp_reward || 120;
    let earnedXp = 0;
    if (accuracy >= 90) earnedXp = maxXp;
    else if (accuracy >= 75) earnedXp = Math.round(maxXp * 0.85);
    else if (accuracy >= 50) earnedXp = Math.round(maxXp * 0.65);
    else if (accuracy >= 21) earnedXp = Math.round(maxXp * 0.35);
    else earnedXp = 15;

    return (
      <div className="fixed inset-0 z-50 bg-[#FAF7F2] overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
        <div className="w-full max-w-xl">
          <ActivityResultView
            correctAnswers={correctCount}
            totalQuestions={totalSteps}
            xpEarned={earnedXp}
            streakCount={accuracy >= 50 ? 1 : 0}
            heartsLost={5 - hearts}
            moduleTitle={`${moduleData.title} • ${moduleData.gameTitle}`}
            onRetry={handleRetry}
            onContinue={onClose}
          />
        </div>
      </div>
    );
  }

  // Activity Renderer
  const renderActivityComponent = () => {
    if (!currentActivity || !currentActivity.type) {
      return (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-8 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
          <h4 className="text-base font-black text-amber-900 font-outfit">
            This challenge is temporarily unavailable.
          </h4>
          <p className="text-xs text-amber-800 max-w-sm mx-auto">
            Please try another challenge or return to the learning map.
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-pc-orange hover:bg-pc-orange-dark text-white rounded-2xl text-xs font-black font-outfit uppercase tracking-wider transition-all cursor-pointer shadow-soft"
          >
            Back to Journey
          </button>
        </div>
      );
    }

    const normalizedType = currentActivity.type.replace(/-/g, '_');

    switch (normalizedType) {
      case 'visual_identify':
        return (
          <VisualIdentifyActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      case 'missing_word':
        return (
          <MissingWordActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      case 'matching':
        return (
          <MatchingActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      case 'sorting':
        return (
          <SortingActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      case 'medicine_check':
        return (
          <MedicineCheckActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      case 'supplement_detective':
        return (
          <SupplementDetectiveActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      case 'scenario_decision':
        return (
          <ScenarioDecisionActivity
            key={currentActivity.id}
            data={currentActivity}
            activity={currentActivity}
            onAnswer={handleAnswer}
          />
        );
      default:
        return (
          <div className="p-8 text-center text-pc-brown">
            <p>Unknown activity type: {currentActivity.type}</p>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF7F2] flex flex-col justify-between overflow-hidden">
      {/* Top App Bar with Progress & Hearts */}
      <header className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-4">
        {/* Exit Button */}
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-2xl bg-white border-2 border-pc-cream hover:border-pc-orange flex items-center justify-center text-pc-brown-soft hover:text-pc-brown transition-all shadow-xs shrink-0 cursor-pointer"
          title="Exit Activity"
        >
          <X className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Progress Bar Container */}
        <div className="flex-1 max-w-md">
          <div className="flex items-center justify-between text-[11px] font-bold text-pc-brown-soft uppercase tracking-wider mb-1 px-1">
            <span className="text-pc-orange font-black">
              {moduleData?.gameTitle || 'Activity'}
            </span>
            <span>Step {currentStepIndex + 1} of {totalSteps}</span>
          </div>
          <div className="w-full h-3 bg-pc-cream rounded-full overflow-hidden p-0.5 border border-[#e3d1b8]">
            <motion.div
              className="h-full bg-gradient-to-r from-pc-orange to-pc-orange-dark rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStepIndex + 1) / totalSteps) * 100}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Hearts Tracker */}
        <div className="flex items-center space-x-1 bg-white border-2 border-pc-cream px-3 py-1.5 rounded-2xl shadow-xs shrink-0">
          <motion.div
            key={hearts}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.3 }}
          >
            <Heart className="w-5 h-5 fill-red-500 text-red-500" />
          </motion.div>
          <span className="font-black text-sm text-pc-brown font-outfit">{hearts}</span>
        </div>
      </header>

      {/* Main Content Area with Activity Entrance & Exit Transitions */}
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-3 max-w-2xl w-full mx-auto flex flex-col justify-start">
        {/* Tiger Companion Prompt / Status */}
        <div className="mb-4">
          <TigerCompanion
            state={mascotState}
            message={mascotMessage}
            hint={currentActivity?.tigerHint}
            size="md"
          />
        </div>

        {/* Active Activity Interaction with Staggered Entrance */}
        <div className="flex-1 pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentActivity?.id || currentStepIndex}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              <ActivityErrorBoundary onBack={onClose}>
                {renderActivityComponent()}
              </ActivityErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Lightweight Interstitial Step Transition Overlay */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#FAF7F2]/90 backdrop-blur-xs flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-white border-2 border-pc-orange/60 p-6 rounded-3xl shadow-soft text-center space-y-2 max-w-xs w-full">
              <div className="w-10 h-10 rounded-2xl bg-pc-orange/10 border border-pc-orange text-pc-orange flex items-center justify-center mx-auto text-lg font-black">
                ✓
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-pc-orange font-outfit block">
                NEXT CHALLENGE
              </span>
              <p className="text-sm font-black font-outfit text-pc-brown leading-tight">
                {activities[currentStepIndex + 1]?.title || 'Loading next step...'}
              </p>
              <span className="text-[11px] text-pc-brown-soft font-bold block pt-1">
                Step {currentStepIndex + 2} of {totalSteps}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Duolingo-style Bottom Feedback Tray with +XP floating animation and Tiger education */}
      <AnimatePresence>
        {stepFeedback && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className={`fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6 border-t-2 shadow-2xl ${
              stepFeedback.isCorrect
                ? 'bg-gradient-to-r from-[#F0F8F1] via-[#E8F5E9] to-[#F0F8F1] border-green-300 text-green-950'
                : 'bg-gradient-to-r from-[#FFF4EE] via-[#FFEBE0] to-[#FFF4EE] border-pc-orange/40 text-pc-brown'
            }`}
          >
            <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-start space-x-3 text-left w-full sm:w-auto">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                  stepFeedback.isCorrect ? 'bg-green-600 text-white' : 'bg-pc-orange text-white'
                }`}>
                  {stepFeedback.isCorrect ? (
                    <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
                  ) : (
                    <Sparkles className="w-6 h-6 stroke-[2.5]" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-base font-black font-outfit ${
                      stepFeedback.isCorrect ? 'text-green-800' : 'text-pc-orange-dark'
                    }`}>
                      {stepFeedback.title}
                    </h4>
                    {stepFeedback.isCorrect && (
                      <motion.span
                        initial={{ opacity: 0, y: 6, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[11px] font-black px-2 py-0.5 rounded-full border border-emerald-300 shadow-2xs"
                      >
                        <span>✦</span> +{stepFeedback.earnedXp} XP
                      </motion.span>
                    )}
                  </div>
                  <p className="text-xs text-pc-brown-soft mt-0.5 leading-relaxed font-medium max-w-lg">
                    {stepFeedback.explanation}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleNextStep}
                className={`w-full sm:w-auto px-7 py-3 rounded-2xl font-black font-outfit text-sm uppercase tracking-wider shadow-md transition-all active:scale-95 flex items-center justify-center space-x-2 cursor-pointer ${
                  stepFeedback.isCorrect
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-pc-orange hover:bg-pc-orange-dark text-white'
                }`}
              >
                <span>{currentStepIndex + 1 < totalSteps ? 'Continue' : 'Finish Run'}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ModuleActivityPlayer;
