import express from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get Scenarios
router.get('/', authenticateToken, (req, res) => {
  res.json({ success: true, scenarios: db.scenarios });
});

// Submit Scenario Decision
router.post('/:id/complete', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { choice_index } = req.body;
  const userId = req.user.id;

  const scenario = db.scenarios.find(s => s.id === id);
  if (!scenario) return res.status(404).json({ success: false, message: 'Scenario not found' });

  const choice = scenario.choices_json[choice_index];
  if (!choice) return res.status(400).json({ success: false, message: 'Invalid choice selected' });

  const isCorrect = choice.is_correct;
  const xpEarned = isCorrect ? scenario.xp_reward : 20;

  db.scenario_attempts.push({
    id: 'sa-' + Date.now(),
    user_id: userId,
    scenario_id: id,
    choice_made: parseInt(choice_index),
    outcome_summary: choice.feedback,
    decision_score: isCorrect ? 95 : 40,
    xp_earned: xpEarned,
    attempted_at: new Date()
  });

  const athlete = db.athlete_profiles.find(ap => ap.user_id === userId);
  if (athlete) {
    athlete.xp += xpEarned;
    athlete.testing_score = Math.min(100, athlete.testing_score + 3);
  }

  res.json({
    success: true,
    is_correct: isCorrect,
    feedback: choice.feedback,
    decision_score: isCorrect ? 95 : 40,
    xp_earned: xpEarned,
    updated_xp: athlete ? athlete.xp : 0
  });
});

export default router;
