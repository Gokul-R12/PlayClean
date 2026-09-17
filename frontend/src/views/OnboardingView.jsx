import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { MascotBubble } from '../components/game/MascotBubble';
import { ActivityOption } from '../components/game/ActivityOption';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { motion, AnimatePresence } from 'framer-motion';
import apiService from '../services/api';

const SPORTS = [
  { id: 'sp-1', name: 'Athletics', icon: '🏃' },
  { id: 'sp-2', name: 'Weightlifting', icon: '🏋️' },
  { id: 'sp-3', name: 'Football', icon: '⚽' },
  { id: 'sp-4', name: 'Cricket', icon: '🏏' },
  { id: 'sp-5', name: 'Swimming', icon: '🏊' },
];

const KNOWLEDGE_LEVELS = [
  { id: 'Beginner', label: 'Just starting', icon: '🌱' },
  { id: 'School', label: 'Know the basics', icon: '📘' },
  { id: 'State', label: 'Pretty confident', icon: '🎯' },
  { id: 'National', label: 'Very familiar', icon: '🏆' },
];

export function OnboardingView() {
  const { user, setUser, setShowOnboarding, setCurrentView, t } = useApp();
  const [step, setStep] = useState(1);
  const [selectedSport, setSelectedSport] = useState(null);
  const [selectedKnowledge, setSelectedKnowledge] = useState(null);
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
      // 1. Update Profile via API
      await apiService.athlete.updateProfile({
        sport_id: selectedSport,
        athlete_level: selectedKnowledge
      });

      // 2. Map sport back to readable format for frontend Context
      const sportObj = SPORTS.find(s => s.id === selectedSport);
      
      setUser(prev => {
        const updated = {
          ...prev,
          sport: sportObj?.name || 'Athletics',
          sportIcon: sportObj?.icon || '🏃',
          athleteLevel: selectedKnowledge
        };
        localStorage.setItem('playclean_user', JSON.stringify(updated));
        return updated;
      });

      // 3. Mark Onboarding complete and navigate to Home
      localStorage.setItem('playclean_onboarded', 'true');
      setShowOnboarding(false);
      setCurrentView('home');

    } catch (err) {
      console.error('Onboarding save failed', err);
      // Fallback: still let them in even if API fails in offline mode
      localStorage.setItem('playclean_onboarded', 'true');
      setShowOnboarding(false);
      setCurrentView('home');
    } finally {
      setIsSubmitting(false);
    }
  };

  const athleteName = (user?.name || 'Athlete').split(' ')[0];

  return (
    <div className="min-h-screen bg-pc-off-white flex flex-col justify-center py-12">
      <Container size="sm" className="max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12 flex flex-col items-center"
            >
              <MascotBubble 
                message={`Hey ${athleteName}! Before we start, tell me about your game.`} 
                position="left" 
              />
              <Button size="lg" fullWidth onClick={handleNext}>
                {t('home.playMission', "Let's Go")}
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={handleBack} className="shrink-0 text-2xl px-2 cursor-pointer">&larr;</Button>
                <MascotBubble message="What's your sport?" position="left" />
              </div>
              
              <div className="grid gap-3 pl-4 sm:pl-16">
                {SPORTS.map((sport) => (
                  <ActivityOption
                    key={sport.id}
                    label={`${sport.icon} ${sport.name}`}
                    isSelected={selectedSport === sport.id}
                    onClick={() => {
                      setSelectedSport(sport.id);
                      setTimeout(handleNext, 400); // Auto-advance
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={handleBack} className="shrink-0 text-2xl px-2 cursor-pointer">&larr;</Button>
                <MascotBubble message="Nice. How much do you know about anti-doping?" position="left" />
              </div>
              
              <div className="grid gap-3 pl-4 sm:pl-16">
                {KNOWLEDGE_LEVELS.map((level) => (
                  <ActivityOption
                    key={level.id}
                    label={`${level.icon} ${level.label}`}
                    isSelected={selectedKnowledge === level.id}
                    onClick={() => {
                      setSelectedKnowledge(level.id);
                      setTimeout(handleNext, 400); // Auto-advance
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12 flex flex-col items-center"
            >
              <MascotBubble 
                message="Perfect. Your PlayClean journey starts now." 
                position="left" 
              />
              <Button 
                variant="primary" 
                size="lg" 
                fullWidth 
                onClick={handleComplete}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : "LET'S PLAY"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress Bar indicator */}
        <div className="mt-16 flex justify-center gap-2">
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
