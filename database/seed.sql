-- PlayClean Database Seed File

-- 1. Sports
INSERT INTO sports (id, name, category, high_risk_substances, icon) VALUES
('sp-1', 'Athletics', 'Track & Field', 'Stimulants, Anabolic Steroids, EPO', '🏃'),
('sp-2', 'Weightlifting', 'Strength', 'Anabolic Steroids, SARMs, Growth Hormone', '🏋️'),
('sp-3', 'Football', 'Team Sports', 'Stimulants, Cannabinoids, Glucocorticoids', '⚽'),
('sp-4', 'Cricket', 'Team Sports', 'Stimulants, Beta-blockers, Diuretics', '🏏'),
('sp-5', 'Swimming', 'Aquatics', 'Asthma Medications, Diuretics, Growth Hormones', '🏊'),
('sp-6', 'Boxing', 'Combat', 'Diuretics (weight cutting), Stimulants, Analgesics', '🥊'),
('sp-7', 'Wrestling', 'Combat', 'Diuretics, Anabolic Agents, Beta-2 Agonists', '🤼'),
('sp-8', 'Cycling', 'Endurance', 'EPO, Blood Doping, Corticosteroids', '🚴'),
('sp-9', 'Badminton', 'Racket Sports', 'Beta-blockers, Stimulants, NSAIDs', '🏸'),
('sp-10', 'Basketball', 'Team Sports', 'Cannabinoids, Stimulants, HGH', '🏀');

-- 2. Academies
INSERT INTO academies (id, name, code, location) VALUES
('acad-1', 'National Sports Academy', 'NSA-IND-01', 'New Delhi, India'),
('acad-2', 'Olympic Excellence Center', 'OEC-SOUTH-02', 'Bengaluru, Karnataka'),
('acad-3', 'Apex Track & Field Academy', 'ATFA-WEST-03', 'Pune, Maharashtra'),
('acad-4', 'Strikers Football & Athletics Hub', 'SFAH-EAST-04', 'Kolkata, West Bengal'),
('acad-5', 'Champion Sports Institute', 'CSI-NORTH-05', 'Patiala, Punjab');

-- 3. Badges
INSERT INTO badges (id, code, name, description, icon, requirement_xp) VALUES
('b-1', 'first_quest', 'First Quest', 'Completed your first daily anti-doping quest', '🏅', 50),
('b-2', 'streak_7', '7-Day Streak', 'Maintained a 7-day clean learning streak', '🔥', 300),
('b-3', 'medicine_checker', 'Medicine Checker', 'Scanned or searched 5 medicines for prohibited ingredients', '💊', 150),
('b-4', 'rule_master', 'Rule Master', 'Achieved 100% accuracy in a Prohibited Substances Quiz', '🧠', 500),
('b-5', 'perfect_score', 'Perfect Score', 'Scored 100% on 3 consecutive quizzes', '🎯', 750),
('b-6', 'clean_champion', 'Clean Champion', 'Reached Champion rank (2000+ XP)', '🏆', 2000),
('b-7', 'knowledge_builder', 'Knowledge Builder', 'Completed 10 learning modules across all categories', '📚', 1000),
('b-8', 'speed_learner', 'Speed Learner', 'Answered 5 questions correctly in under 10 seconds each', '⚡', 400),
('b-9', 'tue_expert', 'TUE Expert', 'Mastered Therapeutic Use Exemption regulations', '📋', 600),
('b-10', 'doping_guardian', 'Doping Guardian', 'Completed all realistic testing procedure scenario simulations', '🛡️', 1200);

