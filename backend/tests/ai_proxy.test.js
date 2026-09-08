import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import aiRoutes from '../src/routes/ai.js';

test('Increment 4: AI Proxy Isolation & Fallback States', async (t) => {
  const app = express();
  app.use(express.json());
  app.use('/api/ai', aiRoutes);

  let server;
  let baseUrl;

  await t.test('1. Start server on ephemeral port', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://localhost:${port}/api/ai`;
        resolve();
      });
    });
    assert.ok(baseUrl);
  });

  await t.test('2. POST /api/ai/ask validates missing question parameter', async () => {
    const res = await fetch(`${baseUrl}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '' })
    });
    assert.equal(res.status, 400, '400 on empty question');
    const data = await res.json();
    assert.equal(data.success, false);
  });

  await t.test('3. POST /api/ai/search validates missing query parameter', async () => {
    const res = await fetch(`${baseUrl}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    assert.equal(res.status, 400, '400 on missing query');
    const data = await res.json();
    assert.equal(data.success, false);
  });

  await t.test('4. GET /api/ai/health handles service status gracefully', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const data = await res.json();
    assert.ok(res.status === 200 || res.status === 503, 'Returns 200 when online or 503 when offline');
    assert.ok(data.service.includes('PlayClean'));
    if (res.status === 503) {
      assert.equal(data.ai_service_status, 'OFFLINE');
    }
  });

  await t.test('5. Proxy returns isAiServiceOffline flag when AI service is unreachable', async () => {
    const res = await fetch(`${baseUrl}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: 'What is strict liability?' })
    });
    const data = await res.json();
    // If AI service is online, data.success is true and citations exist
    // If AI service is offline, returns 502/503 with isAiServiceOffline: true
    if (res.status !== 200) {
      assert.ok(res.status === 502 || res.status === 503 || res.status === 504);
      assert.equal(data.isAiServiceOffline, true);
    } else {
      assert.ok(data.success);
      assert.ok(data.answer);
    }
  });

  await t.test('6. Close server', async () => {
    await new Promise((resolve) => server.close(resolve));
  });
});
