import express from 'express';
import { db } from '../db.js';

const router = express.Router();

router.get('/', (req, res) => {
  const { type = 'global', sport_id } = req.query;

  let profiles = [...db.athlete_profiles];

  if (type === 'sport' && sport_id) {
    profiles = profiles.filter(ap => ap.sport_id === sport_id);
  }

  // Sort primarily by Knowledge Score, secondarily by XP to discourage toxic spamming
  profiles.sort((a, b) => {
    if (b.knowledge_score !== a.knowledge_score) {
      return b.knowledge_score - a.knowledge_score;
    }
    return b.xp - a.xp;
  });

  const leaderboard = profiles.map((p, index) => {
    const user = db.users.find(u => u.id === p.user_id) || { full_name: 'Athlete' };
    const sport = db.sports.find(s => s.id === p.sport_id) || { name: 'Athletics', icon: '🏃' };
    return {
      rank: index + 1,
      user_id: p.user_id,
      name: user.full_name,
      sport: sport.name,
      sport_icon: sport.icon,
      xp: p.xp,
      level_title: p.level_title,
      knowledge_score: p.knowledge_score,
      streak: p.streak_count
    };
  });

  res.json({ success: true, leaderboard });
});

export default router;
