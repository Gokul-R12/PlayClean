import React, { useState } from 'react';
import { useApp } from '../store/AppContext';
import { getLocalizedText } from '../data/sportSpecificContent';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, Award, ArrowRight, RotateCcw } from 'lucide-react';

export const QuizView = () => {
  const { user, addXp, setCurrentView, activeSportContent, t, language } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const rawQuestions = activeSportContent.quizzes && activeSportContent.quizzes.length > 0 ? activeSportContent.quizzes : [
    {
      id: 'q-generic-1',
      topic: 'Medicine Safety',
      question: {
        en: `As a ${user.sport} athlete, you develop a cold before competition and find a decongestant capsule at home. What should you do first?`,
        ta: `சளி பிடித்தால் மருந்து சாப்பிடும் முன் என்ன செய்ய வேண்டும்?`,
        hi: `प्रतियोगिता से पहले सर्दी होने पर दवा लेने से पहले आपको क्या करना चाहिए?`,
        ml: `ജലദോഷമുണ്ടായാൽ മരുന്ന് കഴിക്കുന്നതിന് മുമ്പ് എന്ത് ചെയ്യണം?`
      },
      options: {
        en: [
          'Take it immediately',
          'Verify active ingredients against official WADA/NADA list',
          'Ask a friend',
          'Double the dose'
        ],
        ta: [
          'உடனடியாக சாப்பிட வேண்டும்',
          'WADA பட்டியலில் மூலப்பொருள்களை சரிபார்க்கவும்',
          'நண்பரிடம் கேட்கவும்',
          'இரண்டு மடங்கு சாப்பிட வேண்டும்'
        ],
        hi: [
          'इसे तुरंत लें',
          'WADA सूची के अनुसार सक्रिय अवयवों का सत्यापन करें',
          'मित्र से पूछें',
          'खुराक दोगुनी करें'
        ],
        ml: [
          'ഉടൻ കഴിക്കുക',
          'WADA ലിസ്റ്റിൽ പരിശോധിക്കുക',
          'സുഹൃത്തിനോട് ചോദിക്കുക',
          'ഇരട്ടി കഴിക്കുക'
        ]
      },
      correctIndex: 1,
      explanation: {
        en: 'Over-the-counter cold medicines often contain Pseudoephedrine or Phenylephrine, which can trigger anti-doping violations in competition.',
        ta: 'சளி மருந்துகளில் தடைசெய்யப்பட்ட பொருட்கள் இருக்கலாம், எனவே சரிபார்ப்பது அவசியம்.',
        hi: 'सर्दी की दवाओं में प्रतिबंधित पदार्थ हो सकते हैं, इसलिए सत्यापन आवश्यक है।',
        ml: 'മരുന്നുകളിൽ നിരോധിത ഘടകങ്ങൾ ഉണ്ടാകാം, അതിനാൽ പരിശോധന അത്യാവശ്യമാണ്.'
      },
      xp: 100
    }
  ];

  const currentRawQ = rawQuestions[currentIndex];

  // Extract localized content for the active language
  const questionText = getLocalizedText(currentRawQ.question, '', language) || currentRawQ.question.en || currentRawQ.question;
  const topicText = getLocalizedText(currentRawQ.topic, '', language) || currentRawQ.topic.en || currentRawQ.topic;
  const explanationText = getLocalizedText(currentRawQ.explanation, '', language) || currentRawQ.explanation.en || currentRawQ.explanation;
  
  let optionsArray = currentRawQ.options;
  if (typeof optionsArray === 'object' && !Array.isArray(optionsArray)) {
    optionsArray = optionsArray[language] || optionsArray['en'] || Object.values(optionsArray)[0];
  }

  const handleSubmitOption = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);
    if (selectedOption === currentRawQ.correctIndex) {
      setScore(prev => prev + 1);
      addXp(currentRawQ.xp || 100);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < rawQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      setIsCompleted(true);
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setIsCompleted(false);
  };

  if (isCompleted) {
    return (
      <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl my-8">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shadow-lg">
          <Award className="w-10 h-10 stroke-[2.5]" />
        </div>

        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-400">{user.sportIcon} {user.sport} {t('quiz.completed_title')}</span>
          <h2 className="text-3xl font-black text-white font-outfit mt-1">{t('quiz.great_job')}</h2>
          <p className="text-sm text-slate-300 mt-2">
            {t('quiz.scored_text')} {score} {t('quiz.out_of')} {rawQuestions.length} {t('quiz.correctly')} <span className="text-emerald-400 font-extrabold">+{score * 100} XP</span>!
          </p>
        </div>

        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-slate-400">{t('quiz.accuracy')}:</span>
            <span className="font-bold text-white">{Math.round((score / rawQuestions.length) * 100)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t('quiz.sport_discipline')}:</span>
            <span className="font-bold text-emerald-400">{user.sportIcon} {user.sport}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">{t('quiz.rule_grounding')}:</span>
            <span className="font-bold text-slate-300">WADA 2026 International Standard</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRestart}
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center space-x-2 text-sm border border-slate-700 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('quiz.try_again')}</span>
          </button>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-2xl text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            {t('quiz.back_dashboard')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* Header Progress */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-400 flex items-center space-x-1">
            <span>{user.sportIcon} {user.sport}</span>
            <span>•</span>
            <span>{topicText}</span>
          </span>
          <h2 className="text-xl font-bold text-white font-outfit">{t('quiz.question')} {currentIndex + 1} {t('quiz.out_of')} {rawQuestions.length}</h2>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-950/60 border border-emerald-800/50 px-3 py-1 rounded-full text-emerald-400 text-xs font-bold">
          <Award className="w-4 h-4" />
          <span>+{currentRawQ.xp || 100} XP</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-400 h-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / rawQuestions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <p className="text-base sm:text-lg font-semibold text-white leading-relaxed font-outfit">
          {questionText}
        </p>

        {/* Options */}
        <div className="space-y-3">
          {optionsArray.map((optionText, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentRawQ.correctIndex;
            let btnStyle = "bg-slate-950/70 border-slate-800 text-slate-200 hover:border-slate-700";

            if (isSubmitted) {
              if (isCorrect) btnStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold";
              else if (isSelected) btnStyle = "bg-rose-950/80 border-rose-500 text-rose-300 font-bold";
              else btnStyle = "bg-slate-950/30 border-slate-800/50 text-slate-500 opacity-50";
            } else if (isSelected) {
              btnStyle = "bg-emerald-950/60 border-emerald-400 text-emerald-300 font-bold shadow-lg shadow-emerald-500/10";
            }

            return (
              <button
                key={idx}
                disabled={isSubmitted}
                onClick={() => setSelectedOption(idx)}
                className={`w-full p-4 rounded-2xl text-sm text-left border transition-all flex items-center justify-between ${btnStyle}`}
              >
                <span>{optionText}</span>
                {isSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 ml-2" />}
                {isSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>

        {/* Submit or Explanation Banner */}
        {!isSubmitted ? (
          <button
            disabled={selectedOption === null}
            onClick={handleSubmitOption}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-sm transition-all ${
              selectedOption !== null 
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 cursor-pointer' 
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {t('quiz.submit')}
          </button>
        ) : (
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
              selectedOption === currentRawQ.correctIndex 
                ? 'bg-emerald-950/50 border-emerald-800 text-emerald-200' 
                : 'bg-rose-950/50 border-rose-800 text-rose-200'
            }`}>
              <div className="font-extrabold uppercase mb-1">
                {selectedOption === currentRawQ.correctIndex ? 'Correct Answer!' : 'Incorrect — Official WADA Explanation'}
              </div>
              {explanationText}
            </div>

            <button
              onClick={handleNextQuestion}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-2xl flex items-center justify-center space-x-2 text-sm shadow-lg shadow-emerald-500/25 transition-all"
            >
              <span>{currentIndex < rawQuestions.length - 1 ? t('quiz.next') : t('quiz.summary')}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
