import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const DEFAULT_TIMEOUT_MS = 10000;

// Helper to forward requests to Python AI Service with timeout and normalized error isolation
async function forwardToAiService(endpoint, options = {}) {
  const url = `${AI_SERVICE_URL}${endpoint}`;
  const timeoutMs = options.timeout || DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = (data && (data.detail || data.message)) || `AI Service error (${response.status})`;
      const error = new Error(errorMsg);
      error.statusCode = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error(`AI Service request timed out after ${timeoutMs}ms`);
      timeoutErr.statusCode = 504;
      throw timeoutErr;
    }
    throw err;
  }
}

// 1. AI Service Health Check
router.get('/health', async (req, res) => {
  try {
    const healthData = await forwardToAiService('/', { method: 'GET', timeout: 3000 });
    res.json({
      success: true,
      service: 'PlayClean Backend AI Proxy',
      ai_service_status: 'ONLINE',
      ai_service_url: AI_SERVICE_URL,
      details: healthData
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      service: 'PlayClean Backend AI Proxy',
      ai_service_status: 'OFFLINE',
      ai_service_url: AI_SERVICE_URL,
      message: 'AI Service is currently offline or unreachable',
      error: err.message
    });
  }
});

// 2. Ask Grounded AI
router.post('/ask', async (req, res) => {
  const { question, top_k, min_score } = req.body;
  if (!question || typeof question !== 'string' || !question.trim()) {
    return res.status(400).json({ success: false, message: 'Question text is required' });
  }

  try {
    const result = await forwardToAiService('/api/ai/ask', {
      method: 'POST',
      body: JSON.stringify({
        question: question.trim(),
        top_k: top_k ? parseInt(top_k) : 5,
        min_score: min_score !== undefined ? parseFloat(min_score) : null
      })
    });
    res.json({ success: true, ...result });
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to get answer from AI Service',
      isAiServiceOffline: status === 502 || status === 503 || status === 504
    });
  }
});

// 3. Knowledge Semantic Search
router.post('/search', async (req, res) => {
  const { query, top_k, min_score } = req.body;
  if (!query || typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ success: false, message: 'Search query is required' });
  }

  try {
    const result = await forwardToAiService('/api/knowledge/search', {
      method: 'POST',
      body: JSON.stringify({
        query: query.trim(),
        top_k: top_k ? parseInt(top_k) : 5,
        min_score: min_score !== undefined ? parseFloat(min_score) : null
      })
    });
    res.json({ success: true, ...result });
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to search knowledge base',
      isAiServiceOffline: status === 502 || status === 503 || status === 504
    });
  }
});

// 4. Generate Personalized Quiz Question
router.post('/generate-quiz', async (req, res) => {
  const { sport, athlete_level, weak_topic, difficulty } = req.body;

  try {
    const result = await forwardToAiService('/api/ai/generate-quiz', {
      method: 'POST',
      body: JSON.stringify({
        sport: sport || 'Athletics',
        athlete_level: athlete_level || 'State',
        weak_topic: weak_topic || null,
        difficulty: difficulty || 'MEDIUM'
      })
    });
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to generate quiz question',
      isAiServiceOffline: status === 502 || status === 503 || status === 504
    });
  }
});

// 5. Analyze Knowledge Gaps
router.post('/analyze-gap', async (req, res) => {
  const { athlete_id, medicine_safety, tue, testing, prohibited_substances } = req.body;

  try {
    const result = await forwardToAiService('/api/ai/analyze-gap', {
      method: 'POST',
      body: JSON.stringify({
        athlete_id: athlete_id || 'anonymous',
        medicine_safety: medicine_safety ?? 70,
        tue: tue ?? 60,
        testing: testing ?? 75,
        prohibited_substances: prohibited_substances ?? 65
      })
    });
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to analyze knowledge gap',
      isAiServiceOffline: status === 502 || status === 503 || status === 504
    });
  }
});

// 6. Knowledge Stats
router.get('/knowledge/stats', async (req, res) => {
  try {
    const result = await forwardToAiService('/api/knowledge/stats', { method: 'GET', timeout: 5000 });
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to fetch knowledge statistics',
      isAiServiceOffline: true
    });
  }
});

// 7. Grounded Learning Modules Curriculum List
router.get('/grounded-modules', async (req, res) => {
  try {
    const result = await forwardToAiService('/api/ai/grounded-modules', { method: 'GET', timeout: 5000 });
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to fetch grounded modules list',
      isAiServiceOffline: true
    });
  }
});

// 8. Grounded Learning Module Details (with citations & quotes)
router.get('/grounded-module/:topic', async (req, res) => {
  try {
    const topic = encodeURIComponent(req.params.topic);
    const result = await forwardToAiService(`/api/ai/grounded-module/${topic}`, { method: 'GET', timeout: 8000 });
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || `Failed to fetch grounded module for ${req.params.topic}`,
      isAiServiceOffline: true
    });
  }
});

// 9. Generate Grounded Quiz Question (with official citation)
router.post('/generate-grounded-quiz', async (req, res) => {
  const { topic, topic_category, difficulty, sport } = req.body;
  try {
    const result = await forwardToAiService('/api/ai/generate-grounded-quiz', {
      method: 'POST',
      body: JSON.stringify({
        topic: topic || null,
        topic_category: topic_category || topic || null,
        difficulty: difficulty || 'MEDIUM',
        sport: sport || 'Athletics'
      }),
      timeout: 8000
    });
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Failed to generate grounded quiz question',
      isAiServiceOffline: true
    });
  }
});

export default router;
