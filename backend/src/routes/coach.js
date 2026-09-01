import express from 'express';
import { db } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Coach Dashboard
router.get('/dashboard', authenticateToken, requireRole('coach', 'admin'), (req, res) => {
  const userId = req.user.id;
  const coach = db.coach_profiles.find(cp => cp.user_id === userId) || db.coach_profiles[0];
  const academyId = coach.academy_id || 'acad-1';
  const academy = db.academies.find(a => a.id === academyId) || db.academies[0];

  // Get athletes in this coach's academy
  const squadProfiles = db.athlete_profiles.filter(ap => ap.academy_id === academyId);
  const totalAthletes = squadProfiles.length || 5;

  const avgKnowledgeScore = Math.round(
    squadProfiles.reduce((acc, curr) => acc + curr.knowledge_score, 0) / (totalAthletes || 1)
  );

  const avgTueScore = Math.round(
    squadProfiles.reduce((acc, curr) => acc + curr.tue_score, 0) / (totalAthletes || 1)
  );

  const lowTueAthletes = squadProfiles.filter(ap => ap.tue_score < 60);

  const riskAlerts = [];
  if (lowTueAthletes.length > 0) {
    riskAlerts.push({
      id: 'risk-1',
      severity: 'HIGH',
      title: `${lowTueAthletes.length} Athletes require TUE training`,
      message: `Athletes show below 60% mastery in Therapeutic Use Exemption rules before upcoming state trials.`,
      action: 'ASSIGN_MODULE'
    });
  }
  riskAlerts.push({
    id: 'risk-2',
    severity: 'MEDIUM',
    title: 'Cold & Allergy Season Alert',
    message: 'High incidence of OTC decongestant purchases. Remind squad about Pseudoephedrine in competition.',
    action: 'SEND_ANNOUNCEMENT'
  });

  const athletesList = squadProfiles.map(ap => {
    const user = db.users.find(u => u.id === ap.user_id) || { full_name: 'Athlete', email: '' };
    const sport = db.sports.find(s => s.id === ap.sport_id) || { name: 'Athletics' };
    return {
      user_id: ap.user_id,
      name: user.full_name,
      email: user.email,
      sport: sport.name,
      level: ap.athlete_level,
      knowledge_score: ap.knowledge_score,
      tue_score: ap.tue_score,
      xp: ap.xp,
      streak: ap.streak_count,
      risk_indicator: ap.knowledge_score < 70 ? 'High Risk' : ap.tue_score < 60 ? 'TUE Risk' : 'Low Risk',
      last_active: 'Today'
    };
  });

  res.json({
    success: true,
    academy: {
      id: academy.id,
      name: academy.name,
      code: academy.code,
      compliance_score: avgKnowledgeScore,
      total_athletes: totalAthletes,
      active_athletes: totalAthletes,
      avg_knowledge_score: avgKnowledgeScore,
      avg_tue_score: avgTueScore,
      completion_rate: 88,
      risk_alerts: riskAlerts,
      athletes: athletesList
    }
  });
});

export default router;
