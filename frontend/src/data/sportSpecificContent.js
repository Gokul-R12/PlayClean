// Sport-Specific Quiz Questions, Scenarios, and Daily Quests Data Store with Full Multilingual Support (EN, TA, HI, ML)

const GENERIC_QUESTIONS = [
  {
    id: 'q-gen-1',
    topic: { en: 'Strict Liability', ta: 'கடுமையான பொறுப்பு', hi: 'कठोर उत्तरदायित्व', ml: 'കർശനമായ ഉത്തരവാദിത്തം' },
    question: {
      en: 'What does the principle of "Strict Liability" mean for an athlete?',
      ta: 'வீரருக்கு "கடுமையான பொறுப்பு" என்பதன் அர்த்தம் என்ன?',
      hi: 'एथलीट के लिए "कठोर उत्तरदायित्व" (Strict Liability) के सिद्धांत का क्या अर्थ है?',
      ml: 'ഒരു കായികതാരത്തിന് "കർശനമായ ഉത്തരവാദിത്തം" എന്നതുകൊണ്ട് അർത്ഥമാക്കുന്നത് എന്താണ്?'
    },
    options: {
      en: [
        'The coach is responsible for positive tests',
        'The athlete is solely responsible for any prohibited substance found in their body',
        'It only applies to intentional doping',
        'Supplements are always safe'
      ],
      ta: [
        'பயிற்சியாளர் பொறுப்பு',
        'தனது உடலில் உள்ள எந்தவொரு தடைசெய்யப்பட்ட பொருளுக்கும் வீரரே முழுப் பொறுப்பாவார்',
        'வேண்டுமென்றே செய்யும் விதிமீறலுக்கு மட்டுமே பொருந்தும்',
        'சப்ளிமெண்ட்ஸ் எப்போதும் பாதுகாப்பானது'
      ],
      hi: [
        'कोच जिम्मेदार है',
        'एथलीट अपने शरीर में पाए जाने वाले किसी भी प्रतिबंधित पदार्थ के लिए पूरी तरह से जिम्मेदार है',
        'यह केवल जानबूझकर डोपिंग पर लागू होता है',
        'सप्लीमेंट्स हमेशा सुरक्षित होते हैं'
      ],
      ml: [
        'കോച്ച് ഉത്തരവാദിയാണ്',
        'ശരീരത്തിൽ കാണപ്പെടുന്ന ഏത് നിരോധിത വസ്തുവിനും കായികതാരം പൂർണ്ണ ഉത്തരവാദിയാണ്',
        'മനഃപൂർവ്വമുള്ള ഡോപ്പിംഗിന് മാത്രം ബാധകം',
        'സപ്ലിമെന്റുകൾ എപ്പോഴും സുരക്ഷിതമാണ്'
      ]
    },
    correctIndex: 1,
    explanation: {
      en: 'Under WADA rules, Strict Liability means athletes are strictly responsible for whatever is in their system, regardless of how it got there.',
      ta: 'WADA விதிகளின்படி, உடலில் உள்ள பொருளுக்கு வீரர்களே பொறுப்பு.',
      hi: 'WADA नियमों के तहत, एथलीट अपने शरीर में मौजूद पदार्थों के लिए जिम्मेदार हैं।',
      ml: 'WADA നിയമപ്രകാരം, ശരീരത്തിലുള്ളവയ്ക്ക് താരങ്ങൾ തന്നെയാണ് ഉത്തരവാദികൾ.'
    },
    xp: 100
  },
  {
    id: 'q-gen-2',
    topic: { en: 'Therapeutic Use Exemption', ta: 'மருத்துவ பயன்பாட்டு விலக்கு (TUE)', hi: 'TUE', ml: 'TUE' },
    question: {
      en: 'If you have a legitimate medical condition requiring a prohibited medication, what must you do?',
      ta: 'உங்களுக்கு தடைசெய்யப்பட்ட மருந்து தேவைப்பட்டால் என்ன செய்ய வேண்டும்?',
      hi: 'यदि आपको प्रतिबंधित दवा की आवश्यकता है, तो आपको क्या करना चाहिए?',
      ml: 'നിങ്ങൾക്ക് നിരോധിത മരുന്ന് ആവശ്യമാണെങ്കിൽ എന്ത് ചെയ്യണം?'
    },
    options: {
      en: [
        'Take it and explain later',
        'Apply for and obtain a Therapeutic Use Exemption (TUE) before competing',
        'Ask the pharmacist if it is okay',
        'Only take half the dose'
      ],
      ta: [
        'சாப்பிட்டுவிட்டு பின்னர் விளக்கலாம்',
        'TUE சான்றிதழைப் பெற வேண்டும்',
        'மருந்தாளரிடம் கேட்க வேண்டும்',
        'பாதி அளவை மட்டும் சாப்பிடலாம்'
      ],
      hi: [
        'लें और बाद में समझाएं',
        'TUE के लिए आवेदन करें और प्राप्त करें',
        'फार्मासिस्ट से पूछें',
        'केवल आधी खुराक लें'
      ],
      ml: [
        'കഴിച്ചിട്ട് പിന്നീട് വിശദീകരിക്കുക',
        'TUE ന് അപേക്ഷിച്ച് നേടുക',
        'ഫാർമസിസ്റ്റിനോട് ചോദിക്കുക',
        'പകുതി മാത്രം കഴിക്കുക'
      ]
    },
    correctIndex: 1,
    explanation: {
      en: 'A TUE grants permission to use a prohibited substance for a verified medical condition without facing anti-doping violations.',
      ta: 'TUE என்பது மருத்துவ காரணங்களுக்காக தடைசெய்யப்பட்ட மருந்தைப் பயன்படுத்த அனுமதிக்கும் சான்றிதழ்.',
      hi: 'TUE एक चिकित्सा स्थिति के लिए प्रतिबंधित पदार्थ का उपयोग करने की अनुमति देता है।',
      ml: 'ഒരു മെഡിക്കൽ കാരണത്തിന് നിരോധിത മരുന്ന് ഉപയോഗിക്കാൻ TUE അനുമതി നൽകുന്നു.'
    },
    xp: 100
  },
  {
    id: 'q-gen-3',
    topic: { en: 'Testing Procedures', ta: 'சோதனை நடைமுறைகள்', hi: 'परीक्षण प्रक्रियाएं', ml: 'പരിശോധനാ നടപടിക്രമങ്ങൾ' },
    question: {
      en: 'When notified for Doping Control, what is your immediate responsibility?',
      ta: 'ஊக்கமருந்து சோதனைக்கு அழைக்கப்பட்டால், உங்களின் உடனடிப் பொறுப்பு என்ன?',
      hi: 'डोपिंग कंट्रोल के लिए सूचित किए जाने पर, आपकी तत्काल जिम्मेदारी क्या है?',
      ml: 'ഡോപ്പിംഗ് പരിശോധനയ്ക്ക് വിളിച്ചാൽ, നിങ്ങളുടെ ഉടനടിയുള്ള ചുമതല എന്താണ്?'
    },
    options: {
      en: [
        'Go shower first',
        'Report to the Doping Control Station immediately and remain in direct sight of the chaperone',
        'Finish your media interviews first',
        'Go back to the hotel to rest'
      ],
      ta: [
        'முதலில் குளிக்கச் செல்வது',
        'உடனடியாக சோதனை நிலையத்திற்குச் சென்று அதிகாரியின் பார்வையில் இருப்பது',
        'ஊடக பேட்டிகளை முடிப்பது',
        'ஓய்வெடுக்க ஹோட்டலுக்குச் செல்வது'
      ],
      hi: [
        'पहले शॉवर लें',
        'तुरंत डोपिंग कंट्रोल स्टेशन पर रिपोर्ट करें और प्रत्यक्ष दृष्टि में रहें',
        'पहले मीडिया साक्षात्कार पूरा करें',
        'आराम करने के लिए होटल वापस जाएं'
      ],
      ml: [
        'ആദ്യം കുളിക്കാൻ പോകുക',
        'ഉടൻ പരിശോധനാ കേന്ദ്രത്തിൽ റിപ്പോർട്ട് ചെയ്യുകയും ഉദ്യോഗസ്ഥന്റെ കാഴ്ചയിൽ നിൽക്കുകയും ചെയ്യുക',
        'മാധ്യമങ്ങളോട് സംസാരിക്കുക',
        'വിശ്രമിക്കാൻ ഹോട്ടലിലേക്ക് പോകുക'
      ]
    },
    correctIndex: 1,
    explanation: {
      en: 'Refusing or delaying reporting to the station without a valid reason is an Anti-Doping Rule Violation.',
      ta: 'சோதனைக்குச் செல்ல மறுப்பது அல்லது தாமதப்படுத்துவது விதிமீறலாகும்.',
      hi: 'बिना वैध कारण के स्टेशन पर रिपोर्ट करने से इंकार करना या देरी करना एक डोपिंग रोधी नियम उल्लंघन है।',
      ml: 'ശരിയായ കാരണമില്ലാതെ പരിശോധനയ്ക്ക് വിസമ്മതിക്കുന്നതും വൈകുന്നതും നിയമലംഘനമാണ്.'
    },
    xp: 100
  }
];

