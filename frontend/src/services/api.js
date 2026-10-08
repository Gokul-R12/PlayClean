// PlayClean API Client Service
// End-to-end typed-by-convention REST client with explicit offline handling

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || `http://${window.location.hostname}:5000/api`).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 500, data = null, isOffline = false) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.isOffline = isOffline;
  }
}

export const apiService = {
  token: localStorage.getItem('playclean_token') || null,

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('playclean_token', token);
    } else {
      localStorage.removeItem('playclean_token');
    }
  },

  getToken() {
    if (!this.token) {
      this.token = localStorage.getItem('playclean_token') || null;
    }
    return this.token;
  },

  async request(endpoint, options = {}) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${cleanEndpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    };

    // Check browser offline status
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const fallback = this.getOfflineFallback(cleanEndpoint, options);
      if (fallback) return fallback;
      throw new ApiError('You are currently offline. Please check your network connection.', 0, null, true);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMsg = (data && (data.message || data.error)) || `API request failed with status ${response.status}`;
        throw new ApiError(errorMsg, response.status, data, false);
      }

      return data;
    } catch (err) {
      if (err instanceof ApiError) {
        throw err;
      }

      // Network level failure (e.g. server down or connection refused)
      console.warn(`[API Network Error] ${url} failed:`, err.message);
      throw new ApiError(
        'Unable to connect to PlayClean API server. Please ensure the backend is running.',
        0,
        null,
        false
      );
    }
  },

  // Helper HTTP methods
  get(endpoint, params = {}) {
    const query = new URLSearchParams();
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    }
    const qStr = query.toString();
    const fullEndpoint = qStr ? `${endpoint}?${qStr}` : endpoint;
    return this.request(fullEndpoint, { method: 'GET' });
  },

  post(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  },

  // Deliberate, explicit offline fallback data (labelled clearly)
  getOfflineFallback(endpoint, options) {
    if (endpoint === '/athlete/dashboard') {
      return {
        success: true,
        isOfflineFallback: true,
        athlete: {
          user_id: 'usr-offline',
          name: 'Athlete (Offline)',
          sport: 'Athletics',
          sport_icon: '🏃',
          level_num: 1,
          level_title: 'Level 1 — Rookie',
          xp: 250,
          xp_next_level: 1000,
          streak_count: 1,
          knowledge_score: 70,
          today_progress_percent: 50,
          scores: { medicine_safety: 70, tue: 60, testing: 75, prohibited_substances: 65 },
          badges: [],
          daily_quest: {
            id: 'offline-quest-1',
            title: 'Cold Medicine Safety Challenge',
            scenario: 'Check ingredients of over-the-counter cold medicines before taking them.',
            estimated_minutes: 3,
            xp_reward: 100
          }
        }
      };
    }

    if (endpoint.startsWith('/substances')) {
      return {
        success: true,
        isOfflineFallback: true,
        substances: [
          {
            id: 'sub-1',
            name: 'Pseudoephedrine',
            category: 'Stimulants',
            wada_code: 'S6',
            description: 'Decongestant found in cold medicines. Prohibited in-competition above threshold.',
            is_prohibited_in_competition: true,
            is_prohibited_out_of_competition: false,
            common_brand_names: 'Sudafed, Actifed, Coldact',
            medical_uses: 'Nasal decongestant',
            health_risks: 'Hypertension, tachycardia',
            last_verified: '2026-01-01'
          }
        ]
      };
    }

    if (endpoint.startsWith('/coach/dashboard')) {
      return {
        success: true,
        isOfflineFallback: true,
        academy: {
          id: 'acad-1',
          name: 'National Sports Academy (Offline)',
          code: 'NSA-IND-01',
          compliance_score: 84,
          total_athletes: 12,
          active_athletes: 12,
          avg_knowledge_score: 84,
          avg_tue_score: 56,
          completion_rate: 88,
          risk_alerts: [
            { id: 'risk-1', severity: 'HIGH', title: '5 Athletes require TUE training', message: 'Offline cache snapshot: low TUE mastery.' }
          ],
          athletes: []
        }
      };
    }

    if (endpoint.startsWith('/admin/metrics')) {
      return {
        success: true,
        isOfflineFallback: true,
        metrics: {
          total_users: 520,
          total_athletes: 480,
          total_coaches: 25,
          total_academies: 5,
          total_quizzes_completed: 2450,
          total_scans_performed: 890,
          total_substances_in_db: 10,
          platform_compliance_rate: 86
        }
      };
    }

    if (endpoint.startsWith('/admin/users')) {
      return {
        success: true,
        isOfflineFallback: true,
        users: []
      };
    }

    if (endpoint.startsWith('/leaderboard')) {
      return {
        success: true,
        isOfflineFallback: true,
        leaderboard: [
          { rank: 1, name: 'Rahul Nair', sport: 'Swimming', sportIcon: '🏊', knowledgeScore: 93, xp: 3100, level: 'Level 5 — Anti-Doping Pro', streak: 14 },
          { rank: 2, name: 'Aarav Kumar', sport: 'Athletics', sportIcon: '🏃', knowledgeScore: 84, xp: 2450, level: 'Level 4 — Clean Champion', streak: 7 },
          { rank: 3, name: 'Priya Sharma', sport: 'Weightlifting', sportIcon: '🏋️', knowledgeScore: 78, xp: 1850, level: 'Level 3 — Clean Competitor', streak: 5 },
          { rank: 4, name: 'Karthik Raja', sport: 'Football', sportIcon: '⚽', knowledgeScore: 69, xp: 1200, level: 'Level 2 — Aware Athlete', streak: 3 },
          { rank: 5, name: 'Sneha Patel', sport: 'Cricket', sportIcon: '🏏', knowledgeScore: 55, xp: 450, level: 'Level 1 — Rookie', streak: 2 }
        ]
      };
    }

    if (endpoint.startsWith('/games')) {
      return {
        success: true,
        isOfflineFallback: true,
        scenarios: [
          {
            id: 'sc-1',
            title: 'Post-Match Doping Control Walkthrough',
            description: 'A DCO notifies you for sample collection after competition.',
            initial_prompt: 'The DCO approaches you immediately after crossing the finish line.',
            choices_json: [
              { text: 'Accompany DCO immediately and remain in direct line of sight', is_correct: true, feedback: 'Correct! Continuous observation is mandatory.' },
              { text: 'Leave without signing the form', is_correct: false, feedback: 'Evading collection is a violation.' }
            ],
            xp_reward: 150
          }
        ]
      };
    }

    if (endpoint.startsWith('/athlete/modules')) {
      return {
        success: true,
        isOfflineFallback: true,
        modules: [
          { id: 'mod-1', order: 1, title: 'Anti-Doping Basics', gameplay_title: 'Meet the Rules', desc: 'Strict Liability principle & athlete personal duty under NADA India Code', topic: 'strict_liability', xp_reward: 120, lessons_count: 4, status: 'current' },
          { id: 'mod-2', order: 2, title: 'Prohibited Substances', gameplay_title: 'Spot the Risk', desc: 'Visual identification game spotting high-risk items and stimulants', topic: 'prohibited_list', xp_reward: 130, lessons_count: 4, status: 'locked' },
          { id: 'mod-3', order: 3, title: 'Medicine Safety & OCR', gameplay_title: 'The Medicine Check', desc: 'Interactive scan, analyze, and decide investigation with OCR', topic: 'medicine_safety', xp_reward: 140, lessons_count: 3, status: 'locked' },
          { id: 'mod-4', order: 4, title: 'Supplements', gameplay_title: 'Supplement Detective', desc: 'Inspect supplement labels, uncover hidden DMAA, and identify risks', topic: 'supplements', xp_reward: 140, lessons_count: 3, status: 'locked' },
          { id: 'mod-5', order: 5, title: 'TUE & Medical Situations', gameplay_title: "Coach's Decision", desc: 'Branching scenario making critical medical decisions and seeing consequences', topic: 'tue', xp_reward: 150, lessons_count: 3, status: 'locked' },
          { id: 'mod-6', order: 6, title: 'Testing & Athlete Responsibilities', gameplay_title: 'Competition Day', desc: 'Mini-game stepping through competition day, chaperone, sample collection & DCF', topic: 'testing', xp_reward: 160, lessons_count: 4, status: 'locked' },
          { id: 'mod-7', order: 7, title: 'Final Challenge', gameplay_title: 'Clean Champion Run', desc: 'Fast-paced mission combining speed identification, missing words, and scenario pledge', topic: 'clean_champion', xp_reward: 200, lessons_count: 4, status: 'locked' }
        ],
        total_modules: 7,
        completed_count: 0
      };
    }

    return null;
  },

  // ==========================================
  // TYPED SERVICE DOMAINS
  // ==========================================

  // Authentication
  auth: {
    login(credentials) {
      return apiService.post('/auth/login', credentials);
    },
    register(userData) {
      return apiService.post('/auth/register', userData);
    },
    me() {
      return apiService.get('/auth/me');
    }
  },

  // Athlete
  athlete: {
    getDashboard() {
      return apiService.get('/athlete/dashboard');
    },
    updateProfile(updates) {
      return apiService.put('/athlete/profile', updates);
    },
    getRecommendations() {
      return apiService.get('/athlete/recommendations');
    },
    getModules() {
      return apiService.get('/athlete/modules');
    },
    completeModule(moduleId, data = {}) {
      return apiService.post(`/athlete/modules/${moduleId}/complete`, data);
    }
  },

  // Quizzes
  quizzes: {
    getQuestions(params = {}) {
      return apiService.get('/quizzes', params);
    },
    submitAnswer(quizId, { selected_option, question_data }) {
      return apiService.post(`/quizzes/${quizId}/submit`, { selected_option, question_data });
    },
    getAttempts() {
      return apiService.get('/quizzes/attempts');
    }
  },

  // Scanner & OCR
  scanner: {
    check(data) {
      return apiService.post('/scanner/check', data);
    },
    checkBarcode(data) {
      return apiService.post('/scanner/barcode', data);
    },
    getHistory() {
      return apiService.get('/scanner/history');
    }
  },

  // Substances Explorer
  substances: {
    getAll(params = {}) {
      return apiService.get('/substances', params);
    },
    getById(id) {
      return apiService.get(`/substances/${id}`);
    }
  },

  // Coach & Academy Management
  coach: {
    getDashboard() {
      return apiService.get('/coach/dashboard');
    }
  },

  // Admin Console
  admin: {
    getMetrics() {
      return apiService.get('/admin/metrics');
    },
    getUsers() {
      return apiService.get('/admin/users');
    },
    addQuiz(quizData) {
      return apiService.post('/admin/quizzes', quizData);
    },
    addSubstance(substanceData) {
      return apiService.post('/admin/substances', substanceData);
    }
  },

  // Leaderboard
  leaderboard: {
    get(params = {}) {
      return apiService.get('/leaderboard', params);
    }
  },

  // Games & Scenario Simulator
  games: {
    getScenarios() {
      return apiService.get('/games');
    },
    getAttempts() {
      return apiService.get('/games/attempts');
    },
    completeScenario(scenarioId, { choice_index }) {
      return apiService.post(`/games/${scenarioId}/complete`, { choice_index });
    }
  },

  // AI Knowledge Engine (Proxied through backend)
  ai: {
    health() {
      return apiService.get('/ai/health');
    },
    ask(data) {
      return apiService.post('/ai/ask', data);
    },
    search(data) {
      return apiService.post('/ai/search', data);
    },
    generateQuiz(data) {
      return apiService.post('/ai/generate-quiz', data);
    },
    generateGroundedQuiz(data) {
      return apiService.post('/ai/generate-grounded-quiz', data);
    },
    getGroundedModules() {
      return apiService.get('/ai/grounded-modules');
    },
    getGroundedModule(topic) {
      return apiService.get(`/ai/grounded-module/${encodeURIComponent(topic)}`);
    },
    getKnowledgeStats() {
      return apiService.get('/ai/knowledge/stats');
    },
    analyzeGap(data) {
      return apiService.post('/ai/analyze-gap', data);
    }
  }
};

export default apiService;

