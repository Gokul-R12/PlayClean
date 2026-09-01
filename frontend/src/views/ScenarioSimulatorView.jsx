import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Gamepad2, ShieldCheck, CheckCircle2, RotateCcw } from 'lucide-react';

export const ScenarioSimulatorView = () => {
  const { user, addXp, activeSportContent } = useApp();
  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [completed, setCompleted] = useState(false);

  const scenarios = activeSportContent.scenarios && activeSportContent.scenarios.length > 0 ? activeSportContent.scenarios : [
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
          feedback: 'Evading collection is an Anti-Doping Rule Violation.'
        }
      ]
    }
  ];

  const currentSc = scenarios[selectedScenarioIndex] || scenarios[0];

  const handleSelectChoice = (index) => {
    setSelectedChoice(index);
    setCompleted(true);
    const choice = currentSc.choices[index];
    if (choice.isCorrect) addXp(150);
    else addXp(20);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* View Header */}
      <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 p-4 rounded-3xl">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
          <Gamepad2 className="w-6 h-6 stroke-[2.5]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white font-outfit">{user.sportIcon} {user.sport} Interactive Scenario Simulator</h2>
          <p className="text-xs text-slate-400">Practice real-world anti-doping situations & sample collection workflows</p>
        </div>
      </div>

      {/* Scenario Selector Tabs */}
      <div className="flex space-x-2 overflow-x-auto pb-1">
        {scenarios.map((sc, idx) => (
          <button
            key={sc.id}
            onClick={() => {
              setSelectedScenarioIndex(idx);
              setSelectedChoice(null);
              setCompleted(false);
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all border ${
              selectedScenarioIndex === idx
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {sc.title}
          </button>
        ))}
      </div>

      {/* Main Scenario Display Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/60">
            {user.sportIcon} {currentSc.sport || user.sport} Scenario
          </span>
          <h3 className="text-2xl font-bold text-white font-outfit mt-3">{currentSc.title}</h3>
          <p className="text-sm text-slate-300 mt-1">{currentSc.description}</p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-sm font-medium text-slate-200 leading-relaxed">
          <span className="text-xs font-bold text-emerald-400 block uppercase tracking-wider mb-1">Situation Prompt</span>
          "{currentSc.prompt}"
        </div>

        {/* Decisions Choices */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">What is your decision?</span>
          {currentSc.choices.map((choice, idx) => {
            const isSelected = selectedChoice === idx;
            let choiceStyle = "bg-slate-950/60 border-slate-800 text-slate-200 hover:border-slate-700 cursor-pointer";

            if (completed) {
              if (choice.isCorrect) choiceStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold";
              else if (isSelected) choiceStyle = "bg-rose-950/80 border-rose-500 text-rose-300 font-bold";
              else choiceStyle = "bg-slate-950/30 border-slate-800/40 text-slate-500 opacity-50";
            }

            return (
              <button
                key={idx}
                disabled={completed}
                onClick={() => handleSelectChoice(idx)}
                className={`w-full p-4 rounded-2xl text-xs sm:text-sm text-left border transition-all flex items-start justify-between ${choiceStyle}`}
              >
                <span>{choice.text}</span>
                {completed && choice.isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 ml-2 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Outcome Feedback Card */}
        {completed && selectedChoice !== null && (
          <div className="pt-6 border-t border-slate-800 space-y-4">
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
              currentSc.choices[selectedChoice].isCorrect
                ? 'bg-emerald-950/60 border-emerald-800 text-emerald-200'
                : 'bg-rose-950/60 border-rose-800 text-rose-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-extrabold uppercase text-sm">
                  {currentSc.choices[selectedChoice].isCorrect ? 'Outstanding Decision!' : 'Violation Risk Detected'}
                </span>
                <span className="bg-slate-900 px-3 py-1 rounded-full font-bold border border-slate-800">
                  Decision Quality: {currentSc.choices[selectedChoice].score}/100
                </span>
              </div>
              <p>{currentSc.choices[selectedChoice].feedback}</p>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  setSelectedChoice(null);
                  setCompleted(false);
                }}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center space-x-2 border border-slate-700 transition-all"
              >
                <RotateCcw className="w-4 h-4 text-emerald-400" />
                <span>Replay Scenario</span>
              </button>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
