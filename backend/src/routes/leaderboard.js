import express from 'express';
import { repository } from '../db/repository.js';
import { db as memoryDb } from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { type = 'global', sport_id, academy_id, limit = 10 } = req.query;

    const leaderboard = await repository.leaderboard.getTopAthletes({
      type,
      sport_id,
      academy_id,
      limit: parseInt(limit) || 10
    });
    res.json({ success: true, leaderboard });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
