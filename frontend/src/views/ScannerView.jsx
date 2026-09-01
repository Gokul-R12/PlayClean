import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Camera, Upload, Search, AlertTriangle, ShieldCheck, CheckCircle2, RefreshCw, Info, ExternalLink } from 'lucide-react';

export const ScannerView = () => {
  const { t } = useApp();
  const [scanMode, setScanMode] = useState('camera'); // camera | file | manual
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [scanResult, setScanResult] = useState(null);

  const sampleScanScenarios = [
    {
      name: 'Coldact Capsule',
      ingredients: 'Pseudoephedrine HCl 60mg, Paracetamol 500mg',
      risk: 'Potentially Prohibited',
      matchedSubstance: 'Pseudoephedrine (S6 Stimulant)',
      notes: 'Contains Pseudoephedrine. Prohibited In-Competition if urinary concentration threshold (150 µg/mL) is exceeded. Therapeutic Use Exemption (TUE) or permitted decongestant alternative required.'
    },
    {
      name: 'Asthalin Inhaler',
      ingredients: 'Salbutamol 100mcg per puff',
      risk: 'Requires Verification',
      matchedSubstance: 'Salbutamol (S3 Beta-2 Agonist)',
      notes: 'Permitted by inhalation up to maximum 1600 mcg per 24 hours in divided doses. Oral form or exceeding maximum inhaled threshold requires TUE.'
    },
    {
      name: 'Crocin Advance',
      ingredients: 'Paracetamol 650mg',
      risk: 'No Relevant Match Found',
      matchedSubstance: 'None',
      notes: 'Paracetamol is NOT on the WADA Prohibited List. Safe regarding anti-doping when unadulterated.'
    }
  ];

  const handleSimulateScan = (scenario) => {
    setIsAnalyzing(true);
    setScanResult(null);
    setTimeout(() => {
      setIsAnalyzing(false);
      setScanResult(scenario);
    }, 1800);
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;

    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      const q = manualQuery.toLowerCase();
      const matched = sampleScanScenarios.find(s => s.name.toLowerCase().includes(q) || s.ingredients.toLowerCase().includes(q));
      setScanResult(matched || {
        name: manualQuery,
        ingredients: 'Manual query active ingredient search',
        risk: 'Requires Verification',
        matchedSubstance: 'Unspecified query',
        notes: 'No direct prohibited ingredient hit in offline local dictionary. Always verify full packaging label against NADA/WADA 2026 Prohibited List.'
      });
    }, 1200);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-5 rounded-3xl">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
            <Camera className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white font-outfit">{t('scanner.title')}</h2>
            <p className="text-xs text-slate-400">Scan medicine boxes, supplement labels, or search ingredients</p>
          </div>
        </div>
      </div>

      {/* Mode Switcher Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => { setScanMode('camera'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border ${
            scanMode === 'camera' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>{t('scanner.scan_medicine')}</span>
        </button>

        <button
          onClick={() => { setScanMode('file'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border ${
            scanMode === 'file' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>{t('scanner.scan_supplement')}</span>
        </button>

        <button
          onClick={() => { setScanMode('manual'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border ${
            scanMode === 'manual' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>{t('scanner.enter_manually')}</span>
        </button>
      </div>

      {/* Main Interactive Scanner Area */}
      {scanMode === 'camera' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl text-center space-y-6">
          
          {/* Simulated Camera Frame */}
          <div className="relative w-full aspect-video sm:aspect-[16/9] bg-slate-950 rounded-2xl border-2 border-dashed border-emerald-500/50 flex flex-col items-center justify-center overflow-hidden group">
            
            {/* Animated Laser Scanner Bar */}
            {isAnalyzing && (
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] animate-bounce top-1/2" />
            )}

            <div className="relative z-10 space-y-3 p-4">
              {isAnalyzing ? (
                <div className="flex flex-col items-center space-y-2 text-emerald-400">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                  <span className="text-xs font-extrabold uppercase tracking-widest">{t('scanner.processing')}</span>
                </div>
              ) : (
                <>
                  <Camera className="w-12 h-12 text-slate-600 mx-auto group-hover:scale-110 transition-transform" />
                  <p className="text-xs text-slate-400 font-medium">
                    {t('scanner.camera_preview')}
                  </p>
                </>
              )}
            </div>

            {/* Corner Viewfinder Indicators */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
          </div>

          {/* Quick Demo Scan Buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Click to test instant live OCR scan:</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {sampleScanScenarios.map((sc, i) => (
                <button
                  key={i}
                  disabled={isAnalyzing}
                  onClick={() => handleSimulateScan(sc)}
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 p-2.5 rounded-xl text-xs font-bold text-slate-200 text-left transition-all"
                >
                  <span className="block text-emerald-400">{sc.name}</span>
                  <span className="text-[10px] text-slate-400 font-normal truncate block">{sc.ingredients}</span>
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

      {scanMode === 'manual' && (
        <form onSubmit={handleManualSearch} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Search Medicine or Ingredient Name</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
              placeholder="e.g. Coldact, Pseudoephedrine, Salbutamol, Paracetamol"
              className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-6 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20"
            >
              SEARCH
            </button>
          </div>
        </form>
      )}

      {/* SCAN RESULTS CARD & SAFETY DISCLAIMER */}
      {scanResult && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 animate-fade-in">
          
          {/* Result Header & Risk Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-slate-400">OCR Extracted Product</span>
              <h3 className="text-2xl font-bold text-white font-outfit">{scanResult.name}</h3>
              <p className="text-xs text-slate-300 mt-0.5">Active Ingredients: <span className="font-semibold text-emerald-400">{scanResult.ingredients}</span></p>
            </div>

            {/* Risk Category Badge */}
            <div className={`px-4 py-2 rounded-2xl text-xs font-extrabold uppercase tracking-wider border shrink-0 flex items-center space-x-1.5 ${
              scanResult.risk === 'Potentially Prohibited' ? 'bg-rose-950/80 text-rose-400 border-rose-800' :
              scanResult.risk === 'Requires Verification' ? 'bg-amber-950/80 text-amber-400 border-amber-800' :
              'bg-emerald-950/80 text-emerald-400 border-emerald-800'
            }`}>
              {scanResult.risk === 'Potentially Prohibited' ? <AlertTriangle className="w-4 h-4" /> :
               scanResult.risk === 'Requires Verification' ? <Info className="w-4 h-4" /> :
               <CheckCircle2 className="w-4 h-4" />}
              <span>{scanResult.risk}</span>
            </div>
          </div>

          {/* Details & Notes */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
            <div>
              <span className="font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Matched Substance Classification</span>
              <span className="font-bold text-white text-sm">{scanResult.matchedSubstance}</span>
            </div>
            <div>
              <span className="font-bold text-slate-400 block uppercase tracking-wider mb-0.5">Rule Explanation</span>
              <p className="text-slate-300 leading-relaxed">{scanResult.notes}</p>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between text-[11px] text-slate-400 font-mono">
              <span>Source: WADA 2026 Prohibited List</span>
              <span>Last Verified: 2026-01-01</span>
            </div>
          </div>

          {/* Mandatory NADA/WADA Safety Disclaimer Banner */}
          <div className="bg-amber-950/40 border border-amber-800/60 p-4 rounded-2xl text-amber-200 text-xs leading-relaxed flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-300 uppercase block mb-0.5">{t('scanner.disclaimer_title')}</span>
              {t('scanner.disclaimer_text')}
            </div>
          </div>

          {/* Official Verification Button */}
          <button 
            onClick={() => window.open('https://www.wada-ama.org/en/prohibited-list', '_blank')}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center space-x-2 text-xs border border-slate-700 transition-all"
          >
            <ExternalLink className="w-4 h-4 text-emerald-400" />
            <span>VERIFY ON OFFICIAL WADA / NADA PORTAL</span>
          </button>

        </div>
      )}

    </div>
  );
};
