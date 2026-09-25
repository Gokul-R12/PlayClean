// PlayClean - Gamified Module Activities Data
// Strictly adhering to WADA 2026 Code and NADA India Regulations
// Providing Duolingo-inspired varied mechanics without generic quiz patterns
import { validateModuleActivities } from '../utils/activityValidator.js';

export const MODULE_GAMES = {
  'mod-1': {
    id: 'mod-1',
    order: 1,
    title: 'Anti-Doping Basics',
    gameTitle: 'Meet the Rules',
    slug: 'strict_liability',
    badge: 'PlayClean Rookie',
    desc: 'Interactive introduction to personal duty and checking what you consume',
    mascotIntro: "Welcome! I'm Tiger, your clean sport companion. In anti-doping, you are in charge of what enters your body. Let's explore the rules together!",
    xp_reward: 120,
    activities: [
      {
        id: 'mod1-act1',
        type: 'visual_identify',
        title: 'Locker Room Check',
        subtitle: 'Tap the items that an athlete MUST verify or exercise extreme caution with before taking.',
        instruction: 'Select all products that present anti-doping risks:',
        tigerPrompt: "Look carefully at your gym bag! Which items need formal ingredient verification?",
        tigerHint: 'Unsealed bottles and over-the-counter medicine capsules often contain prohibited stimulants.',
        minSelect: 2,
        items: [
          { id: 'item-1', name: 'Cold & Sinus Syrup', category: 'Medicine', isRisk: true, icon: '💊', detail: 'May contain pseudoephedrine (S6 prohibited stimulant).' },
          { id: 'item-2', name: 'Fresh Banana', category: 'Whole Food', isRisk: false, icon: '🍌', detail: 'Safe natural energy and potassium.' },
          { id: 'item-3', name: 'Herbal Stamina Booster', category: 'Supplement', isRisk: true, icon: '🧪', detail: 'High risk of undeclared stimulants and cross-contamination.' },
          { id: 'item-4', name: 'Factory-Sealed Bottled Water', category: 'Hydration', isRisk: false, icon: '💧', detail: 'Safe clean hydration with unbroken seal.' }
        ]
      },
      {
        id: 'mod1-act2',
        type: 'sorting',
        title: 'Check First vs Everyday Safe',
        subtitle: 'Sort each card into the correct category to keep your competition clean.',
        tigerPrompt: 'Sort these quickly! Where does each item belong?',
        tigerHint: 'If it claims to boost performance or cure symptoms, always check first!',
        bucketA: {
          id: 'check_first',
          name: 'Must Check / Verify',
          badge: 'High Vigilance',
          description: 'Medicines, supplements & powders'
        },
        bucketB: {
          id: 'safe_daily',
          name: 'Everyday Safe',
          badge: 'Zero Risk',
          description: 'Clean whole foods & sealed water'
        },
        items: [
          { id: 's1', text: 'Nasal decongestant spray from pharmacy', target: 'check_first', explanation: 'Nasal sprays often contain banned stimulants or corticosteroids.' },
          { id: 's2', text: 'Freshly peeled orange at team dining', target: 'safe_daily', explanation: 'Whole fruits are safe natural nutrition.' },
          { id: 's3', text: 'Friend’s pre-workout powder tub', target: 'check_first', explanation: 'Supplements carry high contamination risks. Never share or take unverified powders.' },
          { id: 's4', text: 'Plain boiled oats and milk', target: 'safe_daily', explanation: 'Standard whole grain breakfast poses no anti-doping risk.' }
        ]
      },
      {
        id: 'mod1-act3',
        type: 'missing_word',
        title: 'The Golden Rule',
        subtitle: 'Complete the core principle of the World Anti-Doping Code.',
        tigerPrompt: 'This is the most critical rule in all of sports! Can you complete it?',
        tigerHint: 'Strict Liability means YOU are personally responsible for what is found.',
        sentenceBefore: 'Under the Strict Liability principle, an athlete is solely responsible for any substance found in their',
        sentenceAfter: ', regardless of intent or who gave it to them.',
        options: ['body', 'locker', 'car'],
        correctWord: 'body',
        explanation: 'Strict Liability means intent does not matter: if a banned substance is detected in your sample, it is an anti-doping violation.'
      },
      {
        id: 'mod1-act4',
        type: 'matching',
        title: 'Concept Connections',
        subtitle: 'Connect each anti-doping concept to its official meaning.',
        tigerPrompt: 'Match each concept to its definition. Test your memory!',
        tigerHint: 'Connect Strict Liability with personal responsibility.',
        pairs: [
          { id: 'p1', left: 'Strict Liability', right: 'Sole personal duty for what enters your body' },
          { id: 'p2', left: 'WADA Code', right: 'Global harmonized rules across all sports' },
          { id: 'p3', left: 'NADA India', right: 'National body enforcing clean sport in India' }
        ]
      }
    ]
  },

  'mod-2': {
    id: 'mod-2',
    order: 2,
    title: 'Prohibited Substances',
    gameTitle: 'Spot the Risk',
    slug: 'prohibited_list',
    badge: 'Risk Spotter',
    desc: 'Visual identification game spotting high-risk items and stimulants',
    mascotIntro: "Substances are classified under categories S0 through S9. Some are banned at all times, others only in-competition. Let's spot the hazards!",
    xp_reward: 130,
    activities: [
      {
        id: 'mod2-act1',
        type: 'visual_identify',
        title: 'Prohibited Item Radar',
        subtitle: 'Identify which items contain S-category prohibited substances on the WADA 2026 List.',
        instruction: 'Tap the items containing prohibited compounds:',
        tigerPrompt: "Our radar detected multiple items! Which ones contain banned substances?",
        tigerHint: 'Watch out for anabolic steroids and fast-acting stimulants.',
        minSelect: 2,
        items: [
          { id: 'item-2-1', name: 'Anabolic Growth Capsules', category: 'S1 Category', isRisk: true, icon: '🧬', detail: 'S1 Anabolic Agents are banned at ALL times (in and out-of-competition).' },
          { id: 'item-2-2', name: 'Electrolyte Hydration Drink', category: 'Standard Hydration', isRisk: false, icon: '🥤', detail: 'Plain sodium and potassium sports drink with verified ingredients.' },
          { id: 'item-2-3', name: 'Focus Stimulant Amphetamine', category: 'S6 Category', isRisk: true, icon: '⚡', detail: 'S6 Stimulants are prohibited in-competition and cause severe heart strain.' },
          { id: 'item-2-4', name: 'Ibuprofen Tablet (Standard Dose)', category: 'NSAID', isRisk: false, icon: '🩹', detail: 'Standard NSAID painkiller is NOT prohibited on the WADA list.' }
        ]
      },
      {
        id: 'mod2-act2',
        type: 'sorting',
        title: 'Timing of the Ban',
        subtitle: 'Sort substances into when they are strictly prohibited under WADA 2026 rules.',
        tigerPrompt: 'Timing matters! Are these banned at all times, or only in-competition?',
        tigerHint: 'Steroids and peptide hormones are banned 365 days a year, even in off-season!',
        bucketA: {
          id: 'all_times',
          name: 'Prohibited At All Times',
          badge: 'S1, S2, S3, S4, S5',
          description: 'In & Out of Competition'
        },
        bucketB: {
          id: 'in_comp',
          name: 'Prohibited In-Competition',
          badge: 'S6, S7, S8, S9',
          description: 'From 11:59 PM before match'
        },
        items: [
          { id: 'sub-1', text: 'S1: Anabolic Androgenic Steroids (Testosterone/Nandrolone)', target: 'all_times', explanation: 'Steroids build illegal permanent muscle tissue and are banned 24/7/365.' },
          { id: 'sub-2', text: 'S6: Central Nervous System Stimulants (Modafinil/Cocaine)', target: 'in_comp', explanation: 'Stimulants artificially boost alertness during the event.' },
          { id: 'sub-3', text: 'S2: Peptide Hormones and Growth Factors (EPO)', target: 'all_times', explanation: 'EPO artificially increases red blood cell count year-round.' },
          { id: 'sub-4', text: 'S8: Cannabinoids (THC / Cannabis)', target: 'in_comp', explanation: 'Natural cannabinoids are prohibited in-competition.' }
        ]
      },
      {
        id: 'mod2-act3',
        type: 'missing_word',
        title: 'Competition Window Rule',
        subtitle: 'When does the in-competition testing window officially begin?',
        tigerPrompt: 'Clock is ticking! When does the in-competition ban period start?',
        tigerHint: 'It starts the night before your event at midnight.',
        sentenceBefore: 'Unless specified otherwise, the In-Competition period officially starts at',
        sentenceAfter: 'on the day before a competition in which the athlete is scheduled to participate.',
        options: ['11:59 PM', '6:00 AM', '12:00 PM'],
        correctWord: '11:59 PM',
        explanation: 'WADA defines In-Competition as commencing at 11:59 PM on the day preceding the event through the end of sample collection.'
      },
      {
        id: 'mod2-act4',
        type: 'matching',
        title: 'Substance Class to Health Danger',
        subtitle: 'Connect each prohibited category to its documented medical damage.',
        tigerPrompt: 'Anti-doping also protects your body! Match the substance to its health danger.',
        tigerHint: 'Diuretics cause dangerous fluid and kidney collapse.',
        pairs: [
          { id: 'm1', left: 'S1 Anabolic Steroids', right: 'Cardiovascular disease, liver tumors & infertility' },
          { id: 'm2', left: 'S5 Diuretics & Masking Agents', right: 'Severe dehydration, kidney failure & electrolyte shock' },
          { id: 'm3', left: 'S2 EPO (Blood Doping)', right: 'Blood thickening, thrombosis, stroke & cardiac arrest' }
        ]
      }
    ]
  },

  'mod-3': {
    id: 'mod-3',
    order: 3,
    title: 'Medicine Safety & OCR',
    gameTitle: 'The Medicine Check',
    slug: 'medicine_safety',
    badge: 'Rx Investigator',
    desc: 'Interactive scan, analyze, and decide investigation with OCR',
    mascotIntro: "Never guess when you are sick. Common cold pills bought over-the-counter can cause an immediate 4-year ban. Let's do a live medicine check!",
    xp_reward: 140,
    activities: [
      {
        id: 'mod3-act1',
        type: 'medicine_check',
        title: 'SinusRelief Cold Capsule Investigation',
        subtitle: 'You caught a bad cold before the National Qualifiers. Inspect this box!',
        scenarioPrompt: "You are traveling with your squad. You wake up with chills and a blocked nose. You find 'SinusRelief Max' in your travel kit. Scan and inspect the active ingredients before swallowing anything!",
        medicine: {
          medicineName: 'SinusRelief Cold & Flu Max Relief',
          packagingDetail: '10 Capsules • Night/Day Relief',
          activeIngredients: [
            {
              name: 'Acetaminophen (Paracetamol)',
              amount: '500 mg',
              status: 'CLEAN',
              wadaClass: 'Permitted Analgesic',
              isProhibited: false,
              reason: 'Permitted in and out-of-competition.'
            },
            {
              name: 'Pseudoephedrine Hydrochloride',
              amount: '60 mg',
              status: 'PROHIBITED',
              wadaClass: 'S6 Stimulant (In-Competition Threshold 150 µg/mL)',
              isProhibited: true,
              reason: 'Banned in-competition above urinary threshold. Triggers an Adverse Analytical Finding!'
            },
            {
              name: 'Dextromethorphan HBr',
              amount: '15 mg',
              status: 'CLEAN',
              wadaClass: 'Permitted Cough Suppressant',
              isProhibited: false,
              reason: 'Not on the WADA Prohibited List.'
            }
          ]
        },
        decisions: [
          {
            id: 'dec-1',
            title: 'Take 2 Capsules Now',
            desc: 'Take it tonight to sleep well and hope it clears your body before the event.',
            isCorrect: false,
            consequence: 'Doping Positive! Pseudoephedrine has an in-competition threshold. Taking it the night before competition triggers an Adverse Analytical Finding.'
          },
          {
            id: 'dec-2',
            title: 'Withhold & Consult Team Doctor',
            desc: 'Do not consume Pseudoephedrine. Consult team physician for a permitted saline or paracetamol alternative.',
            isCorrect: true,
            consequence: 'Safe & Clean! You avoided an in-competition violation and received compliant treatment from medical staff.'
          }
        ],
        explanation: 'Pseudoephedrine is an S6 stimulant prohibited in-competition with urinary threshold 150 µg/mL. Taking it the night before competition will trigger an Adverse Analytical Finding.'
      },
      {
        id: 'mod3-act2',
        type: 'missing_word',
        title: 'Active Ingredient Vigilance',
        subtitle: 'What must athletes inspect on medication packaging?',
        tigerPrompt: 'Brand names differ across countries, so what part of the label is vital?',
        tigerHint: 'Always look for the chemical active ingredient, not just the marketing name.',
        sentenceBefore: 'Athletes must always check the specific',
        sentenceAfter: 'rather than just the brand name, because different formulations share similar names.',
        options: ['active ingredient', 'box color', 'expiry date'],
        correctWord: 'active ingredient',
        explanation: 'A brand name in India or the UK might contain different active ingredients than the same brand in another country!'
      },
      {
        id: 'mod3-act3',
        type: 'scenario_decision',
        title: 'Pharmacy Dilemma',
        subtitle: 'You are at a local chemist abroad without team staff.',
        situation: 'You have an ear infection. The local chemist reassures you: "This ear drop is completely mild, all our national school athletes use it with zero issues."',
        tigerPrompt: 'Chemist recommendations can be dangerous. What is your correct move?',
        options: [
          { id: 'c1', text: 'Thank the chemist, photograph the active ingredients, and verify via NADA helpline or team doctor before buying.', isCorrect: true, consequence: 'Safe & Clean! The drops contained dexamethasone (a corticosteroid). Checking first saved you from an in-competition violation.' },
          { id: 'c2', text: 'Take the drops because the chemist is an experienced healthcare retail professional.', isCorrect: false, consequence: 'Violation Risk! Pharmacists are rarely trained on sport-specific WADA prohibited lists and cannot guarantee anti-doping compliance.' },
          { id: 'c3', text: 'Take double dose so the infection clears before competition day.', isCorrect: false, consequence: 'Severe Risk! Massive concentration of banned corticosteroids in your system.' }
        ]
      }
    ]
  },

  'mod-4': {
    id: 'mod-4',
    order: 4,
    title: 'Supplements',
    gameTitle: 'Supplement Detective',
    slug: 'supplements_risk',
    badge: 'Label Sleuth',
    desc: 'Inspect supplement labels, uncover hidden DMAA, and identify risks',
    mascotIntro: "Supplements cause up to 9% of all doping violations worldwide due to contamination and deceptive labels. Put on your detective hat!",
    xp_reward: 140,
    activities: [
      {
        id: 'mod4-act1',
        type: 'supplement_detective',
        title: 'SuperMatrix Pre-Workout Label Investigation',
        subtitle: 'Tap all suspicious lines and hidden aliases on this gym supplement tub.',
        scenarioPrompt: "A gym trainer offers you 'SuperMatrix Extreme Pump'. The front says '100% Herbal & Clean'. Inspect the back supplement facts label and tap the 2 dangerous red flags!",
        supplement: {
          productName: 'SuperMatrix Extreme Energy Powder',
          servingSize: '1 Scoop (12g)',
          lines: [
            { id: 'line-1', text: 'Serving Size: 1 Scoop (12g)', isSuspicious: false },
            { id: 'line-2', text: 'Vitamin B12 (as Cyanocobalamin) 50mcg', isSuspicious: false },
            { id: 'line-3', text: 'Proprietary Neuro-Ignite Blend (Undeclared amounts of 7 herbs)', isSuspicious: true, explanation: 'Red Flag! "Proprietary Blends" hide individual ingredient dosages and often mask banned compounds.' },
            { id: 'line-4', text: 'Creatine Monohydrate 3000mg', isSuspicious: false },
            { id: 'line-5', text: 'Geranamine (Botanical Geranium Stem Extract / DMAA)', isSuspicious: true, explanation: 'Critical Violation! Geranamine is an alias for 1,3-DMAA (Methylhexanamine), a banned S6 stimulant that triggers a mandatory 4-year ban!' }
          ]
        },
        explanation: 'Manufacturers frequently disguise 1,3-DMAA under botanical aliases like Geranium Stem Extract or Methylhexanamine. Under Strict Liability, you are sanctioned even if you did not know the alias.'
      },
      {
        id: 'mod4-act2',
        type: 'sorting',
        title: 'Safe Verification vs High-Risk Trap',
        subtitle: 'Categorize supplement practices into Clean Verification vs Dangerous Risk.',
        tigerPrompt: 'Sort these habits! How do pro athletes protect themselves from tainted supplements?',
        tigerHint: 'Look for independent third-party batch testing seals like Informed Sport or NSF.',
        bucketA: {
          id: 'clean_verify',
          name: 'Safe / Certified Protocol',
          badge: 'Safe Standards',
          description: 'Batch-tested & verified'
        },
        bucketB: {
          id: 'danger_trap',
          name: 'Dangerous Risk Trap',
          badge: 'High Ban Risk',
          description: 'Unverified claims'
        },
        items: [
          { id: 'sup1', text: 'Certified batch tested by Informed Sport or Cologne List with lot number', target: 'clean_verify', explanation: 'Third-party independent lab certificates drastically reduce contamination risk.' },
          { id: 'sup2', text: 'Buying imported pre-workout powder from an unverified social media influencer', target: 'danger_trap', explanation: 'Gray-market supplements are frequently spiked with cheap illegal stimulants.' },
          { id: 'sup3', text: 'Retaining a sealed, unopened sample from the same batch for future forensic testing', target: 'clean_verify', explanation: 'Keeping a batch sample provides legal evidence if a contamination dispute arises.' },
          { id: 'sup4', text: 'Trusting a supplement label that says "Guaranteed to pass all drug tests"', target: 'danger_trap', explanation: 'WADA does not approve supplements. Any product claiming "WADA Approved" is lying.' }
        ]
      },
      {
        id: 'mod4-act3',
        type: 'missing_word',
        title: 'The Manufacturing Hazard',
        subtitle: 'Why do supplements carry accidental contamination risk?',
        tigerPrompt: 'Where does the contamination actually come from?',
        tigerHint: 'Factories often mix multiple products on the same industrial equipment.',
        sentenceBefore: 'Even when the label looks clean, dietary supplements carry high risk of',
        sentenceAfter: 'because the same machinery often processes prohibited hormones or stimulants.',
        options: ['cross-contamination', 'excess sugar', 'poor packaging'],
        correctWord: 'cross-contamination',
        explanation: 'Industrial blending vats shared between bodybuilding products and protein powders frequently contaminate batches with trace prohibited compounds.'
      }
    ]
  },

  'mod-5': {
    id: 'mod-5',
    order: 5,
    title: 'TUE & Medical Situations',
    gameTitle: "Coach's Decision",
    slug: 'tue_process',
    badge: 'TUE Master',
    desc: 'Branching scenario making critical medical decisions and seeing consequences',
    mascotIntro: "Clean sport never forces you to sacrifice your health. If you have a legitimate medical condition, the TUE system is your legal pathway. Let's make the right call!",
    xp_reward: 150,
    activities: [
      {
        id: 'mod5-act1',
        type: 'scenario_decision',
        title: 'Severe Asthma Flare-up',
        subtitle: 'State Championships are 30 days away. Your breathing deteriorates.',
        situation: 'Your doctor diagnoses severe acute asthma requiring high-dose Terbutaline (a prohibited S3 beta-2 agonist). State Championships begin in 30 days.',
        tigerPrompt: 'You need this medication to breathe safely, but it is on the banned list. What do you do?',
        options: [
          {
            id: 'tue-opt-1',
            text: 'Submit a formal TUE application with complete clinical spirometry records at least 21 days before competition.',
            isCorrect: true,
            consequence: 'Approved! The NADA TUE Committee reviews your pulmonary test, confirms legitimate medical need, and grants a certificate. You compete cleanly and legally!'
          },
          {
            id: 'tue-opt-2',
            text: 'Take the medication immediately and simply bring the doctor prescription note on competition day.',
            isCorrect: false,
            consequence: 'Violation! A regular doctor note is NOT a TUE. Under WADA rules, an unapproved substance in your sample without an approved TUE certificate is an ADRV.'
          },
          {
            id: 'tue-opt-3',
            text: 'Switch to an unverified herbal inhaler bought online to avoid paperwork.',
            isCorrect: false,
            consequence: 'Double Danger! The herbal inhaler failed to treat your asthma and contained undeclared synthetic stimulants.'
          }
        ]
      },
      {
        id: 'mod5-act2',
        type: 'matching',
        title: 'TUE Timelines & Protocols',
        subtitle: 'Connect each TUE protocol element to its regulatory standard.',
        tigerPrompt: 'Match the requirement to its rule. Pay close attention to filing deadlines!',
        tigerHint: 'Standard TUE applications must be submitted 21 days ahead.',
        pairs: [
          { id: 't1', left: '21 Days in Advance', right: 'Standard timeline to apply before your competition' },
          { id: 't2', left: 'Retroactive TUE', right: 'Permitted only for emergency acute medical trauma' },
          { id: 't3', left: 'Comprehensive Medical File', right: 'Diagnostic tests proving no permitted alternative exists' }
        ]
      },
      {
        id: 'mod5-act3',
        type: 'missing_word',
        title: 'The Purpose of TUE',
        subtitle: 'What does an approved TUE certificate grant an athlete?',
        tigerPrompt: 'What is the true purpose of a Therapeutic Use Exemption?',
        tigerHint: 'It returns you to a level playing field, not an unfair advantage.',
        sentenceBefore: 'A Therapeutic Use Exemption allows an athlete with a diagnosed condition to compete without',
        sentenceAfter: 'while receiving necessary medical treatment.',
        options: ['unfair advantage', 'paying fines', 'training harder'],
        correctWord: 'unfair advantage',
        explanation: 'A TUE restores the athlete to a neutral baseline of health without providing any performance enhancement over healthy competitors.'
      }
    ]
  },

  'mod-6': {
    id: 'mod-6',
    order: 6,
    title: 'Testing & Athlete Responsibilities',
    gameTitle: 'Competition Day',
    slug: 'testing_procedures',
    badge: 'Testing Pro',
    desc: 'Mini-game stepping through competition day, chaperone, sample collection & DCF',
    mascotIntro: "You just crossed the finish line! A Doping Control Officer is walking toward you. Walk through the 4 stages of competition day testing!",
    xp_reward: 160,
    activities: [
      {
        id: 'mod6-act1',
        type: 'scenario_decision',
        title: 'Stage 1: DCO Notification',
        subtitle: 'You are notified immediately after your final heat.',
        situation: 'A certified DCO and chaperone show credentials and notify you for sample collection. You want to attend the victory ceremony in 20 minutes.',
        tigerPrompt: 'You have official media and podium obligations. How do you handle the DCO?',
        options: [
          {
            id: 'dco-1',
            text: 'Sign the notification form, request permission to attend podium ceremony, and ensure the chaperone stays in direct line-of-sight with you.',
            isCorrect: true,
            consequence: 'Flawless! Athletes may complete medal ceremonies and media interviews as long as the chaperone maintains continuous visual contact.'
          },
          {
            id: 'dco-2',
            text: 'Run back to the hotel to shower and tell the DCO you will report in 2 hours.',
            isCorrect: false,
            consequence: 'Anti-Doping Rule Violation! Leaving chaperone sight or refusing notification is treated as an ADRV with a multi-year ban.'
          }
        ]
      },
      {
        id: 'mod6-act2',
        type: 'scenario_decision',
        title: 'Stage 2: Sample Division & Sealing',
        subtitle: 'Inside the Doping Control Station (DCS).',
        situation: 'You are ready to provide urine. You select an individually wrapped collection kit with Bottles A and B. Who must handle and seal the bottles?',
        tigerPrompt: 'Chain of custody is sacred! Who holds the bottles?',
        options: [
          {
            id: 'seal-1',
            text: 'The athlete must personally control, divide into Bottle A and B, and tighten the tamper-evident caps until they click.',
            isCorrect: true,
            consequence: 'Perfect! The athlete retains custody at all times. Neither coach nor DCO handles the open bottles unless the athlete requests assistance.'
          },
          {
            id: 'seal-2',
            text: 'Hand the open cup to the DCO to pour and seal while you sit on the bench.',
            isCorrect: false,
            consequence: 'Risk! Always retain direct control of your own sample until the security caps are permanently locked.'
          }
        ]
      },
      {
        id: 'mod6-act3',
        type: 'sorting',
        title: 'Athlete Rights vs Responsibilities',
        subtitle: 'Sort each protocol card into Rights vs Responsibilities under the ISTI.',
        tigerPrompt: 'Know your rights and execute your duties! Where does each card belong?',
        tigerHint: 'You have the right to an athlete representative and an interpreter.',
        bucketA: {
          id: 'rights',
          name: 'Athlete Rights',
          badge: 'Your Protection',
          description: 'What you are entitled to'
        },
        bucketB: {
          id: 'responsibilities',
          name: 'Athlete Responsibilities',
          badge: 'Your Legal Duty',
          description: 'Mandatory compliance'
        },
        items: [
          { id: 'r1', text: 'Right to have a coach, parent, or representative present during processing', target: 'rights', explanation: 'Athletes are entitled to one representative in the testing room.' },
          { id: 'r2', text: 'Remain in direct observation of the chaperone from notification until completion', target: 'responsibilities', explanation: 'Continuous observation is mandatory to prevent sample tampering.' },
          { id: 'r3', text: 'Right to inspect tamper-evident seals and choose your own collection kit', target: 'rights', explanation: 'Athletes select from at least 3 pristine, sealed collection kits.' },
          { id: 'r4', text: 'Declare all medications and supplements consumed over the last 7 days on the DCF', target: 'responsibilities', explanation: 'Accurate declarations protect you if legitimate medication traces are detected.' }
        ]
      },
      {
        id: 'mod6-act4',
        type: 'missing_word',
        title: 'The Doping Control Form (DCF)',
        subtitle: 'What must you record before signing the final form?',
        tigerPrompt: 'Do not rush your signature! What goes in the comments box?',
        tigerHint: 'If any seal was imperfect or protocol was skipped, write it down.',
        sentenceBefore: 'Before signing the Doping Control Form, the athlete must write down any',
        sentenceAfter: 'or concerns regarding how the sample collection was conducted.',
        options: ['irregularities', 'personal scores', 'training secrets'],
        correctWord: 'irregularities',
        explanation: 'The comments section is your permanent legal record. Any procedural flaw noted here can be used in your defense.'
      }
    ]
  },

  'mod-7': {
    id: 'mod-7',
    order: 7,
    title: 'Final Challenge',
    gameTitle: 'Clean Champion Run',
    slug: 'advanced_scenarios',
    badge: 'Clean Sport Champion',
    desc: 'Fast-paced mission combining speed identification, missing words, and scenario pledge',
    mascotIntro: "This is it! You've trained through every module. Now prove you have what it takes to compete with 100% integrity. Complete the Clean Champion Run!",
    xp_reward: 200,
    activities: [
      {
        id: 'mod7-act1',
        type: 'visual_identify',
        title: 'Mission Step 1: Rapid Threat Assessment',
        subtitle: 'Identify all 3 clean compliance actions that uphold fair sport.',
        instruction: 'Select the 3 actions that embody true clean sport:',
        tigerPrompt: 'Quick inspection! Which actions define a genuine Clean Champion?',
        tigerHint: 'Look for transparency, documentation, and personal duty.',
        minSelect: 3,
        items: [
          { id: 'c-1', name: 'Check Every Medicine on NADA / WADA Directory', category: 'Compliance', isRisk: false, isChampionAction: true, icon: '🔍', detail: 'Verifying every substance before ingestion.' },
          { id: 'c-2', name: 'File Valid TUE 21 Days Prior for Asthma Treatment', category: 'Compliance', isRisk: false, isChampionAction: true, icon: '📋', detail: 'Transparent medical documentation.' },
          { id: 'c-3', name: 'Drink from an Unattended Open Bottle in Shared Gym', category: 'Careless Hazard', isRisk: true, isChampionAction: false, icon: '⚠️', detail: 'Never drink from unattended or unsealed containers!' },
          { id: 'c-4', name: 'Declare all Vitamins & Prescriptions on Doping Control Form', category: 'Compliance', isRisk: false, isChampionAction: true, icon: '✍️', detail: 'Accurate disclosure on the DCF.' }
        ]
      },
      {
        id: 'mod7-act2',
        type: 'missing_word',
        title: 'Mission Step 2: The Champion Spirit',
        subtitle: 'Complete the athlete integrity creed.',
        tigerPrompt: 'Speak from the heart! What makes a victory real?',
        tigerHint: 'Integrity and clean effort honor the true spirit of sport.',
        sentenceBefore: 'A true champion competes with unwavering integrity, knowing that victory earned cleanly honors the true spirit of',
        sentenceAfter: 'and inspires future generations.',
        options: ['sport', 'glory', 'shortcuts'],
        correctWord: 'sport',
        explanation: 'Fair play, respect, health, and dedication form the core spirit of sport defined by WADA.'
      },
      {
        id: 'mod7-act3',
        type: 'matching',
        title: 'Mission Step 3: Master Knowledge Matrix',
        subtitle: 'Connect the four pillar rules of international clean sport.',
        tigerPrompt: 'Connect the master pillars! Show you remember every module.',
        tigerHint: 'Strict Liability links to athlete personal responsibility.',
        pairs: [
          { id: 'k1', left: 'Strict Liability', right: 'Athlete alone answers for substances found' },
          { id: 'k2', left: 'TUE Certificate', right: 'Authorizes verified essential medical treatment' },
          { id: 'k3', left: 'In-Competition Window', right: '11:59 PM night before event through sample collection' },
          { id: 'k4', left: 'Third-Party Batch Testing', right: 'Laboratory certification against supplement contamination' }
        ]
      },
      {
        id: 'mod7-act4',
        type: 'scenario_decision',
        title: 'Mission Step 4: The Final Crossroads',
        subtitle: 'Your defining moment as an elite athlete.',
        situation: 'You are exhausted 2 weeks before Olympic qualification. A respected training partner whispers: "Take this imported Russian recovery peptide. Everyone uses it, and it clears your urine in 48 hours without trace."',
        tigerPrompt: 'Your whole career flashes before you. What is your definitive answer?',
        options: [
          {
            id: 'final-clean',
            text: 'Refuse firmly, report the encounter through confidential NADA whistleblowing channels, and rely on honest nutrition, recovery, and clean training.',
            isCorrect: true,
            consequence: 'CHAMPION OF INTEGRITY! You protected your health, preserved your reputation, and defended the clean sport community. You have earned the Clean Sport Champion Badge!'
          },
          {
            id: 'final-cheat',
            text: 'Accept it secretly just once to help recover from fatigue.',
            isCorrect: false,
            consequence: 'Tragic Downfall! Modern mass-spectrometry testing detects long-term metabolites for months. A 4-year ban, stripped medals, and ruined reputation follow.'
          }
        ]
      }
    ]
  }
};

