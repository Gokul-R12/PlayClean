import express from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { repository } from '../db/repository.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Register
router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password, age, sport_id, athlete_level, country, preferred_language, role, academy_id } = req.body;

    // Lightweight input validation
    if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Valid full name (minimum 2 characters) is required' });
    }

    if (!email || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Valid email address is required' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await repository.users.findByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // Role protection: self-registration cannot create admin
    const userRole = role === 'coach' ? 'coach' : 'athlete';

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    const user_id = 'usr-' + uuidv4().slice(0, 8);

    const newUser = {
      id: user_id,
      full_name: full_name.trim(),
      email: normalizedEmail,
      password_hash,
      role: userRole,
      age: age ? parseInt(age) : 20,
      country: country || 'India',
      preferred_language: preferred_language || 'en',
      created_at: new Date()
    };

    await repository.users.create(newUser);

    let profile = null;
    if (userRole === 'athlete') {
      profile = {
        user_id,
        sport_id: sport_id || 'sp-1',
        athlete_level: athlete_level || 'State',
        academy_id: academy_id || 'acad-1',
        xp: 100, // welcome bonus
        level_title: 'Level 1 — Rookie',
        level_num: 1,
        streak_count: 1,
        knowledge_score: 70,
        medicine_safety_score: 70,
        tue_score: 60,
        testing_score: 75,
        prohibited_substance_score: 65
      };
      await repository.athleteProfiles.create(profile);
      await repository.badges.awardBadge(user_id, 'b-1');
    } else if (userRole === 'coach') {
      profile = {
        user_id,
        academy_id: academy_id || 'acad-1',
        designation: 'Sports Performance Coach'
      };
      await repository.coachProfiles.create(profile);
    }

    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        full_name: newUser.full_name,
        email: newUser.email,
        role: newUser.role,
        country: newUser.country,
        preferred_language: newUser.preferred_language,
        profile
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await repository.users.findByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Secure password comparison using bcrypt
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    const athleteProfile = user.role === 'athlete' ? await repository.athleteProfiles.findByUserId(user.id) : null;
    const coachProfile = user.role === 'coach' ? await repository.coachProfiles.findByUserId(user.id) : null;
    const userBadges = await repository.badges.getUserBadges(user.id);
    const attempts = await repository.quizzes.getUserAttempts(user.id);
    const answeredQuestionIds = [...new Set(attempts.map(a => a.quiz_id))];
    const scenarioAttempts = await repository.scenarios.getUserAttempts(user.id);
    const moduleProgress = await repository.modules.getUserProgress(user.id);

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        country: user.country,
        preferred_language: user.preferred_language,
        profile: athleteProfile || coachProfile || null,
        athleteProfile,
        coachProfile,
        badges: userBadges,
        answeredQuestionIds,
        scenarioAttempts,
        moduleProgress,
        totalAttempts: attempts.length
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Get Current User (Session Restoration)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await repository.users.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const athleteProfile = await repository.athleteProfiles.findByUserId(user.id);
    const coachProfile = await repository.coachProfiles.findByUserId(user.id);
    const userBadges = await repository.badges.getUserBadges(user.id);
    const attempts = await repository.quizzes.getUserAttempts(user.id);
    const answeredQuestionIds = [...new Set(attempts.map(a => a.quiz_id))];
    const scenarioAttempts = await repository.scenarios.getUserAttempts(user.id);
    const moduleProgress = await repository.modules.getUserProgress(user.id);

    res.json({
      success: true,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        country: user.country,
        preferred_language: user.preferred_language,
        athleteProfile,
        coachProfile,
        badges: userBadges,
        answeredQuestionIds,
        scenarioAttempts,
        moduleProgress,
        totalAttempts: attempts.length
      }
    });
  } catch (error) {
    console.error('Me error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
