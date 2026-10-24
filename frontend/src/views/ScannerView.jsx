import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../store/AppContext';
import { Camera, Upload, Search, AlertTriangle, CheckCircle2, RefreshCw, Info, ExternalLink, History, FileText, Check, Sparkles, X, ArrowLeft, Barcode } from 'lucide-react';
import apiService from '../services/api';
import Tesseract from 'tesseract.js';
import { ProgressBar } from '../components/game/ProgressBar';

export const ScannerView = () => {
  const { t, user, setCurrentView } = useApp();
  const [scanMode, setScanMode] = useState('camera'); // camera | file | barcode | manual | history
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [barcodeQuery, setBarcodeQuery] = useState('');
  const [barcodeDesc, setBarcodeDesc] = useState('');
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
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [useNativeFallback, setUseNativeFallback] = useState(false);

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

  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("getUserMedia not supported (likely missing HTTPS)");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      setUseNativeFallback(false);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err) {
      console.warn("Live camera access failed, falling back to native picker:", err);
      setUseNativeFallback(true);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageDataUrl = canvas.toDataURL('image/jpeg');
      setSelectedImage(imageDataUrl);
      stopCamera();
      runOcrExtraction(imageDataUrl);
    }
  };

  useEffect(() => {
    if (scanMode === 'camera' && !selectedImage) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [scanMode, selectedImage]);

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

  const handleImageFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size exceeds 10MB limit. Please upload a smaller photo.');
      return;
    }

    setErrorMsg('');
    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result);
      runOcrExtraction(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const runOcrExtraction = async (imageDataUrl) => {
    setIsOcrRunning(true);
    setOcrProgress(0);
    setOcrStatusText('Initializing OCR Engine...');
    setExtractedText('');
    setScanResult(null);
    setUnclearExtractionAdvice(false);

    try {
      const result = await Tesseract.recognize(
        imageDataUrl,
        'eng',
        {
          logger: (m) => {
            if (m.status === 'recognizing text') {
              setOcrProgress(Math.round(m.progress * 100));
              setOcrStatusText(`Reading packaging text: ${Math.round(m.progress * 100)}%`);
            } else if (m.status === 'loading tesseract core') {
              setOcrStatusText('Loading neural network model...');
            } else {
              setOcrStatusText('Processing image...');
            }
          }
        }
      );

      const rawText = result.data.text || '';
      const cleaned = rawText.trim();
      setExtractedText(cleaned);

      if (cleaned.length < 5) {
        setUnclearExtractionAdvice(true);
      } else {
        const queryCandidate = cleaned.split('\n')[0].slice(0, 80);
        performCheck(queryCandidate, cleaned);
      }
    } catch (err) {
      console.warn('OCR processing error:', err);
      setErrorMsg('Could not extract text from this image. Please ensure good lighting or enter the medicine name manually.');
    } finally {
      setIsOcrRunning(false);
      setOcrStatusText('');
    }
  };

  const performCheck = async (queryText, fullScannedText = '') => {
    if (!queryText.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg('');
    setScanResult(null);

    try {
      const res = await apiService.scanner.check({
        query: queryText.trim(),
        scanned_text: fullScannedText || queryText,
        source: scanMode,
        sport: user?.sport || 'General Athletics'
      });

      if (res && res.success) {
        setScanResult(res);
      } else {
        setErrorMsg(res?.message || 'Verification could not find match.');
      }
    } catch (err) {
      console.warn('Scan check API error:', err);
      setErrorMsg(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    if (!manualQuery.trim()) return;
    performCheck(manualQuery.trim());
  };

  const handleBarcodeSubmit = async (e) => {
    e.preventDefault();
    if (!barcodeQuery.trim()) return;
    setIsAnalyzing(true);
    setErrorMsg('');
    setScanResult(null);

    try {
      const res = await apiService.scanner.checkBarcode({
        barcode: barcodeQuery.trim(),
        description: barcodeDesc.trim(),
        sport: user?.sport || 'General Athletics'
      });

      if (res && res.success) {
        setScanResult({
          ...res,
          is_prohibited: res.risk_category === 'Potentially Prohibited',
          matched_name: res.detected_medicine_name
        });
      } else {
        setErrorMsg(res?.message || 'Verification could not find match.');
      }
    } catch (err) {
      console.warn('Barcode check API error:', err);
      setErrorMsg(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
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
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center space-x-1.5 text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-pc-cream border-2 border-pc-orange text-pc-orange flex items-center justify-center shadow-xs">
            <Camera className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-black text-pc-brown font-outfit m-0">
                {t('scanner.title', 'Medicine & Supplement Scanner')}
              </h2>
            </div>
            <p className="text-xs text-pc-brown-soft mt-0.5 m-0">
              {t('scanner.subtitle', 'Scan medicine boxes, supplement labels, or search ingredients')}
            </p>
          </div>
        </div>
      </div>

      {/* Mode Switcher Buttons */}
      <div className="grid grid-cols-5 gap-2">
        {[
          { id: 'camera', icon: Camera, label: 'Camera' },
          { id: 'file', icon: Upload, label: 'Upload' },
          { id: 'barcode', icon: Barcode, label: 'Barcode' },
          { id: 'manual', icon: Search, label: 'Search' },
          { id: 'history', icon: History, label: 'History' },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = scanMode === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { setScanMode(tab.id); setScanResult(null); if (tab.id === 'history') fetchHistory(); }}
              className={`py-3 rounded-2xl text-xs font-black font-outfit uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all border-2 cursor-pointer ${
                isActive 
                  ? 'bg-pc-orange text-white border-pc-orange shadow-soft' 
                  : 'bg-white text-pc-brown-soft border-pc-cream hover:border-pc-orange/50 hover:text-pc-brown'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="bg-red-50 border-2 border-red-300 text-red-900 px-4 py-3 rounded-2xl text-xs flex items-center justify-between font-medium">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-red-700 hover:text-red-900 font-bold">✕</button>
        </div>
      )}

      {/* CAMERA CAPTURE MODE */}
      {scanMode === 'camera' && (
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-6">
          <canvas ref={canvasRef} className="hidden" />
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            onChange={handleImageFileSelect}
            className="hidden"
          />

          {/* Viewfinder */}
          <div 
            onClick={() => useNativeFallback && !isOcrRunning && cameraInputRef.current?.click()}
            className={`relative w-full aspect-video ${useNativeFallback ? 'bg-pc-cream/20 cursor-pointer border-dashed hover:border-pc-orange' : 'bg-black'} rounded-2xl border-2 border-pc-orange/50 flex flex-col items-center justify-center overflow-hidden transition-colors`}
          >
            {selectedImage ? (
              <img 
                src={selectedImage} 
                alt="Captured label" 
                className="w-full h-full object-contain bg-white"
              />
            ) : useNativeFallback ? (
              <div className="relative z-10 space-y-3 p-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-pc-cream border border-pc-orange flex items-center justify-center text-pc-orange mx-auto group-hover:scale-110 transition-transform shadow-xs">
                  <Camera className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-black font-outfit text-pc-brown m-0">Tap to Open Camera / Take Photo</h3>
                  <p className="text-xs text-pc-brown-soft mt-1 m-0">Point your phone camera directly at the ingredient label</p>
                </div>
              </div>
            ) : (
              <video 
                ref={videoRef}
                autoPlay 
                playsInline
                className="w-full h-full object-cover"
              />
            )}

            {/* Corner Viewfinder Indicators */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-pc-orange" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-pc-orange" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-pc-orange" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-pc-orange" />
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <button
              onClick={() => {
                if (selectedImage) {
                  resetSelection();
                  startCamera();
                } else if (useNativeFallback) {
                  cameraInputRef.current?.click();
                } else {
                  capturePhoto();
                }
              }}
              disabled={isOcrRunning}
              className="bg-pc-orange hover:bg-pc-orange-dark disabled:opacity-50 text-white font-black font-outfit px-5 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center space-x-2 shadow-soft cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>{selectedImage ? 'Take Another Photo' : (useNativeFallback ? 'Open Phone Camera' : 'Capture Medicine Label')}</span>
            </button>

            {selectedImage && (
              <button
                onClick={() => { resetSelection(); startCamera(); }}
                className="text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-brown px-3 py-2"
              >
                Clear Image
              </button>
            )}
          </div>
        </div>
      )}

      {/* UPLOAD MODE */}
      {scanMode === 'file' && (
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-6">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageFileSelect}
            className="hidden"
          />

          <div 
            onClick={() => !isOcrRunning && fileInputRef.current?.click()}
            className="relative w-full aspect-video bg-pc-cream/20 rounded-2xl border-2 border-dashed border-pc-orange/50 flex flex-col items-center justify-center overflow-hidden group cursor-pointer hover:border-pc-orange transition-colors"
          >
            {selectedImage ? (
              <img src={selectedImage} alt="Uploaded packaging" className="w-full h-full object-contain" />
            ) : (
              <div className="space-y-3 p-4 text-center">
                <div className="w-14 h-14 rounded-2xl bg-pc-cream border border-pc-orange flex items-center justify-center text-pc-orange mx-auto group-hover:scale-110 transition-transform shadow-xs">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-base font-black font-outfit text-pc-brown m-0">Click to Upload Label Photo</h3>
                  <p className="text-xs text-pc-brown-soft mt-1 m-0">Select packaging photo from your device library</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isOcrRunning}
              className="bg-pc-orange hover:bg-pc-orange-dark disabled:opacity-50 text-white font-black font-outfit px-5 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center space-x-2 shadow-soft cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{selectedImage ? 'Upload Different Image' : 'Select Packaging File'}</span>
            </button>

            {selectedImage && (
              <button
                onClick={resetSelection}
                className="text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-brown px-3 py-2"
              >
                Clear Image
              </button>
            )}
          </div>
        </div>
      )}

      {/* OCR Progress Indicator */}
      {isOcrRunning && (
        <div className="bg-white border-2 border-pc-cream p-5 rounded-3xl shadow-soft space-y-3 animate-fade-in">
          <div className="flex items-center justify-between text-xs font-outfit">
            <span className="font-bold text-pc-brown flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 animate-spin text-pc-orange" />
              <span>{ocrStatusText || 'Extracting label text...'}</span>
            </span>
            <span className="font-black text-pc-orange">{ocrProgress}%</span>
          </div>
          <ProgressBar progress={ocrProgress} color="orange" height="sm" />
        </div>
      )}

      {/* MANUAL SEARCH MODE */}
      {scanMode === 'manual' && (
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-6">
          <form onSubmit={handleManualSearch} className="space-y-4">
            <div>
              <label className="block text-xs font-black font-outfit uppercase tracking-wider text-pc-brown mb-1.5">
                {t('scanner.search_placeholder', 'Search by medicine or ingredient')}
              </label>
              <div className="relative">
                <Search className="w-5 h-5 text-pc-brown-soft absolute left-4 top-3.5" />
                <input
                  type="text"
                  value={manualQuery}
                  onChange={(e) => setManualQuery(e.target.value)}
                  placeholder="e.g. Coldact, Pseudoephedrine, Asthalin, Paracetamol..."
                  className="w-full bg-pc-off-white border-2 border-pc-cream rounded-2xl pl-12 pr-4 py-3 text-sm text-pc-brown placeholder-gray-400 focus:outline-none focus:border-pc-orange font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || !manualQuery.trim()}
              className="w-full bg-pc-orange hover:bg-pc-orange-dark disabled:opacity-50 text-white font-black font-outfit py-3.5 rounded-2xl text-xs sm:text-sm uppercase tracking-wider shadow-soft transition-all cursor-pointer flex items-center justify-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Checking WADA Database...</span>
                </>
              ) : (
                <span>Check Anti-Doping Status</span>
              )}
            </button>
          </form>

          {/* Quick Demo Scenarios */}
          <div className="pt-2 border-t border-pc-cream space-y-2">
            <span className="text-[11px] font-bold font-outfit uppercase tracking-wider text-pc-brown-soft block">
              Quick Test Medicines:
            </span>
            <div className="flex flex-wrap gap-2">
              {sampleScanScenarios.map((sc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setManualQuery(sc.query); performCheck(sc.query, sc.ingredients); }}
                  className="bg-pc-cream/60 hover:bg-pc-cream border border-[#e3d1b8] text-pc-brown font-bold text-xs px-3 py-1.5 rounded-xl transition-colors font-outfit"
                >
                  {sc.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BARCODE MODE */}
      {scanMode === 'barcode' && (
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-6">
          <form onSubmit={handleBarcodeSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-black font-outfit uppercase tracking-wider text-pc-brown mb-1.5">
                Barcode Data
              </label>
              <div className="relative">
                <Barcode className="w-5 h-5 text-pc-brown-soft absolute left-4 top-3.5" />
                <input
                  type="text"
                  value={barcodeQuery}
                  onChange={(e) => setBarcodeQuery(e.target.value)}
                  placeholder="Scan or enter barcode (e.g. 123456789)"
                  className="w-full bg-pc-off-white border-2 border-pc-cream rounded-2xl pl-12 pr-4 py-3 text-sm text-pc-brown placeholder-gray-400 focus:outline-none focus:border-pc-orange font-medium"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-black font-outfit uppercase tracking-wider text-pc-brown mb-1.5">
                Description (Optional)
              </label>
              <div className="relative">
                <FileText className="w-5 h-5 text-pc-brown-soft absolute left-4 top-3.5" />
                <input
                  type="text"
                  value={barcodeDesc}
                  onChange={(e) => setBarcodeDesc(e.target.value)}
                  placeholder="e.g. Cough Syrup"
                  className="w-full bg-pc-off-white border-2 border-pc-cream rounded-2xl pl-12 pr-4 py-3 text-sm text-pc-brown placeholder-gray-400 focus:outline-none focus:border-pc-orange font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isAnalyzing || !barcodeQuery.trim()}
              className="w-full bg-pc-orange hover:bg-pc-orange-dark disabled:opacity-50 text-white font-black font-outfit py-3.5 rounded-2xl text-xs sm:text-sm uppercase tracking-wider shadow-soft transition-all cursor-pointer flex items-center justify-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <span>Check Barcode</span>
              )}
            </button>
          </form>
        </div>
      )}

      {/* VERIFICATION RESULT CARD */}
      {scanResult && (
        <div className={`p-6 sm:p-8 rounded-3xl border-2 shadow-soft space-y-5 animate-fade-in ${
          scanResult.is_prohibited
            ? 'bg-red-50/70 border-red-300'
            : 'bg-green-50/70 border-green-300'
        }`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-sm ${
                scanResult.is_prohibited ? 'bg-red-600' : 'bg-green-600'
              }`}>
                {scanResult.is_prohibited ? '⚠️' : '✓'}
              </div>
              <div>
                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full font-outfit ${
                  scanResult.is_prohibited ? 'bg-red-200 text-red-900' : 'bg-green-200 text-green-900'
                }`}>
                  {scanResult.is_prohibited ? 'PROHIBITED SUBSTANCE DETECTED' : 'PERMITTED IN COMPETITION'}
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-outfit text-pc-brown mt-1 m-0">
                  {scanResult.matched_name || 
                   scanResult.detected_medicine_name?.length > 30 ? "Scanned Label (Unrecognized)" : scanResult.detected_medicine_name || 
                   scanResult.query_text?.length > 30 ? "Scanned Label" : scanResult.query_text ||
                   "Unknown Item"}
                </h3>
              </div>
            </div>
          </div>

          <div className="bg-white/80 border border-pc-cream p-4 rounded-2xl space-y-3 text-xs text-pc-brown">
            <div>
              <strong className="font-outfit uppercase text-[10px] text-pc-brown-soft block">Classification & WADA Code:</strong>
              <p className="m-0 font-semibold">{scanResult.category || 'Standard Pharmaceutical'} {scanResult.wada_code ? `(${scanResult.wada_code})` : ''}</p>
            </div>
            <div>
              <strong className="font-outfit uppercase text-[10px] text-pc-brown-soft block">Description:</strong>
              <p className="m-0 leading-relaxed">{scanResult.detailed_description || scanResult.reason || scanResult.description || 'Verified against current WADA/NADA 2026 regulations.'}</p>
            </div>
            {scanResult.suggestion && (
              <div>
                <strong className="font-outfit uppercase text-[10px] text-pc-brown-soft block">Suggestion for {scanResult.sport_context}:</strong>
                <p className="m-0 leading-relaxed text-pc-orange font-medium">{scanResult.suggestion}</p>
              </div>
            )}
            {scanResult.intake_level && (
              <div>
                <strong className="font-outfit uppercase text-[10px] text-pc-brown-soft block">Recommended Intake Level:</strong>
                <p className="m-0 leading-relaxed">{scanResult.intake_level}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] text-pc-brown-soft font-outfit border-t border-pc-cream/60 pt-3">
            <span>Official 2026 NADA / WADA Index</span>
            <button
              onClick={() => setScanResult(null)}
              className="font-bold text-pc-orange hover:underline uppercase"
            >
              Check Another Item
            </button>
          </div>
        </div>
      )}

      {/* SCAN HISTORY MODE */}
      {scanMode === 'history' && (
        <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft space-y-4">
          <h3 className="text-base font-black font-outfit text-pc-brown m-0 uppercase tracking-wide">
            Recent Scans & Searches
          </h3>

          {scanHistory.length === 0 ? (
            <p className="text-xs text-pc-brown-soft">No scan records saved on this device yet.</p>
          ) : (
            <div className="divide-y divide-pc-cream">
              {scanHistory.map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold font-outfit text-pc-brown">{item.query}</div>
                    <div className="text-[10px] text-pc-brown-soft">{item.category || 'Medicine'}</div>
                  </div>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full font-outfit ${
                    item.is_prohibited ? 'bg-red-100 text-red-900' : 'bg-green-100 text-green-900'
                  }`}>
                    {item.is_prohibited ? 'Prohibited' : 'Permitted'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};

export default ScannerView;
