import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../locales/en.json';
import ta from '../locales/ta.json';
import hi from '../locales/hi.json';
import ml from '../locales/ml.json';
import { getSportContent } from '../data/sportSpecificContent';
import apiService from '../services/api';

const translations = { en, ta, hi, ml };

export const SPORT_NAME_MAP = {
  'sp-1': 'Athletics',
  'sp-2': 'Weightlifting',
  'sp-3': 'Football',
  'sp-4': 'Cricket',
  'sp-5': 'Swimming',
  'sp-6': 'Boxing',
  'sp-7': 'Wrestling',
  'sp-8': 'Cycling',
  'sp-9': 'Badminton',
  'sp-10': 'Basketball'
};

export const SPORT_ICON_MAP = {
  'Athletics': '🏃',
  'Weightlifting': '🏋️',
  'Football': '⚽',
  'Cricket': '🏏',
  'Swimming': '🏊',
  'Boxing': '🥊',
  'Wrestling': '🤼',
  'Cycling': '🚴',
  'Badminton': '🏸',
  'Basketball': '🏀'
};

export const getSportIcon = (sportName) => {
  return SPORT_ICON_MAP[sportName] || '🏃';
};

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const savedUser = JSON.parse(localStorage.getItem('playclean_user') || 'null');
  const initialSport = savedUser?.sport || 'Athletics';

  const [user, setUser] = useState({
    id: savedUser?.id || '',
    name: savedUser?.name || 'Athlete',
    email: savedUser?.email || '',
    role: savedUser?.role || 'athlete',
    sport: initialSport,
    sportIcon: savedUser?.sportIcon || getSportIcon(initialSport),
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
    scenarioAttempts: savedUser?.scenarioAttempts || [],
    moduleProgress: savedUser?.moduleProgress || null,
    badges: savedUser?.badges || [],
    isLoggedIn: false
  });

  const getViewFromPath = (pathname) => {
    const p = (pathname || '').toLowerCase().replace(/\/$/, '');
    if (p === '/login') return 'login';
    if (p === '/register') return 'register';
    if (p === '/onboarding') return 'onboarding';
    if (p === '/journey') return 'journey';
    if (p === '/scan') return 'scan';
    if (p === '/profile' || p === '/leaderboard') return 'profile';
    if (p === '/home') return 'home';
    if (p === '/coach' || p === '/coach-dashboard' || p === '/coach_dash') return 'coach_dash';
    if (p === '/admin' || p === '/admin-dashboard' || p === '/admin_dash') return 'admin_dash';
    return 'landing';
  };

  const getPathFromView = (view) => {
    switch (view) {
      case 'login': return '/login';
      case 'register': return '/register';
      case 'onboarding': return '/onboarding';
      case 'journey': return '/journey';
      case 'scan': return '/scan';
      case 'profile': return '/profile';
      case 'home': return '/home';
      case 'coach_dash':
      case 'coach': return '/coach';
      case 'admin_dash':
      case 'admin': return '/admin';
      case 'landing':
      default: return '/';
    }
  };

  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(apiService.getToken()));
  const [currentView, setCurrentViewState] = useState(() => getViewFromPath(window.location.pathname));
  const [language, setLanguage] = useState(localStorage.getItem('playclean_lang') || 'en');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncStatus, setSyncStatus] = useState(navigator.onLine ? 'ONLINE' : 'OFFLINE');
  const [showOnboarding, setShowOnboarding] = useState(() => {
    return localStorage.getItem('playclean_onboarded') !== 'true';
  });
  const [installPromptEvent, setInstallPromptEvent] = useState(null);

  const setCurrentView = (view, replace = false) => {
    setCurrentViewState(view);
    const targetPath = getPathFromView(view);
    if (window.location.pathname !== targetPath) {
      if (replace) {
        window.history.replaceState({}, '', targetPath);
      } else {
        window.history.pushState({}, '', targetPath);
      }
    }
  };

  // Sync browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const view = getViewFromPath(window.location.pathname);
      setCurrentViewState(view);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Capture PWA Install Prompt Event
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPromptEvent(e);
      console.log('[PWA] beforeinstallprompt captured and ready');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const promptInstall = async () => {
    if (!installPromptEvent) return false;
    installPromptEvent.prompt();
    const { outcome } = await installPromptEvent.userChoice;
    console.log('[PWA] User response to install prompt:', outcome);
    setInstallPromptEvent(null);
    return outcome === 'accepted';
  };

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
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    apiService.auth.me()
      .then(res => {
        if (res && res.success && res.user) {
          const u = res.user;
          const profile = u.athleteProfile || u.coachProfile || u.profile || {};
          const prevSaved = JSON.parse(localStorage.getItem('playclean_user') || '{}');
          
          const sportName = SPORT_NAME_MAP[profile.sport_id] || profile.sport_name || u.sport || prevSaved.sport || 'Athletics';
          const icon = SPORT_ICON_MAP[sportName] || getSportIcon(sportName);

          const mergedAnsweredIds = Array.from(new Set([
            ...(prevSaved.answeredQuestionIds || []),
            ...(u.answeredQuestionIds || [])
          ]));

          // Extract moduleProgress cleanly from server and merge with saved
          let serverCompleted = [];
          if (u.moduleProgress) {
            if (Array.isArray(u.moduleProgress.modules)) {
              serverCompleted = u.moduleProgress.modules.filter(m => m.status === 'completed').map(m => m.id);
            } else if (Array.isArray(u.moduleProgress)) {
              serverCompleted = u.moduleProgress;
            }
          }
          const mergedModuleProgress = Array.from(new Set([
            ...(Array.isArray(prevSaved.moduleProgress) ? prevSaved.moduleProgress : []),
            ...serverCompleted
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
            scenarioAttempts: u.scenarioAttempts || prevSaved.scenarioAttempts || [],
            moduleProgress: mergedModuleProgress,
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
          else {
            const initialPathView = getViewFromPath(window.location.pathname);
            if (['journey', 'scan', 'profile', 'home'].includes(initialPathView)) {
              setCurrentView(initialPathView);
            } else {
              setCurrentView('home');
            }
          }
        } else {
          apiService.setToken(null);
          localStorage.removeItem('playclean_user');
          setUser(prev => ({ ...prev, isLoggedIn: false }));
        }
      })
      .catch(err => {
        console.warn('[Session] Session restoration failed or expired:', err.message);
        apiService.setToken(null);
        localStorage.removeItem('playclean_user');
        setUser(prev => ({ ...prev, isLoggedIn: false }));
      })
      .finally(() => {
        setIsAuthLoading(false);
      });
  }, []);

  const goToLogin = () => {
    setCurrentView('login');
  };

  const goToRegister = () => {
    setCurrentView('register');
  };

  const resetOnboarding = () => {
    localStorage.removeItem('playclean_onboarded');
    if (user.id) {
      localStorage.removeItem(`playclean_onboarded_${user.id}`);
    }
    setShowOnboarding(true);
    setCurrentView('onboarding');
  };

  const loginUser = (authResult) => {
    const token = authResult.token;
    const userData = authResult.user || authResult;

    if (token) {
      apiService.setToken(token);
    }

    const profile = userData.profile || userData.athleteProfile || userData.coachProfile || {};
    const sport = userData.sport || SPORT_NAME_MAP[profile.sport_id] || (userData.profile?.sport_name) || user.sport || 'Athletics';
    const icon = SPORT_ICON_MAP[sport] || getSportIcon(sport);

    const mergedAnsweredIds = Array.from(new Set([
      ...(user.answeredQuestionIds || []),
      ...(userData.answeredQuestionIds || [])
    ]));

    // Extract moduleProgress cleanly from userData and merge with existing
    let serverCompleted = [];
    if (userData.moduleProgress) {
      if (Array.isArray(userData.moduleProgress.modules)) {
        serverCompleted = userData.moduleProgress.modules.filter(m => m.status === 'completed').map(m => m.id);
      } else if (Array.isArray(userData.moduleProgress)) {
        serverCompleted = userData.moduleProgress;
      }
    }
    const mergedModuleProgress = Array.from(new Set([
      ...(Array.isArray(user.moduleProgress) ? user.moduleProgress : []),
      ...serverCompleted
    ]));

    const updated = {
      ...user,
      id: userData.id || user.id,
      name: userData.full_name || userData.name || user.name,
      email: userData.email || user.email,
      role: userData.role || user.role,
      sport: sport,
      sportIcon: icon,
      athleteLevel: userData.athlete_level || userData.athleteLevel || profile.athlete_level || user.athleteLevel || 'State',
      levelNum: profile.level_num || user.levelNum || 1,
      levelTitle: profile.level_title || user.levelTitle || 'Level 1 — Rookie',
      xp: profile.xp ?? user.xp,
      streak: profile.streak_count ?? user.streak,
      knowledgeScore: profile.knowledge_score ?? user.knowledgeScore,
      badges: userData.badges || user.badges || [],
      answeredQuestionIds: mergedAnsweredIds,
      scenarioAttempts: userData.scenarioAttempts || user.scenarioAttempts || [],
      moduleProgress: mergedModuleProgress,
      isLoggedIn: true
    };

    setUser(updated);
    localStorage.setItem('playclean_user', JSON.stringify(updated));

    if (userData.preferred_language || userData.preferredLanguage) {
      changeLanguage(userData.preferred_language || userData.preferredLanguage);
    }

    // Determine onboarding completion: new users need onboarding, existing demo user bypasses unless reset
    const isOnboarded = localStorage.getItem(`playclean_onboarded_${updated.id}`) === 'true' || 
                        (profile.sport_id && profile.athlete_level && updated.email === 'aarav@playclean.org');

    setShowOnboarding(!isOnboarded);

    if (updated.role === 'coach') setCurrentView('coach_dash');
    else if (updated.role === 'admin') setCurrentView('admin_dash');
    else {
      if (!isOnboarded) {
        setCurrentView('onboarding');
      } else {
        setCurrentView('home');
      }
    }
  };

  const logoutUser = () => {
    apiService.setToken(null);
    localStorage.removeItem('playclean_token');
    localStorage.removeItem('playclean_user');
    setUser({
      id: '',
      name: 'Athlete',
      email: '',
      role: 'athlete',
      sport: 'Athletics',
      sportIcon: '🏃',
      weightKg: 72,
      heightCm: 178,
      gender: 'Male',
      age: 21,
      athleteLevel: 'State',
      levelNum: 1,
      levelTitle: 'Level 1 — Rookie',
      xp: 0,
      streak: 1,
      knowledgeScore: 70,
      weakTopics: ['Medicine Safety'],
      quizHistory: {},
      answeredQuestionIds: [],
      scenarioHistory: {},
      scenarioAttempts: [],
      moduleProgress: null,
      badges: [],
      isLoggedIn: false
    });
    setCurrentView('landing', true);
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('playclean_lang', lang);
    if (apiService.getToken()) {
      apiService.athlete.updateProfile({ preferred_language: lang }).catch(() => {});
    }
  };

  const keyAliases = {
    'nav.learningMap': 'nav.journey',
    'nav.learning_map': 'nav.journey',
    'nav.scanner': 'nav.scan',
    'nav.quiz': 'nav.games',
    'nav.scenarios': 'nav.games',
    'nav.substances': 'substances.title',
    'nav.leaderboard': 'leaderboard.title',
    'home.missionTitle': 'home.todays_mission',
    'home.playMission': 'home.play_mission',
    'home.journey': 'home.your_journey',
    'home.dailyQuests': 'home.daily_quests_title',
    'home.coachTip': 'home.coach_tip',
    'quiz.title': 'quiz.completed_title',
    'quiz.submitAnswer': 'quiz.submit',
    'scanner.cameraScan': 'scanner.scan_medicine',
    'substances.filterAll': 'substances.filter_all',
    'profile.title': 'profile.athlete_profile',
    'profile.totalXp': 'profile.total_xp',
    'profile.cleanScore': 'profile.clean_score',
    'profile.settings': 'profile.game_preferences',
    'profile.badges': 'profile.earned_badges',
    'profile.logout': 'profile.logout_btn'
  };

  const resolveInDict = (dict, pathStr) => {
    if (!dict || !pathStr) return undefined;
    const keys = pathStr.split('.');
    let curr = dict;
    let ok = true;
    for (const k of keys) {
      if (curr && typeof curr === 'object' && k in curr) {
        curr = curr[k];
      } else {
        const snake = k.replace(/([A-Z])/g, '_$1').toLowerCase();
        if (curr && typeof curr === 'object' && snake in curr) {
          curr = curr[snake];
        } else {
          const camel = k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
          if (curr && typeof curr === 'object' && camel in curr) {
            curr = curr[camel];
          } else {
            ok = false;
            break;
          }
        }
      }
    }
    if (ok && typeof curr === 'string') return curr;
    if (keyAliases[pathStr]) {
      return resolveInDict(dict, keyAliases[pathStr]);
    }
    return undefined;
  };

  const t = (keyPath, fallback = null) => {
    if (!keyPath || typeof keyPath !== 'string') return fallback || '';
    
    // 1. Resolve in current language
    let val = resolveInDict(translations[language], keyPath);
    if (val !== undefined) return val;

    // 2. Fallback to English
    if (language !== 'en') {
      val = resolveInDict(translations['en'], keyPath);
      if (val !== undefined) return val;
    }

    return fallback !== null ? fallback : keyPath;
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

  const completeLearningModule = async (moduleId, options = {}) => {
    try {
      const res = await apiService.athlete.completeModule(moduleId, options);
      if (res && res.success) {
        if (res.updated_athlete) {
          updateAthleteStats({
            xp: res.updated_athlete.xp,
            levelNum: res.updated_athlete.level_num,
            levelTitle: res.updated_athlete.level_title,
            streak: res.updated_athlete.streak_count,
            knowledgeScore: res.updated_athlete.knowledge_score,
            newlyUnlockedBadges: res.updated_athlete.newly_unlocked_badges,
            badges: res.updated_athlete.all_badges
          });
        }
        setUser(prev => {
          const currentArr = Array.isArray(prev.moduleProgress) ? prev.moduleProgress : [];
          let serverCompleted = [];
          if (res.user_progress && Array.isArray(res.user_progress.modules)) {
            serverCompleted = res.user_progress.modules.filter(m => m.status === 'completed').map(m => m.id);
          } else if (Array.isArray(res.user_progress)) {
            serverCompleted = res.user_progress;
          }
          const mergedArr = Array.from(new Set([...currentArr, ...serverCompleted, moduleId]));
          const updated = {
            ...prev,
            moduleProgress: mergedArr
          };
          localStorage.setItem('playclean_user', JSON.stringify(updated));
          return updated;
        });
        return res;
      }
    } catch (err) {
      console.error('Failed to complete module via API:', err);
    }

    // Fallback: Always record local module completion so progress is never lost
    setUser(prev => {
      const currentArr = Array.isArray(prev.moduleProgress) ? prev.moduleProgress : [];
      const updatedArr = currentArr.includes(moduleId) ? currentArr : [...currentArr, moduleId];
      const updated = {
        ...prev,
        xp: prev.xp + (options.xp_earned || 120),
        moduleProgress: updatedArr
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
      goToRegister,
      resetOnboarding,
      loginUser,
      logoutUser,
      currentView,
      setCurrentView,
      language,
      changeLanguage,
      t,
      isOnline,
      syncStatus,
      showOnboarding,
      setShowOnboarding,
      addXp,
      isAuthLoading,
      activeSportContent,
      recordQuizResult,
      recordScenarioResult,
      updateAthleteStats,
      completeLearningModule,
      isInstallable: Boolean(installPromptEvent),
      promptInstall
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
