import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight, Eye, RefreshCw, AlertCircle } from 'lucide-react';

export function MedicineCheckActivity({
  data,
  activity,
  onAnswer,
  isAnswered = false
}) {
  const rawData = data || activity || null;

  // Defensive validation: Graceful fallback if data is missing
  if (!rawData) {
    return (
      <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-8 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
        <h4 className="text-base font-black text-amber-900 font-outfit">
          This challenge is temporarily unavailable.
        </h4>
        <p className="text-xs text-amber-800 max-w-sm mx-auto">
          Required medicine investigation data could not be loaded. Please return to the journey map.
        </p>
        <button
          onClick={() => window.history.back()}
          className="px-5 py-2.5 bg-pc-orange hover:bg-pc-orange-dark text-white rounded-2xl text-xs font-black font-outfit uppercase tracking-wider transition-all cursor-pointer shadow-soft"
        >
          Back to Journey
        </button>
      </div>
    );
  }

  // Canonical Data Contract Extraction & Normalization
  const medicineObj = rawData.medicine || {};
  const medicineName = medicineObj.medicineName || rawData.medicineName || 'SinusRelief Cold & Flu Max Relief';
  const packagingDetail = medicineObj.packagingDetail || '10 Capsules • Night/Day Relief';
  const scenario = rawData.scenarioPrompt || rawData.scenario || 'You have a competition tomorrow and develop severe sinus congestion tonight. Scan and inspect the medicine in your kit before taking it.';
  const explanation = rawData.explanation || 'Pseudoephedrine is an S6 stimulant prohibited in-competition with urinary threshold 150 µg/mL. Taking it before competition will trigger an Adverse Analytical Finding.';

  // Normalize ingredients
  const rawIngredients = medicineObj.activeIngredients || rawData.ingredients || [
    { name: 'Acetaminophen (Paracetamol)', amount: '500 mg', status: 'CLEAN', wadaClass: 'Permitted Analgesic', isProhibited: false },
    { name: 'Pseudoephedrine Hydrochloride', amount: '60 mg', status: 'PROHIBITED', wadaClass: 'S6 Stimulant (Banned In-Competition)', isProhibited: true },
    { name: 'Dextromethorphan HBr', amount: '15 mg', status: 'CLEAN', wadaClass: 'Permitted Cough Suppressant', isProhibited: false }
  ];

  const ingredients = rawIngredients.map(ing => {
    const isProhibited = Boolean(
      ing.isProhibited || 
      ing.status?.toLowerCase() === 'prohibited' || 
      ing.status === 'requires-checking'
    );
    return {
      name: ing.name,
      amount: ing.amount || '',
      status: isProhibited ? 'PROHIBITED' : 'CLEAN',
      wadaClass: ing.wadaClass || ing.category || (isProhibited ? 'S6 Prohibited Stimulant' : 'Permitted'),
      isProhibited,
      reason: ing.reason || ing.detail || ''
    };
  });

  // Normalize decisions
  const rawDecisions = rawData.decisions || rawData.options || [
    {
      id: 'dec-1',
      title: 'Take 2 Capsules Now',
      desc: 'Take it tonight to sleep well and hope it clears your body before the event.',
      isCorrect: false,
      consequence: 'Doping Positive! Pseudoephedrine has an in-competition threshold. You test positive next morning!'
    },
    {
      id: 'dec-2',
      title: 'Withhold & Consult Team Doctor',
      desc: 'Do not consume Pseudoephedrine. Consult team physician for a permitted saline or paracetamol alternative.',
      isCorrect: true,
      consequence: 'Safe & Clean! You avoided an in-competition violation and received compliant treatment from medical staff.'
    }
  ];

  const decisions = rawDecisions.map((dec, idx) => ({
    id: dec.id || `dec-${idx}`,
    title: dec.title || (dec.isCorrect ? 'Withhold & Consult Team Doctor' : 'Take Medication Now'),
    desc: dec.desc || dec.text || '',
    isCorrect: Boolean(dec.isCorrect),
    consequence: dec.consequence || dec.feedback || explanation
  }));

  const [step, setStep] = useState(1); // 1: Scenario & Box, 2: Scanning, 3: Ingredients & Decision
  const [isScanning, setIsScanning] = useState(false);
  const [selectedDecisionId, setSelectedDecisionId] = useState(null);

  const startScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setStep(3);
    }, 1100);
  };

  const handleDecision = (decision) => {
    if (isAnswered) return;
    setSelectedDecisionId(decision.id);
    onAnswer({
      isCorrect: decision.isCorrect,
      selectedDecision: decision.id,
      consequence: decision.consequence,
      explanation: decision.consequence || explanation
    });
  };

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div className="text-center space-y-1">
        <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
          Investigation Scenario
        </span>
        <h3 className="text-lg font-black text-pc-brown font-outfit m-0">
          The Medicine Check: Scan, Analyze, Decide
        </h3>
        <p className="text-xs text-pc-brown-soft max-w-md mx-auto leading-relaxed">
          {scenario}
        </p>
      </div>

      {/* Medicine Box Visual & OCR Scanner */}
      <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 shadow-soft relative overflow-hidden">
        {/* Scanning Beam Animation */}
        <AnimatePresence>
          {isScanning && (
            <motion.div
              initial={{ top: '0%' }}
              animate={{ top: '100%' }}
              transition={{ repeat: 3, duration: 0.8, ease: 'linear' }}
              className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-pc-orange to-transparent shadow-[0_0_15px_#D66F1F] z-20 pointer-events-none"
            />
          )}
        </AnimatePresence>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Medicine Package Visual */}
          <div className="w-28 h-36 rounded-2xl bg-gradient-to-br from-pc-cream to-white border-2 border-pc-orange flex flex-col justify-between p-3 shrink-0 shadow-xs text-left relative">
            <div className="space-y-1">
              <span className="text-[9px] font-black text-pc-orange uppercase tracking-wider block">OTC RELIEF</span>
              <p className="text-xs font-black text-pc-brown leading-tight font-outfit">{medicineName}</p>
            </div>
            <div className="text-[9px] text-pc-brown-soft font-mono">{packagingDetail}</div>
          </div>

          {/* Scenario & Scan Action or Detected Ingredients */}
          <div className="flex-1 space-y-3 text-left w-full">
            {step < 3 ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-black font-outfit text-pc-brown">Travel Medicine Verification</h4>
                  <p className="text-xs text-pc-brown-soft mt-1 leading-relaxed">
                    Under WADA regulations, you are strictly liable. Use the OCR ingredient scanner to check the active compounds before swallowing any medication.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isScanning}
                  onClick={startScan}
                  className="bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit px-5 py-3 rounded-2xl text-xs flex items-center gap-2 shadow-soft transition-all cursor-pointer uppercase tracking-wider active:scale-95"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Analyzing Active Compounds...</span>
                    </>
                  ) : (
                    <>
                      <Scan className="w-4 h-4" />
                      <span>Scan & Inspect Ingredients</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-3 animate-in fade-in duration-300">
                <span className="text-[10px] font-black font-outfit uppercase tracking-widest text-pc-orange block">
                  OCR Detected {ingredients.length} Active Compounds:
                </span>

                <div className="space-y-2">
                  {ingredients.map((ing, idx) => (
                    <div 
                      key={idx}
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                        ing.isProhibited 
                          ? 'bg-rose-50 border-rose-300 text-rose-950 font-bold' 
                          : 'bg-pc-off-white border-pc-cream text-pc-brown font-medium'
                      }`}
                    >
                      <div>
                        <span className="font-outfit">{ing.name}</span>
                        {ing.amount && (
                          <span className="text-[10px] text-pc-brown-soft ml-1 font-mono">({ing.amount})</span>
                        )}
                        <span className="block text-[10px] text-pc-brown-soft font-normal mt-0.5">
                          {ing.wadaClass}
                        </span>
                      </div>
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border shrink-0 ${
                        ing.isProhibited 
                          ? 'bg-rose-200 text-rose-900 border-rose-400' 
                          : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      }`}>
                        {ing.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Decision Phase */}
      {step === 3 && (
        <div className="space-y-3 text-left animate-in fade-in slide-in-from-bottom-2 duration-300">
          <span className="text-xs font-black font-outfit uppercase tracking-wider text-pc-brown block text-center">
            What is your decision before tomorrow's competition?
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {decisions.map(dec => {
              const isSelected = selectedDecisionId === dec.id;
              return (
                <button
                  key={dec.id}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleDecision(dec)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer text-xs font-outfit ${
                    isSelected
                      ? dec.isCorrect
                        ? 'bg-green-50 border-green-500 text-green-900 font-bold shadow-soft'
                        : 'bg-rose-50 border-rose-500 text-rose-900 font-bold shadow-soft'
                      : 'bg-white border-pc-cream hover:border-pc-orange text-pc-brown shadow-xs'
                  }`}
                >
                  <span className={`font-black block text-sm mb-1 ${
                    dec.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                  }`}>
                    {dec.title}
                  </span>
                  <span className="text-pc-brown-soft text-[11px] leading-relaxed block">
                    {dec.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default MedicineCheckActivity;
