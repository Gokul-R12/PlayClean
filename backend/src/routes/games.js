import express from 'express';
import { repository } from '../db/repository.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get Scenarios
router.get('/', authenticateToken, async (req, res) => {
  try {
    const scenarios = await repository.scenarios.getAll();
    res.json({ success: true, scenarios });
  } catch (error) {
    console.error('Get scenarios error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Current User's Scenario Attempts
router.get('/attempts', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const attempts = await repository.scenarios.getUserAttempts(userId);
    res.json({ success: true, attempts });
  } catch (error) {
    console.error('Get scenario attempts error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Submit Scenario Decision
router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { choice_index } = req.body;
    const userId = req.user.id;

    const scenario = await repository.scenarios.findById(id);
    if (!scenario) return res.status(404).json({ success: false, message: 'Scenario not found' });

    const choice = scenario.choices_json ? scenario.choices_json[choice_index] : null;
    if (!choice) return res.status(400).json({ success: false, message: 'Invalid choice selected' });

    const isCorrect = choice.is_correct;
    const xpEarned = isCorrect ? (scenario.xp_reward || 150) : 20;

    await repository.scenarios.recordAttempt({
      id: 'sa-' + Date.now(),
      user_id: userId,
      scenario_id: id,
      choice_made: parseInt(choice_index),
      outcome_summary: choice.feedback,
      decision_score: isCorrect ? 95 : 40,
      xp_earned: xpEarned,
      attempted_at: new Date()
    });

    const updatedAthlete = await repository.athleteProfiles.incrementXp(userId, xpEarned, isCorrect);

    res.json({
      success: true,
      is_correct: isCorrect,
      feedback: choice.feedback,
      decision_score: isCorrect ? 95 : 40,
      xp_earned: xpEarned,
      updated_xp: updatedAthlete ? updatedAthlete.xp : 0,
      updated_level: updatedAthlete ? updatedAthlete.level_num : 1,
      level_title: updatedAthlete ? updatedAthlete.level_title : 'Level 1 — Rookie',
      streak_count: updatedAthlete ? updatedAthlete.streak_count : 1,
      knowledge_score: updatedAthlete ? updatedAthlete.knowledge_score : 70,
      newly_unlocked_badges: updatedAthlete ? (updatedAthlete.newly_unlocked_badges || []) : [],
      all_badges: updatedAthlete ? (updatedAthlete.all_badges || []) : []
    });
  } catch (error) {
    console.error('Complete scenario error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;

