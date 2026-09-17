import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { Gamepad2, ShieldCheck, CheckCircle2, RotateCcw, ArrowRight, ArrowLeft } from 'lucide-react';
import apiService from '../services/api';

export const ScenarioSimulatorView = () => {
  const { user, addXp, activeSportContent, recordScenarioResult, setCurrentView, t } = useApp();
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [feedbackText, setFeedbackText] = useState(null);
  const [backendScenarios, setBackendScenarios] = useState([]);

  useEffect(() => {
    let isMounted = true;
    apiService.games.getScenarios()
      .then(res => {
        if (isMounted && res && res.success && Array.isArray(res.scenarios) && res.scenarios.length > 0) {
          const formatted = res.scenarios.map(s => ({
            id: s.id,
            title: s.title,
            sport: user.sport,
            description: s.description,
            prompt: s.initial_prompt,
            choices: (s.choices_json || []).map(c => ({
              text: c.text,
              isCorrect: c.is_correct,
              score: c.is_correct ? 100 : 20,
              feedback: c.feedback
            })),
            xp_reward: s.xp_reward || 150
          }));
          setBackendScenarios(formatted);
        }
      })
      .catch(err => console.warn('Could not load backend scenarios:', err.message));

    return () => { isMounted = false; };
  }, [user.sport]);

  const localScenarios = (activeSportContent.scenarios && activeSportContent.scenarios.length > 0)
    ? activeSportContent.scenarios
    : [
        {
          id: 'sc-gen-1',
          title: `${user.sport} Matchday Doping Control Notification`,
          sport: user.sport,
          description: `You have completed your ${user.sport} championship match. A DCO approaches you immediately after the event.`,
          prompt: 'The DCO notifies you for sample collection. What do you do?',
          choices: [
            {
              text: 'Accompany DCO immediately while remaining in direct line of sight',
              isCorrect: true,
              score: 100,
              feedback: 'Continuous direct observation is required by WADA rules.'
            },
            {
              text: 'Leave the venue without signing',
              isCorrect: false,
              score: 0,
              feedback: 'Evading sample collection constitutes an anti-doping rule violation (ADRV).'
            },
            {
              text: 'Go to locker room alone to shower first',
              isCorrect: false,
              score: 20,
              feedback: 'You must remain under direct chaperone observation at all times.'
            }
          ],
          xp_reward: 150
        }
      ];

  const scenarios = backendScenarios.length > 0 ? backendScenarios : localScenarios;
  const currentSc = scenarios[selectedScenarioIndex] || scenarios[0];

  const handleSelectChoice = (choiceIndex) => {
    if (completed) return;
    setSelectedChoice(choiceIndex);
    setCompleted(true);

    const choice = currentSc.choices[choiceIndex];
    if (choice) {
      setFeedbackText(choice.feedback);
      if (choice.isCorrect) {
        addXp(currentSc.xp_reward || 150);
      }
      if (recordScenarioResult) {
        recordScenarioResult(currentSc.id, choice.isCorrect, choice.score, currentSc.xp_reward || 150);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center space-x-1.5 text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>
      </div>

      {/* View Header */}
      <div className="flex items-center space-x-3 bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft">
        <div className="w-12 h-12 rounded-2xl bg-pc-cream border-2 border-pc-orange flex items-center justify-center text-pc-orange shadow-xs">
          <Gamepad2 className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div>
          <h2 className="text-xl font-black text-pc-brown font-outfit m-0">
            {user.sportIcon} {user.sport} {t('scenario.title', 'Interactive Scenario Simulator')}
          </h2>
          <p className="text-xs text-pc-brown-soft mt-0.5 m-0">
            {t('scenario.subtitle', 'Practice real-world anti-doping situations & sample collection workflows')}
          </p>
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-1">
        {scenarios.map((sc, idx) => {
          const isDone = user.scenarioHistory && user.scenarioHistory[sc.id]?.completed;
          return (
            <button
              key={sc.id}
              onClick={() => {
                setSelectedScenarioIndex(idx);
                setSelectedChoice(null);
                setCompleted(false);
                setFeedbackText(null);
              }}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold font-outfit uppercase tracking-wider whitespace-nowrap transition-all border-2 flex items-center space-x-1.5 cursor-pointer ${
                selectedScenarioIndex === idx
                  ? 'bg-pc-orange text-white border-pc-orange shadow-soft'
                  : 'bg-white text-pc-brown-soft border-pc-cream hover:border-pc-orange/50 hover:text-pc-brown'
              }`}
            >
              <span>{sc.title}</span>
              {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
            </button>
          );
        })}
      </div>

      {/* Main Scenario Display Card */}
      <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-pc-orange-dark bg-pc-cream px-3 py-1 rounded-full border border-[#e3d1b8] font-outfit">
            {user.sportIcon} {currentSc.sport || user.sport} Scenario
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-pc-brown font-outfit mt-3 m-0">{currentSc.title}</h3>
          <p className="text-sm text-pc-brown-soft mt-1 leading-relaxed">{currentSc.description}</p>
        </div>

        <div className="bg-pc-cream/40 border border-[#e3d1b8] p-4 rounded-2xl text-sm font-medium text-pc-brown leading-relaxed">
          <span className="text-xs font-black text-pc-orange-dark block uppercase tracking-wider mb-1 font-outfit">
            {t('scenario.prompt_label', 'Situation Prompt')}
          </span>
          "{currentSc.prompt}"
        </div>

        {/* Decisions Choices */}
        <div className="space-y-3">
          <span className="text-xs font-black text-pc-brown uppercase tracking-wider block font-outfit">
            {t('scenario.decision_label', 'What is your decision?')}
          </span>
          {currentSc.choices.map((choice, idx) => {
            const isSelected = selectedChoice === idx;
            let choiceStyle = "bg-white border-2 border-pc-cream text-pc-brown hover:border-pc-orange hover:bg-pc-cream/20 cursor-pointer";

            if (completed) {
              if (choice.isCorrect) choiceStyle = "bg-green-50 border-2 border-green-500 text-green-900 font-bold";
              else if (isSelected) choiceStyle = "bg-red-50 border-2 border-red-500 text-red-900 font-bold";
              else choiceStyle = "bg-pc-off-white/70 border border-pc-cream text-pc-brown-soft/50 opacity-50";
            }

            return (
              <button
                key={idx}
                disabled={completed}
                onClick={() => handleSelectChoice(idx)}
                className={`w-full p-4 rounded-2xl text-xs sm:text-sm text-left transition-all flex items-start justify-between font-medium ${choiceStyle}`}
              >
                <span>{choice.text}</span>
                {completed && choice.isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 ml-2 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Outcome Feedback Card */}
        {completed && selectedChoice !== null && (
          <div className="pt-4 border-t border-pc-cream space-y-4">
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
              currentSc.choices[selectedChoice].isCorrect
                ? 'bg-green-50 border-green-200 text-green-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}>
              <div className="flex items-center justify-between mb-2 font-outfit">
                <span className="font-black uppercase text-sm">
                  {currentSc.choices[selectedChoice].isCorrect ? 'Outstanding Decision!' : 'Violation Risk Detected'}
                </span>
                <span className="bg-white px-2.5 py-1 rounded-full font-bold border border-pc-cream text-[11px] text-pc-brown">
                  {t('scenario.quality', 'Decision Quality')}: {currentSc.choices[selectedChoice].score}/100
                </span>
              </div>
              <p className="m-0 leading-relaxed font-normal">{feedbackText || currentSc.choices[selectedChoice].feedback}</p>
            </div>

            <div className="flex justify-between items-center gap-3">
              <button
                onClick={() => {
                  setSelectedChoice(null);
                  setCompleted(false);
                  setFeedbackText(null);
                }}
                className="px-4 py-2.5 rounded-xl border-2 border-pc-cream text-pc-brown font-bold font-outfit text-xs uppercase tracking-wider hover:bg-pc-cream transition-colors flex items-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('scenario.replay', 'Replay Scenario')}</span>
              </button>

              <button
                onClick={() => {
                  const nextIdx = (selectedScenarioIndex + 1) % scenarios.length;
                  setSelectedScenarioIndex(nextIdx);
                  setSelectedChoice(null);
                  setCompleted(false);
                  setFeedbackText(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-xs uppercase tracking-wider shadow-soft flex items-center space-x-1.5"
              >
                <span>Next Scenario</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ScenarioSimulatorView;
