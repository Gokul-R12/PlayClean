import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { MascotBubble } from '../components/game/MascotBubble';
import { ActivityOption } from '../components/game/ActivityOption';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import apiService from '../services/api';

const SPORTS = [
  { id: 'sp-1', name: 'Athletics', icon: '🏃' },
  { id: 'sp-3', name: 'Football', icon: '⚽' },
  { id: 'sp-4', name: 'Cricket', icon: '🏏' },
  { id: 'sp-5', name: 'Swimming', icon: '🏊' },
  { id: 'sp-9', name: 'Badminton', icon: '🏸' },
  { id: 'sp-10', name: 'Basketball', icon: '🏀' },
  { id: 'sp-2', name: 'Weightlifting', icon: '🏋️' },
  { id: 'sp-6', name: 'Boxing', icon: '🥊' },
  { id: 'sp-7', name: 'Wrestling', icon: '🤼' },
  { id: 'sp-8', name: 'Cycling', icon: '🚴' }
];

const KNOWLEDGE_LEVELS = [
  { id: 'Beginner', label: 'Just starting (Rookie)', icon: '🌱' },
  { id: 'School', label: 'Know the basics (School/Club)', icon: '📘' },
  { id: 'State', label: 'Pretty confident (State Level)', icon: '🎯' },
  { id: 'National', label: 'Very familiar (National/Elite)', icon: '🏆' },
];

