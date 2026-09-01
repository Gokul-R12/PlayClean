-- PlayClean Database Schema (MySQL / SQLite Compatible)

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('athlete', 'coach', 'admin') DEFAULT 'athlete',
    age INT,
    country VARCHAR(100) DEFAULT 'India',
    preferred_language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sports (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100),
    high_risk_substances TEXT,
    icon VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS academies (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    location VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS athlete_profiles (
    user_id VARCHAR(36) PRIMARY KEY,
    sport_id VARCHAR(36),
    athlete_level ENUM('Beginner', 'School', 'District', 'State', 'National', 'International') DEFAULT 'State',
    academy_id VARCHAR(36),
    xp INT DEFAULT 0,
    level_title VARCHAR(50) DEFAULT 'Level 1 — Rookie',
    level_num INT DEFAULT 1,
    streak_count INT DEFAULT 1,
    last_active_date DATE,
    knowledge_score INT DEFAULT 70,
    medicine_safety_score INT DEFAULT 70,
    tue_score INT DEFAULT 60,
    testing_score INT DEFAULT 75,
    prohibited_substance_score INT DEFAULT 65,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE SET NULL,
    FOREIGN KEY (academy_id) REFERENCES academies(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS coach_profiles (
    user_id VARCHAR(36) PRIMARY KEY,
    academy_id VARCHAR(36),
    designation VARCHAR(100) DEFAULT 'Head Coach',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (academy_id) REFERENCES academies(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS substances (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL, -- Stimulants, Anabolic Agents, Beta-blockers, Diuretics, etc.
    description TEXT,
    wada_code VARCHAR(50),
    is_prohibited_in_competition BOOLEAN DEFAULT TRUE,
    is_prohibited_out_of_competition BOOLEAN DEFAULT TRUE,
    specified_substance BOOLEAN DEFAULT FALSE,
    common_brand_names TEXT,
    medical_uses TEXT,
    health_risks TEXT,
    last_verified DATE,
    official_source VARCHAR(255) DEFAULT 'WADA / NADA 2026 Prohibited List'
);

CREATE TABLE IF NOT EXISTS medicine_products (
    id VARCHAR(36) PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    active_ingredients TEXT NOT NULL,
    manufacturer VARCHAR(100),
    risk_category ENUM('Potentially Prohibited', 'Requires Verification', 'No Relevant Match Found') DEFAULT 'Requires Verification',
    matched_substance_id VARCHAR(36),
    notes TEXT,
    FOREIGN KEY (matched_substance_id) REFERENCES substances(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id VARCHAR(36) PRIMARY KEY,
    sport_id VARCHAR(36),
    topic VARCHAR(100) NOT NULL, -- Medicine Safety, TUE, Testing, Prohibited Substances
    difficulty ENUM('EASY', 'MEDIUM', 'HARD', 'EXPERT') DEFAULT 'MEDIUM',
    question_text TEXT NOT NULL,
    options_json JSON NOT NULL, -- ["Option A", "Option B", ...]
    correct_option_index INT NOT NULL,
    explanation TEXT NOT NULL,
    xp_reward INT DEFAULT 50,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    quiz_id VARCHAR(36) NOT NULL,
    selected_option INT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    xp_earned INT DEFAULT 0,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quiz_questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scenarios (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    sport_id VARCHAR(36),
    initial_prompt TEXT NOT NULL,
    choices_json JSON NOT NULL,
    xp_reward INT DEFAULT 100,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS scenario_attempts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    scenario_id VARCHAR(36) NOT NULL,
    choice_made INT NOT NULL,
    outcome_summary TEXT,
    decision_score INT DEFAULT 80,
    xp_earned INT DEFAULT 0,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS badges (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(50) NOT NULL,
    requirement_xp INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_badges (
    user_id VARCHAR(36) NOT NULL,
    badge_id VARCHAR(36) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, badge_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scan_results (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    scanned_text TEXT NOT NULL,
    extracted_medicine_name VARCHAR(150),
    risk_category VARCHAR(50) NOT NULL,
    matching_substances TEXT,
    disclaimer_accepted BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
