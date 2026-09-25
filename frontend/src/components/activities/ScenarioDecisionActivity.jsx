import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';

export function ScenarioDecisionActivity({
  data,
  activity,
  onAnswer,
  isAnswered = false
}) {
  const rawData = data || activity || null;

  if (!rawData) {
    return (
      <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-6 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
        <p className="text-sm font-bold text-amber-900">Activity data unavailable.</p>
      </div>
    );
  }

  const title = rawData.title || rawData.stageTitle || 'Scenario Decision';
  const subtitle = rawData.subtitle || 'Consider the situation and choose the compliant action:';
  const situation = rawData.situation || rawData.context || rawData.scenarioPrompt || 'An anti-doping situation arises. What decision protects your clean athletic eligibility?';
  const explanation = rawData.explanation || 'Strict Liability and WADA protocols require vigilant, transparent action in medical and competition situations.';

  const rawOptions = rawData.options || rawData.choices || [];
  const options = rawOptions.map((opt, idx) => ({
    id: opt.id || `opt-${idx}`,
    title: opt.title || opt.text,
    desc: opt.desc || '',
    text: opt.text || opt.title || '',
    isCorrect: Boolean(opt.isCorrect),
    consequence: opt.consequence || opt.feedback || explanation
  }));

  const [selectedId, setSelectedId] = useState(null);

  const handleSelect = (choice) => {
    if (isAnswered || selectedId !== null) return;
    setSelectedId(choice.id);

    onAnswer({
      isCorrect: choice.isCorrect,
      selectedId: choice.id,
      consequence: choice.consequence,
      explanation: choice.consequence || explanation
    });
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="text-center space-y-1">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          Decision Point
        </span>
        <h3 className="text-lg font-black text-pc-brown font-outfit m-0">
          {title}
        </h3>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Situation Card */}
      <div className="bg-white border-2 border-pc-cream p-6 rounded-3xl shadow-soft text-left relative overflow-hidden">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-pc-cream border border-[#e3d1b8] flex items-center justify-center text-pc-orange shrink-0 shadow-xs">
            <HelpCircle className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-pc-orange block">
              The Scenario
            </span>
            <p className="text-xs sm:text-sm font-bold font-outfit text-pc-brown mt-1 leading-relaxed">
              {situation}
            </p>
          </div>
        </div>
      </div>

      {/* Choices Grid */}
      <div className="space-y-3">
        <span className="text-[10px] font-black uppercase tracking-wider text-pc-brown-soft block text-center">
          What is your decision?
        </span>

        <div className="grid grid-cols-1 gap-3">
          {options.map((opt) => {
            const isSelected = selectedId === opt.id;
            return (
              <motion.button
                key={opt.id}
                type="button"
                whileHover={{ scale: selectedId ? 1 : 1.01 }}
                whileTap={{ scale: selectedId ? 1 : 0.99 }}
                disabled={isAnswered || selectedId !== null}
                onClick={() => handleSelect(opt)}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer text-xs font-outfit shadow-xs ${
                  isSelected
                    ? opt.isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-soft'
                      : 'bg-rose-50 border-rose-400 text-rose-950 font-bold shadow-soft'
                    : 'bg-white border-pc-cream hover:border-pc-orange text-pc-brown'
                } disabled:cursor-default`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="font-black text-sm block">
                      {opt.title}
                    </span>
                    {opt.desc && (
                      <p className="text-pc-brown-soft text-[11px] leading-relaxed font-normal">
                        {opt.desc}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <span className="shrink-0 mt-0.5">
                      {opt.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 inline" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-rose-600 inline" />
                      )}
                    </span>
                  )}
                </div>

                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={`mt-3 pt-2 border-t text-[11px] leading-relaxed ${
                      opt.isCorrect
                        ? 'border-emerald-200 text-emerald-800'
                        : 'border-rose-200 text-rose-800'
                    }`}
                  >
                    <strong>Consequence:</strong> {opt.consequence}
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ScenarioDecisionActivity;
