import React from 'react';
import { useApp } from '../store/AppContext';
import { LanguageSelector } from '../components/ui/LanguageSelector';
import { Shield, ArrowRight, Sparkles, BookOpen, ScanLine, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

export const LandingPageView = () => {
  const { setCurrentView, t } = useApp();

  return (
    <div className="min-h-screen bg-pc-off-white text-pc-brown flex flex-col justify-between selection:bg-pc-orange selection:text-white font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-pc-cream px-4 sm:px-8 py-3">
        <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2.5 cursor-pointer" 
            onClick={() => setCurrentView('landing')}
          >
            <div className="w-8 h-8 rounded-xl bg-pc-orange flex items-center justify-center text-white shadow-sm">
              <span className="text-lg" role="img" aria-label="PlayClean Tiger">🐯</span>
            </div>
            <span className="font-black text-lg tracking-tight font-outfit text-pc-brown">
              PLAY<span className="text-pc-orange">CLEAN</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSelector variant="light" />
            
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange px-3 py-2 transition-colors cursor-pointer"
            >
              {t('auth.login', 'LOG IN')}
            </button>

            <button
              type="button"
              onClick={() => setCurrentView('register')}
              className="bg-pc-orange hover:bg-pc-orange-dark text-white text-xs font-black font-outfit px-4 py-2 rounded-xl uppercase tracking-wider shadow-sm transition-all transform hover:scale-[1.02] cursor-pointer"
            >
              {t('landing.playNow', 'PLAY NOW')}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 my-auto flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Headlines & Call to Action */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-pc-cream/70 border border-[#e3d1b8] px-3.5 py-1.5 rounded-pill text-xs font-bold font-outfit text-pc-orange-dark uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-pc-orange" />
              <span>{t('landing.gameTeaser', 'A game that teaches anti-doping')}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black font-outfit text-pc-brown tracking-tight leading-[1.02] uppercase m-0">
              PLAY SMART. <br />
              <span className="text-pc-orange">PLAY CLEAN.</span>
            </h1>

            <p className="text-base sm:text-lg text-pc-brown-soft max-w-xl mx-auto lg:mx-0 font-medium">
              {t('landing.heroSubtitle', 'Train hard with clean sports integrity. Test your knowledge, scan everyday supplements against WADA/NADA rules, and level up your athlete career.')}
            </p>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setCurrentView('register')}
                className="w-full sm:w-auto bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit text-sm sm:text-base px-8 py-4 rounded-2xl flex items-center justify-center space-x-2 shadow-soft transition-all transform hover:scale-105 cursor-pointer"
              >
                <span>{t('landing.startJourney', 'START YOUR JOURNEY')}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>

              <button
                type="button"
                onClick={() => setCurrentView('login')}
                className="w-full sm:w-auto bg-white hover:bg-pc-cream/50 text-pc-brown border-2 border-pc-cream font-bold font-outfit text-sm sm:text-base px-7 py-4 rounded-2xl transition-colors shadow-xs cursor-pointer"
              >
                {t('landing.login', 'ATHLETE LOGIN')}
              </button>
            </div>

            {/* Quick trust metrics */}
            <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-xs text-pc-brown-soft font-outfit">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-pc-orange" /> {t('landing.wadaReady', 'WADA/NADA 2026 Ready')}
              </span>
              <span className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-pc-orange" /> {t('landing.gamified', 'Gamified Progression')}
              </span>
            </div>
          </div>

          {/* Right Column: Game Preview Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-8 shadow-soft relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-pc-cream/40 rounded-bl-full pointer-events-none" />

              {/* Game Badge Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-pc-cream border border-pc-orange flex items-center justify-center text-2xl shadow-xs">
                    🐯
                  </div>
                  <div>
                    <div className="font-black font-outfit text-sm text-pc-brown">
                      COACH TIGER
                    </div>
                    <div className="text-[11px] font-bold text-pc-orange-dark font-outfit uppercase tracking-wider">
                      PlayClean Guide
                    </div>
                  </div>
                </div>
                <div className="bg-pc-cream px-2.5 py-1 rounded-pill text-[11px] font-black font-outfit text-pc-orange-dark">
                  🔥 3-DAY STREAK
                </div>
              </div>

              {/* Mission Card Preview */}
              <div className="bg-pc-off-white border border-pc-cream rounded-2xl p-4 mb-4 space-y-2">
                <div className="text-[10px] font-bold font-outfit text-pc-orange-dark uppercase tracking-wider">
                  TODAY'S MISSION
                </div>
                <div className="font-extrabold font-outfit text-sm text-pc-brown">
                  Inspect Everyday Pain Relievers
                </div>
                <p className="text-xs text-pc-brown-soft m-0">
                  Are your cold medicines banned in competition? Learn before you test.
                </p>
                <div className="pt-2 flex items-center justify-between text-xs">
                  <span className="font-bold text-pc-orange font-outfit">+100 XP REWARD</span>
                  <span className="font-bold text-pc-brown-soft font-outfit">3 MIN DRILL</span>
                </div>
              </div>

              {/* Feature Pills */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white border border-pc-cream rounded-xl p-2.5 text-center">
                  <ScanLine className="w-4 h-4 text-pc-orange mx-auto mb-1" />
                  <span className="text-[10px] font-bold font-outfit text-pc-brown uppercase block">Medicine OCR</span>
                </div>
                <div className="bg-white border border-pc-cream rounded-xl p-2.5 text-center">
                  <BookOpen className="w-4 h-4 text-pc-orange mx-auto mb-1" />
                  <span className="text-[10px] font-bold font-outfit text-pc-brown uppercase block">Learning Map</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-pc-cream bg-white/70 py-4 px-4 sm:px-8 text-center sm:text-left">
        <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-pc-brown-soft gap-2">
          <span>© 2026 PlayClean. Clean sport awareness for athletes.</span>
          <span className="font-semibold text-pc-brown">WADA & NADA Compliance Learning</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPageView;
