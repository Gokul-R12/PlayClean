import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles, AlertCircle, Link2, CheckCircle2 } from 'lucide-react';

export function MatchingActivity({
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

  const title = rawData.title || 'Concept Connections';
  const subtitle = rawData.subtitle || 'Connect each anti-doping concept to its official meaning.';
  const pairs = rawData.pairs || [
    { id: 'p1', left: 'Strict Liability', right: 'Athlete solely responsible for what enters their body' },
    { id: 'p2', left: 'Prohibited List', right: 'WADA standard defining banned substances & methods' },
    { id: 'p3', left: 'TUE Protocol', right: 'Official approval for medically essential treatment' }
  ];
  const explanation = rawData.explanation || 'Understanding these core terms helps you navigate medical and testing situations safely.';

  // State
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [selectedMeaning, setSelectedMeaning] = useState(null);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [wrongPair, setWrongPair] = useState(null); // { conceptId, meaningId }
  const [celebratingPair, setCelebratingPair] = useState(null);
  const [shuffledMeanings] = useState(() => {
    return [...pairs].sort(() => Math.random() - 0.5);
  });

  // Handle clicking a concept card (Left side)
  const handleConceptClick = (id) => {
    if (isAnswered || matchedIds.has(id) || wrongPair) return;

    if (selectedMeaning) {
      evaluatePair(id, selectedMeaning);
    } else {
      setSelectedConcept(id === selectedConcept ? null : id);
    }
  };

  // Handle clicking a meaning card (Right side)
  const handleMeaningClick = (id) => {
    if (isAnswered || matchedIds.has(id) || wrongPair) return;

    if (selectedConcept) {
      evaluatePair(selectedConcept, id);
    } else {
      setSelectedMeaning(id === selectedMeaning ? null : id);
    }
  };

  // Evaluate matching pair
  const evaluatePair = (conceptId, meaningId) => {
    if (conceptId === meaningId) {
      // Correct match!
      setCelebratingPair({ conceptId, meaningId });
      setMatchedIds(prev => {
        const next = new Set(prev);
        next.add(conceptId);
        return next;
      });
      setSelectedConcept(null);
      setSelectedMeaning(null);

      setTimeout(() => {
        setCelebratingPair(null);
      }, 700);

      // Check if all matched
      if (matchedIds.size + 1 === pairs.length) {
        setTimeout(() => {
          onAnswer({
            isCorrect: true,
            correctCount: pairs.length,
            totalPairs: pairs.length,
            explanation
          });
        }, 500);
      }
    } else {
      // Incorrect match - brief educational shake, no permanent lockout
      setWrongPair({ conceptId, meaningId });
      setTimeout(() => {
        setWrongPair(null);
        setSelectedConcept(null);
        setSelectedMeaning(null);
      }, 650);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto w-full">
      {/* Title Header */}
      <div className="text-center space-y-1">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          Matching Challenge
        </span>
        <h3 className="text-lg font-black text-pc-brown font-outfit m-0">
          {title}
        </h3>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Progress pill indicator */}
      <div className="flex items-center justify-center gap-2">
        <span className="text-xs font-bold text-pc-brown-soft font-outfit uppercase tracking-wider">
          Matched: <strong className="text-pc-orange font-black">{matchedIds.size} / {pairs.length}</strong>
        </span>
        {matchedIds.size === pairs.length && (
          <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" /> All Connected!
          </span>
        )}
      </div>

      {/* Balanced 2-Column Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 items-stretch w-full">
        
        {/* Left Column: CONCEPTS */}
        <div className="flex flex-col space-y-3">
          <div className="flex items-center justify-between px-2 pb-1 border-b border-pc-cream">
            <span className="text-[11px] font-black uppercase tracking-wider text-pc-brown font-outfit">
              CONCEPTS
            </span>
            <span className="text-[10px] font-bold text-pc-brown-soft">
              Select term
            </span>
          </div>

          <div className="flex flex-col space-y-3 flex-1">
            {pairs.map((p) => {
              const isMatched = matchedIds.has(p.id);
              const isSelected = selectedConcept === p.id;
              const isWrong = wrongPair && wrongPair.conceptId === p.id;
              const isCelebrating = celebratingPair && celebratingPair.conceptId === p.id;

              return (
                <motion.button
                  key={`left-${p.id}`}
                  type="button"
                  whileHover={{ scale: isMatched ? 1 : 1.01 }}
                  whileTap={{ scale: isMatched ? 1 : 0.98 }}
                  animate={
                    isWrong 
                      ? { x: [-8, 8, -6, 6, -3, 3, 0] } 
                      : isCelebrating 
                      ? { scale: [1, 1.04, 1] } 
                      : {}
                  }
                  transition={{ duration: 0.4 }}
                  disabled={isAnswered || isMatched || Boolean(wrongPair)}
                  onClick={() => handleConceptClick(p.id)}
                  className={`w-full min-h-[76px] p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 text-xs font-black font-outfit shadow-xs relative overflow-hidden select-none cursor-pointer ${
                    isMatched
                      ? 'bg-emerald-50/90 border-emerald-500 text-emerald-950 font-black cursor-default shadow-none'
                      : isWrong
                      ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-200'
                      : isSelected
                      ? 'bg-pc-cream border-pc-orange text-pc-orange-dark ring-2 ring-pc-orange/40 shadow-soft'
                      : 'bg-white border-pc-cream hover:border-pc-orange/50 text-pc-brown'
                  } disabled:cursor-default`}
                >
                  <span className="leading-snug break-words flex-1">
                    {p.left}
                  </span>

                  {isMatched && (
                    <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  {isSelected && !isMatched && (
                    <div className="w-6 h-6 rounded-full bg-pc-orange text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                      <Link2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right Column: MEANINGS / DEFINITIONS */}
        <div className="flex flex-col space-y-3">
          <div className="flex items-center justify-between px-2 pb-1 border-b border-pc-cream">
            <span className="text-[11px] font-black uppercase tracking-wider text-pc-brown font-outfit">
              MEANINGS
            </span>
            <span className="text-[10px] font-bold text-pc-brown-soft">
              Match definition
            </span>
          </div>

          <div className="flex flex-col space-y-3 flex-1">
            {shuffledMeanings.map((p) => {
              const isMatched = matchedIds.has(p.id);
              const isSelected = selectedMeaning === p.id;
              const isWrong = wrongPair && wrongPair.meaningId === p.id;
              const isCelebrating = celebratingPair && celebratingPair.meaningId === p.id;

              return (
                <motion.button
                  key={`right-${p.id}`}
                  type="button"
                  whileHover={{ scale: isMatched ? 1 : 1.01 }}
                  whileTap={{ scale: isMatched ? 1 : 0.98 }}
                  animate={
                    isWrong 
                      ? { x: [-8, 8, -6, 6, -3, 3, 0] } 
                      : isCelebrating 
                      ? { scale: [1, 1.04, 1] } 
                      : {}
                  }
                  transition={{ duration: 0.4 }}
                  disabled={isAnswered || isMatched || Boolean(wrongPair)}
                  onClick={() => handleMeaningClick(p.id)}
                  className={`w-full min-h-[76px] p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 text-xs font-medium font-outfit shadow-xs leading-relaxed relative overflow-hidden select-none cursor-pointer ${
                    isMatched
                      ? 'bg-emerald-50/90 border-emerald-500 text-emerald-950 font-bold cursor-default shadow-none'
                      : isWrong
                      ? 'bg-rose-50 border-rose-400 text-rose-900 ring-2 ring-rose-200'
                      : isSelected
                      ? 'bg-pc-cream border-pc-orange text-pc-orange-dark ring-2 ring-pc-orange/40 shadow-soft'
                      : 'bg-white border-pc-cream hover:border-pc-orange/50 text-pc-brown-soft hover:text-pc-brown'
                  } disabled:cursor-default`}
                >
                  <span className="leading-snug break-words flex-1">
                    {p.right}
                  </span>

                  {isMatched && (
                    <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  {isSelected && !isMatched && (
                    <div className="w-6 h-6 rounded-full bg-pc-orange text-white flex items-center justify-center shrink-0 shadow-xs animate-pulse">
                      <Link2 className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Helpful Guidance Footer */}
      <div className="text-center text-[11px] text-pc-brown-soft font-medium">
        💡 Tap a Concept card and its matching Meaning to connect them.
      </div>
    </div>
  );
}

export default MatchingActivity;