-- 4. Prohibited Substances
INSERT INTO substances (id, name, category, description, wada_code, is_prohibited_in_competition, is_prohibited_out_of_competition, specified_substance, common_brand_names, medical_uses, health_risks, last_verified, official_source) VALUES
('sub-1', 'Pseudoephedrine', 'Stimulants', 'Decongestant found in cold medicines. Prohibited in competition when concentration in urine exceeds 150 µg/mL.', 'S6', TRUE, FALSE, TRUE, 'Sudafed, Actifed, Coldact', 'Nasal decongestant, sinus relief', 'Hypertension, tachycardia, anxiety, sudden cardiac arrest', '2026-01-01', 'WADA 2026 Prohibited List S6'),
('sub-2', 'Clenbuterol', 'Anabolic Agents / Beta-2 Agonists', 'Non-specified anabolic agent. Prohibited at ALL times (in and out of competition). Zero tolerance.', 'S1.2', TRUE, TRUE, FALSE, 'Dilaterol, Spiropent, Ventipulmin', 'Asthma in veterinary medicine, bronchodilator', 'Tremors, severe arrhythmia, cardiac hypertrophy', '2026-01-01', 'WADA 2026 Prohibited List S1'),
('sub-3', 'Furosemide', 'Diuretics and Masking Agents', 'Potent loop diuretic used for weight cutting or masking prohibited substances.', 'S5', TRUE, TRUE, TRUE, 'Lasix, Frusemide', 'Edema, severe hypertension', 'Dehydration, electrolyte imbalance, acute kidney failure', '2026-01-01', 'WADA 2026 Prohibited List S5'),
('sub-4', 'Salbutamol', 'Beta-2 Agonists', 'Inhaled asthma medication. Permitted by inhalation under strict dose limits (max 1600 mcg per 24h). Higher doses or oral form prohibited.', 'S3', TRUE, TRUE, TRUE, 'Ventolin, Asthalin, Aerolin', 'Asthma bronchospasm relief', 'Tachycardia, muscle tremor, hypokalemia', '2026-01-01', 'WADA 2026 Prohibited List S3'),
('sub-5', 'Prednisolone', 'Glucocorticoids', 'Systemic corticosteroid. Prohibited IN-COMPETITION when administered by oral, intravenous, intramuscular, or rectal routes.', 'S9', TRUE, FALSE, TRUE, 'Omnacortil, Deltacortril', 'Inflammatory conditions, severe allergy', 'Adrenal suppression, osteoporosis, immunosuppression', '2026-01-01', 'WADA 2026 Prohibited List S9'),
('sub-6', 'Modafinil', 'Stimulants', 'Central nervous system wakefulness-promoting agent. Prohibited at all times in competition.', 'S6.a', TRUE, FALSE, FALSE, 'Provigil, Modalert', 'Narcolepsy, sleep disorders', 'Severe skin reactions, psychiatric symptoms, cardiac stress', '2026-01-01', 'WADA 2026 Prohibited List S6'),
('sub-7', 'Erythropoietin (EPO)', 'Peptide Hormones, Growth Factors', 'Stimulates red blood cell production. Prohibited at ALL times in and out of competition.', 'S2.1', TRUE, TRUE, FALSE, 'Eprex, Epogen, Recormon', 'Anemia in chronic kidney disease', 'Blood hyperviscosity, stroke, myocardial infarction', '2026-01-01', 'WADA 2026 Prohibited List S2'),
('sub-8', 'Propranolol', 'Beta-blockers', 'Prohibited IN-COMPETITION in specific sports (Archery, Shooting, Billiards, Golf, Skiing).', 'P1', TRUE, FALSE, TRUE, 'Inderal, Ciplar', 'Hypertension, arrhythmia, angina', 'Bradycardia, bronchospasm, severe hypotension', '2026-01-01', 'WADA 2026 Prohibited List P1'),
('sub-9', 'Stanozolol', 'Anabolic Steroids', 'Synthetic anabolic androgenic steroid. Prohibited at ALL times in and out of competition.', 'S1.1', TRUE, TRUE, FALSE, 'Winstrol, Stromba', 'Hereditary angioedema, aplastic anemia', 'Liver toxicity, cardiovascular disease, endocrine disruption', '2026-01-01', 'WADA 2026 Prohibited List S1'),
('sub-10', 'Methylphenidate', 'Stimulants', 'CNS stimulant prohibited IN-COMPETITION without a valid Therapeutic Use Exemption (TUE).', 'S6.b', TRUE, FALSE, TRUE, 'Ritalin, Concerta, Inspiral', 'ADHD, narcolepsy', 'Addiction, severe cardiovascular strain, psychosis', '2026-01-01', 'WADA 2026 Prohibited List S6');

-- 5. Medicine Products
INSERT INTO medicine_products (id, product_name, active_ingredients, manufacturer, risk_category, matched_substance_id, notes) VALUES
('med-1', 'Coldact Capsule', 'Pseudoephedrine HCl 60mg, Paracetamol 500mg', 'Sun Pharma', 'Potentially Prohibited', 'sub-1', 'Contains Pseudoephedrine. Prohibited in-competition if urine threshold exceeded. Check for TUE or alternative.'),
('med-2', 'Lasix 40mg Tablet', 'Furosemide 40mg', 'Sanofi', 'Potentially Prohibited', 'sub-3', 'Contains Furosemide (Diuretic). Prohibited at ALL times without TUE.'),
('med-3', 'Asthalin Inhaler', 'Salbutamol 100mcg', 'Cipla', 'Requires Verification', 'sub-4', 'Permitted by inhalation up to 1600 mcg/24h in divided doses. Exceeding limit requires TUE.'),
('med-4', 'Crocin Advance', 'Paracetamol 650mg', 'GSK', 'No Relevant Match Found', NULL, 'Paracetamol is NOT on the WADA Prohibited List. Safe regarding anti-doping when unadulterated.'),
('med-5', 'Omnacortil 10mg', 'Prednisolone 10mg', 'Macleods', 'Potentially Prohibited', 'sub-5', 'Oral corticosteroid prohibited in-competition. TUE required for in-competition use.'),
('med-6', 'Ciplar 10mg', 'Propranolol 10mg', 'Cipla', 'Potentially Prohibited', 'sub-8', 'Beta-blocker prohibited in precision sports like shooting, archery, and golf.');

