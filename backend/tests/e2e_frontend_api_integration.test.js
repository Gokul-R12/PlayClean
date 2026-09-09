process.env.NODE_ENV = 'test';
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import app from '../src/server.js';
import { initializeDatabase, closeDatabase } from '../src/db/connection.js';

describe('End-to-End Frontend-to-API Integration Suite', () => {
  let server;
  let baseUrl;
  let athleteToken;
  let coachToken;
  let adminToken;

  before(async () => {
    await initializeDatabase();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      if (typeof server.closeIdleConnections === 'function') server.closeIdleConnections();
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    }
    await closeDatabase();
  });

  describe('1. Authentication & Session Restoration Flow', () => {
    it('POST /api/auth/login logs in athlete (aarav@playclean.org) and returns JWT', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'aarav@playclean.org', password: 'password123' })
      });
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.ok(data.token);
      assert.strictEqual(data.user.email, 'aarav@playclean.org');
      assert.strictEqual(data.user.role, 'athlete');
      athleteToken = data.token;
    });

    it('GET /api/auth/me validates session and restores full athlete profile', async () => {
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${athleteToken}` }
      });
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.user.email, 'aarav@playclean.org');
      assert.ok(data.user.athleteProfile);
      assert.ok(Array.isArray(data.user.badges));
    });

    it('POST /api/auth/login logs in coach (coach@nsa.org) and admin (admin@playclean.org)', async () => {
      const coachRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'coach@nsa.org', password: 'password123' })
      });
      const coachData = await coachRes.json();
      assert.strictEqual(coachRes.status, 200);
      assert.strictEqual(coachData.user.role, 'coach');
      coachToken = coachData.token;

      const adminRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'admin@playclean.org', password: 'password123' })
      });
      const adminData = await adminRes.json();
      assert.strictEqual(adminRes.status, 200);
      assert.strictEqual(adminData.user.role, 'admin');
      adminToken = adminData.token;
    });
  });

  describe('2. Athlete Dashboard & Progression', () => {
    it('GET /api/athlete/dashboard returns stats, level, xp, and streak', async () => {
      const res = await fetch(`${baseUrl}/api/athlete/dashboard`, {
        headers: { Authorization: `Bearer ${athleteToken}` }
      });
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      const athleteData = data.athlete || data.dashboard;
      assert.ok(athleteData);
      assert.strictEqual(typeof athleteData.xp, 'number');
      assert.strictEqual(typeof athleteData.knowledge_score, 'number');
      assert.ok(Array.isArray(athleteData.badges));
    });

    it('GET /api/quizzes loads questions from MySQL', async () => {
      const res = await fetch(`${baseUrl}/api/quizzes`, {
        headers: { Authorization: `Bearer ${athleteToken}` }
      });
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.ok(Array.isArray(data.questions));
      assert.ok(data.questions.length > 0);
      assert.ok(data.questions[0].question || data.questions[0].question_text);
    });

    it('POST /api/quizzes/:id/submit awards XP and records quiz attempt', async () => {
      const qRes = await fetch(`${baseUrl}/api/quizzes`, {
        headers: { Authorization: `Bearer ${athleteToken}` }
      });
      const { questions } = await qRes.json();
      const testQ = questions[0];

      const submitRes = await fetch(`${baseUrl}/api/quizzes/${testQ.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${athleteToken}`
        },
        body: JSON.stringify({
          selected_option: 0,
          question_data: {
            sport_id: 'sp-1',
            topic: testQ.topic || 'General Anti-Doping',
            question: testQ.question || testQ.question_text,
            options_json: testQ.options || testQ.options_json,
            correct_option_index: testQ.correct_option_index ?? 0,
            explanation: 'Standard anti-doping verification.'
          }
        })
      });
      const submitData = await submitRes.json();
      assert.strictEqual(submitRes.status, 200);
      assert.strictEqual(submitData.success, true);
      const xp = submitData.xp_earned ?? submitData.xpAwarded;
      assert.ok(typeof xp === 'number');
    });
  });

  describe('3. Scanner & Substance Explorer Verification', () => {
    it('POST /api/scanner/check identifies Coldact with prohibited substance and disclaimer', async () => {
      const res = await fetch(`${baseUrl}/api/scanner/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${athleteToken}`
        },
        body: JSON.stringify({
          medicine_name: 'Coldact Capsule',
          scanned_text: 'Pseudoephedrine HCl 60mg'
        })
      });
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.risk_category, 'Potentially Prohibited');
      assert.ok(data.disclaimer.includes('educational'));
      assert.ok(data.matched_substances.length > 0);
    });

    it('GET /api/scanner/history returns scan audit record in MySQL', async () => {
      const res = await fetch(`${baseUrl}/api/scanner/history`, {
        headers: { Authorization: `Bearer ${athleteToken}` }
      });
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.ok(Array.isArray(data.history));
      assert.ok(data.history.length > 0);
    });

    it('GET /api/substances returns list of substances from MySQL', async () => {
      const res = await fetch(`${baseUrl}/api/substances?search=Pseudoephedrine`);
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.ok(data.substances.length > 0);
      assert.strictEqual(data.substances[0].wada_code, 'S6');
    });

    it('GET /api/leaderboard returns ranked athletes from MySQL', async () => {
      const res = await fetch(`${baseUrl}/api/leaderboard`);
      const data = await res.json();
      assert.strictEqual(res.status, 200);
      assert.strictEqual(data.success, true);
      assert.ok(Array.isArray(data.leaderboard));
      assert.ok(data.leaderboard.length > 0);
    });
  });

  describe('4. Coach & Admin Role-Based Protection', () => {
    it('GET /api/coach/dashboard accessible by coach and forbidden for athlete', async () => {
      const athleteForbidden = await fetch(`${baseUrl}/api/coach/dashboard`, {
        headers: { Authorization: `Bearer ${athleteToken}` }
      });
      assert.strictEqual(athleteForbidden.status, 403);

      const coachAllowed = await fetch(`${baseUrl}/api/coach/dashboard`, {
        headers: { Authorization: `Bearer ${coachToken}` }
      });
      const coachData = await coachAllowed.json();
      assert.strictEqual(coachAllowed.status, 200);
      assert.strictEqual(coachData.success, true);
      const athletes = coachData.academy?.athletes || coachData.athletes;
      assert.ok(Array.isArray(athletes));
    });

    it('GET /api/admin/metrics accessible by admin and forbidden for coach', async () => {
      const coachForbidden = await fetch(`${baseUrl}/api/admin/metrics`, {
        headers: { Authorization: `Bearer ${coachToken}` }
      });
      assert.strictEqual(coachForbidden.status, 403);

      const adminAllowed = await fetch(`${baseUrl}/api/admin/metrics`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const adminData = await adminAllowed.json();
      assert.strictEqual(adminAllowed.status, 200);
      assert.strictEqual(adminData.success, true);
      assert.ok(adminData.metrics.total_users > 0);
    });
  });

  describe('5. AI Proxy Isolation & Fallback States', () => {
    it('POST /api/ai/ask gracefully returns offline flag when FastAPI service is unreachable', async () => {
      const res = await fetch(`${baseUrl}/api/ai/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${athleteToken}`
        },
        body: JSON.stringify({ question: 'Is paracetamol prohibited in-competition?' })
      });
      const data = await res.json();
      if (res.status === 200) {
        assert.strictEqual(data.success, true);
        assert.ok(data.answer);
      } else {
        assert.ok(res.status === 502 || res.status === 503 || res.status === 504);
        assert.strictEqual(data.isAiServiceOffline, true);
      }
    });
  });
});
