import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, AlertTriangle, Check, X, AlertCircle } from 'lucide-react';

export function SortingActivity({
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

  const title = rawData.title || 'Sort Items';
  const subtitle = rawData.subtitle || 'Sort each card into the correct category:';
  const explanation = rawData.explanation || 'Sorting helps you classify items and behaviors according to WADA standards.';

  // Normalize buckets
  const rawBucketA = rawData.bucketA || { id: 'check_first', name: 'Must Check / Verify', badge: 'High Vigilance' };
  const rawBucketB = rawData.bucketB || { id: 'safe_daily', name: 'Everyday Safe', badge: 'Zero Risk' };

  const bucketA = {
    id: rawBucketA.id,
    name: rawBucketA.name || rawBucketA.label || 'Bucket A',
    badge: rawBucketA.badge || 'Category A',
    description: rawBucketA.description || ''
  };

  const bucketB = {
    id: rawBucketB.id,
    name: rawBucketB.name || rawBucketB.label || 'Bucket B',
    badge: rawBucketB.badge || 'Category B',
    description: rawBucketB.description || ''
  };

  const rawItems = rawData.items || [];
  const items = rawItems.map(item => ({
    id: item.id,
    text: item.text,
    target: item.target || item.bucket,
    explanation: item.explanation || item.hint || ''
  }));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [sortedResults, setSortedResults] = useState([]); // [{ item, chosenBucket, isCorrect }]
  const [itemFeedback, setItemFeedback] = useState(null);

  const currentItem = items[currentIndex];
  const isFinished = sortedResults.length === items.length;

  const handleSort = (chosenBucketId) => {
    if (itemFeedback || isFinished || isAnswered || !currentItem) return;

    const isCorrect = currentItem.target === chosenBucketId;
    const newResult = { item: currentItem, chosenBucket: chosenBucketId, isCorrect };
    const updated = [...sortedResults, newResult];
    setSortedResults(updated);

    setItemFeedback({
      isCorrect,
      chosenBucketId,
      explanation: currentItem.explanation
    });

    setTimeout(() => {
      setItemFeedback(null);
      if (currentIndex + 1 < items.length) {
        setCurrentIndex(prev => prev + 1);
      } else {
        // Complete activity
        const correctCount = updated.filter(r => r.isCorrect).length;
        onAnswer({
          isCorrect: correctCount >= items.length - 1, // allow at most 1 mistake or 100%
          correctCount,
          totalItems: items.length,
          explanation
        });
      }
    }, 1100);
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="text-center space-y-1">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          Sorting Challenge
        </span>
        <h3 className="text-lg font-black text-pc-brown font-outfit m-0">
          {title}
        </h3>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Progress tracker */}
      <div className="flex items-center justify-center space-x-2 text-xs font-bold text-pc-brown-soft">
        <span>Item {Math.min(currentIndex + 1, items.length)} of {items.length}</span>
      </div>

      {/* Active Card to Sort */}
      <div className="min-h-[160px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {!isFinished && currentItem ? (
            <motion.div
              key={currentItem.id}
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: -15 }}
              transition={{ duration: 0.25 }}
              className={`w-full max-w-md p-6 rounded-3xl border-2 text-center shadow-soft relative transition-colors ${
                itemFeedback
                  ? itemFeedback.isCorrect
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-rose-50 border-rose-400 text-rose-950'
                  : 'bg-white border-pc-cream text-pc-brown'
              }`}
            >
              <span className="text-[10px] font-black uppercase tracking-wider text-pc-orange block mb-2">
                Card To Sort
              </span>
              <p className="text-sm sm:text-base font-black font-outfit leading-relaxed m-0">
                "{currentItem.text}"
              </p>

              {itemFeedback && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 pt-2 border-t text-[11px] font-bold"
                >
                  {itemFeedback.isCorrect ? '✅ Correct Classification!' : '❌ Incorrect Category!'}
                  <p className="font-normal text-pc-brown-soft mt-0.5">{itemFeedback.explanation}</p>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <div className="text-center p-6 text-emerald-700 font-black font-outfit text-sm">
              All items sorted!
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Sorting Buckets (Action Buttons) */}
      {!isFinished && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={itemFeedback !== null || isAnswered}
            onClick={() => handleSort(bucketA.id)}
            className="p-4 rounded-2xl border-2 border-pc-cream bg-white hover:border-pc-orange text-left transition-all cursor-pointer shadow-xs disabled:cursor-not-allowed group"
          >
            <span className="text-[10px] font-black uppercase tracking-wider text-pc-orange block">
              {bucketA.badge}
            </span>
            <h4 className="text-sm font-black font-outfit text-pc-brown group-hover:text-pc-orange transition-colors">
              {bucketA.name}
            </h4>
            {bucketA.description && (
              <p className="text-[10px] text-pc-brown-soft mt-0.5 leading-tight">
                {bucketA.description}
              </p>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={itemFeedback !== null || isAnswered}
            onClick={() => handleSort(bucketB.id)}
            className="p-4 rounded-2xl border-2 border-pc-cream bg-white hover:border-pc-orange text-left transition-all cursor-pointer shadow-xs disabled:cursor-not-allowed group"
          >
            <span className="text-[10px] font-black uppercase tracking-wider text-pc-orange block">
              {bucketB.badge}
            </span>
            <h4 className="text-sm font-black font-outfit text-pc-brown group-hover:text-pc-orange transition-colors">
              {bucketB.name}
            </h4>
            {bucketB.description && (
              <p className="text-[10px] text-pc-brown-soft mt-0.5 leading-tight">
                {bucketB.description}
              </p>
            )}
          </motion.button>
        </div>
      )}
    </div>
  );
}

export default SortingActivity;
