import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { repository } from '../src/db/repository.js';
import scannerRoutes from '../src/routes/scanner.js';
import substanceRoutes from '../src/routes/substances.js';

test('Increment 2: Scanner & Substance Explorer Flow', async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/scanner', scannerRoutes);
  app.use('/api/substances', substanceRoutes);

  const testUserId = 'usr-scanner-athlete-' + Date.now();
  const secret = process.env.JWT_SECRET || 'playclean-jwt-super-secret-key-2026';

  await repository.users.create({
    id: testUserId,
    full_name: 'Scanner Athlete',
    email: `scanner-${Date.now()}@playclean.org`,
    password_hash: 'dummyhash',
    role: 'athlete'
  });

  const token = jwt.sign({ id: testUserId, email: 'scanner@test.com', role: 'athlete' }, secret, { expiresIn: '1h' });

  let server;
  let baseUrl;

  await t.test('1. Start server on ephemeral port', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}/api`;
        resolve();
      });
    });
    assert.ok(baseUrl);
  });

  await t.test('2. GET /api/substances lists substances and supports category filter', async () => {
    const res = await fetch(`${baseUrl}/substances?category=Stimulants`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.ok(Array.isArray(data.substances));
    assert.ok(data.substances.length > 0);
    assert.ok(data.substances.some(s => s.name === 'Pseudoephedrine'));
  });

  await t.test('3. GET /api/substances supports search query', async () => {
    const res = await fetch(`${baseUrl}/substances?search=Clenbuterol`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.ok(data.substances.some(s => s.name === 'Clenbuterol'));
  });

  await t.test('4. GET /api/substances/:id returns single substance detail', async () => {
    const res = await fetch(`${baseUrl}/substances/sub-1`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.equal(data.substance.name, 'Pseudoephedrine');
    assert.equal(data.substance.wada_code, 'S6');
  });

  await t.test('5. POST /api/scanner/check with prohibited medicine flags Potentially Prohibited & includes disclaimer', async () => {
    const res = await fetch(`${baseUrl}/scanner/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        medicine_name: 'Coldact Capsule',
        scanned_text: 'Contains Pseudoephedrine Hydrochloride 60mg'
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.equal(data.risk_category, 'Potentially Prohibited');
    assert.ok(data.disclaimer, 'Preserves mandatory safety disclaimer');
    assert.ok(data.disclaimer.includes('educational and informational'));
    assert.ok(data.matched_substances.length > 0);
  });

  await t.test('6. POST /api/scanner/check with unverified substance does NOT claim cleared', async () => {
    const res = await fetch(`${baseUrl}/scanner/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        medicine_name: 'Herbal Energy Herbal Extract Unknown XYZ',
        scanned_text: 'Generic unknown supplement extract'
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    // Crucial requirement: NEVER claim cleared
    assert.notEqual(data.risk_category, 'Cleared');
    assert.notEqual(data.risk_category, 'Approved');
    assert.ok(data.risk_category.includes('Requires Verification'));
  });

  await t.test('7. GET /api/scanner/history retrieves recorded scan audit history', async () => {
    const res = await fetch(`${baseUrl}/scanner/history`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.success);
    assert.ok(Array.isArray(data.history));
    assert.ok(data.history.length >= 2, 'Contains at least 2 recorded scans');
  });

  await t.test('8. Close server', async () => {
    await new Promise((resolve) => server.close(resolve));
  });
});
