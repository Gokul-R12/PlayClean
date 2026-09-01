// Sport-Specific Quiz Questions, Scenarios, and Daily Quests Data Store with Full Multilingual Support (EN, TA, HI, ML)

export const SPORT_CONTENT = {
  Football: {
    sportName: 'Football',
    icon: '⚽',
    highRiskCategory: {
      en: 'Stimulants, Cannabinoids, Glucocorticoids & Inhaled Asthma Medications',
      ta: 'தூண்டுமருந்துகள், கஞ்சா பொருட்கள் மற்றும் ஆஸ்துமா மருந்துகள்',
      hi: 'उत्तेजक (Stimulants), कैनाबिनोइड्स, और अस्थमा की दवाएं',
      ml: 'ഉത്തേജകങ്ങൾ, കഞ്ചാവ് ഉൽപ്പന്നങ്ങൾ, ആസ്ത്മ മരുന്നുകൾ'
    },
    dailyQuest: {
      id: 'quest-fb-1',
      category: 'Medicine Safety',
      title: {
        en: 'Football Matchday Cold Medicine Check',
        ta: 'கால்பந்து போட்டி நாள் சளி மருந்து சோதனைகள்',
        hi: 'फुटबॉल मैच-डे सर्दी की दवा जांच',
        ml: 'ഫുട്ബോൾ മത്സര ദിന ജലദോഷ മരുന്ന് പരിശോധന'
      },
      scenario: {
        en: 'You have a high-stakes 90-minute cup match tomorrow. You develop a blocked nose and cough tonight. You find a decongestant capsule at home containing Pseudoephedrine. What is the correct matchday protocol?',
        ta: 'நாளை உங்களுக்கு 90 நிமிட கோப்பை போட்டி உள்ளது. இன்று இரவு உங்களுக்கு மூக்கடைப்பு ஏற்படுகிறது. வீட்டில் சூடோஎஃபெடிரின் கொண்ட மருந்தை காண்கிறீர்கள். சரியான வழிமுறை என்ன?',
        hi: 'कल आपका 90 मिनट का कप मैच है। आज रात आपको जुकाम और सांस की तकलीफ होती है। आप घर पर स्यूडोएफेड्रिन युक्त कैप्सूल पाते हैं। सही प्रोटोकॉल क्या है?',
        ml: 'നാളെ നിങ്ങൾക്ക് പ്രധാനപ്പെട്ട കപ്പ് മത്സരമുണ്ട്. ഇന്ന് രാത്രി മൂക്കടപ്പും ചുമയും ഉണ്ടാകുന്നു. വീട്ടിൽ സൂഡോഎഫെഡ്രിൻ അടങ്ങിയ മരുന്ന് കാണുന്നു. ശരിയായ രീതി എന്താണ്?'
      },
      estimated_minutes: 3,
      xp_reward: 120
    },
    quizzes: [
      {
        id: 'q-fb-1',
        topic: {
          en: 'Matchday Medicine Safety',
          ta: 'போட்டி நாள் மருந்து பாதுகாப்பு',
          hi: 'मैच-डे दवा सुरक्षा',
          ml: 'മത്സര ദിന മരുന്ന് സുരക്ഷ'
        },
        question: {
          en: 'A football player takes an over-the-counter nasal decongestant containing Pseudoephedrine 2 hours before kick-off. What is the anti-doping risk?',
          ta: 'கால்பந்து வீரர் போட்டிக்கு 2 மணி நேரத்திற்கு முன் சூடோஎஃபெடிரின் கொண்ட மூக்கு மருந்தை உட்கொள்கிறார். இதில் உள்ள அபாயம் என்ன?',
          hi: 'एक फुटबॉल खिलाड़ी किक-ऑफ से 2 घंटे पहले स्यूडोएफेड्रिन युक्त नेज़ल स्प्रे लेता है। डोपिंग रोधी जोखिम क्या है?',
          ml: 'മത്സരത്തിന് 2 മണിക്കൂർ മുമ്പ് ഒരു ഫുട്ബോൾ താരം സൂഡോഎഫെഡ്രിൻ അടങ്ങിയ മരുന്ന് കഴിക്കുന്നു. ഇതിലെ അപകടസാധ്യത എന്താണ്?'
        },
        options: {
          en: [
            'No risk, all nasal decongestants are 100% permitted',
            'Pseudoephedrine is prohibited In-Competition when urinary threshold exceeds 150 µg/mL and can trigger a positive drug test',
            'It is allowed only if taken with an energy drink',
            'It is allowed if approved by team captain'
          ],
          ta: [
            'எந்த அபாயமும் இல்லை, அனைத்து மருந்துகளும் அனுமதிக்கப்பட்டவை',
            'சூடோஎஃபெடிரின் சிறுநீரில் 150 µg/mL அளவை தாண்டினால் தடைசெய்யப்பட்டது, இது பாசிட்டிவ் சோதனையை ஏற்படுத்தும்',
            'எனர்ஜி டிரிங்குடன் குடித்தால் மட்டுமே அனுமதி',
            'அணித் தலைவர் அனுமதித்தால் போதும்'
          ],
          hi: [
            'कोई जोखिम नहीं, सभी दवाएं 100% अनुमत हैं',
            'स्यूडोएफेड्रिन मूत्र में 150 µg/mL से अधिक होने पर प्रतिबंधित है और यह पॉजिटिव ड्रग टेस्ट का कारण बन सकता है',
            'यह केवल एनर्जी ड्रिंक के साथ लेने पर अनुमत है',
            'यदि टीम कप्तान द्वारा अनुमोदित हो तो अनुमत है'
          ],
          ml: [
            'അപകടസാധ്യതയില്ല, എല്ലാ മരുന്നുകളും അനുവദനീയമാണ്',
            'മൂത്രത്തിൽ 150 µg/mL അളവിൽ കൂടുതലായാൽ സൂഡോഎഫെഡ്രിൻ നിരോധിച്ചിരിക്കുന്നു, ഇത് പോസിറ്റീവ് ടെസ്റ്റിന് കാരണമാകും',
            'എനർജി ഡ്രിങ്കിൽ കഴിച്ചാൽ മാത്രം അനുവദനീയമാണ്',
            'ടീം ക്യാപ്റ്റൻ അനുവദിച്ചാൽ മാത്രം മതി'
          ]
        },
        correctIndex: 1,
        explanation: {
          en: 'Pseudoephedrine is a specified stimulant (S6) prohibited In-Competition. Taking it close to kick-off can cause urine concentration to exceed the 150 µg/mL WADA limit, resulting in an Anti-Doping Rule Violation (ADRV).',
          ta: 'சூடோஎஃபெடிரின் போட்டிகளின் போது தடைசெய்யப்பட்ட தூண்டுமருந்தாகும். போட்டிக்கு அருகில் இதை உட்கொள்வது 150 µg/mL அளவைத் தாண்டி விதிமீறலை ஏற்படுத்தும்.',
          hi: 'स्यूडोएफेड्रिन एक निर्दिष्ट उत्तेजक (S6) है जो प्रतियोगिता में प्रतिबंधित है। इसे लेने से 150 µg/mL सीमा पार हो सकती है।',
          ml: 'സൂഡോഎഫെഡ്രിൻ മത്സരസമയത്ത് നിരോധിച്ച ഉത്തേജകമാണ്. ഇത് മത്സരത്തിന് തൊട്ടുമുമ്പ് കഴിക്കുന്നത് നിരോധനത്തിന് കാരണമാകും.'
        },
        xp: 100
      },
      {
        id: 'q-fb-2',
        topic: {
          en: 'Asthma Inhalers in Football',
          ta: 'கால்பந்தாட்டத்தில் ஆஸ்துமா இன்ஹேலர்கள்',
          hi: 'फुटबॉल में अस्थमा इनहेलर्स',
          ml: 'ഫുട്ബോളിലെ ആസ്ത്മ ഇൻഹേലറുകൾ'
        },
        question: {
          en: 'During high-intensity pressing drills, a football player with exercise-induced asthma uses a Salbutamol inhaler. What is the maximum permitted dosage without requiring a TUE?',
          ta: 'ஆஸ்துமா உள்ள கால்பந்து வீரர் சல்பூட்டமால் இன்ஹேலரைப் பயன்படுத்துகிறார். TUE இல்லாமால் அனுமதிக்கப்பட்ட அதிகபட்ச அளவு என்ன?',
          hi: 'अस्थमा से पीड़ित एक फुटबॉल खिलाड़ी साल्बुटामोल इनहेलर का उपयोग करता है। बिना TUE के अधिकतम अनुमत खुराक क्या है?',
          ml: 'ആസ്ത്മയുള്ള ഫുട്ബോൾ താരം സാൽബുട്ടാമോൾ ഇൻഹേലർ ഉപയോഗിക്കുന്നു. TUE ഇല്ലാതെ അനുവദനീയമായ പരമാവധി അളവ് എത്രയാണ്?'
        },
        options: {
          en: [
            'Unlimited puffs at half-time',
            'Maximum 1600 micrograms per 24 hours (not exceeding 600 mcg over any 8 hours)',
            'Salbutamol is completely banned in football under all circumstances',
            'Only allowed if taken orally as tablets'
          ],
          ta: [
            'எண்ணற்ற பயன்பாடுகள்',
            '24 மணி நேரத்தில் அதிகபட்சம் 1600 மைக்ரோகிராம் (8 மணி நேரத்தில் 600 மைக்ரோகிராமிற்கு மிகாமல்)',
            'சல்பூட்டமால் முற்றிலும் தடைசெய்யப்பட்டது',
            'மாத்திரைகளாக மட்டுமே அனுமதி'
          ],
          hi: [
            'हाफ-टाइम पर असीमित पफ',
            '24 घंटों में अधिकतम 1600 माइक्रोग्राम (8 घंटों में 600 माइक्रोग्राम से अधिक नहीं)',
            'साल्बुटामोल पूरी तरह से प्रतिबंधित है',
            'केवल गोलियों के रूप में अनुमत'
          ],
          ml: [
            'ഹാഫ് ടൈമിൽ പരിധിയില്ലാത്ത ഉപയോഗം',
            '24 മണിക്കൂറിൽ പരമാവധി 1600 മൈക്രോഗ്രാം (8 മണിക്കൂറിൽ 600 മൈക്രോഗ്രാമിൽ കൂടരുത്)',
            'സാൽബുട്ടാമോൾ പൂർണ്ണമായും നിരോധിച്ചിരിക്കുന്നു',
            'ഗുളികകളായി മാത്രം അനുവദനീയം'
          ]
        },
        correctIndex: 1,
        explanation: {
          en: 'Inhaled Salbutamol is permitted up to 1600 mcg/24h in divided doses. Exceeding this dose or taking oral Salbutamol requires an approved Therapeutic Use Exemption (TUE).',
          ta: 'சல்பூட்டமால் இன்ஹேலர் 24 மணி நேரத்தில் 1600 மைக்ரோகிராம் வரை அனுமதிக்கப்படுகிறது. அதற்கு மேல் TUE சான்றிதழ் தேவை.',
          hi: 'साल्बुटामोल इनहेलर 24 घंटे में 1600 माइक्रोग्राम तक अनुमत है। इससे अधिक खुराक के लिए TUE की आवश्यकता होती है।',
          ml: 'സാൽബുട്ടാമോൾ ഇൻഹേലർ 24 മണിക്കൂറിൽ 1600 മൈക്രോഗ്രാം വരെ അനുവദനീയമാണ്. അതിൽ കൂടുതൽ ഉപയോഗിക്കാൻ TUE വേണം.'
        },
        xp: 110
      }
    ],
    scenarios: []
  },

  Athletics: {
    sportName: 'Athletics',
    icon: '🏃',
    highRiskCategory: {
      en: 'Stimulants, EPO, Blood Doping & Glucocorticoids',
      ta: 'தூண்டுமருந்துகள், இ.பி.ஓ மற்றும் இரத்த ஊக்கமருந்துகள்',
      hi: 'उत्तेजक, ईपीओ, और ब्लड डोपिंग',
      ml: 'ഉത്തേജകങ്ങൾ, ഇ.പി.ഒ, ബ്ലഡ് ഡോപ്പിംഗ്'
    },
    dailyQuest: {
      id: 'quest-ath-1',
      category: 'Medicine Safety',
      title: {
        en: 'Track Sprinter Cold Medicine Challenge',
        ta: 'ஓட்டப்பந்தய வீரர் சளி மருந்து சவால்',
        hi: 'ट्रैक धावक सर्दी दवा चुनौती',
        ml: 'ഓട്ടക്കാരന്റെ ജലദോഷ മരുന്ന് വെല്ലുവിളി'
      },
      scenario: {
        en: 'You have your 100m sprint heats tomorrow and develop a severe nasal blockage tonight. What should you do first before taking any OTC capsule?',
        ta: 'நாளை 100 மீ ஓட்டப்பந்தயம் உள்ளது. இன்று இரவு மூக்கடைப்பு ஏற்படுகிறது. மருந்து சாப்பிடும் முன் என்ன செய்ய வேண்டும்?',
        hi: 'कल आपकी 100 मीटर स्प्रिंट रेस है। आज रात आपको गंभीर जुकाम होता है। कोई भी दवा लेने से पहले आपको क्या करना चाहिए?',
        ml: 'നാളെ 100 മീറ്റർ ഓട്ടമത്സരമുണ്ട്. ഇന്ന് രാത്രി മൂക്കടപ്പുണ്ടാകുന്നു. മരുന്ന് കഴിക്കുന്നതിന് മുമ്പ് എന്താണ് ചെയ്യേണ്ടത്?'
      },
      estimated_minutes: 3,
      xp_reward: 100
    },
    quizzes: [
      {
        id: 'q-ath-1',
        topic: {
          en: 'Track & Field Medicine Safety',
          ta: 'தட கள விளையாட்டு மருந்து பாதுகாப்பு',
          hi: 'ट्रैक एंड फील्ड दवा सुरक्षा',
          ml: 'അത്‌ലറ്റിക്‌സ് മരുന്ന് സുരക്ഷ'
        },
        question: {
          en: 'You develop a cold 1 day before state trials. What should you do before taking cold medication?',
          ta: 'போட்டிக்கு 1 நாளுக்கு முன் சளி பிடிக்கிறது. மருந்து சாப்பிடும் முன் என்ன செய்ய வேண்டும்?',
          hi: 'ट्रायल्स से 1 दिन पहले आपको सर्दी हो जाती है। दवा लेने से पहले आपको क्या करना चाहिए?',
          ml: 'മത്സരത്തിന് 1 ദിവസം മുമ്പ് ജലദോഷമുണ്ടാകുന്നു. മരുന്ന് കഴിക്കുന്നതിന് മുമ്പ് എന്ത് ചെയ്യണം?'
        },
        options: {
          en: [
            'Take it immediately',
            'Verify active ingredients against WADA list or check with team doctor',
            'Ask another sprinter',
            'Double the dose'
          ],
          ta: [
            'உடனடியாக சாப்பிட வேண்டும்',
            'WADA பட்டியலில் மூலப்பொருள்களை சரிபார்க்கவும் அல்லது மருத்துவரிடம் கேட்கவும்',
            'மற்ற வீரரிடம் கேட்கவும்',
            'இரண்டு மடங்கு சாப்பிட வேண்டும்'
          ],
          hi: [
            'इसे तुरंत लें',
            'WADA सूची के अनुसार सक्रिय अवयवों का सत्यापन करें या टीम डॉक्टर से जांच कराएं',
            'किसी अन्य धावक से पूछें',
            'खुराक दोगुनी करें'
          ],
          ml: [
            'ഉടൻ കഴിക്കുക',
            'WADA ലിസ്റ്റിൽ മരുന്നുകൾ പരിശോധിക്കുക അല്ലെങ്കിൽ ഡോക്ടറോട് ചോദിക്കുക',
            'മറ്റൊരു താരത്തോട് ചോദിക്കുക',
            'ഇരട്ടി അളവ് കഴിക്കുക'
          ]
        },
        correctIndex: 1,
        explanation: {
          en: 'Always verify active ingredients with official resources to prevent accidental positive drug tests.',
          ta: 'தற்செயலான ஊக்கமருந்து விதிமீறலைத் தவிர்க்க எப்போதும் அதிகாரப்பூர்வ பட்டியலில் மூலப்பொருட்களைச் சரிபார்க்கவும்.',
          hi: 'अनजाने में पॉजिटिव ड्रग टेस्ट से बचने के लिए हमेशा आधिकारिक संसाधनों से अवयवों का सत्यापन करें।',
          ml: 'അബദ്ധവശാൽ പോസിറ്റീവ് ടെസ്റ്റ് വരാതിരിക്കാൻ മരുന്നുകൾ എപ്പോഴും ഔദ്യോഗിക ലിസ്റ്റിൽ പരിശോധിക്കുക.'
        },
        xp: 100
      }
    ],
    scenarios: []
  }
};

export const getSportContent = (sportName) => {
  return SPORT_CONTENT[sportName] || SPORT_CONTENT.Football;
};

// Helper function to extract localized string from multilingual object or string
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
