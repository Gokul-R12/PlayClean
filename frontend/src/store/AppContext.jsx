import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import ta from '../locales/ta.json';
import hi from '../locales/hi.json';
import ml from '../locales/ml.json';
import { getSportContent } from '../data/sportSpecificContent';

const translations = { en, ta, hi, ml };

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Clear any previous session so Landing Page ALWAYS shows first!
  const savedUser = JSON.parse(localStorage.getItem('playclean_user') || 'null');

  const [user, setUser] = useState({
    id: savedUser?.id || 'usr-ath-1',
    name: savedUser?.name || 'Aarav Kumar',
    email: savedUser?.email || 'aarav@playclean.org',
    role: savedUser?.role || 'athlete',
    sport: savedUser?.sport || 'Football',
    sportIcon: savedUser?.sport === 'Football' ? '⚽' : '🏃',
    weightKg: savedUser?.weightKg || 72,
    heightCm: savedUser?.heightCm || 178,
    gender: savedUser?.gender || 'Male',
    age: savedUser?.age || 21,
    athleteLevel: savedUser?.athleteLevel || 'State',
    levelNum: savedUser?.levelNum || 4,
    levelTitle: savedUser?.levelTitle || 'Level 4 — Clean Champion',
    xp: savedUser?.xp || 2450,
    streak: savedUser?.streak || 7,
    knowledgeScore: savedUser?.knowledgeScore || 84,
    weakTopics: savedUser?.weakTopics || ['Supplement Safety'],
    quizHistory: savedUser?.quizHistory || {},
    answeredQuestionIds: savedUser?.answeredQuestionIds || [],
    isLoggedIn: false // ALWAYS start logged out so Landing Page displays first!
  });

  const [currentView, setCurrentView] = useState('landing'); // Always start on 'landing'
  const [language, setLanguage] = useState(localStorage.getItem('playclean_lang') || 'en');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState('ONLINE');

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus('SYNCING');
      setTimeout(() => setSyncStatus('ONLINE'), 2000);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('OFFLINE');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const goToLogin = () => {
    setCurrentView('auth');
  };

  const loginUser = (userData) => {
    const icon = userData.sport === 'Football' ? '⚽' : userData.sport === 'Weightlifting' ? '🏋️' : userData.sport === 'Swimming' ? '🏊' : userData.sport === 'Cricket' ? '🏏' : '🏃';
    const updated = {
      ...user,
      ...userData,
      sportIcon: icon,
      isLoggedIn: true
    };
    setUser(updated);
    localStorage.setItem('playclean_user', JSON.stringify(updated));
    if (userData.preferredLanguage) {
      changeLanguage(userData.preferredLanguage);
    }
    
    // Navigate straight to dashboard after login!
    if (updated.role === 'coach') setCurrentView('coach_dash');
    else if (updated.role === 'admin') setCurrentView('admin_dash');
    else setCurrentView('dashboard');
  };

  const logoutUser = () => {
    setUser(prev => ({ ...prev, isLoggedIn: false }));
    localStorage.removeItem('playclean_user');
    setCurrentView('landing');
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('playclean_lang', lang);
  };

  const t = (keyPath) => {
    const keys = keyPath.split('.');
    let current = translations[language] || translations['en'];
    for (const key of keys) {
      if (!current || current[key] === undefined) return keyPath;
      current = current[key];
    }
    return current;
  };

  const addXp = (amount) => {
    setUser(prev => {
      const newXp = prev.xp + amount;
      const newLevelNum = Math.floor(newXp / 1000) + 1;
      const titles = ['Rookie', 'Aware Athlete', 'Clean Competitor', 'Clean Champion', 'Anti-Doping Pro', 'Clean Sport Leader'];
      const newTitle = `Level ${newLevelNum} — ${titles[Math.min(newLevelNum - 1, titles.length - 1)]}`;
      const updated = {
        ...prev,
        xp: newXp,
        levelNum: newLevelNum,
        levelTitle: newTitle
      };
      localStorage.setItem('playclean_user', JSON.stringify(updated));
      return updated;
    });
  };

  const switchRole = (newRole) => {
    setUser(prev => {
      const updated = {
        ...prev,
        role: newRole,
        name: newRole === 'coach' ? 'Coach Vikram Singh' : newRole === 'admin' ? 'Dr. Rajesh Sharma' : prev.name || 'Aarav Kumar'
      };
      localStorage.setItem('playclean_user', JSON.stringify(updated));
      return updated;
    });
    if (newRole === 'coach') setCurrentView('coach_dash');
    else if (newRole === 'admin') setCurrentView('admin_dash');
    else setCurrentView('dashboard');
  };

  const recordQuizResult = (questionId, topic, isCorrect, difficulty) => {
    setUser(prev => {
      const newHistory = { ...prev.quizHistory };
      if (!newHistory[topic]) {
        newHistory[topic] = { total: 0, correct: 0 };
      }
      newHistory[topic].total += 1;
      if (isCorrect) newHistory[topic].correct += 1;

      // Basic weak topic recalculation
      const topicScores = Object.entries(newHistory).map(([t, stats]) => ({
        topic: t,
        score: stats.correct / stats.total
      })).sort((a, b) => a.score - b.score);

      const weakTopics = topicScores.length > 0 && topicScores[0].score < 0.8 
        ? [topicScores[0].topic] 
        : prev.weakTopics;

      const newAnsweredIds = [...prev.answeredQuestionIds, questionId];

      const updated = {
        ...prev,
        quizHistory: newHistory,
        weakTopics: weakTopics,
        answeredQuestionIds: newAnsweredIds
      };
      
      localStorage.setItem('playclean_user', JSON.stringify(updated));
      return updated;
    });
  };

  const activeSportContent = getSportContent(user);

  return (
    <AppContext.Provider value={{
      user,
      setUser,
      goToLogin,
      loginUser,
      logoutUser,
      currentView,
      setCurrentView,
      language,
      changeLanguage,
      t,
      isOnline,
      syncStatus,
      addXp,
      switchRole,
      activeSportContent,
      recordQuizResult
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
