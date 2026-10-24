import React from 'react';
import { useApp } from '../store/AppContext';
import { LanguageSelector } from '../components/ui/LanguageSelector';
import { Shield, ArrowRight, Sparkles, BookOpen, ScanLine, Trophy, Smartphone } from 'lucide-react';
import { motion } from 'framer-motion';
import { PhoneConnectModal } from '../components/ui/PhoneConnectModal';

export const LandingPageView = () => {
  const { setCurrentView, t } = useApp();
  const [isPhoneModalOpen, setIsPhoneModalOpen] = React.useState(false);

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

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsPhoneModalOpen(true)}
              className="flex items-center gap-1.5 text-xs font-black font-outfit uppercase tracking-wider text-pc-brown bg-pc-cream/70 hover:bg-pc-cream border border-[#e3d1b8] px-3 py-1.5 rounded-pill transition-colors cursor-pointer shadow-xs"
            >
              <Smartphone className="w-3.5 h-3.5 text-pc-orange shrink-0" />
              <span>Use on Phone</span>
            </button>

            <LanguageSelector variant="light" />
            
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange px-2 sm:px-3 py-2 transition-colors cursor-pointer"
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

          {/* Right Column: Coach Tiger Mascot Stage (Living UI Character) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative select-none">
            
            {/* Character Speech Bubble (Direct dialogue pointing straight down to Tiger) */}
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5, ease: "easeOut" }}
              className="mb-2 bg-white border-2 border-[#e3d1b8] px-4 py-2.5 rounded-2xl shadow-soft relative text-center max-w-xs z-20 cursor-default"
            >
              <div className="flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pc-orange shrink-0" />
                <span className="text-xs font-black font-outfit text-pc-brown tracking-tight">
                  "Ready to train, clean athlete?"
                </span>
              </div>
              <p className="text-[11px] text-pc-brown-soft font-medium m-0 mt-0.5">
                Coach Tiger is in your corner.
              </p>
              {/* Triangular downward dialogue pointer directed to the mascot */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-white border-b-2 border-r-2 border-[#e3d1b8] rotate-45" />
            </motion.div>

            {/* Coach Tiger Interactive Character */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ 
                opacity: 1, 
                y: [0, -8, 0],
                rotate: [0, -0.6, 0.6, 0],
                scale: [1, 1.012, 1]
              }}
              whileHover={{ 
                scale: 1.04, 
                y: -12,
                transition: { duration: 0.25, ease: "easeOut" }
              }}
              whileTap={{ scale: 0.98 }}
              transition={{
                opacity: { duration: 0.6, ease: "easeOut" },
                y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 4.8, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
              }}
              className="relative flex flex-col items-center cursor-pointer group"
              title="Coach Tiger — Tap to train clean!"
            >
              {/* Mascot Character Cutout Image (Transparent background - No photo frame) */}
              <div className="w-72 sm:w-84 md:w-96 lg:w-[410px] h-auto flex items-center justify-center relative">
                <img 
                  src="/assets/mascot/playclean-tiger-character.png" 
                  alt="Coach Tiger — PlayClean Mascot" 
                  className="w-full h-auto object-contain filter drop-shadow-[0_8px_16px_rgba(41,23,15,0.12)] select-none pointer-events-none transition-transform duration-300"
                  draggable={false}
                />

                {/* Subtle Athletic Detail: Mascot Status Tag */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                  className="absolute bottom-6 right-2 sm:right-6 bg-white/95 backdrop-blur-xs border border-[#e3d1b8] px-3 py-1 rounded-full shadow-2xs flex items-center gap-1.5 text-[11px] font-black font-outfit text-pc-orange-dark pointer-events-none"
                >
                  <span className="w-2 h-2 rounded-full bg-pc-orange animate-ping" />
                  <span>100% CLEAN</span>
                </motion.div>
              </div>

              {/* Natural Ground Contact Shadow under paws */}
              <motion.div 
                animate={{ 
                  scaleX: [1, 0.9, 1],
                  opacity: [0.28, 0.16, 0.28]
                }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-48 sm:w-56 h-3.5 bg-pc-brown/30 rounded-full filter blur-xs -mt-3"
              />
            </motion.div>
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

      {/* Phone Connect QR Modal */}
      <PhoneConnectModal 
        isOpen={isPhoneModalOpen} 
        onClose={() => setIsPhoneModalOpen(false)} 
      />
    </div>
  );
};

export default LandingPageView;
