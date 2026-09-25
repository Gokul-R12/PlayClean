import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ShieldAlert, Sparkles, Check, X, AlertCircle } from 'lucide-react';

export function VisualIdentifyActivity({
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

  const title = rawData.title || 'Visual Identification';
  const instruction = rawData.instruction || rawData.subtitle || rawData.prompt || 'Select all relevant items:';
  const explanation = rawData.explanation || rawData.detail || 'Review the official WADA guideline regarding high-risk items.';
  const items = rawData.items || rawData.products || [];

  const [selectedIds, setSelectedIds] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const toggleSelect = (id) => {
    if (submitted || isAnswered) return;
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleVerify = () => {
    setSubmitted(true);
    // Determine expected items: if isChampionAction is explicitly set on items, use it; otherwise use isRisk
    const isChampionMode = items.some(p => p.isChampionAction !== undefined);
    const expectedIds = items
      .filter(p => isChampionMode ? p.isChampionAction : p.isRisk)
      .map(p => p.id);

    const isCorrect = 
      expectedIds.length === selectedIds.length &&
      expectedIds.every(id => selectedIds.includes(id));

    onAnswer({
      isCorrect,
      selectedCount: selectedIds.length,
      expectedCount: expectedIds.length,
      explanation
    });
  };

  return (
    <div className="space-y-6">
      {/* Title & Prompt */}
      <div className="text-center space-y-1">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          Visual Challenge
        </span>
        <h3 className="text-lg font-black text-pc-brown font-outfit m-0">
          {title}
        </h3>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto leading-relaxed">
          {instruction}
        </p>
      </div>

      {/* Grid of Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {items.map(item => {
          const isSelected = selectedIds.includes(item.id);
          const isTarget = item.isChampionAction !== undefined ? item.isChampionAction : item.isRisk;

          return (
            <motion.div
              key={item.id}
              whileHover={{ scale: submitted ? 1 : 1.02 }}
              whileTap={{ scale: submitted ? 1 : 0.98 }}
              onClick={() => toggleSelect(item.id)}
              className={`p-4 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between text-left relative overflow-hidden ${
                isSelected
                  ? 'border-pc-orange bg-gradient-to-br from-pc-cream/60 via-white to-pc-cream/40 shadow-soft'
                  : 'border-pc-cream bg-white hover:border-[#e3d1b8]'
              } ${
                submitted && isTarget
                  ? 'ring-2 ring-emerald-500 bg-emerald-50/40'
                  : ''
              } ${
                submitted && isSelected && !isTarget
                  ? 'ring-2 ring-rose-400 bg-rose-50/40'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-2xl bg-pc-cream border border-[#e3d1b8] flex items-center justify-center text-2xl shadow-xs">
                  {item.icon || '📦'}
                </div>

                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  isSelected 
                    ? 'border-pc-orange bg-pc-orange text-white' 
                    : 'border-pc-cream bg-white text-transparent'
                }`}>
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>

              <div className="mt-3 space-y-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-pc-orange block">
                  {item.category || item.type || 'Item'}
                </span>
                <h4 className="text-sm font-black font-outfit text-pc-brown leading-tight">
                  {item.name}
                </h4>
                {item.detail && (
                  <p className="text-[11px] text-pc-brown-soft leading-tight mt-1">
                    {item.detail}
                  </p>
                )}
              </div>

              {submitted && (
                <div className={`mt-3 pt-2 border-t text-[10px] font-bold ${
                  isTarget ? 'text-emerald-700 border-emerald-200' : 'text-pc-brown-soft border-pc-cream'
                }`}>
                  {item.detail || item.reason || (isTarget ? 'Requires strict vigilance' : 'Safe daily food/hydration')}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Verify Button */}
      {!submitted && !isAnswered && (
        <div className="text-center pt-2">
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleVerify}
            className="px-8 py-3 rounded-2xl bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-xs uppercase tracking-wider shadow-soft transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Selection ({selectedIds.length} Selected)
          </button>
        </div>
      )}
    </div>
  );
}

export default VisualIdentifyActivity;
