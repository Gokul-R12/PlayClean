import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import ta from '../locales/ta.json';
import hi from '../locales/hi.json';
import ml from '../locales/ml.json';
import { getSportContent } from '../data/sportSpecificContent';
import apiService from '../services/api';

const translations = { en, ta, hi, ml };

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const savedUser = JSON.parse(localStorage.getItem('playclean_user') || 'null');

  const [user, setUser] = useState({
    id: savedUser?.id || '',
    name: savedUser?.name || 'Athlete',
    email: savedUser?.email || '',
    role: savedUser?.role || 'athlete',
    sport: savedUser?.sport || 'Athletics',
    sportIcon: savedUser?.sport === 'Football' ? '⚽' : savedUser?.sport === 'Weightlifting' ? '🏋️' : savedUser?.sport === 'Swimming' ? '🏊' : savedUser?.sport === 'Cricket' ? '🏏' : '🏃',
    weightKg: savedUser?.weightKg || 72,
    heightCm: savedUser?.heightCm || 178,
    gender: savedUser?.gender || 'Male',
    age: savedUser?.age || 21,
    athleteLevel: savedUser?.athleteLevel || 'State',
    levelNum: savedUser?.levelNum || 1,
    levelTitle: savedUser?.levelTitle || 'Level 1 — Rookie',
    xp: savedUser?.xp || 0,
    streak: savedUser?.streak || 1,
    knowledgeScore: savedUser?.knowledgeScore || 70,
    weakTopics: savedUser?.weakTopics || ['Medicine Safety'],
    quizHistory: savedUser?.quizHistory || {},
    answeredQuestionIds: savedUser?.answeredQuestionIds || [],
    scenarioHistory: savedUser?.scenarioHistory || {},
    badges: savedUser?.badges || [],
    isLoggedIn: false
  });

  const [currentView, setCurrentView] = useState('landing');
  const [language, setLanguage] = useState(localStorage.getItem('playclean_lang') || 'en');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState(navigator.onLine ? 'ONLINE' : 'OFFLINE');

  // Network Status Monitor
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

  // Validate and Restore Session with Backend /api/auth/me on Mount
  useEffect(() => {
    const token = apiService.getToken();
    if (!token) return;

    apiService.auth.me()
      .then(res => {
        if (res && res.success && res.user) {
          const u = res.user;
          const profile = u.athleteProfile || u.coachProfile || {};
          const sportName = profile.sport_id === 'sp-2' ? 'Weightlifting' :
                            profile.sport_id === 'sp-3' ? 'Football' :
                            profile.sport_id === 'sp-4' ? 'Cricket' :
                            profile.sport_id === 'sp-5' ? 'Swimming' : 'Athletics';
          const icon = sportName === 'Football' ? '⚽' : sportName === 'Weightlifting' ? '🏋️' : sportName === 'Swimming' ? '🏊' : sportName === 'Cricket' ? '🏏' : '🏃';

          const prevSaved = JSON.parse(localStorage.getItem('playclean_user') || '{}');
          const mergedAnsweredIds = Array.from(new Set([
            ...(prevSaved.answeredQuestionIds || []),
            ...(u.answeredQuestionIds || [])
          ]));

          const hydratedUser = {
            id: u.id,
            name: u.full_name,
            email: u.email,
            role: u.role,
            country: u.country || 'India',
            preferredLanguage: u.preferred_language || 'en',
            sport: sportName,
            sportIcon: icon,
            athleteLevel: profile.athlete_level || 'State',
            levelNum: profile.level_num || 1,
            levelTitle: profile.level_title || 'Level 1 — Rookie',
            xp: profile.xp ?? prevSaved.xp ?? 100,
            streak: profile.streak_count ?? prevSaved.streak ?? 1,
            knowledgeScore: profile.knowledge_score ?? prevSaved.knowledgeScore ?? 70,
            weakTopics: prevSaved.weakTopics || ['Medicine Safety'],
            quizHistory: prevSaved.quizHistory || {},
            answeredQuestionIds: mergedAnsweredIds,
            scenarioHistory: prevSaved.scenarioHistory || {},
            badges: u.badges || prevSaved.badges || [],
            isLoggedIn: true
          };

          setUser(hydratedUser);
          localStorage.setItem('playclean_user', JSON.stringify(hydratedUser));
          if (u.preferred_language) {
            changeLanguage(u.preferred_language);
          }

          if (u.role === 'coach') setCurrentView('coach_dash');
          else if (u.role === 'admin') setCurrentView('admin_dash');
          else setCurrentView('dashboard');
        }
      })
      .catch(err => {
        console.warn('[Session] Session restoration failed or expired:', err.message);
        apiService.setToken(null);
        localStorage.removeItem('playclean_user');
      });
  }, []);

  const goToLogin = () => {
    setCurrentView('auth');
  };

  const loginUser = (authResult) => {
    const token = authResult.token;
    const userData = authResult.user || authResult;

    if (token) {
      apiService.setToken(token);
    }

    const sport = userData.sport || (userData.profile && userData.profile.sport_id === 'sp-2' ? 'Weightlifting' : userData.profile && userData.profile.sport_id === 'sp-3' ? 'Football' : 'Athletics');
    const icon = sport === 'Football' ? '⚽' : sport === 'Weightlifting' ? '🏋️' : sport === 'Swimming' ? '🏊' : sport === 'Cricket' ? '🏏' : '🏃';

    const mergedAnsweredIds = Array.from(new Set([
      ...(user.answeredQuestionIds || []),
      ...(userData.answeredQuestionIds || [])
    ]));

    const updated = {
      ...user,
      id: userData.id || user.id,
      name: userData.full_name || userData.name || user.name,
      email: userData.email || user.email,
      role: userData.role || user.role,
      sport: sport,
      sportIcon: icon,
      athleteLevel: userData.athlete_level || userData.athleteLevel || (userData.profile && userData.profile.athlete_level) || 'State',
      levelNum: (userData.profile && userData.profile.level_num) || user.levelNum || 1,
      levelTitle: (userData.profile && userData.profile.level_title) || user.levelTitle || 'Level 1 — Rookie',
      xp: (userData.profile && userData.profile.xp) ?? user.xp,
      streak: (userData.profile && userData.profile.streak_count) ?? user.streak,
      knowledgeScore: (userData.profile && userData.profile.knowledge_score) ?? user.knowledgeScore,
      badges: userData.badges || user.badges || [],
      answeredQuestionIds: mergedAnsweredIds,
      isLoggedIn: true
    };

    setUser(updated);
    localStorage.setItem('playclean_user', JSON.stringify(updated));

    if (userData.preferred_language || userData.preferredLanguage) {
      changeLanguage(userData.preferred_language || userData.preferredLanguage);
    }

    if (updated.role === 'coach') setCurrentView('coach_dash');
    else if (updated.role === 'admin') setCurrentView('admin_dash');
    else setCurrentView('dashboard');
  };

  const logoutUser = () => {
    apiService.setToken(null);
    localStorage.removeItem('playclean_user');
    setUser(prev => ({
      ...prev,
      isLoggedIn: false,
      id: '',
      name: 'Athlete',
      email: '',
      role: 'athlete'
    }));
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

  const recordQuizResult = (questionId, topic, isCorrect, difficulty) => {
    setUser(prev => {
      const newHistory = { ...prev.quizHistory };
      if (!newHistory[topic]) {
        newHistory[topic] = { total: 0, correct: 0 };
      }
      newHistory[topic].total += 1;
      if (isCorrect) newHistory[topic].correct += 1;

      const topicScores = Object.entries(newHistory).map(([tKey, stats]) => ({
        topic: tKey,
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

  const recordScenarioResult = (scenarioId, isCorrect, score, xp) => {
    setUser(prev => {
      const newScHistory = { ...prev.scenarioHistory };
      newScHistory[scenarioId] = {
        completed: true,
        isCorrect,
        score,
        xp,
        completedAt: new Date().toISOString()
      };
      const updated = {
        ...prev,
        scenarioHistory: newScHistory
      };
      localStorage.setItem('playclean_user', JSON.stringify(updated));
      return updated;
    });
  };

  const updateAthleteStats = ({ xp, levelNum, levelTitle, streak, knowledgeScore, newlyUnlockedBadges, badges }) => {
    setUser(prev => {
      const currentBadges = prev.badges || [];
      let finalBadges = badges || currentBadges;
      if (newlyUnlockedBadges && newlyUnlockedBadges.length > 0) {
        const existingIds = new Set(finalBadges.map(b => b.id));
        const toAdd = newlyUnlockedBadges.filter(b => b && b.id && !existingIds.has(b.id));
        finalBadges = [...finalBadges, ...toAdd];
      }

      const updated = {
        ...prev,
        xp: xp !== undefined ? xp : prev.xp,
        levelNum: levelNum !== undefined ? levelNum : prev.levelNum,
        levelTitle: levelTitle || prev.levelTitle,
        streak: streak !== undefined ? streak : prev.streak,
        knowledgeScore: knowledgeScore !== undefined ? knowledgeScore : prev.knowledgeScore,
        badges: finalBadges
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
      activeSportContent,
      recordQuizResult,
      recordScenarioResult,
      updateAthleteStats
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
