import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { AlertTriangle } from 'lucide-react';

export const DisclaimerBanner = () => {
  const { t } = useApp();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-950/40 border border-amber-800/60 rounded-2xl p-4 mb-6 backdrop-blur-md flex items-start space-x-3 text-amber-200 text-xs leading-relaxed">
      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
      <div className="flex-1">
        <span className="font-extrabold text-amber-300 uppercase tracking-wider block mb-0.5">
          {t('disclaimer.title')}
        </span>
        {t('disclaimer.text')}
      </div>
      <button 
        onClick={() => setDismissed(true)}
        className="text-amber-400 hover:text-amber-200 text-xs font-bold px-2.5 py-1 bg-amber-900/50 rounded-lg border border-amber-700/50 transition-colors"
      >
        {t('disclaimer.got_it')}
      </button>
    </div>
  );
};
