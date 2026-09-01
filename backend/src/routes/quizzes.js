import express from 'express';
import { db } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get Quiz Questions (Optionally filtered by sport_id or topic)
router.get('/', authenticateToken, (req, res) => {
  const { topic, sport_id } = req.query;
  let questions = db.quiz_questions;

  if (topic) {
    questions = questions.filter(q => q.topic.toLowerCase() === topic.toLowerCase());
  }

  res.json({ success: true, questions });
});

// Submit Quiz Answer
router.post('/:id/submit', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { selected_option } = req.body;
  const userId = req.user.id;

  const question = db.quiz_questions.find(q => q.id === id);
  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found' });
  }

  const isCorrect = parseInt(selected_option) === question.correct_option_index;
  const xpEarned = isCorrect ? question.xp_reward : 10;

  // Record attempt
  db.quiz_attempts.push({
    id: 'qa-' + Date.now(),
    user_id: userId,
    quiz_id: id,
    selected_option: parseInt(selected_option),
    is_correct: isCorrect,
    xp_earned: xpEarned,
    attempted_at: new Date()
  });

  // Update athlete XP & profile scores
  const athlete = db.athlete_profiles.find(ap => ap.user_id === userId);
  if (athlete) {
    athlete.xp += xpEarned;
    if (isCorrect) {
      athlete.knowledge_score = Math.min(100, athlete.knowledge_score + 2);
    }
    // Check level progression
    const newLevel = Math.floor(athlete.xp / 1000) + 1;
    if (newLevel > athlete.level_num) {
      athlete.level_num = newLevel;
      const titles = ['Rookie', 'Aware Athlete', 'Clean Competitor', 'Clean Champion', 'Anti-Doping Pro', 'Clean Sport Leader'];
      athlete.level_title = `Level ${newLevel} — ${titles[Math.min(newLevel - 1, titles.length - 1)]}`;
    }
  }

  res.json({
    success: true,
    is_correct: isCorrect,
    correct_option_index: question.correct_option_index,
    explanation: question.explanation,
    xp_earned: xpEarned,
    updated_xp: athlete ? athlete.xp : 0
  });
});

export default router;
