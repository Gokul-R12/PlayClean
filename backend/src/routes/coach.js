import express from 'express';
import { repository } from '../db/repository.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Coach Dashboard
router.get('/dashboard', authenticateToken, requireRole('coach', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;
    const academyData = await repository.coach.getDashboard(userId);
    res.json({
      success: true,
      academy: academyData
    });
  } catch (error) {
    console.error('Coach dashboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
