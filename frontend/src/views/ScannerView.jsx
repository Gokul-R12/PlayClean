import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { Camera, Upload, Search, AlertTriangle, CheckCircle2, RefreshCw, Info, ExternalLink, History } from 'lucide-react';
import apiService from '../services/api';

export const ScannerView = () => {
  const { t } = useApp();
  const [scanMode, setScanMode] = useState('camera'); // camera | file | manual | history
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const sampleScanScenarios = [
    {
      name: 'Coldact Capsule',
      query: 'Coldact',
      ingredients: 'Pseudoephedrine HCl 60mg, Paracetamol 500mg'
    },
    {
      name: 'Asthalin Inhaler',
      query: 'Asthalin',
      ingredients: 'Salbutamol 100mcg per puff'
    },
    {
      name: 'Crocin Advance',
      query: 'Crocin Advance',
      ingredients: 'Paracetamol 650mg'
    }
  ];

  const fetchHistory = () => {
    apiService.scanner.getHistory()
      .then(res => {
        if (res && res.success && Array.isArray(res.history)) {
          setScanHistory(res.history);
        }
      })
      .catch(err => {
        console.warn('Could not fetch scan history:', err.message);
      });
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const performCheck = async (queryName, rawText = '') => {
    setIsAnalyzing(true);
    setScanResult(null);
    setErrorMsg('');

    try {
      const res = await apiService.scanner.check({
        medicine_name: queryName,
        scanned_text: rawText || queryName
      });

      if (res && res.success) {
        const matchedNames = res.matched_substances && res.matched_substances.length > 0
          ? res.matched_substances.map(s => `${s.name} (${s.wada_code || s.category})`).join(', ')
          : 'No Prohibited Match Found';

        const substanceNote = res.matched_substances && res.matched_substances[0]
          ? res.matched_substances[0].description
          : (res.risk_category === 'No Relevant Match Found' 
              ? 'No active prohibited substance detected in current WADA list for this query.' 
              : 'Requires verification against batch certificate and team physician.');

        setScanResult({
          name: res.detected_medicine_name,
          ingredients: res.detected_ingredients,
          risk: res.risk_category,
          matchedSubstance: matchedNames,
          notes: substanceNote,
          disclaimer: res.disclaimer,
          source: res.verification_source,
          lastVerified: res.last_updated
        });

        fetchHistory();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSimulateScan = (scenario) => {
    performCheck(scenario.query, scenario.name);
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    performCheck(manualQuery.trim());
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
      <div className="grid grid-cols-4 gap-2">
        <button
          onClick={() => { setScanMode('camera'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border cursor-pointer ${
            scanMode === 'camera' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span className="hidden sm:inline">{t('scanner.scan_medicine')}</span>
          <span className="sm:hidden">Camera</span>
        </button>

        <button
          onClick={() => { setScanMode('file'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border cursor-pointer ${
            scanMode === 'file' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">{t('scanner.scan_supplement')}</span>
          <span className="sm:hidden">Upload</span>
        </button>

        <button
          onClick={() => { setScanMode('manual'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border cursor-pointer ${
            scanMode === 'manual' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline">{t('scanner.enter_manually')}</span>
          <span className="sm:hidden">Search</span>
        </button>

        <button
          onClick={() => { setScanMode('history'); setScanResult(null); fetchHistory(); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border cursor-pointer ${
            scanMode === 'history' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <History className="w-4 h-4" />
          <span className="hidden sm:inline">History</span>
          <span className="sm:hidden">Logs</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-950/80 border border-rose-800 text-rose-300 px-4 py-3 rounded-2xl text-xs flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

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
                  className="bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/50 p-2.5 rounded-xl text-xs font-bold text-slate-200 text-left transition-all cursor-pointer"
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
              disabled={isAnalyzing}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold px-6 rounded-2xl text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center space-x-1"
            >
              {isAnalyzing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>SEARCH</span>
            </button>
          </div>
        </form>
      )}

      {scanMode === 'file' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-950 border border-dashed border-emerald-500/50 flex items-center justify-center text-emerald-400">
            <Upload className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Upload Medicine or Supplement Image</h3>
            <p className="text-xs text-slate-400 mt-1">Select an image containing the ingredient label</p>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                // Simulate label extraction with file name
                const nameClean = file.name.split('.')[0].replace(/[-_]/g, ' ');
                performCheck(nameClean, `Uploaded file: ${file.name}`);
              }
            }}
            className="block w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-emerald-500 file:text-slate-950 hover:file:bg-emerald-400 cursor-pointer"
          />
        </div>
      )}

      {scanMode === 'history' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <h3 className="text-lg font-bold text-white font-outfit flex items-center space-x-2">
            <History className="w-5 h-5 text-emerald-400" />
            <span>Recent Verification History</span>
          </h3>

          {scanHistory.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No past scans recorded yet. Perform a scan above to save audit records.</p>
          ) : (
            <div className="space-y-2">
              {scanHistory.map((item, idx) => (
                <div key={item.id || idx} className="bg-slate-950 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white text-sm block">{item.extracted_medicine_name || item.scanned_text}</span>
                    <span className="text-[11px] text-slate-400">Date: {new Date(item.created_at).toLocaleString()}</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold uppercase tracking-wider border ${
                    item.risk_category === 'Potentially Prohibited' ? 'bg-rose-950/80 text-rose-400 border-rose-800' :
                    item.risk_category === 'Requires Verification' ? 'bg-amber-950/80 text-amber-400 border-amber-800' :
                    'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                  }`}>
                    {item.risk_category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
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
              <span>Source: {scanResult.source || 'WADA 2026 Prohibited List'}</span>
              <span>Last Verified: {scanResult.lastVerified || '2026-01-01'}</span>
            </div>
          </div>

          {/* Mandatory NADA/WADA Safety Disclaimer Banner */}
          <div className="bg-amber-950/40 border border-amber-800/60 p-4 rounded-2xl text-amber-200 text-xs leading-relaxed flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-300 uppercase block mb-0.5">{t('scanner.disclaimer_title')}</span>
              {scanResult.disclaimer || t('scanner.disclaimer_text')}
            </div>
          </div>

          {/* Official Verification Button */}
          <button 
            onClick={() => window.open('https://www.wada-ama.org/en/prohibited-list', '_blank')}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center space-x-2 text-xs border border-slate-700 transition-all cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-emerald-400" />
            <span>VERIFY ON OFFICIAL WADA / NADA PORTAL</span>
          </button>

        </div>
      )}

    </div>
  );
};
export default ScannerView;
