export const lessonsData = [
  {
    id: 'lesson-01',
    number: '01',
    title: 'The Clean Sport Foundation',
    category: 'Ethics & Rules',
    duration: '5 min',
    xpReward: 100,
    summary: 'Understand Strict Liability, WADA regulations, and why every athlete is 100% responsible for what enters their body.',
    sections: [
      {
        heading: 'What is Anti-Doping?',
        content: 'Anti-doping is the global effort to protect clean competition, athlete health, and the spirit of sport. In {sport}, fair play ensures that victories are achieved through talent, discipline, and hard work — not chemical shortcuts.'
      },
      {
        heading: 'The Principle of Strict Liability',
        content: 'Under the WADA Code, **Strict Liability** means YOU are solely responsible if a prohibited substance is found in your sample. Intent does not excuse a positive test. Whether a teammate gave you a pill or a pharmacy mislabeled a doctor’s prescription, the violation remains your responsibility.'
      },
      {
        heading: 'Why {sport} Athletes Must Stay Vigilant',
        content: '{sport_scenario} Even in routine training, taking an unverified supplement or herbal tea can trigger a multi-year ban. Always check before you consume!'
      }
    ],
    keyTakeaway: 'Strict Liability means intention does not matter: if it is in your sample, you are responsible. Always verify every substance.'
  },
  {
    id: 'lesson-02',
    number: '02',
    title: 'Hidden Supplement Risks',
    category: 'Supplements',
    duration: '7 min',
    xpReward: 150,
    summary: 'Learn how dietary supplements are manufactured, the dangers of cross-contamination, and how to verify batch testing.',
    sections: [
      {
        heading: 'The Unregulated Reality of Supplements',
        content: 'Unlike prescription pharmaceutical medications, dietary supplements are not strictly regulated prior to sale in many countries. Studies show up to 15-20% of commercial sports supplements contain undeclared prohibited substances.'
      },
      {
        heading: 'Cross-Contamination in Factories',
        content: 'A facility manufacturing legitimate protein powder may also mix banned pre-workout stimulants on the same equipment. Trace milligrams invisible to the eye can cause a positive drug test result for a {sport} athlete.'
      },
      {
        heading: 'Third-Party Batch Testing (Informed Sport)',
        content: 'Look for independent quality seals such as Informed Sport, NSF Certified for Sport, or BSCG. Never rely on marketing slogans like "100% Natural" or "WADA Approved" (WADA NEVER approves supplements).'
      }
    ],
    keyTakeaway: 'WADA does NOT approve any commercial supplement. Only use products batch-tested by certified third-party labs like Informed Sport.'
  },
  {
    id: 'lesson-03',
    number: '03',
    title: 'Prohibited List & Medication Safety',
    category: 'Substances',
    duration: '6 min',
    xpReward: 150,
    summary: 'Navigate WADA’s Prohibited List, understand banned categories (stimulants, steroids, diuretics), and safely check common prescriptions.',
    sections: [
      {
        heading: 'The WADA Prohibited List Standard',
        content: 'Updated annually every January 1st, the Prohibited List categorizes substances banned at all times (In and Out-of-Competition) and those banned In-Competition only. A substance is listed if it meets 2 of 3 criteria: performance-enhancing, health risk, or against the spirit of sport.'
      },
      {
        heading: 'Over-the-Counter Common Traps',
        content: 'Common cold medicines, decongestant nasal sprays (containing pseudoephedrine or tuaminoheptane), and asthma inhalers often contain prohibited stimulants or beta-2 agonists.'
      },
      {
        heading: 'Checking Medications for {sport}',
        content: 'Before taking any medication for a cold, flu, or match injury during {sport} season, check Global DRO (Global Drug Reference Online) or consult your team national anti-doping doctor.'
      }
    ],
    keyTakeaway: 'Common pharmacy drugs for flu, cough, or pain relief can contain banned ingredients. Always verify on Global DRO before consuming.'
  },
  {
    id: 'lesson-04',
    number: '04',
    title: 'Therapeutic Use Exemptions (TUE)',
    category: 'Medical',
    duration: '8 min',
    xpReward: 200,
    summary: 'What to do when you have a legitimate medical condition requiring a prohibited medication.',
    sections: [
      {
        heading: 'What is a TUE?',
        content: 'A Therapeutic Use Exemption (TUE) grants an athlete authorization to use a prohibited substance or method for legitimate medical reasons (e.g., insulin for Type 1 Diabetes, specific asthma treatments).'
      },
      {
        heading: 'The 4 TUE Criteria',
        content: '1. You would experience significant health impairment without it.\n2. The treatment produces no additional performance enhancement.\n3. No reasonable non-prohibited alternative exists.\n4. The need is not a consequence of prior prohibited substance use.'
      },
      {
        heading: 'Filing Timeline for {sport} Competitors',
        content: 'TUE applications must be submitted at least 30 days prior to major {sport} competitions, except in emergency medical situations.'
      }
    ],
    keyTakeaway: 'Never take a prohibited medical treatment without an approved TUE in place beforehand, unless in a documented life-threatening emergency.'
  },
  {
    id: 'lesson-05',
    number: '05',
    title: 'Anti-Doping Control & Testing Process',
    category: 'Testing',
    duration: '6 min',
    xpReward: 150,
    summary: 'Walk step-by-step through urine and blood sample collection, athlete rights, and Doping Control Officer (DCO) procedures.',
    sections: [
      {
        heading: 'Testing Notification',
        content: 'Testing can occur anytime, anywhere — at a match, during training camp, or at your home. A Doping Control Officer (DCO) will notify you and present official credentials.'
      },
      {
        heading: 'Urine & Blood Sample Collection',
        content: 'You maintain direct observation of sample bottles (A and B samples). You select sealed sample kits yourself. Sample A is analyzed first; Sample B is preserved for confirmation if needed.'
      },
      {
        heading: 'Athlete Rights & Responsibilities in {sport}',
        content: 'You have the right to be accompanied by a representative or interpreter. Refusing or failing to submit to sample collection carries the same sanction as a positive test (up to 4 years ban).'
      }
    ],
    keyTakeaway: 'You have rights during DCO testing, but refusing to provide a sample carries an automatic multi-year suspension. Stay calm and cooperate.'
  },
  {
    id: 'lesson-06',
    number: '06',
    title: 'Athlete Whereabouts & ADAMS',
    category: 'Athlete Responsibility',
    duration: '5 min',
    xpReward: 150,
    summary: 'Master the Anti-Doping Administration & Management System (ADAMS) for out-of-competition testing readiness.',
    sections: [
      {
        heading: 'Registered Testing Pool (RTP)',
        content: 'Elite {sport} athletes placed in a Registered Testing Pool must submit quarterly Whereabouts information detailing daily location, training grounds, and a 60-minute daily testing slot.'
      },
      {
        heading: 'Filing Failures & Missed Tests',
        content: 'Any combination of 3 missed tests or filing failures within a 12-month period constitutes an Anti-Doping Rule Violation (ADRV).'
      },
      {
        heading: 'Updating on the Go',
        content: 'Use the WADA Whereabouts app to update your location if match schedules or team travel plans change unexpectedly.'
      }
    ],
    keyTakeaway: '3 Whereabouts filing failures or missed tests in 12 months equals an anti-doping violation. Keep your ADAMS profile updated daily.'
  },
  {
    id: 'lesson-07',
    number: '07',
    title: 'Handling Peer & Coach Pressure',
    category: 'Ethics & Rules',
    duration: '7 min',
    xpReward: 200,
    summary: 'Recognize ethical dilemmas, speak up against systemic doping pressure, and protect your integrity.',
    sections: [
      {
        heading: 'Recognizing Warning Signs',
        content: 'Be alert if a coach, trainer, or teammate suggests "secret recovery injections", unlabelled pills, or avoiding official testing officers.'
      },
      {
        heading: 'The Cost of Complicity',
        content: 'Assisting, encouraging, aiding, abetting, covering up, or associating with banned support personnel is an explicit Anti-Doping Rule Violation under WADA Code 2.9 and 2.10.'
      },
      {
        heading: 'Speak Up Confidential Reporting',
        content: 'WADA and national anti-doping organizations operate secure, encrypted reporting portals (Speak Up!) where athletes can report suspicious activities anonymously.'
      }
    ],
    keyTakeaway: 'Assisting or covering up for someone else using prohibited substances is punishable under anti-doping rules. Protect yourself and report anonymously.'
  },
  {
    id: 'lesson-08',
    number: '08',
    title: 'Clean Champion Mindset',
    category: 'Ethics & Rules',
    duration: '8 min',
    xpReward: 250,
    summary: 'Build long-term athletic success through scientific nutrition, clean recovery protocols, and true sporting values.',
    sections: [
      {
        heading: 'Sustainable Athletic Growth in {sport}',
        content: 'True peak performance comes from structured periodization, optimized sleep, precision sports science nutrition, and mental resilience.'
      },
      {
        heading: 'Being a Clean Sport Role Model',
        content: 'As a {sport} athlete, your commitment to clean sport inspires younger competitors in your club, school, and country.'
      },
      {
        heading: 'Your Clean Sport Passport',
        content: 'Congratulations on advancing through CleanSport modules! Keep applying these principles to every match, training block, and dietary choice.'
      }
    ],
    keyTakeaway: 'Clean sport is not just about avoiding bans — it is about honoring your hard work, health, and athletic legacy.'
  }
];
