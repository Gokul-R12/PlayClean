import test from 'node:test';
import assert from 'node:assert/strict';
import { repository } from '../src/db/repository.js';

test('Increment 1: Persisted Learning and Gamification', async (t) => {
  const testUserId = 'usr-test-athlete-' + Date.now();

  // Seed test user and profile in repository
  await t.test('1. Setup athlete profile for quiz testing', async () => {
    const user = await repository.users.create({
      id: testUserId,
      full_name: 'Test Runner',
      email: `runner-${Date.now()}@playclean.org`,
      password_hash: 'hashedpassword',
      role: 'athlete',
      country: 'India',
      preferred_language: 'en'
    });
    assert.ok(user, 'User created');

    const profile = await repository.athleteProfiles.create({
      user_id: testUserId,
      sport_id: 'sp-1',
      athlete_level: 'State',
      xp: 100,
      level_num: 1,
      level_title: 'Level 1 — Rookie',
      streak_count: 1,
      knowledge_score: 70
    });
    assert.ok(profile, 'Athlete profile created');
    assert.equal(profile.xp, 100);
  });

  await t.test('2. Retrieve seeded quiz questions', async () => {
    const questions = await repository.quizzes.getAll();
    assert.ok(Array.isArray(questions), 'Questions is array');
    assert.ok(questions.length > 0, 'Seeded questions exist');
  });

  await t.test('3. Dynamic question upsert / curriculum fallback registration', async () => {
    const curriculumQ = {
      id: 'q-test-curriculum-1',
      topic: 'Prohibited Substances',
      question: 'Is Clenbuterol permitted in competition?',
      options_json: ['No, prohibited at all times', 'Yes, with meal', 'Only in out-of-competition', 'Permitted for sprinters'],
      correct_option_index: 0,
      explanation: 'Clenbuterol is an anabolic agent prohibited at all times.',
      difficulty: 'HARD',
      xp_reward: 150
    };

    const registered = await repository.quizzes.findOrCreateQuestion(curriculumQ.id, curriculumQ);
    assert.ok(registered, 'Curriculum question registered');
    assert.equal(registered.id, 'q-test-curriculum-1');
    assert.equal(registered.correct_option_index, 0);

    // Retrieve again to confirm persistence
    const fetched = await repository.quizzes.findById('q-test-curriculum-1');
    assert.ok(fetched, 'Found created question');
    assert.equal(fetched.topic, 'Prohibited Substances');
  });

  await t.test('4. Submit answer, record attempt, award XP and milestone badges', async () => {
    // Record correct attempt
    const attempt = await repository.quizzes.recordAttempt({
      id: 'qa-test-1',
      user_id: testUserId,
      quiz_id: 'q-test-curriculum-1',
      selected_option: 0,
      is_correct: true,
      xp_earned: 150,
      attempted_at: new Date()
    });
    assert.ok(attempt, 'Attempt recorded');

    // Increment athlete XP and check badge unlocking
    const updated = await repository.athleteProfiles.incrementXp(testUserId, 150, true, 'Prohibited Substances');
    assert.ok(updated, 'Athlete profile updated');
    assert.equal(updated.xp, 250, 'XP incremented from 100 to 250');
    assert.equal(updated.knowledge_score, 72, 'Knowledge score incremented on correct answer');

    // First Quest badge (b-1) and Rule Master (b-4) should be awarded
    const userBadges = await repository.badges.getUserBadges(testUserId);
    const badgeIds = userBadges.map(b => b.id);
    assert.ok(badgeIds.includes('b-1'), 'First Quest badge awarded on first attempt');
    assert.ok(badgeIds.includes('b-4'), 'Rule Master badge awarded on prohibited substances mastery');
  });

  await t.test('5. Verify user attempts and progress retrieval', async () => {
    const attempts = await repository.quizzes.getUserAttempts(testUserId);
    assert.ok(Array.isArray(attempts), 'Attempts is array');
    assert.equal(attempts.length, 1, 'Contains 1 attempt');
    assert.equal(attempts[0].quiz_id, 'q-test-curriculum-1');
    assert.equal(attempts[0].is_correct, true);
  });

  await t.test('6. Level progression and Clean Champion badge award at 2000 XP', async () => {
    const boosted = await repository.athleteProfiles.incrementXp(testUserId, 1800, true);
    assert.ok(boosted.xp >= 2000, 'XP crossed 2000');
    assert.ok(boosted.level_num >= 3, 'Level progressed');

    const userBadges = await repository.badges.getUserBadges(testUserId);
    const badgeIds = userBadges.map(b => b.id);
    assert.ok(badgeIds.includes('b-6'), 'Clean Champion badge (b-6) unlocked at 2000+ XP');
  });
});
