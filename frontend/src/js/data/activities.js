export const activitiesData = [
  {
    id: 'activity-01',
    type: 'decision-scenario',
    title: 'The Matchday Recovery Dilemma',
    topic: 'Supplements & Recovery',
    xpReward: 150,
    description: 'Navigate a intense scenario during your {sport} season when a new physical trainer offers an unlabelled recovery shot.',
    scenario: 'You just completed a grueling 3-hour {sport} session. Your legs are exhausted, and your next major fixture is in 36 hours. A guest conditioning coach offers you a bottle of "Imported Rapid Cell Rejuvenator" claiming it guarantees 100% recovery with zero fatigue.',
    choices: [
      {
        id: 'choice-a',
        text: 'Accept and drink it immediately — fast recovery is critical for your next match.',
        isCorrect: false,
        feedback: 'RISKY DECISION! Drinking an unlabelled liquid from an unverified source carries a severe risk of banned stimulant contamination and a 2-4 year ban.'
      },
      {
        id: 'choice-b',
        text: 'Politely refuse, ask for full batch testing credentials, and stick to certified rehydration drinks.',
        isCorrect: true,
        feedback: 'PERFECT DECISION! Clean athletes prioritize strict verification over quick promises. You protected your athletic career.'
      },
      {
        id: 'choice-c',
        text: 'Take it home and drink half the bottle on match day.',
        isCorrect: false,
        feedback: 'INCORRECT! Taking half or full doses of an unverified product makes no difference under Strict Liability.'
      }
    ]
  },
  {
    id: 'activity-02',
    type: 'spot-the-risk',
    title: 'Spot the Anti-Doping Risk',
    topic: 'Locker Room Hazards',
    xpReward: 150,
    description: 'Inspect the items in an athlete locker room before a {sport} championship. Click on the 3 risky items!',
    items: [
      {
        id: 'item-1',
        name: 'Standard Bottled Water (Sealed)',
        isRisk: false,
        reason: 'Sealed plain water from official venue sponsor is safe.'
      },
      {
        id: 'item-2',
        name: 'Unlabelled Pill Bottle labeled "Fat Burner X"',
        isRisk: true,
        reason: 'RISK DETECTED! Unlabelled fat burners frequently contain prohibited amphetamine derivatives or ephedrine.'
      },
      {
        id: 'item-3',
        name: 'Informed-Sport Certified Electrolyte Gel',
        isRisk: false,
        reason: 'Safe! Batch-tested by independent certified testing lab.'
      },
      {
        id: 'item-4',
        name: 'Borrowed OTC Decongestant Spray',
        isRisk: true,
        reason: 'RISK DETECTED! Over-the-counter decongestants often contain tuaminoheptane or pseudoephedrine banned in-competition.'
      },
      {
        id: 'item-5',
        name: 'Herbal Muscle Rub from local street market',
        isRisk: true,
        reason: 'RISK DETECTED! Unregulated herbal rubs can absorb through skin containing unlisted anabolic extracts.'
      }
    ]
  },
  {
    id: 'activity-03',
    type: 'match-concept',
    title: 'Anti-Doping Mastery Match',
    topic: 'WADA Terminology',
    xpReward: 150,
    description: 'Match each anti-doping term with its correct definition.',
    pairs: [
      {
        id: 'p1',
        term: 'Strict Liability',
        definition: 'Athletes are solely responsible for any substance in their sample, regardless of intent.'
      },
      {
        id: 'p2',
        term: 'TUE',
        definition: 'Official authorization to use a necessary prohibited medication for health.'
      },
      {
        id: 'p3',
        term: 'Global DRO',
        definition: 'Online tool to check the anti-doping status of specific brand-name medications.'
      },
      {
        id: 'p4',
        term: 'ADAMS',
        definition: 'WADA system for managing athlete testing, TUEs, and Whereabouts filings.'
      }
    ]
  },
  {
    id: 'activity-04',
    type: 'build-safe-decision',
    title: 'Safe Medication Protocol',
    topic: 'Medication Checking',
    xpReward: 150,
    description: 'Arrange these 4 steps in the correct order before consuming any new medicine for {sport}.',
    steps: [
      { id: 'step-1', text: 'Inform your team doctor or pharmacist that you are a tested athlete.', correctOrder: 1 },
      { id: 'step-2', text: 'Check the exact brand name and active ingredients on Global DRO.', correctOrder: 2 },
      { id: 'step-3', text: 'Verify if a TUE (Therapeutic Use Exemption) is required.', correctOrder: 3 },
      { id: 'step-4', text: 'Log the batch number and keep medical records for 10 years.', correctOrder: 4 }
    ]
  },
  {
    id: 'activity-05',
    type: 'what-would-you-do',
    title: 'High-Stakes Press Conference Scenario',
    topic: 'Ethics under Pressure',
    xpReward: 200,
    description: 'You are selected for random DCO testing immediately after winning a high-profile {sport} tournament match.',
    scenario: 'You just scored the winning point in a {sport} final! A Doping Control Officer (DCO) approaches you with official ID. However, your team manager urges you to skip testing to attend the live television victory ceremony.',
    choices: [
      {
        id: 'w-1',
        text: 'Follow your manager to the TV ceremony and promise to test later in the evening.',
        isCorrect: false,
        feedback: 'VIOLATION! Delaying or leaving DCO escort without valid authorization is treated as a refusal to test (ADRV).'
      },
      {
        id: 'w-2',
        text: 'Stay in direct sight of the DCO, inform media of DCO protocol, and complete sample collection first.',
        isCorrect: true,
        feedback: 'OUTSTANDING! DCO testing takes priority over press conferences. You upheld true clean sport leadership!'
      }
    ]
  }
];