-- 6. Quiz Questions
INSERT INTO quiz_questions (id, sport_id, topic, difficulty, question_text, options_json, correct_option_index, explanation, xp_reward) VALUES
('q-1', 'sp-1', 'Medicine Safety', 'EASY', 'You develop a severe cold 1 day before competition and find an over-the-counter cold capsule containing Pseudoephedrine at home. What should you do first?', '["Take the recommended dose immediately", "Check ingredients against official WADA/NADA list or consult team physician", "Ask a fellow athlete if they take it", "Double the dose so you feel better faster"]', 1, 'Over-the-counter cold medicines often contain Pseudoephedrine or Phenylephrine, which can trigger anti-doping violations in competition. Always verify active ingredients with official resources or sports doctors.', 100),
('q-2', 'sp-2', 'Therapeutic Use Exemption', 'MEDIUM', 'If an athlete has a legitimate medical condition (e.g., severe asthma or diabetes) requiring a prohibited medication, what document must they apply for before competing?', '["Medical Certificate from local doctor", "Therapeutic Use Exemption (TUE)", "No Objection Certificate (NOC)", "Self-Declaration Note"]', 1, 'A Therapeutic Use Exemption (TUE) grants an athlete permission to use a prohibited substance or method for a legitimate medical condition without committing an Anti-Doping Rule Violation (ADRV).', 100),
('q-3', 'sp-3', 'Testing Procedures', 'MEDIUM', 'When notified for Doping Control after a match, who must accompany the athlete to the Doping Control Station?', '["No one, athlete must go alone", "Doping Control Officer (DCO) or Chaperone at all times", "Only the head coach", "The team media manager"]', 1, 'Once notified, the athlete must remain under direct continuous observation by a DCO or Chaperone until sample collection is complete.', 100),
('q-4', 'sp-5', 'Prohibited Substances', 'HARD', 'Which category of substances is prohibited at ALL TIMES (both In-Competition and Out-of-Competition)?', '["Glucocorticoids (oral)", "Anabolic Agents & Non-approved substances", "Narcotics", "Beta-blockers in Archery"]', 1, 'Anabolic agents (S1), Peptide Hormones (S2), Beta-2 Agonists (S3), Metabolic Modulators (S4), and Diuretics (S5) are prohibited AT ALL TIMES.', 120),
('q-5', 'sp-4', 'Strict Liability', 'MEDIUM', 'What does the principle of "Strict Liability" in anti-doping mean?', '["Coach is solely responsible for any substance in the athlete body", "Athlete is strictly responsible for whatever substance is found in their sample", "Lab is responsible for proving intentional usage", "Supplements are automatically guaranteed safe by NADA"]', 1, 'Strict Liability means an athlete is solely and strictly responsible for any prohibited substance found in their specimen, regardless of how it got there or intent.', 100);

-- 7. Realistic Scenario Simulations
INSERT INTO scenarios (id, title, description, sport_id, initial_prompt, choices_json, xp_reward) VALUES
('sc-1', 'Post-Match Doping Control Walkthrough', 'You have just won gold at the State Athletics Championship. A Doping Control Officer (DCO) approaches you immediately after crossing the finish line.', 'sp-1', 'The DCO presents their credentials and notifies you that you have been selected for sample collection. You feel extremely dehydrated and want to rush to the locker room alone.', '["Refuse testing until you celebrate with team", "Accompany DCO immediately and remain in direct line of sight while hydrating with sealed water", "Ask coach to take the test for you", "Leave the stadium without signing the notification form"]', 150),
('sc-2', 'Unlabelled Dietary Supplement Offer', 'Your gym buddy offers you an imported "Energy Blast" pre-workout powder that guarantees a 20% performance increase. It has no ingredient label or batch testing code.', 'sp-2', 'Do you consume this supplement before your national selection trials?', '["Take it because a trusted friend recommended it", "Decline it and explain that uncertified supplements carry high risk of contamination with anabolic steroids or stimulants", "Take half a dose to test it", "Mix it with fruit juice to dilute any prohibited ingredients"]', 150);
