// PlayClean Backend Data Store Layer
import { v4 as uuidv4 } from 'uuid';

// In-Memory Relational Data Store initialized with Demo Data
class DatabaseStore {
  constructor() {
    this.users = [];
    this.sports = [];
    this.academies = [];
    this.athlete_profiles = [];
    this.coach_profiles = [];
    this.substances = [];
    this.medicine_products = [];
    this.quiz_questions = [];
    this.quiz_attempts = [];
    this.scenarios = [];
    this.scenario_attempts = [];
    this.badges = [];
    this.user_badges = [];
    this.scan_results = [];
    this.audit_logs = [];
    this.module_progress = [];

    this.seedDefaults();
  }

  seedDefaults() {
    // 1. Sports
    this.sports = [
      { id: 'sp-1', name: 'Athletics', category: 'Track & Field', high_risk_substances: 'Stimulants, Anabolic Steroids, EPO', icon: '🏃' },
      { id: 'sp-2', name: 'Weightlifting', category: 'Strength', high_risk_substances: 'Anabolic Steroids, SARMs, Growth Hormone', icon: '🏋️' },
      { id: 'sp-3', name: 'Football', category: 'Team Sports', high_risk_substances: 'Stimulants, Cannabinoids, Glucocorticoids', icon: '⚽' },
      { id: 'sp-4', name: 'Cricket', category: 'Team Sports', high_risk_substances: 'Stimulants, Beta-blockers, Diuretics', icon: '🏏' },
      { id: 'sp-5', name: 'Swimming', category: 'Aquatics', high_risk_substances: 'Asthma Medications, Diuretics, Growth Hormones', icon: '🏊' },
      { id: 'sp-6', name: 'Boxing', category: 'Combat', high_risk_substances: 'Diuretics (weight cutting), Stimulants, Analgesics', icon: '🥊' },
      { id: 'sp-7', name: 'Wrestling', category: 'Combat', high_risk_substances: 'Diuretics, Anabolic Agents, Beta-2 Agonists', icon: '🤼' },
      { id: 'sp-8', name: 'Cycling', category: 'Endurance', high_risk_substances: 'EPO, Blood Doping, Corticosteroids', icon: '🚴' },
      { id: 'sp-9', name: 'Badminton', category: 'Racket Sports', high_risk_substances: 'Beta-blockers, Stimulants, NSAIDs', icon: '🏸' },
      { id: 'sp-10', name: 'Basketball', category: 'Team Sports', high_risk_substances: 'Cannabinoids, Stimulants, HGH', icon: '🏀' }
    ];

    // 2. Academies
    this.academies = [
      { id: 'acad-1', name: 'National Sports Academy', code: 'NSA-IND-01', location: 'New Delhi, India' },
      { id: 'acad-2', name: 'Olympic Excellence Center', code: 'OEC-SOUTH-02', location: 'Bengaluru, Karnataka' },
      { id: 'acad-3', name: 'Apex Track & Field Academy', code: 'ATFA-WEST-03', location: 'Pune, Maharashtra' },
      { id: 'acad-4', name: 'Strikers Football & Athletics Hub', code: 'SFAH-EAST-04', location: 'Kolkata, West Bengal' },
      { id: 'acad-5', name: 'Champion Sports Institute', code: 'CSI-NORTH-05', location: 'Patiala, Punjab' }
    ];

    // 3. Badges
    this.badges = [
      { id: 'b-1', code: 'first_quest', name: 'First Quest', description: 'Completed your first daily anti-doping quest', icon: '🏅', requirement_xp: 50 },
      { id: 'b-2', code: 'streak_7', name: '7-Day Streak', description: 'Maintained a 7-day clean learning streak', icon: '🔥', requirement_xp: 300 },
      { id: 'b-3', code: 'medicine_checker', name: 'Medicine Checker', description: 'Scanned or searched 5 medicines for prohibited ingredients', icon: '💊', requirement_xp: 150 },
      { id: 'b-4', code: 'rule_master', name: 'Rule Master', description: 'Achieved 100% accuracy in a Prohibited Substances Quiz', icon: '🧠', requirement_xp: 500 },
      { id: 'b-5', code: 'perfect_score', name: 'Perfect Score', description: 'Scored 100% on 3 consecutive quizzes', icon: '🎯', requirement_xp: 750 },
      { id: 'b-6', code: 'clean_champion', name: 'Clean Champion', description: 'Reached Champion rank (2000+ XP)', icon: '🏆', requirement_xp: 2000 },
      { id: 'b-7', code: 'knowledge_builder', name: 'Knowledge Builder', description: 'Completed 10 learning modules across all categories', icon: '📚', requirement_xp: 1000 },
      { id: 'b-8', code: 'speed_learner', name: 'Speed Learner', description: 'Answered 5 questions correctly in under 10 seconds each', icon: '⚡', requirement_xp: 400 },
      { id: 'b-9', code: 'tue_expert', name: 'TUE Expert', description: 'Mastered Therapeutic Use Exemption regulations', icon: '📋', requirement_xp: 600 },
      { id: 'b-10', code: 'doping_guardian', name: 'Doping Guardian', description: 'Completed all realistic testing procedure scenario simulations', icon: '🛡️', requirement_xp: 1200 }
    ];

    // 4. Prohibited Substances
    this.substances = [
      {
        id: 'sub-1',
        name: 'Pseudoephedrine',
        category: 'Stimulants',
        description: 'Decongestant found in cold medicines. Prohibited in competition when concentration in urine exceeds 150 µg/mL.',
        wada_code: 'S6',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: true,
        common_brand_names: 'Sudafed, Actifed, Coldact',
        medical_uses: 'Nasal decongestant, sinus relief',
        health_risks: 'Hypertension, tachycardia, anxiety, sudden cardiac arrest',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S6'
      },
      {
        id: 'sub-2',
        name: 'Clenbuterol',
        category: 'Anabolic Agents',
        description: 'Non-specified anabolic agent. Prohibited at ALL times (in and out of competition). Zero tolerance.',
        wada_code: 'S1.2',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: false,
        common_brand_names: 'Dilaterol, Spiropent, Ventipulmin',
        medical_uses: 'Asthma in veterinary medicine, bronchodilator',
        health_risks: 'Tremors, severe arrhythmia, cardiac hypertrophy',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S1'
      },
      {
        id: 'sub-3',
        name: 'Furosemide',
        category: 'Diuretics & Masking Agents',
        description: 'Potent loop diuretic used for weight cutting or masking prohibited substances.',
        wada_code: 'S5',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: true,
        common_brand_names: 'Lasix, Frusemide',
        medical_uses: 'Edema, severe hypertension',
        health_risks: 'Dehydration, electrolyte imbalance, acute kidney failure',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S5'
      },
      {
        id: 'sub-4',
        name: 'Salbutamol',
        category: 'Beta-2 Agonists',
        description: 'Inhaled asthma medication. Permitted by inhalation under strict dose limits (max 1600 mcg per 24h). Higher doses or oral form prohibited.',
        wada_code: 'S3',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: true,
        common_brand_names: 'Ventolin, Asthalin, Aerolin',
        medical_uses: 'Asthma bronchospasm relief',
        health_risks: 'Tachycardia, muscle tremor, hypokalemia',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S3'
      },
      {
        id: 'sub-5',
        name: 'Prednisolone',
        category: 'Glucocorticoids',
        description: 'Systemic corticosteroid. Prohibited IN-COMPETITION when administered by oral, intravenous, intramuscular, or rectal routes.',
        wada_code: 'S9',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: true,
        common_brand_names: 'Omnacortil, Deltacortril',
        medical_uses: 'Inflammatory conditions, severe allergy',
        health_risks: 'Adrenal suppression, osteoporosis, immunosuppression',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S9'
      },
      {
        id: 'sub-6',
        name: 'Modafinil',
        category: 'Stimulants',
        description: 'Central nervous system wakefulness-promoting agent. Prohibited at all times in competition.',
        wada_code: 'S6.a',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: false,
        common_brand_names: 'Provigil, Modalert',
        medical_uses: 'Narcolepsy, sleep disorders',
        health_risks: 'Severe skin reactions, psychiatric symptoms, cardiac stress',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S6'
      },
      {
        id: 'sub-7',
        name: 'Erythropoietin (EPO)',
        category: 'Peptide Hormones & Growth Factors',
        description: 'Stimulates red blood cell production. Prohibited at ALL times in and out of competition.',
        wada_code: 'S2.1',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: false,
        common_brand_names: 'Eprex, Epogen, Recormon',
        medical_uses: 'Anemia in chronic kidney disease',
        health_risks: 'Blood hyperviscosity, stroke, myocardial infarction',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S2'
      },
      {
        id: 'sub-8',
        name: 'Propranolol',
        category: 'Beta-blockers',
        description: 'Prohibited IN-COMPETITION in specific sports (Archery, Shooting, Billiards, Golf, Skiing).',
        wada_code: 'P1',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: true,
        common_brand_names: 'Inderal, Ciplar',
        medical_uses: 'Hypertension, arrhythmia, angina',
        health_risks: 'Bradycardia, bronchospasm, severe hypotension',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List P1'
      },
      {
        id: 'sub-9',
        name: 'Testosterone',
        category: 'Anabolic Agents',
        description: 'Endogenous anabolic androgenic steroid. Prohibited at ALL times.',
        wada_code: 'S1.1',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: false,
        common_brand_names: 'AndroGel, Testoviron, Sustanon',
        medical_uses: 'Hypogonadism, delayed puberty',
        health_risks: 'Liver damage, cardiovascular disease, psychiatric disorders',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S1'
      },
      {
        id: 'sub-10',
        name: 'Stanozolol',
        category: 'Anabolic Agents',
        description: 'Synthetic anabolic-androgenic steroid. Prohibited at ALL times.',
        wada_code: 'S1.1',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: false,
        common_brand_names: 'Winstrol, Menabol',
        medical_uses: 'Hereditary angioedema',
        health_risks: 'Liver toxicity, cholesterol changes, cardiovascular issues',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S1'
      },
      {
        id: 'sub-11',
        name: 'Human Growth Hormone (hGH)',
        category: 'Peptide Hormones & Growth Factors',
        description: 'Peptide hormone that stimulates growth. Prohibited at ALL times.',
        wada_code: 'S2.2',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: false,
        common_brand_names: 'Genotropin, Humatrope, Norditropin',
        medical_uses: 'Growth hormone deficiency',
        health_risks: 'Acromegaly, diabetes, joint pain, edema',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S2'
      },
      {
        id: 'sub-12',
        name: 'Tetrahydrocannabinol (THC)',
        category: 'Cannabinoids',
        description: 'Primary psychoactive component of cannabis. Prohibited IN-COMPETITION.',
        wada_code: 'S8',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: true,
        common_brand_names: 'Cannabis, Marijuana, Hashish',
        medical_uses: 'Chronic pain, nausea, multiple sclerosis spasticity',
        health_risks: 'Cognitive impairment, respiratory issues, addiction',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S8'
      },
      {
        id: 'sub-13',
        name: 'Cocaine',
        category: 'Stimulants',
        description: 'Powerful central nervous system stimulant. Prohibited IN-COMPETITION.',
        wada_code: 'S6.a',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: false,
        common_brand_names: 'Crack, Coke',
        medical_uses: 'Local anesthesia (rarely)',
        health_risks: 'Cardiovascular emergencies, addiction, neurological issues',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S6'
      },
      {
        id: 'sub-14',
        name: 'Hydrochlorothiazide',
        category: 'Diuretics & Masking Agents',
        description: 'Thiazide diuretic. Prohibited at ALL times.',
        wada_code: 'S5',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: true,
        common_brand_names: 'Aquazide, Microzide',
        medical_uses: 'Hypertension, edema',
        health_risks: 'Dehydration, electrolyte imbalance',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S5'
      },
      {
        id: 'sub-15',
        name: 'Amphetamine',
        category: 'Stimulants',
        description: 'Central nervous system stimulant. Prohibited IN-COMPETITION.',
        wada_code: 'S6.a',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: false,
        specified_substance: false,
        common_brand_names: 'Adderall, Dexedrine',
        medical_uses: 'ADHD, narcolepsy',
        health_risks: 'Cardiovascular issues, psychiatric disorders, addiction',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S6'
      },
      {
        id: 'sub-16',
        name: 'Insulin',
        category: 'Metabolic Modulators',
        description: 'Hormone that regulates carbohydrate metabolism. Prohibited at ALL times.',
        wada_code: 'S4.4',
        is_prohibited_in_competition: true,
        is_prohibited_out_of_competition: true,
        specified_substance: true,
        common_brand_names: 'Humulin, Novolin, Lantus',
        medical_uses: 'Diabetes mellitus',
        health_risks: 'Hypoglycemia, coma, death',
        last_verified: '2026-01-01',
        official_source: 'WADA 2026 Prohibited List S4'
      }
    ];

    // 5. Medicine Products
    this.medicine_products = [
      {
        id: 'med-1',
        product_name: 'Coldact Capsule',
        active_ingredients: 'Pseudoephedrine HCl 60mg, Paracetamol 500mg',
        manufacturer: 'Sun Pharma',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-1',
        barcode: '8901138300261', // standard dummy EAN-13
        notes: 'Contains Pseudoephedrine. Prohibited in-competition if urine threshold exceeded. Check for TUE or alternative.'
      },
      {
        id: 'med-2',
        product_name: 'Lasix 40mg Tablet',
        active_ingredients: 'Furosemide 40mg',
        manufacturer: 'Sanofi',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-3',
        barcode: '8901138300262',
        notes: 'Contains Furosemide (Diuretic). Prohibited at ALL times without TUE.'
      },
      {
        id: 'med-3',
        product_name: 'Asthalin Inhaler',
        active_ingredients: 'Salbutamol 100mcg',
        manufacturer: 'Cipla',
        risk_category: 'Requires Verification',
        matched_substance_id: 'sub-4',
        barcode: '8901138300263',
        notes: 'Permitted by inhalation up to 1600 mcg/24h in divided doses. Exceeding limit requires TUE.'
      },
      {
        id: 'med-4',
        product_name: 'Crocin Advance',
        active_ingredients: 'Paracetamol 650mg',
        manufacturer: 'GSK',
        risk_category: 'No Relevant Match Found',
        matched_substance_id: null,
        barcode: '8901138300264',
        notes: 'Paracetamol is NOT on the WADA Prohibited List. Safe regarding anti-doping when unadulterated.'
      },
      {
        id: 'med-5',
        product_name: 'Omnacortil 10mg',
        active_ingredients: 'Prednisolone 10mg',
        manufacturer: 'Macleods',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-5',
        barcode: '8901138300265',
        notes: 'Oral corticosteroid prohibited in-competition. TUE required for in-competition use.'
      },
      {
        id: 'med-6',
        product_name: 'Adderall 20mg',
        active_ingredients: 'Amphetamine salts 20mg',
        manufacturer: 'Teva',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-15',
        barcode: '8901138300266',
        notes: 'Stimulant used for ADHD. Prohibited in-competition. TUE required.'
      },
      {
        id: 'med-7',
        product_name: 'Aquazide 12.5mg',
        active_ingredients: 'Hydrochlorothiazide 12.5mg',
        manufacturer: 'Sun Pharma',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-14',
        barcode: '8901138300267',
        notes: 'Diuretic prohibited at all times. TUE required.'
      },
      {
        id: 'med-8',
        product_name: 'Sustanon 250',
        active_ingredients: 'Testosterone Propionate, Phenylpropionate, Isocaproate, Decanoate',
        manufacturer: 'Organon',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-9',
        barcode: '8901138300268',
        notes: 'Anabolic steroid prohibited at all times.'
      },
      {
        id: 'med-9',
        product_name: 'Lantus Injection',
        active_ingredients: 'Insulin Glargine',
        manufacturer: 'Sanofi',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-16',
        barcode: '8901138300269',
        notes: 'Metabolic modulator prohibited at all times. TUE required for diabetes.'
      },
      {
        id: 'med-10',
        product_name: 'Winstrol 50mg',
        active_ingredients: 'Stanozolol 50mg',
        manufacturer: 'Winthrop',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-10',
        barcode: '8901138300270',
        notes: 'Anabolic steroid prohibited at all times.'
      },
      {
        id: 'med-11',
        product_name: 'Corex Syrup',
        active_ingredients: 'Chlorpheniramine Maleate, Codeine Phosphate',
        manufacturer: 'Pfizer',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: null,
        barcode: '8901138300271',
        notes: 'Contains Codeine, a narcotic which is prohibited in-competition.'
      },
      {
        id: 'med-12',
        product_name: 'Dolo 650',
        active_ingredients: 'Paracetamol 650mg',
        manufacturer: 'Micro Labs',
        risk_category: 'No Relevant Match Found',
        matched_substance_id: null,
        barcode: '8901138300272',
        notes: 'Paracetamol is NOT on the WADA Prohibited List. Safe to use.'
      },
      {
        id: 'med-13',
        product_name: 'Benadryl Cough Syrup',
        active_ingredients: 'Diphenhydramine, Ammonium Chloride, Sodium Citrate',
        manufacturer: 'J&J',
        risk_category: 'No Relevant Match Found',
        matched_substance_id: null,
        barcode: '8901138300273',
        notes: 'These ingredients are generally not prohibited, but always verify current WADA list.'
      },
      {
        id: 'med-14',
        product_name: 'Genotropin Pen',
        active_ingredients: 'Somatropin (rDNA origin) for injection',
        manufacturer: 'Pfizer',
        risk_category: 'Potentially Prohibited',
        matched_substance_id: 'sub-11',
        barcode: '8901138300274',
        notes: 'Human Growth Hormone (hGH) is prohibited at all times.'
      }
    ];

    // 6. Quizzes
    this.quiz_questions = [
      {
        id: 'q-1',
        sport_id: 'sp-1',
        topic: 'Medicine Safety',
        difficulty: 'EASY',
        question_text: 'You develop a severe cold 1 day before competition and find an over-the-counter cold capsule containing Pseudoephedrine at home. What should you do first?',
        options_json: ['Take the recommended dose immediately', 'Check ingredients against official WADA/NADA list or consult team physician', 'Ask a fellow athlete if they take it', 'Double the dose so you feel better faster'],
        correct_option_index: 1,
        explanation: 'Over-the-counter cold medicines often contain Pseudoephedrine or Phenylephrine, which can trigger anti-doping violations in competition. Always verify active ingredients with official resources or sports doctors.',
        xp_reward: 100
      },
      {
        id: 'q-2',
        sport_id: 'sp-2',
        topic: 'Therapeutic Use Exemption',
        difficulty: 'MEDIUM',
        question_text: 'If an athlete has a legitimate medical condition (e.g., severe asthma or diabetes) requiring a prohibited medication, what document must they apply for before competing?',
        options_json: ['Medical Certificate from local doctor', 'Therapeutic Use Exemption (TUE)', 'No Objection Certificate (NOC)', 'Self-Declaration Note'],
        correct_option_index: 1,
        explanation: 'A Therapeutic Use Exemption (TUE) grants an athlete permission to use a prohibited substance or method for a legitimate medical condition without committing an Anti-Doping Rule Violation (ADRV).',
        xp_reward: 100
      },
      {
        id: 'q-3',
        sport_id: 'sp-3',
        topic: 'Testing Procedures',
        difficulty: 'MEDIUM',
        question_text: 'When notified for Doping Control after a match, who must accompany the athlete to the Doping Control Station?',
        options_json: ['No one, athlete must go alone', 'Doping Control Officer (DCO) or Chaperone at all times', 'Only the head coach', 'The team media manager'],
        correct_option_index: 1,
        explanation: 'Once notified, the athlete must remain under direct continuous observation by a DCO or Chaperone until sample collection is complete.',
        xp_reward: 100
      },
      {
        id: 'q-4',
        sport_id: 'sp-5',
        topic: 'Prohibited Substances',
        difficulty: 'HARD',
        question_text: 'Which category of substances is prohibited at ALL TIMES (both In-Competition and Out-of-Competition)?',
        options_json: ['Glucocorticoids (oral)', 'Anabolic Agents & Non-approved substances', 'Narcotics', 'Beta-blockers in Archery'],
        correct_option_index: 1,
        explanation: 'Anabolic agents (S1), Peptide Hormones (S2), Beta-2 Agonists (S3), Metabolic Modulators (S4), and Diuretics (S5) are prohibited AT ALL TIMES.',
        xp_reward: 120
      },
      {
        id: 'q-5',
        sport_id: 'sp-4',
        topic: 'Strict Liability',
        difficulty: 'MEDIUM',
        question_text: 'What does the principle of "Strict Liability" in anti-doping mean?',
        options_json: ['Coach is solely responsible for any substance in the athlete body', 'Athlete is strictly responsible for whatever substance is found in their sample', 'Lab is responsible for proving intentional usage', 'Supplements are automatically guaranteed safe by NADA'],
        correct_option_index: 1,
        explanation: 'Strict Liability means an athlete is solely and strictly responsible for any prohibited substance found in their specimen, regardless of how it got there or intent.',
        xp_reward: 100
      }
    ];

    // 7. Scenarios
    this.scenarios = [
      {
        id: 'sc-1',
        title: 'Post-Match Doping Control Walkthrough',
        description: 'You have just won gold at the State Athletics Championship. A Doping Control Officer (DCO) approaches you immediately after crossing the finish line.',
        sport_id: 'sp-1',
        initial_prompt: 'The DCO presents their credentials and notifies you that you have been selected for sample collection. You feel extremely dehydrated and want to rush to the locker room alone.',
        choices_json: [
          { text: 'Refuse testing until you celebrate with team', is_correct: false, feedback: 'Refusing testing or failing to report to the station constitutes an Anti-Doping Rule Violation (ADRV).' },
          { text: 'Accompany DCO immediately and remain in direct line of sight while hydrating with sealed water', is_correct: true, feedback: 'Correct! Continuous observation by the DCO is required. Only drink from sealed containers.' },
          { text: 'Ask coach to take the test for you', is_correct: false, feedback: 'Substitution of samples is a severe violation resulting in up to 4-year ban.' },
          { text: 'Leave the stadium without signing the notification form', is_correct: false, feedback: 'Evading sample collection is a major anti-doping violation.' }
        ],
        xp_reward: 150
      },
      {
        id: 'sc-2',
        title: 'Unlabelled Dietary Supplement Offer',
        description: 'Your gym buddy offers you an imported "Energy Blast" pre-workout powder that guarantees a 20% performance increase.',
        sport_id: 'sp-2',
        initial_prompt: 'Do you consume this supplement before your national selection trials?',
        choices_json: [
          { text: 'Take it because a trusted friend recommended it', is_correct: false, feedback: 'Dietary supplements frequently contain unlisted prohibited anabolic steroids or stimulants.' },
          { text: 'Decline it and explain that uncertified supplements carry high risk of contamination', is_correct: true, feedback: 'Spot on! Under Strict Liability, you are responsible for contaminated supplements.' },
          { text: 'Take half a dose to test it', is_correct: false, feedback: 'Even trace prohibited substances can trigger a positive drug test.' },
          { text: 'Mix it with fruit juice to dilute any prohibited ingredients', is_correct: false, feedback: 'Diluting does not remove chemical substances from your urine sample.' }
        ],
        xp_reward: 150
      }
    ];

    // 8. Demo Users (1 Admin, 2 Coaches, 5 Athletes)
    // Valid bcrypt hash for password 'password123'
    const DEMO_PASSWORD_HASH = '$2a$10$L2USHzrIgHoWfiUEZozPaOH4jKmgXWa4vUKp/QklDC/dTKdAhi9Ja';

    this.users = [
      { id: 'usr-admin', full_name: 'Dr. Rajesh Sharma', email: 'admin@playclean.org', password_hash: DEMO_PASSWORD_HASH, role: 'admin', age: 45, country: 'India', preferred_language: 'en' },
      { id: 'usr-coach-1', full_name: 'Coach Vikram Singh', email: 'coach@nsa.org', password_hash: DEMO_PASSWORD_HASH, role: 'coach', age: 38, country: 'India', preferred_language: 'en' },
      { id: 'usr-coach-2', full_name: 'Coach Ananya Roy', email: 'coach@oec.org', password_hash: DEMO_PASSWORD_HASH, role: 'coach', age: 35, country: 'India', preferred_language: 'ta' },
      { id: 'usr-ath-1', full_name: 'Aarav Kumar', email: 'aarav@playclean.org', password_hash: DEMO_PASSWORD_HASH, role: 'athlete', age: 21, country: 'India', preferred_language: 'en' },
      { id: 'usr-ath-2', full_name: 'Priya Sharma', email: 'priya@playclean.org', password_hash: DEMO_PASSWORD_HASH, role: 'athlete', age: 19, country: 'India', preferred_language: 'hi' },
      { id: 'usr-ath-3', full_name: 'Karthik Raja', email: 'karthik@playclean.org', password_hash: DEMO_PASSWORD_HASH, role: 'athlete', age: 22, country: 'India', preferred_language: 'ta' },
      { id: 'usr-ath-4', full_name: 'Rahul Nair', email: 'rahul@playclean.org', password_hash: DEMO_PASSWORD_HASH, role: 'athlete', age: 20, country: 'India', preferred_language: 'ml' },
      { id: 'usr-ath-5', full_name: 'Sneha Patel', email: 'sneha@playclean.org', password_hash: DEMO_PASSWORD_HASH, role: 'athlete', age: 23, country: 'India', preferred_language: 'en' }
    ];

    this.coach_profiles = [
      { user_id: 'usr-coach-1', academy_id: 'acad-1', designation: 'Head Athletics Coach' },
      { user_id: 'usr-coach-2', academy_id: 'acad-2', designation: 'Senior Swimming Coach' }
    ];

    this.athlete_profiles = [
      {
        user_id: 'usr-ath-1',
        sport_id: 'sp-1',
        athlete_level: 'State',
        academy_id: 'acad-1',
        xp: 2450,
        level_title: 'Level 4 — Clean Champion',
        level_num: 4,
        streak_count: 7,
        knowledge_score: 84,
        medicine_safety_score: 82,
        tue_score: 54,
        testing_score: 91,
        prohibited_substance_score: 71
      },
      {
        user_id: 'usr-ath-2',
        sport_id: 'sp-2',
        athlete_level: 'National',
        academy_id: 'acad-1',
        xp: 1850,
        level_title: 'Level 3 — Clean Competitor',
        level_num: 3,
        streak_count: 5,
        knowledge_score: 78,
        medicine_safety_score: 75,
        tue_score: 80,
        testing_score: 85,
        prohibited_substance_score: 68
      },
      {
        user_id: 'usr-ath-3',
        sport_id: 'sp-3',
        athlete_level: 'District',
        academy_id: 'acad-2',
        xp: 1200,
        level_title: 'Level 2 — Aware Athlete',
        level_num: 2,
        streak_count: 3,
        knowledge_score: 69,
        medicine_safety_score: 60,
        tue_score: 45,
        testing_score: 72,
        prohibited_substance_score: 65
      },
      {
        user_id: 'usr-ath-4',
        sport_id: 'sp-5',
        athlete_level: 'International',
        academy_id: 'acad-2',
        xp: 3100,
        level_title: 'Level 5 — Anti-Doping Pro',
        level_num: 5,
        streak_count: 14,
        knowledge_score: 93,
        medicine_safety_score: 95,
        tue_score: 90,
        testing_score: 96,
        prohibited_substance_score: 91
      },
      {
        user_id: 'usr-ath-5',
        sport_id: 'sp-4',
        athlete_level: 'School',
        academy_id: 'acad-1',
        xp: 450,
        level_title: 'Level 1 — Rookie',
        level_num: 1,
        streak_count: 2,
        knowledge_score: 55,
        medicine_safety_score: 50,
        tue_score: 40,
        testing_score: 60,
        prohibited_substance_score: 52
      }
    ];

    // Seed badges for demo athlete
    this.user_badges = [
      { user_id: 'usr-ath-1', badge_id: 'b-1', unlocked_at: new Date() },
      { user_id: 'usr-ath-1', badge_id: 'b-2', unlocked_at: new Date() },
      { user_id: 'usr-ath-1', badge_id: 'b-3', unlocked_at: new Date() },
      { user_id: 'usr-ath-1', badge_id: 'b-6', unlocked_at: new Date() }
    ];
  }
}

export const db = new DatabaseStore();
