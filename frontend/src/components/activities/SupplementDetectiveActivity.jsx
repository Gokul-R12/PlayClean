import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, AlertTriangle, CheckCircle2, ShieldCheck, Eye, AlertCircle } from 'lucide-react';

export function SupplementDetectiveActivity({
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

  const title = rawData.title || 'Supplement Detective';
  const subtitle = rawData.subtitle || 'Inspect the Supplement Facts label and tap suspicious red flags:';
  const scenario = rawData.scenarioPrompt || rawData.scenario || 'Inspect the ingredients label carefully before considering any gym supplement.';
  const explanation = rawData.explanation || 'Manufacturers frequently disguise 1,3-DMAA under botanical aliases like Geranium Stem Extract or Methylhexanamine. Under Strict Liability, you are sanctioned even if you did not know the alias.';

  const supplementObj = rawData.supplement || {};
  const productName = supplementObj.productName || rawData.productName || rawData.supplementName || 'SuperMatrix Extreme Energy Powder';
  const servingSize = supplementObj.servingSize || '1 Scoop (12g)';

  const rawLines = supplementObj.lines || rawData.lines || rawData.ingredients || [
    { id: 'line-1', text: 'Serving Size: 1 Scoop (12g)', isSuspicious: false },
    { id: 'line-2', text: 'Vitamin B12 (as Cyanocobalamin) 50mcg', isSuspicious: false },
    { id: 'line-3', text: 'Proprietary Neuro-Ignite Blend (Undeclared amounts of 7 herbs)', isSuspicious: true, explanation: 'Red Flag! Proprietary Blends hide individual ingredient dosages and often mask banned compounds.' },
    { id: 'line-4', text: 'Creatine Monohydrate 3000mg', isSuspicious: false },
    { id: 'line-5', text: 'Geranamine (Botanical Geranium Stem Extract / DMAA)', isSuspicious: true, explanation: 'Critical Violation! Geranamine is an alias for 1,3-DMAA (Methylhexanamine), a banned S6 stimulant!' }
  ];

  const lines = rawLines.map((line, idx) => ({
    id: line.id || `line-${idx}`,
    text: line.text || line.name || '',
    isSuspicious: Boolean(line.isSuspicious || line.isBanned),
    explanation: line.explanation || line.note || 'High anti-doping risk detected.'
  }));

  const suspiciousTotal = lines.filter(l => l.isSuspicious).length;
  const [tappedIds, setTappedIds] = useState([]);

  const handleTap = (line) => {
    if (isAnswered) return;
    if (tappedIds.includes(line.id)) return;

    const nextTapped = [...tappedIds, line.id];
    setTappedIds(nextTapped);

    // Check if all suspicious lines have been identified
    const allSuspiciousFound = lines
      .filter(l => l.isSuspicious)
      .every(l => nextTapped.includes(l.id));

    if (allSuspiciousFound) {
      onAnswer({
        isCorrect: true,
        detectedCount: suspiciousTotal,
        explanation
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="text-center space-y-1">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          Investigation Challenge
        </span>
        <h3 className="text-lg font-black text-pc-brown font-outfit m-0">
          {title}
        </h3>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Supplement Facts Box Visual */}
      <div className="bg-white border-2 border-pc-brown/20 rounded-3xl p-6 shadow-soft max-w-md mx-auto text-left font-mono">
        <div className="border-b-4 border-pc-brown pb-2 mb-3">
          <span className="text-[11px] font-black uppercase tracking-widest text-pc-orange block font-outfit">
            Supplement Detective
          </span>
          <h4 className="text-lg font-black text-pc-brown font-outfit leading-tight mt-0.5">
            {productName}
          </h4>
          <span className="text-[10px] text-pc-brown-soft block mt-0.5 font-sans">
            Serving Size: {servingSize}
          </span>
        </div>

        <div className="space-y-2">
          {lines.map((line) => {
            const isTapped = tappedIds.includes(line.id);
            return (
              <div key={line.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleTap(line)}
                  disabled={isAnswered || isTapped}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                    isTapped
                      ? line.isSuspicious
                        ? 'bg-rose-50 border-rose-400 text-rose-950 font-bold'
                        : 'bg-pc-off-white border-pc-cream text-pc-brown-soft'
                      : 'bg-pc-off-white border-pc-cream hover:border-pc-orange/60 text-pc-brown'
                  }`}
                >
                  <span className="font-sans font-medium">{line.text}</span>
                  {isTapped && (
                    <span className="shrink-0 ml-2">
                      {line.isSuspicious ? (
                        <AlertTriangle className="w-4 h-4 text-rose-600 inline" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 inline" />
                      )}
                    </span>
                  )}
                </button>

                {isTapped && line.isSuspicious && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="p-2 rounded-lg bg-rose-100 text-rose-900 text-[10px] font-sans font-bold leading-relaxed border border-rose-300"
                  >
                    ⚠️ {line.explanation}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-pc-brown/20 flex items-center justify-between text-[11px] font-sans text-pc-brown-soft">
          <span>Red Flags Found:</span>
          <span className="font-black font-outfit text-pc-orange">
            {tappedIds.filter(id => lines.find(l => l.id === id)?.isSuspicious).length} of {suspiciousTotal}
          </span>
        </div>
      </div>
    </div>
  );
}

export default SupplementDetectiveActivity;
