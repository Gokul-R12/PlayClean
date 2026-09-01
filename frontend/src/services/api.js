// PlayClean API Client Service with Automatic Local Fallback

const API_BASE_URL = '/api';

export const apiService = {
  token: localStorage.getItem('playclean_token') || null,

  setToken(token) {
    this.token = token;
    if (token) localStorage.setItem('playclean_token', token);
    else localStorage.removeItem('playclean_token');
  },

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...options.headers
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'API request failed');
      return data;
    } catch (err) {
      console.warn(`[API Offline Fallback] Endpoint ${endpoint} fell back to local execution:`, err.message);
      return this.fallbackHandler(endpoint, options);
    }
  },

  fallbackHandler(endpoint, options) {
    // Offline / Standalone Mock Engine
    if (endpoint === '/auth/login') {
      const body = JSON.parse(options.body || '{}');
      const role = body.email && body.email.includes('coach') ? 'coach' : body.email && body.email.includes('admin') ? 'admin' : 'athlete';
      return {
        success: true,
        token: 'mock-jwt-token-playclean-2026',
        user: {
          id: 'usr-ath-1',
          full_name: role === 'coach' ? 'Coach Vikram Singh' : role === 'admin' ? 'Dr. Rajesh Sharma' : 'Aarav Kumar',
          email: body.email || 'aarav@playclean.org',
          role: role,
          preferred_language: 'en',
          country: 'India'
        }
      };
    }
    
    if (endpoint === '/athlete/dashboard') {
      return {
        success: true,
        athlete: {
          user_id: 'usr-ath-1',
          name: 'Aarav Kumar',
          sport: 'Athletics',
          sport_icon: '🏃',
          level_num: 4,
          level_title: 'Level 4 — Clean Champion',
          xp: 2450,
          xp_next_level: 4000,
          streak_count: 7,
          knowledge_score: 84,
          today_progress_percent: 72,
          scores: { medicine_safety: 82, tue: 54, testing: 91, prohibited_substances: 71 },
          badges: [
            { id: 'b-1', name: 'First Quest', icon: '🏅' },
            { id: 'b-2', name: '7-Day Streak', icon: '🔥' },
            { id: 'b-3', name: 'Medicine Checker', icon: '💊' },
            { id: 'b-6', name: 'Clean Champion', icon: '🏆' }
          ],
          daily_quest: {
            id: 'q-1',
            title: 'Athletics Cold Medicine Challenge',
            scenario: 'You have training tomorrow and develop a severe cold. You find an OTC cough syrup at home. What should you do first?',
            estimated_minutes: 3,
            xp_reward: 100
          }
        }
      };
    }

    return { success: true, message: 'Offline fallback executed' };
  }
};
