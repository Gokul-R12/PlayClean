// Lightweight API Service Layer for Future Spring Boot REST Integration

export const apiService = {
  baseUrl: '/api',

  async request(endpoint, options = {}) {
    // Placeholder method ready for future fetch() calls to Spring Boot
    console.log(`[API Service Mock Call]: ${endpoint}`, options);
    return Promise.resolve({ success: true, message: 'Mock REST response' });
  },

  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  async post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
  }
};