export const SPORT_VARIANTS = {
  'mod-1': {
    football: {
      mascotIntro: "Welcome to the pitch! In football, 90 minutes of agility and stamina matter, but Strict Liability means you alone answer for any substance found in your matchday test.",
      activityOverrides: {
        0: {
          title: 'Football Kitbag & Locker Check',
          tigerPrompt: 'Inspect your football gear bag and team locker! Which items need strict ingredient verification before matchday?',
          items: [
            { id: 'item-1', name: 'Cold & Sinus Syrup', category: 'Medicine', isRisk: true, icon: '💊', detail: 'May contain pseudoephedrine (S6 prohibited stimulant).' },
            { id: 'item-2', name: 'Halftime Banana', category: 'Whole Food', isRisk: false, icon: '🍌', detail: 'Safe natural match energy and potassium.' },
            { id: 'item-3', name: 'Unlabelled Recovery Powder', category: 'Supplement', isRisk: true, icon: '🧪', detail: 'High risk of undeclared stimulants and cross-contamination.' },
            { id: 'item-4', name: 'Sealed Bottled Water', category: 'Hydration', isRisk: false, icon: '💧', detail: 'Safe clean pitch hydration with unbroken seal.' }
          ]
        },
        2: {
          situation: "You're playing a state-level football championship match. You develop acute hamstring stiffness after a hard training session. A teammate offers you an imported muscle recovery pill: 'Take this, our captain used it in the state league.' What should you do?",
          tigerPrompt: "Your matchday spot is on the line. What is your strict liability decision?"
        }
      }
    },
    swimming: {
      mascotIntro: "Welcome to the pool! From early morning lap sets to national championships, Strict Liability means you must verify every spray, inhaler, and powder before diving in.",
      activityOverrides: {
        0: {
          title: 'Swim Bag & Deckside Check',
          tigerPrompt: 'Inspect your swim bag before the morning finals! Which items require anti-doping verification?',
          items: [
            { id: 'item-1', name: 'Congestion Nasal Spray', category: 'Medicine', isRisk: true, icon: '💊', detail: 'May contain oxymetazoline or prohibited stimulants.' },
            { id: 'item-2', name: 'Fresh Apple & Electrolyte Water', category: 'Whole Food', isRisk: false, icon: '🍏', detail: 'Safe natural energy for lap intervals.' },
            { id: 'item-3', name: 'Herbal Lung Capacity Booster', category: 'Supplement', isRisk: true, icon: '🧪', detail: 'Unregulated supplement with high contamination danger.' },
            { id: 'item-4', name: 'Factory-Sealed Spring Water', category: 'Hydration', isRisk: false, icon: '💧', detail: 'Clean poolside hydration.' }
          ]
        },
        2: {
          situation: "You're preparing for a national swimming championship. You develop a chest cold the day before your 200m freestyle race. A fellow club swimmer offers you their personal decongestant syrup. What should you do before using medication?",
          tigerPrompt: "Every millisecond counts in the pool. What is your clean decision?"
        }
      }
    },
    cricket: {
      mascotIntro: "Welcome! Multi-day matches and grueling afternoon sessions test your limits. Strict Liability means every rehydration mix, electrolyte tablet, and painkiller is your personal duty.",
      activityOverrides: {
        0: {
          title: 'Dressing Room Kitbag Check',
          tigerPrompt: 'Inspect your cricket kit before day 1 of the state tournament! Which items have anti-doping risks?',
          items: [
            { id: 'item-1', name: 'Sinus Decongestant Capsules', category: 'Medicine', isRisk: true, icon: '💊', detail: 'May contain ephedrine or pseudoephedrine.' },
            { id: 'item-2', name: 'Fresh Coconut Water & Dates', category: 'Whole Food', isRisk: false, icon: '🥥', detail: 'Safe natural match hydration and potassium.' },
            { id: 'item-3', name: 'Gym Senior’s Pre-Game Stamina Powder', category: 'Supplement', isRisk: true, icon: '🧪', detail: 'Unverified powder with high risk of banned stimulants.' },
            { id: 'item-4', name: 'Sealed Bottled Water', category: 'Hydration', isRisk: false, icon: '💧', detail: 'Safe sealed boundary-side hydration.' }
          ]
        },
        2: {
          situation: "During a multi-day state cricket tournament match in the afternoon heat, a local physiotherapist offers an unlabelled rehydration tablet: 'It stops cramps immediately.' What should you do first?",
          tigerPrompt: "Your team is fielding in 40-degree heat. How do you respond?"
        }
      }
    },
    weightlifting: {
      mascotIntro: "Welcome to the platform! Clean power and barbell discipline forge true champions. Remember: Strict Liability applies to all powders, pre-workouts, and weight-cut products.",
      activityOverrides: {
        0: {
          title: 'Chalk Station & Lifting Bag Check',
          tigerPrompt: 'Look through your lifting gear bag at the warm-up platform! Which items require strict verification?',
          items: [
            { id: 'item-1', name: 'Joint Pain Relief Tablets', category: 'Medicine', isRisk: true, icon: '💊', detail: 'May contain prohibited anti-inflammatories or steroids.' },
            { id: 'item-2', name: 'Banana & Oatmeal Meal Prep', category: 'Whole Food', isRisk: false, icon: '🍌', detail: 'Clean natural carbohydrate fuel for lifting.' },
            { id: 'item-3', name: 'Under-the-Counter Pre-Workout Tub', category: 'Supplement', isRisk: true, icon: '🧪', detail: 'Often adulterated with DMAA or SARM compounds.' },
            { id: 'item-4', name: 'Sealed Mineral Water Bottle', category: 'Hydration', isRisk: false, icon: '💧', detail: 'Clean lifting hydration with intact seal.' }
          ]
        },
        2: {
          situation: "You have 48 hours before the official weigh-in for national weightlifting trials. A gym acquaintance suggests a 'water-shedding herbal tea' to make your weight class without sweating. What should you do?",
          tigerPrompt: "You are 1.2 kg over your category limit. What is your clean decision?"
        }
      }
    },
    badminton: {
      mascotIntro: "Welcome to the court! Explosive rallies and rapid footwork win matches, but Strict Liability means you must verify every remedy and supplement before stepping on court.",
      activityOverrides: {
        0: {
          title: 'Racket Bag & Court Check',
          tigerPrompt: 'Inspect your racket case before your first tournament round! Which items require strict verification?',
          items: [
            { id: 'item-1', name: 'Asthma Inhaler & Cold Drops', category: 'Medicine', isRisk: true, icon: '💊', detail: 'Certain beta-2 agonists require verified TUE approval.' },
            { id: 'item-2', name: 'Fresh Orange Slices & Honey', category: 'Whole Food', isRisk: false, icon: '🍊', detail: 'Safe whole food natural court recovery.' },
            { id: 'item-3', name: 'Imported Focus & Reflex Booster', category: 'Supplement', isRisk: true, icon: '🧪', detail: 'High danger of undeclared stimulant compounds.' },
            { id: 'item-4', name: 'Sealed Isotonic Drink (Batch Tested)', category: 'Hydration', isRisk: false, icon: '💧', detail: 'Certified batch-tested court hydration.' }
          ]
        },
        2: {
          situation: "You have back-to-back 3-set matches in an air-conditioned stadium and your shoulder feels inflamed. A club senior hands you unlabelled white capsules: 'Take this, it numbs the pain instantly.' What should you do?",
          tigerPrompt: "The semifinal starts in two hours. What is your choice?"
        }
      }
    }
  },
  'mod-2': {
    football: {
      activityOverrides: {
        3: {
          situation: "During halftime of a grueling 90-minute semifinal in humid conditions, a substitute teammate offers you an unsealed energy drink can from abroad: 'Drink this fast, it has massive stimulants to keep your pace up.' What is your choice?"
        }
      }
    },
    swimming: {
      activityOverrides: {
        3: {
          situation: "Before the 400m medley final, another swimmer suggests an uncertified thermogenic liquid drop to 'open up your bronchial passages and boost sprint stamina'. What is your decision?"
        }
      }
    },
    weightlifting: {
      activityOverrides: {
        3: {
          situation: "Before your third clean & jerk attempt on the platform, an unregistered gym coach offers you an unlabelled ampoule claiming it triggers an intense adrenaline spike. What should you do?"
        }
      }
    },
    cricket: {
      activityOverrides: {
        3: {
          situation: "Between innings on a humid tournament match day, an unverified stamina booster drink is offered in the dressing room without batch certification. What should you do?"
        }
      }
    }
  },
  'mod-3': {
    football: {
      activityOverrides: {
        0: {
          scenarioPrompt: "You have a state tournament football match tomorrow and develop sinus congestion and coughing tonight. Scan and inspect the medicine in your kit before taking it."
        },
        2: {
          situation: "After football practice, you visit a local clinic for an ankle sprain and fever. The attending doctor writes a prescription for a common cold syrup without checking WADA status. What is your duty as an athlete?"
        }
      }
    },
    swimming: {
      activityOverrides: {
        0: {
          scenarioPrompt: "You have national swimming trials tomorrow morning and develop blocked sinuses and sneezing tonight. Scan and inspect the medicine in your kit before taking it."
        },
        2: {
          situation: "You visit a pharmacy near the aquatic center for ear congestion and sinus pain. The pharmacist hands you an over-the-counter cold capsule. What should you verify first?"
        }
      }
    },
    weightlifting: {
      activityOverrides: {
        0: {
          scenarioPrompt: "You have a national weightlifting meet this weekend and catch a severe head cold with nasal congestion. Scan and inspect the medicine in your kit before taking it."
        },
        2: {
          situation: "You visit a physician for severe back tightness and cold symptoms 4 days before a lifting championship. What must you explicitly declare to the doctor?"
        }
      }
    },
    cricket: {
      activityOverrides: {
        0: {
          scenarioPrompt: "You have an important multi-day cricket tournament match tomorrow and develop sinus pressure tonight. Scan and inspect the medicine in your kit before taking it."
        },
        2: {
          situation: "During an outstation cricket tournament, you feel feverish and congested. A local team physician hands you cold relief tablets. What should you ask for?"
        }
      }
    }
  },
  'mod-4': {
    football: {
      activityOverrides: {
        2: {
          situation: "In the football academy locker room, an older player leaves a tub of imported 'Striker Nitro-Stamina' powder promising 20% faster sprint recovery with no third-party test seal. What should you do?"
        }
      }
    },
    swimming: {
      activityOverrides: {
        2: {
          situation: "A club swimmer offers you an imported amino-acid recovery powder from abroad, claiming it completely eliminates lactic acid buildup after high-intensity swim sets. What is your response?"
        }
      }
    },
    weightlifting: {
      activityOverrides: {
        2: {
          situation: "At your lifting gym, an uncertified supplement sponsor hands you a tub of 'HyperDrive Nitric Booster' containing botanical geranium extract. What should you do?"
        }
      }
    },
    cricket: {
      activityOverrides: {
        2: {
          situation: "An overseas coach recommends an energy endurance shake mix that is not listed on any batch-tested registry. What should you do?"
        }
      }
    }
  },
  'mod-5': {
    football: {
      activityOverrides: {
        0: {
          situation: "During a football league match, you collide with an opponent and suffer acute knee inflammation. The team orthopedic surgeon suggests an intra-articular glucocorticoid injection. What is the anti-doping protocol?"
        }
      }
    },
    swimming: {
      activityOverrides: {
        0: {
          situation: "As a competitive swimmer, chlorine fumes trigger acute bronchospasms during winter training. The pulmonologist prescribes high-dose inhaled salbutamol above 1600 mcg/24h. What is required?"
        }
      }
    },
    weightlifting: {
      activityOverrides: {
        0: {
          situation: "A weightlifter suffers acute lumbar disc pain during heavy squat training. The emergency doctor prescribes prohibited medical therapy. How does the Retroactive TUE rule apply?"
        }
      }
    },
    cricket: {
      activityOverrides: {
        0: {
          situation: "A fast bowler suffers a lumbar stress fracture and requires targeted cortisone therapy before the upcoming season. What must be documented with NADA?"
        }
      }
    }
  },
  'mod-6': {
    football: {
      activityOverrides: {
        1: {
          situation: "Immediately at the final whistle of your football semifinal, a Doping Control Officer chaperones you. Your team is holding an urgent post-match tactical debrief in the locker room. How must you handle the chaperone?"
        }
      }
    },
    swimming: {
      activityOverrides: {
        1: {
          situation: "After stepping out of the competition pool, a chaperone approaches you. You have a relay race in 45 minutes. What is the correct protocol?"
        }
      }
    },
    weightlifting: {
      activityOverrides: {
        1: {
          situation: "After your final lift on the platform, a chaperone notifies you. You need to collect your warm-up gear and bodyweight card. What is the rule?"
        }
      }
    },
    cricket: {
      activityOverrides: {
        1: {
          situation: "After bowling 15 overs in the match, a Doping Control Chaperone notifies you as you exit the boundary. You want to attend the team press briefing. What must occur?"
        }
      }
    }
  },
  'mod-7': {
    football: {
      activityOverrides: {
        3: {
          situation: "You are 2 weeks away from the national football league draft. An agent contacts you promising an unapproved peptide that speeds recovery from knee fatigue without showing up on standard tests."
        }
      }
    },
    swimming: {
      activityOverrides: {
        3: {
          situation: "Two weeks before the World Aquatic Trials, a senior swimmer offers you an experimental peptide solution: 'It drops 0.5 seconds off your 100m split and has never tested positive.'"
        }
      }
    },
    weightlifting: {
      activityOverrides: {
        3: {
          situation: "Ten days before the National Weightlifting Championship, an overseas trainer offers an unlisted anabolic recovery compound: 'Take this micro-dose, it adds 10kg to your total and clears in 2 days.'"
        }
      }
    },
    cricket: {
      activityOverrides: {
        3: {
          situation: "Ahead of national cricket selection matches, a teammate suggests a fast-acting performance peptide to eliminate chronic bowling shoulder pain."
        }
      }
    }
  }
};

