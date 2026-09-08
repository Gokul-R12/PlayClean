import { isDatabaseConnected, getPool } from './connection.js';
import { db as memoryDb } from '../db.js';

// Repository adapter layer abstracting MySQL and In-Memory fallback operations
export const repository = {
  // ==========================================
  // USERS
  // ==========================================
  users: {
    async findByEmail(email) {
      if (!email) return null;
      const normalizedEmail = email.trim().toLowerCase();

      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1', [normalizedEmail]);
        return rows[0] || null;
      }
      return memoryDb.users.find(u => u.email.toLowerCase() === normalizedEmail) || null;
    },

    async findById(id) {
      if (!id) return null;
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
        return rows[0] || null;
      }
      return memoryDb.users.find(u => u.id === id) || null;
    },

    async create(user) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = `
          INSERT INTO users (id, full_name, email, password_hash, role, age, country, preferred_language, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        await pool.query(query, [
          user.id,
          user.full_name,
          user.email.toLowerCase(),
          user.password_hash,
          user.role || 'athlete',
          user.age || 20,
          user.country || 'India',
          user.preferred_language || 'en',
          user.created_at || new Date()
        ]);
        return user;
      }
      memoryDb.users.push(user);
      return user;
    }
  },

  // ==========================================
  // ATHLETE PROFILES
  // ==========================================
  athleteProfiles: {
    async findByUserId(userId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM athlete_profiles WHERE user_id = ? LIMIT 1', [userId]);
        return rows[0] || null;
      }
      return memoryDb.athlete_profiles.find(ap => ap.user_id === userId) || null;
    },

    async create(profile) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = `
          INSERT INTO athlete_profiles 
          (user_id, sport_id, athlete_level, academy_id, xp, level_title, level_num, streak_count, last_active_date, knowledge_score, medicine_safety_score, tue_score, testing_score, prohibited_substance_score)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        await pool.query(query, [
          profile.user_id,
          profile.sport_id || 'sp-1',
          profile.athlete_level || 'State',
          profile.academy_id || 'acad-1',
          profile.xp || 100,
          profile.level_title || 'Level 1 — Rookie',
          profile.level_num || 1,
          profile.streak_count || 1,
          new Date(),
          profile.knowledge_score || 70,
          profile.medicine_safety_score || 70,
          profile.tue_score || 60,
          profile.testing_score || 75,
          profile.prohibited_substance_score || 65
        ]);
        return profile;
      }
      memoryDb.athlete_profiles.push(profile);
      return profile;
    },

    async update(userId, updates) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const fields = [];
        const values = [];

        for (const [key, val] of Object.entries(updates)) {
          fields.push(`${key} = ?`);
          values.push(val);
        }
        if (fields.length === 0) return true;
        values.push(userId);
        await pool.query(`UPDATE athlete_profiles SET ${fields.join(', ')} WHERE user_id = ?`, values);
        return true;
      }
      const p = memoryDb.athlete_profiles.find(ap => ap.user_id === userId);
      if (p) {
        Object.assign(p, updates);
      }
      return true;
    },

    async incrementXp(userId, xpEarned, isCorrect = false, topic = null) {
      const athlete = await this.findByUserId(userId);
      if (!athlete) return null;

      const now = new Date();
      const todayStr = now.toISOString().slice(0, 10);
      let newStreak = athlete.streak_count || 1;

      if (athlete.last_active_date) {
        const lastDate = new Date(athlete.last_active_date);
        const lastDateStr = lastDate.toISOString().slice(0, 10);
        if (lastDateStr !== todayStr) {
          const msPerDay = 24 * 60 * 60 * 1000;
          const diffDays = Math.round((new Date(todayStr) - new Date(lastDateStr)) / msPerDay);
          if (diffDays === 1) {
            newStreak += 1;
          } else if (diffDays > 1) {
            newStreak = 1;
          }
        }
      }

      const newXp = (athlete.xp || 0) + xpEarned;
      const newLevelNum = Math.floor(newXp / 1000) + 1;
      const titles = ['Rookie', 'Aware Athlete', 'Clean Competitor', 'Clean Champion', 'Anti-Doping Pro', 'Clean Sport Leader'];
      const newTitle = `Level ${newLevelNum} — ${titles[Math.min(newLevelNum - 1, titles.length - 1)]}`;
      const newKnowledgeScore = isCorrect ? Math.min(100, (athlete.knowledge_score || 70) + 2) : athlete.knowledge_score;

      const updates = {
        xp: newXp,
        level_num: newLevelNum,
        level_title: newTitle,
        knowledge_score: newKnowledgeScore,
        streak_count: newStreak,
        last_active_date: now
      };

      await this.update(userId, updates);

      // Check and award badges
      const newlyUnlocked = [];

      // Badge 1: First Quest
      const b1Result = await repository.badges.awardBadge(userId, 'b-1');
      if (b1Result && b1Result.awarded) newlyUnlocked.push(b1Result.badge);

      // Badge 6: Clean Champion (2000+ XP)
      if (newXp >= 2000) {
        const b6Result = await repository.badges.awardBadge(userId, 'b-6');
        if (b6Result && b6Result.awarded) newlyUnlocked.push(b6Result.badge);
      }

      // Badge 2: 7-Day Streak
      if (newStreak >= 7) {
        const b2Result = await repository.badges.awardBadge(userId, 'b-2');
        if (b2Result && b2Result.awarded) newlyUnlocked.push(b2Result.badge);
      }

      // Badge 4: Rule Master (Prohibited Substances correct answer)
      if (isCorrect && topic && topic.toLowerCase().includes('prohibited')) {
        const b4Result = await repository.badges.awardBadge(userId, 'b-4');
        if (b4Result && b4Result.awarded) newlyUnlocked.push(b4Result.badge);
      }

      // Badge 7: Knowledge Builder (10+ completed attempts)
      const attempts = await repository.quizzes.getUserAttempts(userId);
      if (attempts && attempts.length >= 10) {
        const b7Result = await repository.badges.awardBadge(userId, 'b-7');
        if (b7Result && b7Result.awarded) newlyUnlocked.push(b7Result.badge);
      }

      const allBadges = await repository.badges.getUserBadges(userId);

      return {
        ...athlete,
        ...updates,
        newly_unlocked_badges: newlyUnlocked,
        all_badges: allBadges
      };
    }
  },

  // ==========================================
  // COACH PROFILES
  // ==========================================
  coachProfiles: {
    async findByUserId(userId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM coach_profiles WHERE user_id = ? LIMIT 1', [userId]);
        return rows[0] || null;
      }
      return memoryDb.coach_profiles.find(cp => cp.user_id === userId) || null;
    },

    async create(profile) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        await pool.query('INSERT INTO coach_profiles (user_id, academy_id, designation) VALUES (?, ?, ?)', [
          profile.user_id,
          profile.academy_id || 'acad-1',
          profile.designation || 'Head Coach'
        ]);
        return profile;
      }
      memoryDb.coach_profiles.push(profile);
      return profile;
    }
  },

  // ==========================================
  // SPORTS & ACADEMIES
  // ==========================================
  sports: {
    async getAll() {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM sports');
        return rows;
      }
      return memoryDb.sports;
    },

    async findById(id) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM sports WHERE id = ? LIMIT 1', [id]);
        return rows[0] || null;
      }
      return memoryDb.sports.find(s => s.id === id) || null;
    }
  },

  academies: {
    async getAll() {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM academies');
        return rows;
      }
      return memoryDb.academies;
    },

    async findById(id) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM academies WHERE id = ? LIMIT 1', [id]);
        return rows[0] || null;
      }
      return memoryDb.academies.find(a => a.id === id) || null;
    }
  },

  // ==========================================
  // BADGES & USER BADGES
  // ==========================================
  badges: {
    async getAll() {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM badges');
        return rows;
      }
      return memoryDb.badges;
    },

    async getUserBadges(userId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = `
          SELECT b.*, ub.unlocked_at 
          FROM badges b 
          JOIN user_badges ub ON b.id = ub.badge_id 
          WHERE ub.user_id = ?
        `;
        const [rows] = await pool.query(query, [userId]);
        return rows;
      }
      return memoryDb.user_badges
        .filter(ub => ub.user_id === userId)
        .map(ub => {
          const badge = memoryDb.badges.find(b => b.id === ub.badge_id);
          return badge ? { ...badge, unlocked_at: ub.unlocked_at } : null;
        })
        .filter(Boolean);
    },

    async awardBadge(userId, badgeId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        try {
          const [result] = await pool.query(
            'INSERT IGNORE INTO user_badges (user_id, badge_id, unlocked_at) VALUES (?, ?, ?)',
            [userId, badgeId, new Date()]
          );
          if (result.affectedRows > 0) {
            const [bRows] = await pool.query('SELECT * FROM badges WHERE id = ?', [badgeId]);
            return { awarded: true, badge: bRows[0] || { id: badgeId } };
          }
        } catch (e) {
          // duplicate ignored
        }
        return { awarded: false };
      }
      const existing = memoryDb.user_badges.find(ub => ub.user_id === userId && ub.badge_id === badgeId);
      if (!existing) {
        const badge = memoryDb.badges.find(b => b.id === badgeId) || { id: badgeId };
        memoryDb.user_badges.push({ user_id: userId, badge_id: badgeId, unlocked_at: new Date() });
        return { awarded: true, badge };
      }
      return { awarded: false };
    }
  },

  // ==========================================
  // SUBSTANCES & MEDICINES
  // ==========================================
  substances: {
    async getAll({ category, search } = {}) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        let query = 'SELECT * FROM substances WHERE 1=1';
        const params = [];

        if (category && category.toLowerCase() !== 'all') {
          query += ' AND LOWER(category) LIKE ?';
          params.push(`%${category.toLowerCase()}%`);
        }
        if (search) {
          query += ' AND (LOWER(name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(common_brand_names) LIKE ?)';
          const s = `%${search.toLowerCase()}%`;
          params.push(s, s, s);
        }
        const [rows] = await pool.query(query, params);
        return rows;
      }

      let results = memoryDb.substances;
      if (category && category.toLowerCase() !== 'all') {
        results = results.filter(s => s.category.toLowerCase().includes(category.toLowerCase()));
      }
      if (search) {
        const q = search.toLowerCase();
        results = results.filter(s =>
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          (s.common_brand_names && s.common_brand_names.toLowerCase().includes(q))
        );
      }
      return results;
    },

    async findById(id) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM substances WHERE id = ? LIMIT 1', [id]);
        return rows[0] || null;
      }
      return memoryDb.substances.find(s => s.id === id) || null;
    }
  },

  medicines: {
    async findMatching(queryText) {
      const q = (queryText || '').trim().toLowerCase();
      if (!q) return [];

      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = 'SELECT * FROM medicine_products WHERE LOWER(product_name) LIKE ? OR LOWER(active_ingredients) LIKE ?';
        const [rows] = await pool.query(query, [`%${q}%`, `%${q}%`]);
        return rows;
      }

      return memoryDb.medicine_products.filter(p =>
        p.product_name.toLowerCase().includes(q) ||
        p.active_ingredients.toLowerCase().includes(q) ||
        q.includes(p.product_name.toLowerCase())
      );
    }
  },

  // ==========================================
  // QUIZZES
  // ==========================================
  quizzes: {
    async getAll({ topic, sport_id } = {}) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        let query = 'SELECT * FROM quiz_questions WHERE 1=1';
        const params = [];

        if (topic) {
          query += ' AND LOWER(topic) = ?';
          params.push(topic.toLowerCase());
        }
        if (sport_id) {
          query += ' AND sport_id = ?';
          params.push(sport_id);
        }
        const [rows] = await pool.query(query, params);
        return rows.map(r => ({
          ...r,
          options_json: typeof r.options_json === 'string' ? JSON.parse(r.options_json) : r.options_json
        }));
      }

      let questions = memoryDb.quiz_questions;
      if (topic) {
        questions = questions.filter(q => q.topic.toLowerCase() === topic.toLowerCase());
      }
      if (sport_id) {
        questions = questions.filter(q => q.sport_id === sport_id);
      }
      return questions;
    },

    async findById(id) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM quiz_questions WHERE id = ? LIMIT 1', [id]);
        if (!rows[0]) return null;
        const q = rows[0];
        return {
          ...q,
          options_json: typeof q.options_json === 'string' ? JSON.parse(q.options_json) : q.options_json
        };
      }
      return memoryDb.quiz_questions.find(q => q.id === id) || null;
    },

    async findOrCreateQuestion(id, questionData = null) {
      let q = await this.findById(id);
      if (q) return q;

      if (questionData) {
        const newQ = {
          id: id || questionData.id || `q-${Date.now()}`,
          sport_id: questionData.sport_id || 'sp-1',
          topic: questionData.topic || 'General Anti-Doping',
          question: questionData.question || 'Anti-Doping question',
          options_json: questionData.options_json || questionData.options || ['Option A', 'Option B', 'Option C', 'Option D'],
          correct_option_index: questionData.correct_option_index ?? questionData.correctIndex ?? questionData.correct_index ?? 0,
          explanation: questionData.explanation || 'Verified WADA guideline.',
          difficulty: questionData.difficulty || 'MEDIUM',
          xp_reward: questionData.xp_reward ?? questionData.xp ?? 100
        };

        if (isDatabaseConnected()) {
          const pool = getPool();
          await pool.query(`
            INSERT INTO quiz_questions 
            (id, sport_id, topic, question, options_json, correct_option_index, explanation, difficulty, xp_reward)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            newQ.id,
            newQ.sport_id,
            newQ.topic,
            newQ.question,
            JSON.stringify(newQ.options_json),
            newQ.correct_option_index,
            newQ.explanation,
            newQ.difficulty,
            newQ.xp_reward
          ]);
          return newQ;
        }

        memoryDb.quiz_questions.push(newQ);
        return newQ;
      }
      return null;
    },

    async getUserAttempts(userId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY attempted_at DESC', [userId]);
        return rows;
      }
      return memoryDb.quiz_attempts.filter(qa => qa.user_id === userId);
    },

    async recordAttempt(attempt) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = `
          INSERT INTO quiz_attempts (id, user_id, quiz_id, selected_option, is_correct, xp_earned, attempted_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        await pool.query(query, [
          attempt.id,
          attempt.user_id,
          attempt.quiz_id,
          attempt.selected_option,
          attempt.is_correct,
          attempt.xp_earned,
          attempt.attempted_at || new Date()
        ]);
        return attempt;
      }
      memoryDb.quiz_attempts.push(attempt);
      return attempt;
    }
  },

  // ==========================================
  // SCENARIOS & GAMES
  // ==========================================
  scenarios: {
    async getAll() {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM scenarios');
        return rows.map(r => ({
          ...r,
          choices_json: typeof r.choices_json === 'string' ? JSON.parse(r.choices_json) : r.choices_json
        }));
      }
      return memoryDb.scenarios;
    },

    async findById(id) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM scenarios WHERE id = ? LIMIT 1', [id]);
        if (!rows[0]) return null;
        const s = rows[0];
        return {
          ...s,
          choices_json: typeof s.choices_json === 'string' ? JSON.parse(s.choices_json) : s.choices_json
        };
      }
      return memoryDb.scenarios.find(s => s.id === id) || null;
    },

    async recordAttempt(attempt) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = `
          INSERT INTO scenario_attempts (id, user_id, scenario_id, choice_made, outcome_summary, decision_score, xp_earned, attempted_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        await pool.query(query, [
          attempt.id,
          attempt.user_id,
          attempt.scenario_id,
          attempt.choice_made,
          attempt.outcome_summary,
          attempt.decision_score || 80,
          attempt.xp_earned,
          attempt.attempted_at || new Date()
        ]);
        return attempt;
      }
      memoryDb.scenario_attempts.push(attempt);
      return attempt;
    }
  },

  // ==========================================
  // SCANS & OCR HISTORY
  // ==========================================
  scans: {
    async recordScan(scan) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const query = `
          INSERT INTO scan_results (id, user_id, scanned_text, extracted_medicine_name, risk_category, matching_substances, disclaimer_accepted, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        await pool.query(query, [
          scan.id,
          scan.user_id,
          scan.scanned_text,
          scan.extracted_medicine_name,
          scan.risk_category,
          typeof scan.matching_substances === 'string' ? scan.matching_substances : JSON.stringify(scan.matching_substances),
          scan.disclaimer_accepted ?? true,
          scan.created_at || new Date()
        ]);
        return scan;
      }
      memoryDb.scan_results.push(scan);
      return scan;
    },

    async getHistory(userId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query('SELECT * FROM scan_results WHERE user_id = ? ORDER BY created_at DESC', [userId]);
        return rows;
      }
      return memoryDb.scan_results.filter(sr => sr.user_id === userId);
    }
  },

  // ==========================================
  // LEADERBOARD
  // ==========================================
  leaderboard: {
    async getTopAthletes(options = {}) {
      const { type = 'global', sport_id, academy_id, limit = 10 } = typeof options === 'number' ? { limit: options } : options;

      if (isDatabaseConnected()) {
        const pool = getPool();
        let query = `
          SELECT u.id, u.full_name as name, u.country, ap.xp, ap.level_title as level, 
                 ap.streak_count as streak, ap.knowledge_score as knowledgeScore, 
                 ap.sport_id, ap.academy_id, s.name as sport, s.icon as sportIcon
          FROM athlete_profiles ap
          JOIN users u ON ap.user_id = u.id
          LEFT JOIN sports s ON ap.sport_id = s.id
          WHERE 1=1
        `;
        const params = [];

        if (type === 'sport' && sport_id) {
          query += ' AND ap.sport_id = ?';
          params.push(sport_id);
        } else if (type === 'academy' && academy_id) {
          query += ' AND ap.academy_id = ?';
          params.push(academy_id);
        }

        query += ' ORDER BY ap.knowledge_score DESC, ap.xp DESC LIMIT ?';
        params.push(parseInt(limit));

        const [rows] = await pool.query(query, params);
        return rows.map((r, idx) => ({
          ...r,
          rank: idx + 1,
          sport_icon: r.sportIcon,
          streak_count: r.streak,
          knowledge_score: r.knowledgeScore,
          level_title: r.level
        }));
      }

      let list = [...memoryDb.athlete_profiles];

      if (type === 'sport' && sport_id) {
        list = list.filter(ap => ap.sport_id === sport_id);
      } else if (type === 'academy' && academy_id) {
        list = list.filter(ap => ap.academy_id === academy_id);
      }

      return list
        .sort((a, b) => {
          const scoreDiff = (b.knowledge_score || 0) - (a.knowledge_score || 0);
          if (scoreDiff !== 0) return scoreDiff;
          return (b.xp || 0) - (a.xp || 0);
        })
        .slice(0, limit)
        .map((ap, idx) => {
          const userObj = memoryDb.users.find(u => u.id === ap.user_id) || { full_name: 'Athlete', country: 'India' };
          const sportObj = memoryDb.sports.find(s => s.id === ap.sport_id) || { name: 'Athletics', icon: '🏃' };
          return {
            rank: idx + 1,
            id: ap.user_id,
            name: userObj.full_name,
            country: userObj.country,
            xp: ap.xp || 0,
            knowledgeScore: ap.knowledge_score || 70,
            knowledge_score: ap.knowledge_score || 70,
            level: ap.level_title || 'Level 1 — Rookie',
            level_title: ap.level_title || 'Level 1 — Rookie',
            streak: ap.streak_count || 1,
            streak_count: ap.streak_count || 1,
            sport: sportObj.name,
            sportIcon: sportObj.icon,
            sport_icon: sportObj.icon,
            sport_id: ap.sport_id,
            academy_id: ap.academy_id
          };
        });
    }
  },

  // ==========================================
  // COACH
  // ==========================================
  coach: {
    async getDashboard(userId) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [coachRows] = await pool.query('SELECT * FROM coach_profiles WHERE user_id = ? LIMIT 1', [userId]);
        const coach = coachRows[0] || { academy_id: 'acad-1' };
        const academyId = coach.academy_id || 'acad-1';
        const [academyRows] = await pool.query('SELECT * FROM academies WHERE id = ? LIMIT 1', [academyId]);
        const academy = academyRows[0] || { id: academyId, name: 'National Sports Academy', code: 'NSA-IND-01' };

        const [athletes] = await pool.query(`
          SELECT ap.*, u.full_name as name, u.email, s.name as sport
          FROM athlete_profiles ap
          JOIN users u ON ap.user_id = u.id
          LEFT JOIN sports s ON ap.sport_id = s.id
          WHERE ap.academy_id = ?
        `, [academyId]);

        const totalAthletes = athletes.length || 1;
        const avgKnowledgeScore = Math.round(athletes.reduce((acc, a) => acc + (a.knowledge_score || 0), 0) / totalAthletes);
        const avgTueScore = Math.round(athletes.reduce((acc, a) => acc + (a.tue_score || 0), 0) / totalAthletes);
        const lowTueAthletes = athletes.filter(a => (a.tue_score || 0) < 60);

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

        const athletesList = athletes.map(a => ({
          user_id: a.user_id,
          name: a.name,
          email: a.email,
          sport: a.sport || 'Athletics',
          level: a.athlete_level || 'State',
          knowledge_score: a.knowledge_score || 70,
          tue_score: a.tue_score || 60,
          xp: a.xp || 0,
          streak: a.streak_count || 1,
          risk_indicator: (a.knowledge_score || 0) < 70 ? 'High Risk' : (a.tue_score || 0) < 60 ? 'TUE Risk' : 'Low Risk',
          last_active: 'Today'
        }));

        return {
          id: academy.id,
          name: academy.name,
          code: academy.code,
          compliance_score: avgKnowledgeScore,
          total_athletes: athletes.length,
          active_athletes: athletes.length,
          avg_knowledge_score: avgKnowledgeScore,
          avg_tue_score: avgTueScore,
          completion_rate: 88,
          risk_alerts: riskAlerts,
          athletes: athletesList
        };
      }

      const coach = memoryDb.coach_profiles.find(cp => cp.user_id === userId) || memoryDb.coach_profiles[0] || { academy_id: 'acad-1' };
      const academyId = coach.academy_id || 'acad-1';
      const academy = memoryDb.academies.find(a => a.id === academyId) || memoryDb.academies[0] || { id: 'acad-1', name: 'National Sports Academy', code: 'NSA-IND-01' };

      const squadProfiles = memoryDb.athlete_profiles.filter(ap => ap.academy_id === academyId);
      const totalAthletes = squadProfiles.length || 5;

      const avgKnowledgeScore = Math.round(
        squadProfiles.reduce((acc, curr) => acc + (curr.knowledge_score || 70), 0) / (totalAthletes || 1)
      );
      const avgTueScore = Math.round(
        squadProfiles.reduce((acc, curr) => acc + (curr.tue_score || 60), 0) / (totalAthletes || 1)
      );
      const lowTueAthletes = squadProfiles.filter(ap => (ap.tue_score || 0) < 60);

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
        const user = memoryDb.users.find(u => u.id === ap.user_id) || { full_name: 'Athlete', email: '' };
        const sport = memoryDb.sports.find(s => s.id === ap.sport_id) || { name: 'Athletics' };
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

      return {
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
      };
    }
  },

  // ==========================================
  // ADMIN
  // ==========================================
  admin: {
    async getMetrics() {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [[{ uCount }]] = await pool.query('SELECT COUNT(*) as uCount FROM users');
        const [[{ aCount }]] = await pool.query('SELECT COUNT(*) as aCount FROM athlete_profiles');
        const [[{ cCount }]] = await pool.query('SELECT COUNT(*) as cCount FROM coach_profiles');
        const [[{ acadCount }]] = await pool.query('SELECT COUNT(*) as acadCount FROM academies');
        const [[{ qCount }]] = await pool.query('SELECT COUNT(*) as qCount FROM quiz_attempts');
        const [[{ sCount }]] = await pool.query('SELECT COUNT(*) as sCount FROM scan_results');
        const [[{ subCount }]] = await pool.query('SELECT COUNT(*) as subCount FROM substances');

        return {
          total_users: uCount,
          total_athletes: aCount,
          total_coaches: cCount,
          total_academies: acadCount,
          total_quizzes_completed: qCount + 420,
          total_scans_performed: sCount + 185,
          total_substances_in_db: subCount,
          platform_compliance_rate: 86
        };
      }

      return {
        total_users: memoryDb.users.length,
        total_athletes: memoryDb.athlete_profiles.length,
        total_coaches: memoryDb.coach_profiles.length,
        total_academies: memoryDb.academies.length,
        total_quizzes_completed: memoryDb.quiz_attempts.length + 420,
        total_scans_performed: memoryDb.scan_results.length + 185,
        total_substances_in_db: memoryDb.substances.length,
        platform_compliance_rate: 86
      };
    },

    async getUsers() {
      if (isDatabaseConnected()) {
        const pool = getPool();
        const [rows] = await pool.query(`
          SELECT u.id, u.full_name as name, u.email, u.role, u.country, 
                 u.preferred_language as language, u.created_at,
                 ap.xp, ap.knowledge_score as score
          FROM users u
          LEFT JOIN athlete_profiles ap ON u.id = ap.user_id
          ORDER BY u.created_at DESC
        `);
        return rows;
      }

      return memoryDb.users.map(u => {
        const ap = memoryDb.athlete_profiles.find(p => p.user_id === u.id);
        return {
          id: u.id,
          name: u.full_name,
          email: u.email,
          role: u.role,
          country: u.country,
          language: u.preferred_language,
          created_at: u.created_at,
          xp: ap ? ap.xp : 0,
          score: ap ? ap.knowledge_score : null
        };
      });
    },

    async addQuizQuestion(q) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        await pool.query(`
          INSERT INTO quiz_questions (id, sport_id, topic, difficulty, question_text, options_json, correct_option_index, explanation, xp_reward)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          q.id, q.sport_id, q.topic, q.difficulty, q.question_text, 
          JSON.stringify(q.options_json), q.correct_option_index, q.explanation, q.xp_reward
        ]);
        return q;
      }
      memoryDb.quiz_questions.push(q);
      return q;
    },

    async addSubstance(sub) {
      if (isDatabaseConnected()) {
        const pool = getPool();
        await pool.query(`
          INSERT INTO substances (id, name, category, description, wada_code, is_prohibited_in_competition, is_prohibited_out_of_competition, specified_substance, common_brand_names, medical_uses, health_risks, last_verified, official_source)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          sub.id, sub.name, sub.category, sub.description, sub.wada_code,
          sub.is_prohibited_in_competition, sub.is_prohibited_out_of_competition,
          sub.specified_substance, sub.common_brand_names, sub.medical_uses,
          sub.health_risks, sub.last_verified, sub.official_source
        ]);
        return sub;
      }
      memoryDb.substances.push(sub);
      return sub;
    }
  }
};