export function OnboardingView() {
  const { user, setUser, setShowOnboarding, setCurrentView, t } = useApp();
  const [step, setStep] = useState(1);
  const [selectedSport, setSelectedSport] = useState(null);
  const [selectedKnowledge, setSelectedKnowledge] = useState('State');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      const sportObj = SPORTS.find(s => s.id === selectedSport) || SPORTS[0];

      // 1. Update Profile via API
      await apiService.athlete.updateProfile({
        sport_id: sportObj.id,
        athlete_level: selectedKnowledge || 'State'
      });

      // 2. Map sport back to readable format for frontend Context
      setUser(prev => {
        const updated = {
          ...prev,
          sport: sportObj.name,
          sportIcon: sportObj.icon,
          athleteLevel: selectedKnowledge || 'State'
        };
        localStorage.setItem('playclean_user', JSON.stringify(updated));
        return updated;
      });

      // 3. Mark Onboarding complete per user and globally
      if (user.id) {
        localStorage.setItem(`playclean_onboarded_${user.id}`, 'true');
      }
      localStorage.setItem('playclean_onboarded', 'true');
      setShowOnboarding(false);
      setCurrentView('home');

    } catch (err) {
      console.warn('Onboarding API save fallback to local storage:', err.message);
      const sportObj = SPORTS.find(s => s.id === selectedSport) || SPORTS[0];
      setUser(prev => {
        const updated = {
          ...prev,
          sport: sportObj.name,
          sportIcon: sportObj.icon,
          athleteLevel: selectedKnowledge || 'State'
        };
        localStorage.setItem('playclean_user', JSON.stringify(updated));
        return updated;
      });

      if (user.id) {
        localStorage.setItem(`playclean_onboarded_${user.id}`, 'true');
      }
      localStorage.setItem('playclean_onboarded', 'true');
      setShowOnboarding(false);
      setCurrentView('home');
    } finally {
      setIsSubmitting(false);
    }
  };

  const athleteName = (user?.name || 'Athlete').split(' ')[0];
  const activeSportObj = SPORTS.find(s => s.id === selectedSport);

  return (
    <div className="min-h-screen bg-pc-off-white flex flex-col justify-center py-10 px-4 sm:px-6">
      <Container size="sm" className="max-w-xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 flex flex-col items-center text-center"
            >
              <div className="flex justify-center w-full">
                <MascotBubble 
                  message={`Hey ${athleteName}! Before we start, tell me about your game so I can customize your training.`} 
                  emotion="friendly"
                />
              </div>
              <Button size="lg" fullWidth onClick={handleNext}>
                {t('home.playMission', "Let's Go")} &rarr;
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Top Navigation Bar with Back & Step Indicator */}
              <div className="flex items-center justify-between border-b border-pc-cream/80 pb-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <span className="text-[11px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
                  Step 2 of 4
                </span>
              </div>

              {/* Conversational Hero: Tiger + Speech Bubble as ONE compact unit */}
              <div className="flex justify-center sm:justify-start">
                <MascotBubble 
                  message="What sport do you compete in?" 
                  emotion="friendly" 
                />
              </div>
              
              {/* Balanced, Full-Width Sports Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                {SPORTS.map((sport) => {
                  const isSelected = selectedSport === sport.id;
                  return (
                    <motion.button
                      key={sport.id}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedSport(sport.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-pc-cream border-pc-orange shadow-soft ring-2 ring-pc-orange/30'
                          : 'bg-white border-pc-cream hover:border-[#e3d1b8]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{sport.icon}</span>
                        <span className="font-black font-outfit text-sm text-pc-brown">{sport.name}</span>
                      </div>
                      {isSelected ? (
                        <span className="text-[11px] font-black text-pc-orange-dark bg-white px-2 py-0.5 rounded-full border border-pc-orange/40">
                          ✓ Selected
                        </span>
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-pc-cream" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {selectedSport && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-2 w-full"
                >
                  <Button size="lg" fullWidth onClick={handleNext}>
                    Continue with {activeSportObj?.name} &rarr;
                  </Button>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Top Navigation Bar with Back & Step Indicator */}
              <div className="flex items-center justify-between border-b border-pc-cream/80 pb-2">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <span className="text-[11px] font-bold font-outfit text-pc-brown-soft uppercase tracking-wider">
                  Step 3 of 4
                </span>
              </div>

              {/* Conversational Hero: Tiger + Speech Bubble as ONE compact unit */}
              <div className="flex justify-center sm:justify-start">
                <MascotBubble 
                  message={`Great! What is your current competition level in ${activeSportObj?.name || 'your sport'}?`} 
                  emotion="thinking"
                />
              </div>
              
              <div className="grid gap-3 w-full">
                {KNOWLEDGE_LEVELS.map((level) => (
                  <ActivityOption
                    key={level.id}
                    label={`${level.icon} ${level.label}`}
                    isSelected={selectedKnowledge === level.id}
                    onClick={() => {
                      setSelectedKnowledge(level.id);
                    }}
                  />
                ))}
              </div>

              <div className="pt-2 w-full">
                <Button size="lg" fullWidth onClick={handleNext}>
                  Continue &rarr;
                </Button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 flex flex-col items-center"
            >
              <div className="flex justify-center w-full">
                <MascotBubble 
                  message={`Perfect! Your personalized ${activeSportObj?.name || 'Athletics'} PlayClean journey starts right now.`} 
                  emotion="excited"
                />
              </div>

              <div className="w-full bg-white border-2 border-pc-cream rounded-3xl p-5 shadow-soft flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-pc-cream border border-pc-orange flex items-center justify-center text-3xl shadow-xs shrink-0">
                  {activeSportObj?.icon || '🏃'}
                </div>
                <div>
                  <h4 className="font-black font-outfit text-base text-pc-brown">
                    {activeSportObj?.name || 'Athletics'} Athlete Profile
                  </h4>
                  <p className="text-xs text-pc-brown-soft mt-0.5">
                    Level: <strong className="text-pc-brown">{selectedKnowledge}</strong> • Customized anti-doping missions activated.
                  </p>
                </div>
              </div>

              <Button 
                variant="primary" 
                size="lg" 
                fullWidth 
                onClick={handleComplete}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving Profile...' : "LET'S PLAY"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Bar indicator */}
        <div className="mt-12 flex justify-center gap-2">
          {[1, 2, 3, 4].map((s) => (
            <div 
              key={s} 
              className={`h-2 rounded-full transition-all duration-300 ${s === step ? 'w-8 bg-pc-orange' : s < step ? 'w-2 bg-pc-orange-light' : 'w-2 bg-pc-cream'}`}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}

export default OnboardingView;
