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
      updated_xp: updatedAthlete ? updatedAthlete.xp : 0
    });
  } catch (error) {
    console.error('Complete scenario error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
