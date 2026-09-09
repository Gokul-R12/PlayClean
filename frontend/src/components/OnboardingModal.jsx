import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { Shield, Sparkles, BookOpen, Camera, Award, ChevronRight, Check, X } from 'lucide-react';

export const OnboardingModal = () => {
  const { showOnboarding, setShowOnboarding, user, setUser, changeLanguage } = useApp();
  const [step, setStep] = useState(1);
  const [selectedSport, setSelectedSport] = useState('Athletics');
  const [selectedLevel, setSelectedLevel] = useState('State');
  const [selectedLang, setSelectedLang] = useState('en');

  if (!showOnboarding || !user?.isLoggedIn || user?.role !== 'athlete') return null;

  const handleDismiss = () => {
    localStorage.setItem('playclean_onboarded', 'true');
    setShowOnboarding(false);
  };

  const slides = [
    {
      title: "Train Hard. Stay Clean.",
      subtitle: "Welcome to PlayClean, the AI-powered gamified anti-doping awareness platform for athletes.",
      icon: Shield,
      color: "from-emerald-500 to-teal-700"
    },
    {
      title: "Anti-Doping Rules Simplified",
      subtitle: "Understanding WADA & NADA regulations shouldn't be overwhelming or confusing.",
      icon: BookOpen,
      color: "from-blue-500 to-indigo-700"
    },
    {
      title: "Learn Through Interactive Challenges",
      subtitle: "Earn XP, unlock achievement badges, maintain streaks, and climb clean sport leaderboards.",
      icon: Award,
      color: "from-amber-500 to-orange-700"
    },
    {
      title: "Scan Medicines & Supplements",
      subtitle: "Use camera OCR to check over-the-counter medicines and ingredients against prohibited lists.",
      icon: Camera,
      color: "from-purple-500 to-pink-700"
    },
    {
      title: "AI Sport Personalization",
      subtitle: "Get daily quests and scenario simulations tailored specifically to your sport discipline.",
      icon: Sparkles,
      color: "from-emerald-400 to-cyan-600"
    }
  ];

  const handleFinishOnboarding = () => {
    setUser(prev => ({
      ...prev,
      sport: selectedSport,
      athlete_level: selectedLevel
    }));
    changeLanguage(selectedLang);
    localStorage.setItem('playclean_onboarded', 'true');
    setShowOnboarding(false);
  };

  const sportsList = ['Athletics', 'Weightlifting', 'Football', 'Cricket', 'Swimming', 'Boxing', 'Wrestling', 'Cycling', 'Badminton', 'Basketball'];
  const levelsList = ['Beginner', 'School', 'District', 'State', 'National', 'International'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Dismiss / Skip Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition-colors z-10 text-xs font-bold flex items-center space-x-1 cursor-pointer"
          title="Skip Onboarding"
        >
          <span>Skip</span>
          <X className="w-3.5 h-3.5" />
        </button>

        {step <= 5 ? (
          /* Slide View */
          <div className="text-center py-4">
            <div className={`w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br ${slides[step - 1].color} flex items-center justify-center shadow-xl mb-6 scale-100 transition-all`}>
              {React.createElement(slides[step - 1].icon, { className: "w-10 h-10 text-white stroke-[2.5]" })}
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 tracking-tight font-outfit">
              {slides[step - 1].title}
            </h2>
            <p className="text-sm text-slate-300 mb-8 leading-relaxed">
              {slides[step - 1].subtitle}
            </p>

            {/* Slide Dots */}
            <div className="flex justify-center space-x-2 mb-8">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx + 1 === step ? 'w-8 bg-emerald-400' : 'w-2 bg-slate-700'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={() => setStep(step + 1)}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-2xl flex items-center justify-center space-x-2 text-base transition-all shadow-lg shadow-emerald-500/25"
            >
              <span>{step === 5 ? "GET STARTED" : "NEXT"}</span>
              <ChevronRight className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        ) : (
          /* Profile Wizard Step */
          <div>
            <div className="text-center mb-6">
              <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-800/60">
                Setup Athlete Profile
              </span>
              <h3 className="text-2xl font-bold text-white mt-2 font-outfit">Personalize Your Path</h3>
            </div>

            <div className="space-y-5 mb-8">
              {/* Select Sport */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Select Your Sport</label>
                <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                  {sportsList.map(s => (
                    <button
                      key={s}
                      onClick={() => setSelectedSport(s)}
                      className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-between border transition-all ${
                        selectedSport === s ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500 font-bold' : 'bg-slate-800/50 text-slate-300 border-slate-700/50 hover:bg-slate-800'
                      }`}
                    >
                      <span>{s}</span>
                      {selectedSport === s && <Check className="w-4 h-4 text-emerald-400" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Level */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Competitive Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {levelsList.map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => setSelectedLevel(lvl)}
                      className={`p-2 rounded-xl text-xs font-semibold text-center border transition-all ${
                        selectedLevel === lvl ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500 font-bold' : 'bg-slate-800/50 text-slate-300 border-slate-700/50 hover:bg-slate-800'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Preferred Language */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Preferred Language</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'ta', label: 'தமிழ்' },
                    { code: 'hi', label: 'हिन्दी' },
                    { code: 'ml', label: 'മലയാളം' }
                  ].map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => setSelectedLang(lang.code)}
                      className={`p-2 rounded-xl text-xs font-bold text-center border transition-all ${
                        selectedLang === lang.code ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800/50 text-slate-300 border-slate-700/50 hover:bg-slate-800'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleFinishOnboarding}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-2xl text-base shadow-lg shadow-emerald-500/25 transition-all"
            >
              COMPLETE SETUP & EXPLORE
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
