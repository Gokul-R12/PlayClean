import express from 'express';
import { db } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get Athlete Dashboard
router.get('/dashboard', authenticateToken, requireRole('athlete', 'admin'), (req, res) => {
  const userId = req.user.id;
  const athlete = db.athlete_profiles.find(ap => ap.user_id === userId) || db.athlete_profiles[0];
  const userObj = db.users.find(u => u.id === athlete.user_id) || { full_name: 'Athlete' };
  const sportObj = db.sports.find(s => s.id === athlete.sport_id) || db.sports[0];
  const userBadges = db.user_badges.filter(ub => ub.user_id === athlete.user_id).map(ub => db.badges.find(b => b.id === ub.badge_id)).filter(Boolean);

  // Daily quest calculation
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
      level_num: athlete.level_num,
      level_title: athlete.level_title,
      xp: athlete.xp,
      xp_next_level: athlete.level_num * 1000,
      streak_count: athlete.streak_count,
      knowledge_score: athlete.knowledge_score,
      today_progress_percent: 72,
      scores: {
        medicine_safety: athlete.medicine_safety_score,
        tue: athlete.tue_score,
        testing: athlete.testing_score,
        prohibited_substances: athlete.prohibited_substance_score
      },
      badges: userBadges,
      daily_quest: dailyQuest
    }
  });
});

// Update Profile
router.put('/profile', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { sport_id, athlete_level, preferred_language } = req.body;

  const user = db.users.find(u => u.id === userId);
  if (user && preferred_language) user.preferred_language = preferred_language;

  let profile = db.athlete_profiles.find(ap => ap.user_id === userId);
  if (profile) {
    if (sport_id) profile.sport_id = sport_id;
    if (athlete_level) profile.athlete_level = athlete_level;
  }

  res.json({ success: true, message: 'Profile updated successfully' });
});

// AI Personalization Recommendations
router.get('/recommendations', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const athlete = db.athlete_profiles.find(ap => ap.user_id === userId) || db.athlete_profiles[0];
  
  // Find weak knowledge topics
  const scores = [
    { topic: 'Therapeutic Use Exemption (TUE)', score: athlete.tue_score },
    { topic: 'Medicine Safety', score: athlete.medicine_safety_score },
    { topic: 'Prohibited Substances', score: athlete.prohibited_substance_score },
    { topic: 'Testing Procedures', score: athlete.testing_score }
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
});

export default router;
