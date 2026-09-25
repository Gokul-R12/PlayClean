import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export function MissingWordActivity({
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

  const [selectedWord, setSelectedWord] = useState(null);

  const title = rawData.title || 'Complete The Rule';
  const subtitle = rawData.subtitle || 'Select the correct word to complete the sentence:';
  const sentenceBefore = rawData.sentenceBefore || 'Under the Strict Liability principle, the';
  const sentenceAfter = rawData.sentenceAfter || 'is solely responsible for what enters their body.';
  const correctWord = rawData.correctWord || 'athlete';
  const options = rawData.options || ['athlete', 'team coach', 'sports doctor'];
  const explanation = rawData.explanation || 'Under WADA & NADA Code, athletes are strictly and solely liable for any substance in their sample.';

  const handleSelect = (word) => {
    if (isAnswered || selectedWord !== null) return;
    setSelectedWord(word);
    const isCorrect = word.trim().toLowerCase() === correctWord.trim().toLowerCase();
    onAnswer({
      isCorrect,
      selected: word,
      correctWord,
      explanation
    });
  };

  return (
    <div className="space-y-6">
      {/* Interactive Sentence Card */}
      <div className="bg-white border-2 border-pc-cream p-6 sm:p-8 rounded-3xl shadow-soft text-center space-y-4">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          {title}
        </span>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto">
          {subtitle}
        </p>

        <p className="text-base sm:text-xl font-bold font-outfit text-pc-brown leading-relaxed m-0">
          {sentenceBefore}{' '}
          <motion.span 
            layout
            className={`inline-flex items-center justify-center min-w-[120px] px-3.5 py-1 rounded-xl border-2 border-dashed font-black text-sm sm:text-base mx-1 transition-all ${
              selectedWord
                ? selectedWord.toLowerCase() === correctWord.toLowerCase()
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800 border-solid'
                  : 'border-rose-400 bg-rose-50 text-rose-800 border-solid'
                : 'border-pc-orange/60 bg-pc-cream/40 text-pc-orange'
            }`}
          >
            {selectedWord || '______'}
          </motion.span>{' '}
          {sentenceAfter}
        </p>
      </div>

      {/* Word Options */}
      <div className="space-y-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-pc-brown-soft block text-center">
          Tap the correct word:
        </span>
        <div className="flex flex-wrap justify-center gap-3">
          {options.map((word, idx) => {
            const isSelected = selectedWord === word;
            return (
              <motion.button
                key={idx}
                type="button"
                whileHover={{ scale: selectedWord ? 1 : 1.04 }}
                whileTap={{ scale: selectedWord ? 1 : 0.96 }}
                disabled={isAnswered || selectedWord !== null}
                onClick={() => handleSelect(word)}
                className={`px-6 py-3 rounded-2xl border-2 font-black font-outfit text-sm transition-all shadow-xs cursor-pointer ${
                  isSelected
                    ? isSelected && word.toLowerCase() === correctWord.toLowerCase()
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-rose-500 bg-rose-500 text-white'
                    : 'border-pc-cream bg-white hover:border-pc-orange text-pc-brown'
                } disabled:cursor-not-allowed`}
              >
                {word}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default MissingWordActivity;