const SPORT_MAPPINGS = {
  Football: {
    icon: '⚽',
    highRiskCategory: { en: 'Stimulants, Cannabinoids, Glucocorticoids', ta: 'தூண்டுமருந்துகள்...', hi: 'उत्तेजक...', ml: 'ഉത്തേജകങ്ങൾ...' },
    topics: {
      'Medication Safety': {
        scenario: 'You have an important football match tomorrow and develop cold symptoms. You find an unfamiliar cold medicine at home. What should you check before taking it?',
        title: 'Matchday Medication Check'
      }
    },
    questions: [
      {
        id: 'q-fb-1',
        topic: 'Medication Safety',
        question: 'A football player takes an over-the-counter nasal decongestant containing Pseudoephedrine 2 hours before kick-off. What is the anti-doping risk?',
        options: ['No risk', 'Pseudoephedrine is prohibited In-Competition when urinary threshold exceeds 150 µg/mL', 'Allowed if taken with an energy drink', 'Allowed if approved by team captain'],
        correctIndex: 1,
        explanation: 'Pseudoephedrine is a specified stimulant (S6) prohibited In-Competition.',
        xp: 100
      },
      {
        id: 'q-fb-2',
        topic: 'Asthma Inhalers',
        question: 'During high-intensity pressing drills, a football player with exercise-induced asthma uses a Salbutamol inhaler. What is the maximum permitted dosage without requiring a TUE?',
        options: ['Unlimited puffs', 'Maximum 1600 micrograms per 24 hours', 'Completely banned', 'Allowed only orally'],
        correctIndex: 1,
        explanation: 'Inhaled Salbutamol is permitted up to 1600 mcg/24h in divided doses.',
        xp: 110
      }
    ]
  },
  Weightlifting: {
    icon: '🏋️',
    highRiskCategory: { en: 'Anabolic Steroids, SARMs, Diuretics', ta: 'ஸ்டெராய்டுகள், டையூரிடிக்ஸ்', hi: 'स्टेरॉयड, डाइयूरेटिक्स', ml: 'സ്റ്റിറോയിഡുകൾ, ഡൈയൂററ്റിക്സ്' },
    topics: {
      'Supplement Safety': {
        scenario: 'You are preparing for a weightlifting competition. A training partner recommends a new pre-workout supplement that claims to improve strength and focus. What should you do before using it?',
        title: 'Competition Supplement Check'
      },
      'Weight Cutting': {
        scenario: 'You are struggling to make weight for your category. A gym buddy offers a "water pill" to drop 2kg fast. What is the rule?',
        title: 'Weight Cutting Awareness'
      }
    },
    questions: [
      {
        id: 'q-wl-1',
        topic: 'Supplement Safety',
        question: 'Before taking a "strength boosting" pre-workout supplement recommended by a training partner, what is your main anti-doping responsibility as a weightlifter?',
        options: ['Assume it is safe if sold in stores', 'Verify its batch testing for prohibited substances like SARMs or steroids', 'Take a half dose to be safe', 'Only take it on non-testing days'],
        correctIndex: 1,
        explanation: 'Supplements face high risks of contamination with Anabolic Agents. Batch verification minimizes risk, but Strict Liability still applies.',
        xp: 120
      },
      {
        id: 'q-wl-2',
        topic: 'Weight Cutting',
        question: 'A weightlifter takes Furosemide (a diuretic) to drop weight before a weigh-in. Is this allowed?',
        options: ['Yes, if taken 24h before', 'No, Diuretics are prohibited at ALL TIMES', 'Yes, if prescribed by a local doctor', 'Yes, for heavyweights only'],
        correctIndex: 1,
        explanation: 'Diuretics (WADA S5) are prohibited AT ALL TIMES because they dilute urine and help rapid weight cutting.',
        xp: 120
      }
    ]
  },
  Athletics: {
    icon: '🏃',
    highRiskCategory: { en: 'Stimulants, EPO, Blood Doping', ta: 'தூண்டுமருந்துகள்...', hi: 'उत्तेजक...', ml: 'ഉത്തേജകങ്ങൾ...' },
    topics: {
      'Medication Safety': {
        scenario: 'You are preparing for an athletics event and develop a severe nasal blockage tonight. What should you do first before taking any OTC capsule?',
        title: 'Track Sprinter Cold Medicine Challenge'
      },
      'Endurance & Blood Doping': {
        scenario: 'You are preparing for a marathon. Someone suggests a treatment to increase your red blood cell count. What is the anti-doping implication?',
        title: 'Endurance Performance Integrity'
      }
    },
    questions: [
      {
        id: 'q-ath-1',
        topic: 'Medication Safety',
        question: 'You develop a cold 1 day before state trials. What should you do before taking cold medication?',
        options: ['Take it immediately', 'Verify active ingredients against WADA list or check with team doctor', 'Ask another sprinter', 'Double the dose'],
        correctIndex: 1,
        explanation: 'Always verify active ingredients with official resources to prevent accidental positive drug tests.',
        xp: 100
      },
      {
        id: 'q-ath-2',
        topic: 'Endurance & Blood Doping',
        question: 'A middle-distance runner is offered EPO to enhance stamina. When is EPO prohibited?',
        options: ['Only In-Competition', 'At ALL TIMES (In and Out-of-Competition)', 'Allowed if taken in small doses', 'Allowed during winter training'],
        correctIndex: 1,
        explanation: 'EPO and other blood doping methods are prohibited AT ALL TIMES.',
        xp: 150
      }
    ]
  },
  Swimming: {
    icon: '🏊',
    highRiskCategory: { en: 'Asthma Medications, Diuretics', ta: 'ஆஸ்துமா மருந்துகள்', hi: 'अस्थमा की दवाएं', ml: 'ആസ്ത്മ മരുന്നുകൾ' },
    topics: {
      'Supplement Safety': {
        scenario: 'You are preparing for a swimming competition and your teammate recommends a recovery supplement. What should you verify before using it?',
        title: 'Recovery Supplement Challenge'
      }
    },
    questions: [
      {
        id: 'q-swim-1',
        topic: 'Supplement Safety',
        question: 'A swimmer buys an uncertified recovery powder online. What is the biggest anti-doping risk?',
        options: ['It might taste bad', 'It may contain undeclared prohibited stimulants or anabolic agents', 'It might be expired', 'It is perfectly safe if it has a nice label'],
        correctIndex: 1,
        explanation: 'Uncertified supplements carry a significant risk of contamination with prohibited substances.',
        xp: 110
      }
    ]
  },
  Cycling: {
    icon: '🚴',
    highRiskCategory: { en: 'EPO, Blood Doping, Corticosteroids', ta: 'இ.பி.ஓ', hi: 'ईपीओ', ml: 'ഇ.പി.ഒ' },
    topics: {
      'Endurance & Blood Doping': {
        scenario: 'You are entering a multi-stage road race. You are offered a "stamina booster" injection. What must you consider?',
        title: 'Stage Race Integrity Check'
      }
    },
    questions: [
      {
        id: 'q-cyc-1',
        topic: 'Endurance & Blood Doping',
        question: 'A cyclist is offered an IV infusion of 200mL of saline for rapid rehydration after a stage race, without a TUE or hospital admission. Is this allowed?',
        options: ['Yes, hydration is important', 'No, IV infusions of more than 100mL per 12-hour period are prohibited', 'Yes, if the team doctor does it', 'Only allowed with sports drinks'],
        correctIndex: 1,
        explanation: 'Intravenous infusions and/or injections of more than 100 mL per 12-hour period are prohibited except for hospital admissions, surgical procedures or clinical investigations.',
        xp: 120
      }
    ]
  },
  Basketball: {
    icon: '🏀',
    highRiskCategory: { en: 'Cannabinoids, Stimulants, HGH', ta: 'கஞ்சா, தூண்டுமருந்துகள்', hi: 'कैनाबिनोइड्स, उत्तेजक', ml: 'കഞ്ചാവ്, ഉത്തേജകങ്ങൾ' },
    topics: {
      'Medication Safety': {
        scenario: 'You have back-to-back playoff games. To manage knee pain, a friend offers you an unprescribed painkiller. What do you do?',
        title: 'Playoff Recovery Decision'
      }
    },
    questions: [
      {
        id: 'q-bball-1',
        topic: 'Medication Safety',
        question: 'A basketball player uses a strong unprescribed painkiller (glucocorticoid) injection for knee pain. What is the rule?',
        options: ['Always allowed', 'Glucocorticoids are prohibited In-Competition when administered by injectable routes', 'Allowed if used before the 4th quarter', 'Allowed in the NBA only'],
        correctIndex: 1,
        explanation: 'All injectable routes of glucocorticoids are prohibited In-Competition and require a TUE.',
        xp: 110
      }
    ]
  },
  Cricket: {
    icon: '🏏',
    highRiskCategory: { en: 'Stimulants, Beta-blockers', ta: 'தூண்டுமருந்துகள்', hi: 'उत्तेजक', ml: 'ഉത്തേജകങ്ങൾ' },
    topics: {
      'Medication Safety': {
        scenario: 'You have a multi-day test match. You are feeling fatigued and find a cold medicine to keep you alert. What is the risk?',
        title: 'Test Match Fatigue Management'
      }
    },
    questions: [
      {
        id: 'q-cric-1',
        topic: 'Medication Safety',
        question: 'A cricketer uses a beta-blocker to reduce anxiety and hand tremors before batting. Is this an anti-doping violation?',
        options: ['No, it just calms nerves', 'Yes, Beta-blockers are prohibited in certain sports like Archery and Golf, but check specific cricket regulations (often monitored/prohibited depending on the board)', 'Allowed for fast bowlers only', 'Allowed if prescribed by coach'],
        correctIndex: 1,
        explanation: 'While Beta-blockers are prohibited in specific precision sports by WADA, athletes must be careful with any medication that alters heart rate and check with their NADO/Board.',
        xp: 110
      }
    ]
  },
  Generic: {
    icon: '🏅',
    highRiskCategory: { en: 'General Prohibited Substances', ta: 'பொதுவான தடைசெய்யப்பட்ட பொருட்கள்', hi: 'सामान्य प्रतिबंधित पदार्थ', ml: 'പൊതുവായ നിരോധിത വസ്തുക്കൾ' },
    topics: {
      'Anti-Doping Basics': {
        scenario: 'You are preparing for your upcoming competition and need to ensure all your supplements and medications are compliant.',
        title: 'Clean Sport Readiness'
      }
    },
    questions: []
  }
};