export const getModuleGameData = (moduleId, sport = 'Athletics') => {
  const baseModule = MODULE_GAMES[moduleId] || MODULE_GAMES['mod-1'];
  const sportKey = (sport || 'Athletics').toLowerCase();

  let normalizedSport = 'athletics';
  if (sportKey.includes('foot') || sportKey.includes('soccer')) normalizedSport = 'football';
  else if (sportKey.includes('swim')) normalizedSport = 'swimming';
  else if (sportKey.includes('cricket')) normalizedSport = 'cricket';
  else if (sportKey.includes('weight') || sportKey.includes('lift')) normalizedSport = 'weightlifting';
  else if (sportKey.includes('badminton')) normalizedSport = 'badminton';
  else if (sportKey.includes('basket')) normalizedSport = 'basketball';
  else if (sportKey.includes('box')) normalizedSport = 'boxing';
  else if (sportKey.includes('wrestl')) normalizedSport = 'wrestling';
  else if (sportKey.includes('cycl')) normalizedSport = 'cycling';
  else if (sportKey.includes('tenn')) normalizedSport = 'tennis';

  const variant = SPORT_VARIANTS[moduleId]?.[normalizedSport];
  if (!variant) return baseModule;

  // Deep clone to avoid mutating static source
  const cloned = JSON.parse(JSON.stringify(baseModule));
  if (variant.mascotIntro) cloned.mascotIntro = variant.mascotIntro;
  if (variant.gameTitle) cloned.gameTitle = variant.gameTitle;

  if (variant.activityOverrides) {
    for (const [actIndex, overrides] of Object.entries(variant.activityOverrides)) {
      const idx = Number(actIndex);
      if (cloned.activities[idx]) {
        Object.assign(cloned.activities[idx], overrides);
      }
    }
  }

  return cloned;
};

// Run development-time schema validation across all modules
if (typeof window !== 'undefined' && import.meta.env?.DEV) {
  validateModuleActivities(MODULE_GAMES);
}
