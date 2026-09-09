import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'http';
import app from '../src/server.js';
import { generateToken } from '../src/middleware/auth.js';
import { repository } from '../src/db/repository.js';
import { initializeDatabase, closeDatabase } from '../src/db/connection.js';

let server;
let baseUrl;
let athleteToken;
let testAthleteUser = {
  id: 'usr-ath-1',
  email: 'aarav@playclean.org',
  role: 'athlete'
};

before(async () => {
  await initializeDatabase();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      athleteToken = generateToken(testAthleteUser);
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

describe('Phase 3 Learning Persistence & OCR Flow Tests', () => {

  it('GET /api/athlete/modules returns all 7 sequential modules with status', async () => {
    const res = await fetch(`${baseUrl}/api/athlete/modules`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(Array.isArray(data.modules));
    assert.strictEqual(data.total_modules, 7);
    
    // First module should be unlocked ('current' or 'completed')
    const firstMod = data.modules[0];
    assert.strictEqual(firstMod.id, 'mod-1');
    assert.ok(firstMod.status === 'current' || firstMod.status === 'completed');
  });

  it('POST /api/athlete/modules/:id/complete marks module completed and awards XP/stats', async () => {
    const res = await fetch(`${baseUrl}/api/athlete/modules/mod-1/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${athleteToken}`
      },
      body: JSON.stringify({
        completed_lessons: ['lesson-1', 'lesson-2', 'lesson-3'],
        score: 100,
        xp_earned: 100
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.module_id, 'mod-1');
    assert.ok(data.user_progress);
    assert.ok(data.updated_athlete);
    assert.ok(typeof data.updated_athlete.xp === 'number');
    assert.ok(typeof data.updated_athlete.level_num === 'number');
    assert.ok(data.updated_athlete.level_title);

    // Verify progression in subsequent fetch: mod-1 completed, mod-2 unlocked
    const verifyRes = await fetch(`${baseUrl}/api/athlete/modules`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    const verifyData = await verifyRes.json();
    const mod1 = verifyData.modules.find(m => m.id === 'mod-1');
    const mod2 = verifyData.modules.find(m => m.id === 'mod-2');
    assert.strictEqual(mod1.status, 'completed');
    assert.ok(mod2.status === 'current' || mod2.status === 'completed');
  });

  it('POST /api/games/:id/complete returns full updated progression stats', async () => {
    const res = await fetch(`${baseUrl}/api/games/sc-1/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${athleteToken}`
      },
      body: JSON.stringify({ choice_index: 0 })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.feedback);
    assert.ok(typeof data.updated_xp === 'number');
    assert.ok(typeof data.updated_level === 'number');
    assert.ok(data.level_title);
    assert.ok(typeof data.streak_count === 'number');
    assert.ok(typeof data.knowledge_score === 'number');
    assert.ok(Array.isArray(data.newly_unlocked_badges));
    assert.ok(Array.isArray(data.all_badges));
  });

  it('GET /api/games/attempts retrieves recorded scenario attempts', async () => {
    const res = await fetch(`${baseUrl}/api/games/attempts`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(Array.isArray(data.attempts));
    assert.ok(data.attempts.length > 0);
  });

  it('GET /api/auth/me hydates moduleProgress and scenarioAttempts for athlete', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.user);
    assert.ok(data.user.moduleProgress);
    assert.ok(Array.isArray(data.user.moduleProgress.modules));
    assert.ok(Array.isArray(data.user.scenarioAttempts));
    assert.ok(Array.isArray(data.user.answeredQuestionIds));
  });

  it('POST /api/scanner/check detects prohibited ingredient from extracted text', async () => {
    const res = await fetch(`${baseUrl}/api/scanner/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${athleteToken}`
      },
      body: JSON.stringify({
        medicine_name: 'Coldact Capsule',
        scanned_text: 'Contains Active Ingredients: Pseudoephedrine Hydrochloride 60mg, Paracetamol 500mg'
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.risk_category, 'Potentially Prohibited');
    assert.ok(data.matched_substances.length > 0);
    assert.ok(data.disclaimer);
    assert.ok(data.disclaimer.includes('educational'));
  });

  it('POST /api/scanner/check returns benign category for safe ingredient', async () => {
    const res = await fetch(`${baseUrl}/api/scanner/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${athleteToken}`
      },
      body: JSON.stringify({
        medicine_name: 'Paracetamol 650mg',
        scanned_text: 'Composition: Each uncoated tablet contains Paracetamol IP 650mg'
      })
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.risk_category, 'No Relevant Match Found');
    assert.ok(data.disclaimer);
  });

  it('GET /api/ai/health returns proxy status and configuration', async () => {
    const res = await fetch(`${baseUrl}/api/ai/health`);
    assert.ok([200, 503].includes(res.status));
    const data = await res.json();
    assert.ok(data.service);
    assert.ok(data.ai_service_status);
  });

});
