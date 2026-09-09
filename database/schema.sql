-- ====================================================================
-- PlayClean Primary Application Database Schema (MySQL 8.0+)
-- Engine: InnoDB, Charset: utf8mb4, Collation: utf8mb4_unicode_ci
-- Note: MySQL is the only primary application database for PlayClean.
-- ====================================================================

SET FOREIGN_KEY_CHECKS = 0;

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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sports (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100),
    high_risk_substances TEXT,
    icon VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS academies (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    location VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
    INDEX idx_athlete_sport (sport_id),
    INDEX idx_athlete_academy (academy_id),
    INDEX idx_athlete_scores (knowledge_score, xp),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE SET NULL,
    FOREIGN KEY (academy_id) REFERENCES academies(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coach_profiles (
    user_id VARCHAR(36) PRIMARY KEY,
    academy_id VARCHAR(36),
    designation VARCHAR(100) DEFAULT 'Head Coach',
    INDEX idx_coach_academy (academy_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (academy_id) REFERENCES academies(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS substances (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    wada_code VARCHAR(50),
    is_prohibited_in_competition BOOLEAN DEFAULT TRUE,
    is_prohibited_out_of_competition BOOLEAN DEFAULT TRUE,
    specified_substance BOOLEAN DEFAULT FALSE,
    common_brand_names TEXT,
    medical_uses TEXT,
    health_risks TEXT,
    last_verified DATE,
    official_source VARCHAR(255) DEFAULT 'WADA / NADA 2026 Prohibited List',
    INDEX idx_substances_category (category),
    INDEX idx_substances_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medicine_products (
    id VARCHAR(36) PRIMARY KEY,
    product_name VARCHAR(150) NOT NULL,
    active_ingredients TEXT NOT NULL,
    manufacturer VARCHAR(100),
    risk_category ENUM('Potentially Prohibited', 'Requires Verification', 'No Relevant Match Found') DEFAULT 'Requires Verification',
    matched_substance_id VARCHAR(36),
    notes TEXT,
    INDEX idx_medicines_name (product_name),
    FOREIGN KEY (matched_substance_id) REFERENCES substances(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quiz_questions (
    id VARCHAR(36) PRIMARY KEY,
    sport_id VARCHAR(36),
    topic VARCHAR(100) NOT NULL,
    difficulty ENUM('EASY', 'MEDIUM', 'HARD', 'EXPERT') DEFAULT 'MEDIUM',
    question_text TEXT NOT NULL,
    options_json JSON NOT NULL,
    correct_option_index INT NOT NULL,
    explanation TEXT NOT NULL,
    xp_reward INT DEFAULT 50,
    source_document VARCHAR(150),
    source_page INT,
    source_citation TEXT,
    grounding_quote TEXT,
    INDEX idx_quiz_sport (sport_id),
    INDEX idx_quiz_topic (topic),
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    quiz_id VARCHAR(36) NOT NULL,
    selected_option INT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    xp_earned INT DEFAULT 0,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_quiz_attempts_user (user_id),
    INDEX idx_quiz_attempts_quiz (quiz_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quiz_questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS scenarios (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    sport_id VARCHAR(36),
    initial_prompt TEXT NOT NULL,
    choices_json JSON NOT NULL,
    xp_reward INT DEFAULT 100,
    INDEX idx_scenarios_sport (sport_id),
    FOREIGN KEY (sport_id) REFERENCES sports(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS scenario_attempts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    scenario_id VARCHAR(36) NOT NULL,
    choice_made INT NOT NULL,
    outcome_summary TEXT,
    decision_score INT DEFAULT 80,
    xp_earned INT DEFAULT 0,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_scenario_attempts_user (user_id),
    INDEX idx_scenario_attempts_scenario (scenario_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (scenario_id) REFERENCES scenarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS badges (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    icon VARCHAR(50) NOT NULL,
    requirement_xp INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_badges (
    user_id VARCHAR(36) NOT NULL,
    badge_id VARCHAR(36) NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, badge_id),
    INDEX idx_user_badges_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS scan_results (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    scanned_text TEXT NOT NULL,
    extracted_medicine_name VARCHAR(150),
    risk_category VARCHAR(50) NOT NULL,
    matching_substances TEXT,
    disclaimer_accepted BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_scan_results_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_logs_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS module_progress (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    module_id VARCHAR(50) NOT NULL,
    completed_lessons JSON,
    is_completed BOOLEAN DEFAULT FALSE,
    score INT DEFAULT 100,
    xp_earned INT DEFAULT 0,
    completed_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY user_module_unique (user_id, module_id),
    INDEX idx_module_progress_user (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
