import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import { repository } from '../src/db/repository.js';
import athleteRoutes from '../src/routes/athlete.js';
import coachRoutes from '../src/routes/coach.js';
import adminRoutes from '../src/routes/admin.js';

test('Increment 3: Role-Based Authorization & Dashboard Protection', async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/athlete', athleteRoutes);
  app.use('/api/coach', coachRoutes);
  app.use('/api/admin', adminRoutes);

  const secret = process.env.JWT_SECRET || 'playclean-jwt-super-secret-key-2026';

  const athleteUser = { id: 'usr-rbac-ath-1', email: 'athlete-rbac@playclean.org', role: 'athlete', full_name: 'RBAC Athlete' };
  const coachUser = { id: 'usr-rbac-coach-1', email: 'coach-rbac@playclean.org', role: 'coach', full_name: 'RBAC Coach' };
  const adminUser = { id: 'usr-rbac-admin-1', email: 'admin-rbac@playclean.org', role: 'admin', full_name: 'RBAC Admin' };

  await repository.users.create(athleteUser);
  await repository.users.create(coachUser);
  await repository.users.create(adminUser);

  await repository.athleteProfiles.create({
    user_id: athleteUser.id,
    sport_id: 'sp-1',
    athlete_level: 'State',
    xp: 200
  });

  await repository.coachProfiles.create({
    user_id: coachUser.id,
    academy_id: 'acad-1',
    designation: 'Head Coach'
  });

  const athleteToken = jwt.sign(athleteUser, secret, { expiresIn: '1h' });
  const coachToken = jwt.sign(coachUser, secret, { expiresIn: '1h' });
  const adminToken = jwt.sign(adminUser, secret, { expiresIn: '1h' });

  let server;
  let baseUrl;

  await t.test('1. Start test server', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}/api`;
        resolve();
      });
    });
    assert.ok(baseUrl);
  });

  await t.test('2. Unauthenticated access is rejected with 401', async () => {
    const res = await fetch(`${baseUrl}/athlete/dashboard`);
    assert.equal(res.status, 401);
  });

  await t.test('3. Athlete role permissions', async () => {
    // Can access athlete dashboard
    const athRes = await fetch(`${baseUrl}/athlete/dashboard`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    assert.equal(athRes.status, 200, 'Athlete can access athlete dashboard');

    // CANNOT access coach dashboard (403 Forbidden)
    const coachRes = await fetch(`${baseUrl}/coach/dashboard`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    assert.equal(coachRes.status, 403, 'Athlete denied from coach dashboard');

    // CANNOT access admin metrics (403 Forbidden)
    const adminRes = await fetch(`${baseUrl}/admin/metrics`, {
      headers: { Authorization: `Bearer ${athleteToken}` }
    });
    assert.equal(adminRes.status, 403, 'Athlete denied from admin dashboard');
  });

  await t.test('4. Coach role permissions', async () => {
    // Can access coach dashboard
    const coachRes = await fetch(`${baseUrl}/coach/dashboard`, {
      headers: { Authorization: `Bearer ${coachToken}` }
    });
    assert.equal(coachRes.status, 200, 'Coach can access coach dashboard');

    // CANNOT access admin metrics (403 Forbidden)
    const adminRes = await fetch(`${baseUrl}/admin/metrics`, {
      headers: { Authorization: `Bearer ${coachToken}` }
    });
    assert.equal(adminRes.status, 403, 'Coach denied from admin dashboard');
  });

  await t.test('5. Admin role permissions (Super-Admin)', async () => {
    // Can access admin metrics
    const adminRes = await fetch(`${baseUrl}/admin/metrics`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(adminRes.status, 200, 'Admin can access admin metrics');

    // Can access coach dashboard
    const coachRes = await fetch(`${baseUrl}/coach/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(coachRes.status, 200, 'Admin can view coach dashboard');
  });

  await t.test('6. Close server', async () => {
    await new Promise((resolve) => server.close(resolve));
  });
});