export const getSportContent = (user) => {
  const sportName = user?.sport || 'Football';
  const sportData = SPORT_MAPPINGS[sportName] || SPORT_MAPPINGS['Generic'];

  // 1. Identify Weak Topic
  let weakTopic = user?.weakTopics && user.weakTopics.length > 0
    ? user.weakTopics[0]
    : Object.keys(sportData.topics)[0] || 'Anti-Doping Basics';

  // Fallback if sport doesn't have the weak topic specifically mapped
  if (!sportData.topics[weakTopic]) {
    weakTopic = Object.keys(sportData.topics)[0] || 'Anti-Doping Basics';
  }

  // 2. Build Daily Quest
  const topicData = sportData.topics[weakTopic] || SPORT_MAPPINGS['Generic'].topics['Anti-Doping Basics'];
  const dailyQuest = {
    id: `quest-${sportName}-${weakTopic.replace(/\s+/g, '-')}`,
    category: weakTopic,
    title: { en: topicData.title },
    scenario: { en: topicData.scenario },
    estimated_minutes: 3,
    xp_reward: 120,
    recommendationReason: `Recommended because ${weakTopic} is one of your focus areas.`
  };

  // 3. Assemble Questions (60% sport specific, 40% generic)
  const answeredIds = user?.answeredQuestionIds || [];

  // Filter out answered questions
  const availableSportQs = (sportData.questions || []).filter(q => !answeredIds.includes(q.id));
  const availableGenericQs = GENERIC_QUESTIONS.filter(q => !answeredIds.includes(q.id));

  // If all questions are answered, reset (allow all)
  const sportQs = availableSportQs.length > 0 ? availableSportQs : (sportData.questions || []);
  const genericQs = availableGenericQs.length > 0 ? availableGenericQs : GENERIC_QUESTIONS;

  // Attempt to grab 2 sport questions and 1 generic question
  const selectedQs = [];

  // Prioritize weak topic questions in sport
  const weakSportQs = sportQs.filter(q => q.topic === weakTopic);
  const otherSportQs = sportQs.filter(q => q.topic !== weakTopic);

  if (weakSportQs.length > 0) selectedQs.push(weakSportQs[0]);
  if (otherSportQs.length > 0) selectedQs.push(otherSportQs[0]);
  else if (weakSportQs.length > 1) selectedQs.push(weakSportQs[1]);

  if (genericQs.length > 0) selectedQs.push(genericQs[0]);

  // Ensure questions have localization format mapped properly for the UI
  const formattedQuizzes = selectedQs.map(q => ({
    id: q.id,
    topic: typeof q.topic === 'string' ? { en: q.topic } : q.topic,
    question: typeof q.question === 'string' ? { en: q.question } : q.question,
    options: typeof q.options[0] === 'string' ? { en: q.options } : q.options,
    correctIndex: q.correctIndex,
    explanation: typeof q.explanation === 'string' ? { en: q.explanation } : q.explanation,
    xp: q.xp || 100
  }));

  return {
    sportName: sportName,
    icon: sportData.icon,
    highRiskCategory: sportData.highRiskCategory,
    dailyQuest: dailyQuest,
    quizzes: formattedQuizzes.length > 0 ? formattedQuizzes : GENERIC_QUESTIONS
  };
};

export const getLocalizedText = (target, key, lang = 'en') => {
  if (!target) return '';
  if (typeof target === 'string') return target;
  if (target[key]) {
    const val = target[key];
    if (typeof val === 'string') return val;
    if (typeof val === 'object') return val[lang] || val['en'] || Object.values(val)[0];
  }
  if (target[lang]) return target[lang];
  if (target['en']) return target['en'];
  return '';
};
