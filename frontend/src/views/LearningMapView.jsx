import React from 'react';
import { useApp } from '../store/AppContext';
import { BookOpen, CheckCircle2, Lock, Play, Award } from 'lucide-react';

export const LearningMapView = () => {
  const { setCurrentView } = useApp();

  const nodes = [
    { id: 1, title: 'Anti-Doping Basics', desc: 'Strict Liability & WADA Code fundamentals', status: 'completed', xp: 100 },
    { id: 2, title: 'Prohibited Substances', desc: 'S1-S9 prohibited categories & cold medicines', status: 'completed', xp: 100 },
    { id: 3, title: 'Medicine Safety & OCR', desc: 'Checking OTC drugs before consumption', status: 'current', xp: 120 },
    { id: 4, title: 'Therapeutic Use Exemption (TUE)', desc: 'Applying for legitimate medical exemptions', status: 'locked', xp: 150 },
    { id: 5, title: 'Testing Procedures', desc: 'In-competition urine & blood collection walkthrough', status: 'locked', xp: 150 },
    { id: 6, title: 'Athlete Rights & Responsibilities', desc: 'DCO procedures & chaperone observation rules', status: 'locked', xp: 200 },
    { id: 7, title: 'Advanced Anti-Doping Scenarios', desc: 'Complex multi-branch real-world situations', status: 'locked', xp: 250 }
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24 md:pb-8">
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
        <h2 className="text-2xl font-bold text-white font-outfit">Gamified Learning Map</h2>
        <p className="text-xs text-slate-400">Complete modules sequentially to level up from Rookie to Clean Sport Leader</p>
      </div>

      <div className="relative border-l-2 border-slate-800 ml-6 space-y-8 pl-8">
        {nodes.map((node) => {
          const isCompleted = node.status === 'completed';
          const isCurrent = node.status === 'current';
          const isLocked = node.status === 'locked';

          return (
            <div key={node.id} className="relative group">
              
              {/* Node Circle Pin */}
              <div className={`absolute -left-[45px] top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                isCompleted ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/30' :
                isCurrent ? 'bg-emerald-950 border-emerald-400 text-emerald-400 animate-pulse' :
                'bg-slate-900 border-slate-700 text-slate-500'
              }`}>
                {isCompleted ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> :
                 isCurrent ? <Play className="w-4 h-4 fill-emerald-400" /> :
                 <Lock className="w-4 h-4" />}
              </div>

              {/* Node Card */}
              <div 
                onClick={() => !isLocked && setCurrentView('quiz')}
                className={`p-5 rounded-3xl border transition-all ${
                  isCompleted ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50 cursor-pointer' :
                  isCurrent ? 'bg-gradient-to-r from-emerald-950/60 to-slate-900 border-emerald-500/60 shadow-xl cursor-pointer' :
                  'bg-slate-950/50 border-slate-800/60 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                    Module 0{node.id}
                  </span>
                  <span className="text-xs font-bold text-slate-400 flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>+{node.xp} XP</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white font-outfit">{node.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{node.desc}</p>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
