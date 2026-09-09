import express from 'express';
import { repository } from '../db/repository.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get Athlete Dashboard
router.get('/dashboard', authenticateToken, requireRole('athlete', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;
    let athlete = await repository.athleteProfiles.findByUserId(userId);
    if (!athlete) {
      athlete = await repository.athleteProfiles.findByUserId('usr-ath-1');
    }

    if (!athlete) {
      return res.status(404).json({ success: false, message: 'Athlete profile not found' });
    }

    const userObj = (await repository.users.findById(athlete.user_id)) || { full_name: req.user.name || 'Athlete' };
    const sportObj = (athlete.sport_id ? await repository.sports.findById(athlete.sport_id) : null) || { name: 'Athletics', icon: '🏃' };
    const userBadges = await repository.badges.getUserBadges(athlete.user_id);

    // Dynamic daily quest calculation based on athlete sport
    const dailyQuest = {
      id: 'quest-today-1',
      title: `${sportObj.name} Cold Medicine Challenge`,
      category: 'Medicine Safety',
      scenario: 'You are preparing for your state trials tomorrow and develop a fever. You find a cough syrup at home containing Pseudoephedrine. What should you do first?',
      estimated_minutes: 3,
      xp_reward: 100,
      sport_name: sportObj.name
    };

    res.json({
      success: true,
      athlete: {
        user_id: athlete.user_id,
        name: userObj.full_name,
        sport: sportObj.name,
        sport_icon: sportObj.icon,
        level_num: athlete.level_num || 1,
        level_title: athlete.level_title || 'Level 1 — Rookie',
        xp: athlete.xp || 0,
        xp_next_level: (athlete.level_num || 1) * 1000,
        streak_count: athlete.streak_count || 1,
        knowledge_score: athlete.knowledge_score || 70,
        today_progress_percent: 72,
        scores: {
          medicine_safety: athlete.medicine_safety_score ?? 70,
          tue: athlete.tue_score ?? 60,
          testing: athlete.testing_score ?? 75,
          prohibited_substances: athlete.prohibited_substance_score ?? 65
        },
        badges: userBadges,
        daily_quest: dailyQuest
      }
    });
  } catch (error) {
    console.error('Athlete dashboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update Profile
router.put('/profile', authenticateToken, requireRole('athlete', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;
    const { sport_id, athlete_level, preferred_language } = req.body;

    if (preferred_language) {
      await repository.users.update(userId, { preferred_language });
    }

    const updates = {};
    if (sport_id) updates.sport_id = sport_id;
    if (athlete_level) updates.athlete_level = athlete_level;

    if (Object.keys(updates).length > 0) {
      await repository.athleteProfiles.update(userId, updates);
    }

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// AI Personalization Recommendations
router.get('/recommendations', authenticateToken, requireRole('athlete', 'admin'), async (req, res) => {
  try {
    const userId = req.user.id;
    const athlete = (await repository.athleteProfiles.findByUserId(userId)) || (await repository.athleteProfiles.findByUserId('usr-ath-1')) || {
      medicine_safety_score: 70,
      tue_score: 60,
      testing_score: 75,
      prohibited_substance_score: 65
    };
    
    // Find weak knowledge topics
    const scores = [
      { topic: 'Therapeutic Use Exemption (TUE)', score: athlete.tue_score ?? 60 },
      { topic: 'Medicine Safety', score: athlete.medicine_safety_score ?? 70 },
      { topic: 'Prohibited Substances', score: athlete.prohibited_substance_score ?? 65 },
      { topic: 'Testing Procedures', score: athlete.testing_score ?? 75 }
    ].sort((a, b) => a.score - b.score);

    const weakest = scores[0];

    const recommendations = [
      {
        id: 'rec-1',
        title: `Knowledge Gap Repair: ${weakest.topic}`,
        description: `Your current mastery in ${weakest.topic} is ${weakest.score}%. Complete this 3-minute targeted challenge to earn +120 XP.`,
        action: 'START_CHALLENGE',
        topic: weakest.topic,
        difficulty: 'MEDIUM',
        priority: 'HIGH'
      },
      {
        id: 'rec-2',
        title: 'Practice Post-Match Testing Scenario',
        description: 'Experience a step-by-step simulated urine & blood sample collection walkthrough.',
        action: 'START_SIMULATION',
        topic: 'Testing Procedures',
        difficulty: 'MEDIUM',
        priority: 'MEDIUM'
      },
      {
        id: 'rec-3',
        title: 'Scan your Daily Cold & Allergy Medicines',
        description: 'Check common pain relievers and cough syrups before consumption using our OCR Scanner.',
        action: 'OPEN_SCANNER',
        topic: 'Medicine Safety',
        difficulty: 'EASY',
        priority: 'LOW'
      }
    ];

    res.json({ success: true, recommendations });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Learning Modules & Progress
router.get('/modules', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const progressData = await repository.modules.getUserProgress(userId);
    res.json({
      success: true,
      ...progressData
    });
  } catch (error) {
    console.error('Get modules error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Complete Module
router.post('/modules/:id/complete', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { completed_lessons, score, xp_earned } = req.body;

    const result = await repository.modules.completeModule(userId, id, {
      completed_lessons,
      score,
      xp_earned
    });

    res.json(result);
  } catch (error) {
    console.error('Complete module error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;

