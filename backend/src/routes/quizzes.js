import express from 'express';
import { repository } from '../db/repository.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get Quiz Questions (Optionally filtered by sport_id or topic)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { topic, sport_id } = req.query;
    const questions = await repository.quizzes.getAll({ topic, sport_id });
    res.json({ success: true, questions });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Submit Quiz Answer
router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { selected_option, question_data } = req.body;
    const userId = req.user.id;

    if (selected_option === undefined || selected_option === null) {
      return res.status(400).json({ success: false, message: 'selected_option is required' });
    }

    let question = await repository.quizzes.findById(id);
    if (!question && question_data) {
      question = await repository.quizzes.findOrCreateQuestion(id, question_data);
    }

    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const selectedIndex = parseInt(selected_option);
    const isCorrect = selectedIndex === question.correct_option_index;
    const xpEarned = isCorrect ? (question.xp_reward || 100) : 10;

    // Record attempt
    await repository.quizzes.recordAttempt({
      id: 'qa-' + Date.now(),
      user_id: userId,
      quiz_id: question.id,
      selected_option: selectedIndex,
      is_correct: isCorrect,
      xp_earned: xpEarned,
      attempted_at: new Date()
    });

    // Update athlete XP, streaks, level & award milestone badges
    const updatedAthlete = await repository.athleteProfiles.incrementXp(userId, xpEarned, isCorrect, question.topic);

    res.json({
      success: true,
      is_correct: isCorrect,
      correct_option_index: question.correct_option_index,
      explanation: question.explanation,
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
    console.error('Submit quiz error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Current User's Quiz Attempts & Answered History
router.get('/attempts', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const attempts = await repository.quizzes.getUserAttempts(userId);
    const answeredQuestionIds = [...new Set(attempts.map(a => a.quiz_id))];
    const totalAnswered = attempts.length;
    const totalCorrect = attempts.filter(a => a.is_correct).length;
    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    res.json({
      success: true,
      attempts,
      answered_question_ids: answeredQuestionIds,
      total_answered: totalAnswered,
      total_correct: totalCorrect,
      accuracy_percent: accuracy
    });
  } catch (error) {
    console.error('Get quiz attempts error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
