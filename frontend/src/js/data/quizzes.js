export const quizzesData = [
  {
    id: 'quiz-lesson-01',
    lessonId: 'lesson-01',
    title: 'Strict Liability & Clean Sport Fundamentals',
    topic: 'Ethics & Rules',
    questions: [
      {
        id: 1,
        question: 'Under the principle of Strict Liability, who is ultimately responsible if a banned substance is found in a sample?',
        options: [
          { text: 'A. Your coach or team doctor who provided the supplement', correct: false },
          { text: 'B. You, the athlete, regardless of how it entered your body', correct: true },
          { text: 'C. The supplement manufacturer if the label was misleading', correct: false },
          { text: 'D. The national sports federation', correct: false }
        ],
        explanation: 'Strict Liability dictates that athletes are 100% responsible for whatever substance is detected in their body, irrespective of intent or third-party advice.'
      },
      {
        id: 2,
        question: 'While preparing for an upcoming {sport} tournament, a teammate gives you an unlabeled energy drink. What should you do?',
        options: [
          { text: 'A. Drink it since your teammate says it worked for them', correct: false },
          { text: 'B. Sip a small amount to see if it causes side effects', correct: false },
          { text: 'C. Decline and refuse to ingest any substance whose ingredients are unknown', correct: true },
          { text: 'D. Drink it only on competition day', correct: false }
        ],
        explanation: 'Never consume unlabeled or unverified liquids or pills. Unlabeled supplements often contain banned stimulants or anabolic compounds.'
      },
      {
        id: 3,
        question: 'Does lacking intent to cheat excuse an Anti-Doping Rule Violation (ADRV)?',
        options: [
          { text: 'A. Yes, if you prove you took it accidentally', correct: false },
          { text: 'B. No, intent is not required to establish an anti-doping violation', correct: true },
          { text: 'C. Yes, if your doctor writes a letter', correct: false },
          { text: 'D. Only if it is your first year competing in {sport}', correct: false }
        ],
        explanation: 'Anti-doping violations are established by the presence of a prohibited substance, regardless of whether the athlete intended to cheat.'
      }
    ]
  },
  {
    id: 'quiz-lesson-02',
    lessonId: 'lesson-02',
    title: 'Supplement Safety & Contamination',
    topic: 'Supplements',
    questions: [
      {
        id: 1,
        question: 'Does WADA test or approve commercial dietary supplements for athletes?',
        options: [
          { text: 'A. Yes, WADA certifies all supplements sold in pharmacies', correct: false },
          { text: 'B. No, WADA does NOT test, endorse, or approve any commercial supplements', correct: true },
          { text: 'C. Yes, but only protein powders', correct: false },
          { text: 'D. Only supplements made in Europe or USA', correct: false }
        ],
        explanation: 'WADA never approves or certifies dietary supplements. Any product claiming "WADA Approved" is fraudulent.'
      },
      {
        id: 2,
        question: 'What is the safest way for a {sport} athlete to reduce supplement contamination risks?',
        options: [
          { text: 'A. Buy products that claim "100% Herbal & All-Natural"', correct: false },
          { text: 'B. Check for third-party batch-tested certification (e.g., Informed Sport, NSF Certified)', correct: true },
          { text: 'C. Double the recommended daily dose', correct: false },
          { text: 'D. Mix multiple brand powders together', correct: false }
        ],
        explanation: 'Third-party testing programs screen individual manufacturing batches for prohibited substances on the WADA list.'
      },
      {
        id: 3,
        question: 'Why can cross-contamination occur in supplement manufacturing plants?',
        options: [
          { text: 'A. Factories switch between banned stimulants and basic protein on shared machinery without adequate cleaning', correct: true },
          { text: 'B. Protein powder automatically turns into steroids over time', correct: false },
          { text: 'C. Modern lab tests are too sensitive to pick up trace elements', correct: false },
          { text: 'D. It only happens in homemade products', correct: false }
        ],
        explanation: 'Shared industrial equipment can leave microscopic traces of banned substances in subsequent batches.'
      }
    ]
  },
  {
    id: 'quiz-lesson-03',
    lessonId: 'lesson-03',
    title: 'Medications & Prohibited List',
    topic: 'Substances',
    questions: [
      {
        id: 1,
        question: 'You develop a severe nasal congestion before a critical {sport} match. What should you verify before buying an over-the-counter decongestant spray?',
        options: [
          { text: 'A. Check if it contains banned stimulants like pseudoephedrine or tuaminoheptane on Global DRO', correct: true },
          { text: 'B. Take it as long as it doesn’t require a prescription', correct: false },
          { text: 'C. Use it as long as your friend says it worked for them', correct: false },
          { text: 'D. Spray it only 10 minutes before the game', correct: false }
        ],
        explanation: 'Many common OTC cold sprays contain powerful alpha-adrenoceptor agonists or stimulants prohibited in-competition.'
      },
      {
        id: 2,
        question: 'When is WADA’s Prohibited List updated?',
        options: [
          { text: 'A. Every 4 years during Summer Olympics', correct: false },
          { text: 'B. Annually every January 1st', correct: true },
          { text: 'C. Every month', correct: false },
          { text: 'D. Whenever a player gets tested', correct: false }
        ],
        explanation: 'The WADA Prohibited List is republished annually on January 1st. Athletes must review changes every year.'
      }
    ]
  }
];
