import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { repository } from '../src/db/repository.js';
import quizRoutes from '../src/routes/quizzes.js';

test('Increment 1: HTTP API Quizzes Flow', async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/quizzes', quizRoutes);

  const testUserId = 'usr-http-athlete-' + Date.now();
  const secret = process.env.JWT_SECRET || 'playclean-jwt-super-secret-key-2026';

  // Create test user and token
  await repository.users.create({
    id: testUserId,
    full_name: 'HTTP Athlete',
    email: `http-athlete-${Date.now()}@playclean.org`,
    password_hash: 'dummyhash',
    role: 'athlete'
  });

  await repository.athleteProfiles.create({
    user_id: testUserId,
    sport_id: 'sp-1',
    athlete_level: 'National',
    xp: 500,
    level_num: 1,
    level_title: 'Level 1 — Rookie',
    streak_count: 2,
    knowledge_score: 75
  });

  const token = jwt.sign({ id: testUserId, email: 'athlete@test.com', role: 'athlete' }, secret, { expiresIn: '1h' });

  let server;
  let baseUrl;

  await t.test('1. Start server on ephemeral port', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}/api/quizzes`;
        resolve();
      });
    });
    assert.ok(baseUrl);
  });

  await t.test('2. GET /api/quizzes requires auth', async () => {
    const res = await fetch(baseUrl);
    assert.equal(res.status, 401, 'Unauthorized without token');
  });

  await t.test('3. GET /api/quizzes with valid token returns questions', async () => {
    const res = await fetch(baseUrl, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.ok(Array.isArray(data.questions));
  });

  await t.test('4. POST /api/quizzes/:id/submit with curriculum question payload', async () => {
    const questionId = 'q-http-curriculum-' + Date.now();
    const payload = {
      selected_option: 1,
      question_data: {
        id: questionId,
        topic: 'Medicine Safety',
        question: 'What is the safe procedure before taking any OTC medication?',
        options: ['Take without checking', 'Check WADA/NADA prohibited list', 'Ask teammate', 'Double dosage'],
        correct_index: 1,
        explanation: 'Athletes must always verify medications against WADA rules.',
        xp: 100
      }
    };

    const res = await fetch(`${baseUrl}/${questionId}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.equal(data.is_correct, true);
    assert.equal(data.xp_earned, 100);
    assert.equal(data.updated_xp, 600);
    assert.ok(data.level_title);
    assert.ok(Array.isArray(data.newly_unlocked_badges));
  });

  await t.test('5. GET /api/quizzes/attempts returns recorded user attempts', async () => {
    const res = await fetch(`${baseUrl}/attempts`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.ok(data.total_answered >= 1);
    assert.ok(data.total_correct >= 1);
    assert.ok(Array.isArray(data.answered_question_ids));
  });

  await t.test('6. Close server', async () => {
    await new Promise((resolve) => server.close(resolve));
  });
});
