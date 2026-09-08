import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { repository } from '../db/repository.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Admin System Metrics
router.get('/metrics', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const metrics = await repository.admin.getMetrics();
    res.json({
      success: true,
      metrics
    });
  } catch (error) {
    console.error('Admin metrics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Manage Users
router.get('/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const usersWithProfiles = await repository.admin.getUsers();
    res.json({ success: true, users: usersWithProfiles });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add / Update Quiz Question
router.post('/quizzes', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { question_text, topic, difficulty, options, correct_index, explanation, xp_reward, sport_id } = req.body;
    if (!question_text || !options || correct_index === undefined) {
      return res.status(400).json({ success: false, message: 'Missing required quiz fields' });
    }

    const newQuestion = {
      id: 'q-' + uuidv4().slice(0, 8),
      sport_id: sport_id || 'sp-1',
      topic: topic || 'General Anti-Doping',
      difficulty: difficulty || 'MEDIUM',
      question_text,
      options_json: Array.isArray(options) ? options : JSON.parse(options),
      correct_option_index: parseInt(correct_index),
      explanation: explanation || 'Refer to WADA code.',
      xp_reward: parseInt(xp_reward) || 100
    };

    await repository.admin.addQuizQuestion(newQuestion);
    res.status(201).json({ success: true, message: 'Quiz question added', quiz: newQuestion });
  } catch (error) {
    console.error('Admin add quiz error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add / Update Prohibited Substance
router.post('/substances', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { name, category, description, wada_code, is_prohibited_in_competition, is_prohibited_out_of_competition, brand_names, medical_uses, health_risks } = req.body;
    if (!name || !category) {
      return res.status(400).json({ success: false, message: 'Substance name and category required' });
    }

    const newSubstance = {
      id: 'sub-' + uuidv4().slice(0, 8),
      name,
      category,
      description: description || '',
      wada_code: wada_code || 'S0',
      is_prohibited_in_competition: is_prohibited_in_competition !== false,
      is_prohibited_out_of_competition: is_prohibited_out_of_competition === true,
      specified_substance: true,
      common_brand_names: brand_names || '',
      medical_uses: medical_uses || '',
      health_risks: health_risks || '',
      last_verified: new Date().toISOString().split('T')[0],
      official_source: 'WADA / NADA 2026 Prohibited List'
    };

    await repository.admin.addSubstance(newSubstance);
    res.status(201).json({ success: true, message: 'Prohibited substance added to database', substance: newSubstance });
  } catch (error) {
    console.error('Admin add substance error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
