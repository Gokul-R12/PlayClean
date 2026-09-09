import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../store/AppContext';
import { Camera, Upload, Search, AlertTriangle, CheckCircle2, RefreshCw, Info, ExternalLink, History, FileText, Check, Sparkles, X } from 'lucide-react';
import apiService from '../services/api';
import Tesseract from 'tesseract.js';

export const ScannerView = () => {
  const { t, user } = useApp();
  const [scanMode, setScanMode] = useState('camera'); // camera | file | manual | history
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  // OCR Specific State
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageFileName, setImageFileName] = useState('');
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatusText, setOcrStatusText] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [unclearExtractionAdvice, setUnclearExtractionAdvice] = useState(false);

  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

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

  // Clean up object URL when component unmounts or image changes
  useEffect(() => {
    return () => {
      if (selectedImage && selectedImage.startsWith('blob:')) {
        URL.revokeObjectURL(selectedImage);
      }
    };
  }, [selectedImage]);

  // Handle Real Image Selection and Validate
  const handleImageFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setScanResult(null);

    // 1. File Type Validation
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Invalid file format. Please upload an image (JPEG, PNG, WebP).');
      return;
    }

    // 2. File Size Guard (Max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setErrorMsg('Image size exceeds 10MB limit. Please choose a smaller image.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setSelectedImage(objectUrl);
    setImageFileName(file.name);
    setExtractedText('');
    setUnclearExtractionAdvice(false);

    // 3. Run Real Tesseract OCR
    await runOcr(file);
  };

  const runOcr = async (imageSource) => {
    setIsOcrRunning(true);
    setOcrProgress(5);
    setOcrStatusText('Initializing OCR Engine...');
    setUnclearExtractionAdvice(false);

    try {
      const result = await Tesseract.recognize(imageSource, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            const p = Math.round((m.progress || 0) * 100);
            setOcrProgress(p);
            setOcrStatusText(`Reading text from label: ${p}%`);
          } else if (m.status === 'loading tesseract core') {
            setOcrProgress(15);
            setOcrStatusText('Loading neural OCR core...');
          } else if (m.status === 'initializing tesseract') {
            setOcrProgress(30);
            setOcrStatusText('Initializing language models...');
          } else if (m.status === 'initialized tesseract') {
            setOcrProgress(40);
            setOcrStatusText('Analyzing image segments...');
          }
        }
      });

      const text = (result?.data?.text || '').trim();
      setExtractedText(text);

      if (text.length < 3) {
        setUnclearExtractionAdvice(true);
      }
    } catch (err) {
      console.error('Tesseract OCR error:', err);
      setErrorMsg('OCR could not read the image clearly. You can still type the ingredient or product name below.');
      setUnclearExtractionAdvice(true);
    } finally {
      setIsOcrRunning(false);
      setOcrProgress(100);
    }
  };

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

  const handleVerifyExtractedText = () => {
    if (!extractedText.trim()) {
      setErrorMsg('Please extract text from an image or enter text before checking.');
      return;
    }
    // Take first line or first 50 chars as query name, whole text as scanned_text
    const firstLine = extractedText.split('\n').map(s => s.trim()).filter(Boolean)[0] || extractedText.trim();
    performCheck(firstLine.slice(0, 80), extractedText);
  };

  const handleSimulateScan = (scenario) => {
    setExtractedText(scenario.ingredients);
    performCheck(scenario.query, `${scenario.name}: ${scenario.ingredients}`);
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    performCheck(manualQuery.trim());
  };

  const resetSelection = () => {
    setSelectedImage(null);
    setImageFileName('');
    setExtractedText('');
    setScanResult(null);
    setErrorMsg('');
    setUnclearExtractionAdvice(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-5 rounded-3xl shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Camera className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-extrabold text-white font-outfit">{t('scanner.title')}</h2>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
                Tesseract OCR
              </span>
            </div>
            <p className="text-xs text-slate-400">Photograph medicine boxes, upload supplement labels, or search ingredients</p>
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
          <span className="hidden sm:inline">Camera Capture</span>
          <span className="sm:hidden">Camera</span>
        </button>

        <button
          onClick={() => { setScanMode('file'); setScanResult(null); }}
          className={`py-3 rounded-2xl text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all border cursor-pointer ${
            scanMode === 'file' ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg' : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">Upload Image</span>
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
        <div className="bg-rose-950/80 border border-rose-800 text-rose-300 px-4 py-3 rounded-2xl text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-rose-400 hover:text-white">✕</button>
        </div>
      )}

      {/* CAMERA CAPTURE MODE */}
      {scanMode === 'camera' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            onChange={handleImageFileSelect}
            className="hidden"
          />

          {/* Viewfinder / Capture trigger */}
          <div 
            onClick={() => !isOcrRunning && cameraInputRef.current?.click()}
            className="relative w-full aspect-video sm:aspect-[16/9] bg-slate-950 rounded-2xl border-2 border-dashed border-emerald-500/50 flex flex-col items-center justify-center overflow-hidden group cursor-pointer hover:border-emerald-400 transition-colors"
          >
            {selectedImage ? (
              <img 
                src={selectedImage} 
                alt="Captured label" 
                className="w-full h-full object-contain bg-slate-950"
              />
            ) : (
              <div className="relative z-10 space-y-3 p-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto group-hover:scale-110 transition-transform">
                  <Camera className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Tap to Open Camera / Take Photo</h3>
                  <p className="text-xs text-slate-400 mt-1">Point your phone camera directly at the ingredient label</p>
                </div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                  Accepts JPG, PNG (Max 10MB)
                </span>
              </div>
            )}

            {/* Corner Viewfinder Indicators */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-emerald-400" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-emerald-400" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-emerald-400" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-emerald-400" />
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <button
              onClick={() => cameraInputRef.current?.click()}
              disabled={isOcrRunning}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{selectedImage ? 'Take Another Photo' : 'Capture Medicine Label'}</span>
            </button>

            {selectedImage && (
              <button
                onClick={resetSelection}
                className="text-xs text-slate-400 hover:text-white px-3 py-2 rounded-xl bg-slate-800 flex items-center space-x-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Image</span>
              </button>
            )}
          </div>

          {/* Quick Demo Scan Buttons */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">Or test with verified sample medicines:</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {sampleScanScenarios.map((sc, i) => (
                <button
                  key={i}
                  disabled={isAnalyzing || isOcrRunning}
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

      {/* FILE UPLOAD MODE */}
      {scanMode === 'file' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageFileSelect}
            className="hidden"
          />

          <div 
            onClick={() => !isOcrRunning && fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-3xl p-8 text-center cursor-pointer transition-colors bg-slate-950/40"
          >
            {selectedImage ? (
              <div className="space-y-3">
                <img 
                  src={selectedImage} 
                  alt="Selected label" 
                  className="max-h-60 mx-auto rounded-xl object-contain shadow-lg"
                />
                <p className="text-xs text-emerald-400 font-bold">{imageFileName}</p>
                <p className="text-[11px] text-slate-400">Click to choose a different image file</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Upload Medicine or Supplement Image</h3>
                  <p className="text-xs text-slate-400 mt-1">Select an image containing the ingredient label (JPG, PNG, WebP up to 10MB)</p>
                </div>
                <button 
                  type="button"
                  className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Browse Files
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* OCR PROGRESS INDICATOR */}
      {isOcrRunning && (
        <div className="bg-slate-900 border border-emerald-500/40 p-5 rounded-3xl shadow-xl space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="text-xs font-extrabold text-white uppercase tracking-wider">{ocrStatusText}</span>
            </div>
            <span className="text-xs font-black text-emerald-400 font-mono">{ocrProgress}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${ocrProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* EDITABLE EXTRACTED TEXTAREA & VERIFY ACTION */}
      {(extractedText !== '' || unclearExtractionAdvice) && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                OCR Extracted Text (Editable)
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Review & refine before checking</span>
          </div>

          {unclearExtractionAdvice && (
            <div className="bg-amber-950/40 border border-amber-800/60 p-3.5 rounded-2xl text-amber-300 text-xs flex items-start space-x-2">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Label text could not be clearly extracted. Please ensure the label is well-lit and in focus, or manually type the brand or active ingredient name in the box below.
              </span>
            </div>
          )}

          <textarea
            rows={4}
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            placeholder="Type or edit extracted ingredients here (e.g. Pseudoephedrine, Salbutamol)..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs font-mono text-slate-200 focus:outline-none focus:border-emerald-500 leading-relaxed"
          />

          <div className="flex justify-end space-x-2">
            <button
              onClick={handleVerifyExtractedText}
              disabled={isAnalyzing || !extractedText.trim()}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black px-6 py-2.5 rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Checking WADA Database...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Check Against Prohibited List</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* MANUAL SEARCH MODE */}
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

      {/* HISTORY MODE */}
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
              <p className="leading-relaxed">
                {scanResult.disclaimer || 'Disclaimer: This tool is for educational anti-doping guidance only. It does not replace medical advice, physician consultation, or official WADA/NADA testing authority approval. Athletes are strictly liable for any substance found in their biological specimen.'}
              </p>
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

