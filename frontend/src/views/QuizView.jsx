import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { getLocalizedText } from '../data/sportSpecificContent';
import apiService from '../services/api';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, Award, ArrowRight, RotateCcw, ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';

export const QuizView = () => {
  const { user, addXp, setCurrentView, activeSportContent, t, language, recordQuizResult, updateAthleteStats } = useApp();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [submissionFeedback, setSubmissionFeedback] = useState(null);
  const [isGeneratingAiQ, setIsGeneratingAiQ] = useState(false);
  const [aiGenError, setAiGenError] = useState('');

  const handleGenerateAiQuestion = async () => {
    setIsGeneratingAiQ(true);
    setAiGenError('');
    try {
      const weakCategory = user.weakTopics?.[0]?.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'strict_liability';
      const res = await apiService.ai.generateGroundedQuiz({
        topic: weakCategory,
        topic_category: weakCategory,
        sport: user.sport,
        difficulty: 'MEDIUM'
      });

      if (res && res.success && res.question) {
        const q = res.question;
        const generated = {
          id: q.question_id || `q-rag-${Date.now()}`,
          topic: q.topic || 'Grounded Anti-Doping Regulation',
          topic_category: q.topic_category || weakCategory,
          question: q.question,
          options: q.options,
          correctIndex: q.correct_option_index ?? 0,
          explanation: q.explanation,
          xp: 150,
          source_document: q.source_document,
          source_page: q.source_page,
          source_citation: q.source_citation,
          grounding_quote: q.grounding_quote,
          disclaimer: q.disclaimer
        };
        setQuestions(prev => [...prev, generated]);
        setCurrentIndex(rawQuestions.length);
        setSelectedOption(null);
        setIsSubmitted(false);
        setSubmissionFeedback(null);
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
      } else {
        setAiGenError('Grounded question generator unavailable right now.');
      }
    } catch (err) {
      setAiGenError('Could not generate grounded question (Service offline).');
    } finally {
      setIsGeneratingAiQ(false);
    }
  };

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isOfflineMode, setIsOfflineMode] = useState(!navigator.onLine);

  const loadQuestions = () => {
    setIsLoading(true);
    setLoadError('');
    setIsOfflineMode(!navigator.onLine);

    if (!navigator.onLine) {
      useFallbackQuestions();
      setIsLoading(false);
      return;
    }

    apiService.quizzes.getQuestions()
      .then(res => {
        if (res && res.success && Array.isArray(res.questions) && res.questions.length > 0) {
          const formatted = res.questions.map(q => ({
            id: q.id,
            topic: q.topic,
            question: q.question_text,
            options: q.options_json,
            correctIndex: q.correct_option_index,
            explanation: q.explanation,
            xp: q.xp_reward || 100,
            source_document: q.source_document,
            source_page: q.source_page,
            source_citation: q.source_citation,
            grounding_quote: q.grounding_quote
          }));
          setQuestions(formatted);
        } else {
          setLoadError(res?.message || 'No quiz questions currently available from the database.');
        }
      })
      .catch(err => {
        console.warn('Could not fetch quiz questions from server:', err.message);
        setLoadError(err.message || 'Failed to connect to backend quiz service.');
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadQuestions();
  }, []);

    function useFallbackQuestions() {
      const fallback = activeSportContent.quizzes && activeSportContent.quizzes.length > 0 ? activeSportContent.quizzes : [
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
            en: ['Take it immediately', 'Verify active ingredients against official WADA/NADA list', 'Ask a friend', 'Double the dose'],
            ta: ['உடனடியாக சாப்பிட வேண்டும்', 'WADA பட்டியலில் மூலப்பொருள்களை சரிபார்க்கவும்', 'நண்பரிடம் கேட்கவும்', 'இரண்டு மடங்கு சாப்பிட வேண்டும்'],
            hi: ['इसे तुरंत लें', 'WADA सूची के अनुसार सक्रिय अवयवों का सत्यापन करें', 'मित्र से पूछें', 'खुराक दोगुनी करें'],
            ml: ['ഉടൻ കഴിക്കുക', 'WADA ലിസ്റ്റിൽ പരിശോധിക്കുക', 'സുഹൃത്തിനോട് ചോദിക്കുക', 'ഇരട്ടി കഴിക്കുക']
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
      setQuestions(fallback);
    }

  const rawQuestions = questions.length > 0 ? questions : (activeSportContent.quizzes || []);
  const currentRawQ = rawQuestions[currentIndex] || {};

  // Extract localized content for the active language
  const questionText = typeof currentRawQ.question === 'object'
    ? (getLocalizedText(currentRawQ.question, '', language) || currentRawQ.question.en || Object.values(currentRawQ.question)[0])
    : (currentRawQ.question || 'Question');

  const topicText = typeof currentRawQ.topic === 'object'
    ? (getLocalizedText(currentRawQ.topic, '', language) || currentRawQ.topic.en || Object.values(currentRawQ.topic)[0])
    : (currentRawQ.topic || 'Rules');

  const explanationText = submissionFeedback?.explanation || (
    typeof currentRawQ.explanation === 'object'
      ? (getLocalizedText(currentRawQ.explanation, '', language) || currentRawQ.explanation.en || Object.values(currentRawQ.explanation)[0])
      : (currentRawQ.explanation || 'Always verify active ingredients with official resources.')
  );
  
  let optionsArray = currentRawQ.options || [];
  if (typeof optionsArray === 'object' && !Array.isArray(optionsArray)) {
    optionsArray = optionsArray[language] || optionsArray['en'] || Object.values(optionsArray)[0] || [];
  }

  const handleBackToChallenges = () => {
    if (selectedOption !== null && !isSubmitted) {
      setShowLeaveConfirm(true);
      return;
    }
    setCurrentView('games');
  };

  const handleSubmitOption = async () => {
    if (selectedOption === null || isSubmitting) return;

    setIsSubmitting(true);
    let isCorrect = selectedOption === currentRawQ.correctIndex;
    let xpEarned = isCorrect ? (currentRawQ.xp || 100) : 10;

    const questionData = {
      id: currentRawQ.id,
      topic: typeof currentRawQ.topic === 'object' ? (currentRawQ.topic.en || Object.values(currentRawQ.topic)[0]) : (currentRawQ.topic || 'General Anti-Doping'),
      question: typeof currentRawQ.question === 'object' ? (currentRawQ.question.en || Object.values(currentRawQ.question)[0]) : currentRawQ.question,
      options_json: Array.isArray(optionsArray) ? optionsArray : ['Option A', 'Option B', 'Option C', 'Option D'],
      correct_option_index: currentRawQ.correctIndex ?? 0,
      explanation: typeof currentRawQ.explanation === 'object' ? (currentRawQ.explanation.en || Object.values(currentRawQ.explanation)[0]) : currentRawQ.explanation,
      xp_reward: currentRawQ.xp || 100,
      source_document: currentRawQ.source_document || currentRawQ.sourceDocument || null,
      source_page: currentRawQ.source_page || currentRawQ.sourcePage || null,
      source_citation: currentRawQ.source_citation || currentRawQ.sourceCitation || null,
      grounding_quote: currentRawQ.grounding_quote || currentRawQ.groundingQuote || null
    };

    try {
      const res = await apiService.quizzes.submitAnswer(currentRawQ.id, {
        selected_option: selectedOption,
        question_data: questionData
      });

      if (res && res.success) {
        isCorrect = res.is_correct;
        xpEarned = res.xp_earned;
        setSubmissionFeedback({
          is_correct: res.is_correct,
          explanation: res.explanation,
          xp_earned: res.xp_earned,
          newly_unlocked_badges: res.newly_unlocked_badges || []
        });

        if (updateAthleteStats) {
          updateAthleteStats({
            xp: res.updated_xp,
            levelNum: res.updated_level,
            levelTitle: res.level_title,
            streak: res.streak_count,
            knowledgeScore: res.knowledge_score,
            newlyUnlockedBadges: res.newly_unlocked_badges,
            badges: res.all_badges
          });
        }
      } else {
        addXp(xpEarned);
      }
    } catch (err) {
      console.warn('Backend quiz submit fallback:', err.message);
      addXp(xpEarned);
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);

      if (isCorrect) {
        setScore(prev => prev + 1);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      }

      if (recordQuizResult) {
        const topicStr = typeof currentRawQ.topic === 'object'
          ? (currentRawQ.topic.en || Object.values(currentRawQ.topic)[0])
          : currentRawQ.topic;
        recordQuizResult(currentRawQ.id, topicStr, isCorrect, 'MEDIUM');
      }
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < rawQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setSubmissionFeedback(null);
    } else {
      setIsCompleted(true);
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setSubmissionFeedback(null);
    setScore(0);
    setIsCompleted(false);
  };

  if (isLoading && rawQuestions.length === 0) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-3 bg-slate-900 border border-slate-800 rounded-3xl my-12 shadow-xl">
        <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
        <p className="text-sm font-bold text-white">Loading Anti-Doping Quiz Questions...</p>
        <p className="text-xs text-slate-400">Fetching verified questions from PlayClean MySQL database</p>
      </div>
    );
  }

  if (loadError && rawQuestions.length === 0) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-4 bg-slate-900 border border-rose-800/60 rounded-3xl my-12 shadow-xl">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-950 text-rose-400 flex items-center justify-center border border-rose-800">
          <XCircle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Unable to Load Quiz Questions</h3>
          <p className="text-xs text-rose-300 mt-1">{loadError}</p>
        </div>
        <div className="flex gap-2 justify-center">
          <button
            onClick={loadQuestions}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold cursor-pointer transition-colors"
          >
            Retry Connection
          </button>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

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
            <span className="font-bold text-white">{Math.round((score / Math.max(1, rawQuestions.length)) * 100)}%</span>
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
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center space-x-2 text-sm border border-slate-700 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('quiz.try_again')}</span>
          </button>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-2xl text-sm transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            {t('quiz.back_dashboard')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-24 md:pb-8">
      
      {/* In-App Back to Challenges Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={handleBackToChallenges}
          aria-label="Back to Challenges"
          className="group inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-slate-100 transition-colors duration-200 py-1.5 focus:outline-none focus:ring-1 focus:ring-slate-500 rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1 stroke-[2.5]" />
          <span>Back to Challenges</span>
        </button>
      </div>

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
        <div className="flex items-center space-x-2">
          <button
            onClick={handleGenerateAiQuestion}
            disabled={isGeneratingAiQ}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 border border-emerald-500/40 text-emerald-300 px-3 py-1.5 rounded-full text-xs font-bold transition-all hover:scale-105 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 text-emerald-400 ${isGeneratingAiQ ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isGeneratingAiQ ? 'Generating...' : 'AI Practice Q'}</span>
            <span className="sm:hidden">+AI</span>
          </button>
          <div className="flex items-center space-x-2 bg-emerald-950/60 border border-emerald-800/50 px-3 py-1.5 rounded-full text-emerald-400 text-xs font-bold">
            <Award className="w-4 h-4" />
            <span>+{currentRawQ.xp || 100} XP</span>
          </div>
        </div>
      </div>

      {aiGenError && (
        <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-amber-200 text-xs flex items-center space-x-2">
          <XCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{aiGenError}</span>
        </div>
      )}

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-400 h-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / Math.max(1, rawQuestions.length)) * 100}%` }}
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
                disabled={isSubmitted || isSubmitting}
                onClick={() => setSelectedOption(idx)}
                className={`w-full p-4 rounded-2xl text-sm text-left border transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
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
            disabled={selectedOption === null || isSubmitting}
            onClick={handleSubmitOption}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-sm transition-all flex items-center justify-center space-x-2 ${
              selectedOption !== null && !isSubmitting
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 cursor-pointer' 
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>VERIFYING ANSWER...</span>
              </>
            ) : (
              <span>{t('quiz.submit_answer')}</span>
            )}
          </button>
        ) : (
          <div className="space-y-4 animate-fade-in">
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
              selectedOption === currentRawQ.correctIndex 
                ? 'bg-emerald-950/50 border-emerald-800 text-emerald-200' 
                : 'bg-rose-950/50 border-rose-800 text-rose-200'
            }`}>
              <div className="font-bold uppercase tracking-wider mb-1 flex items-center space-x-1.5">
                {selectedOption === currentRawQ.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t('quiz.correct_banner')}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-400" />
                    <span>{t('quiz.incorrect_banner')}</span>
                  </>
                )}
              </div>
              <p className="text-slate-300 mt-1">{explanationText}</p>

              {/* Official Source Grounding Citation Badge */}
              {(currentRawQ.source_citation || currentRawQ.sourceCitation) && (
                <div className="mt-2.5 pt-2 border-t border-slate-800/80 space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="inline-flex items-center space-x-1.5 font-bold text-emerald-400 text-[11px]">
                      <span>📜</span>
                      <span>Verified Source: {currentRawQ.source_citation || currentRawQ.sourceCitation}</span>
                    </span>
                    {(currentRawQ.source_page || currentRawQ.sourcePage) && (
                      <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-mono text-slate-400">
                        Page {currentRawQ.source_page || currentRawQ.sourcePage}
                      </span>
                    )}
                  </div>

                  {(currentRawQ.grounding_quote || currentRawQ.groundingQuote) && (
                    <blockquote className="pl-2 border-l-2 border-emerald-500/50 text-[11px] italic text-slate-400">
                      "{currentRawQ.grounding_quote || currentRawQ.groundingQuote}"
                    </blockquote>
                  )}
                </div>
              )}
            </div>

            {/* Regulatory Educational Disclaimer */}
            <div className="px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-[10px] text-slate-400">
              <span className="font-semibold text-slate-300">Regulatory Standard:</span> Questions are source-grounded in official WADA / NADA India publications. Not personal medical clearance.
            </div>

            {submissionFeedback?.newly_unlocked_badges && submissionFeedback.newly_unlocked_badges.length > 0 && (
              <div className="p-3.5 bg-amber-500/15 border border-amber-500/40 rounded-2xl text-amber-200 text-xs flex items-center space-x-3 animate-fade-in shadow-lg shadow-amber-500/10">
                <span className="text-2xl">🏆</span>
                <div>
                  <div className="font-extrabold uppercase tracking-wider text-amber-400">Badge Unlocked!</div>
                  <div className="text-slate-200 font-medium">
                    {submissionFeedback.newly_unlocked_badges.map(b => b.name).join(', ')}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleNextQuestion}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-2xl text-sm flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
            >
              <span>{currentIndex < rawQuestions.length - 1 ? t('quiz.next_question') : t('quiz.view_summary')}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}

      </div>

      {/* Confirmation Modal when Leaving midway */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl animate-fade-in">
            <h3 className="text-lg font-bold text-white">Leave Challenge?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              You have an unsubmitted answer selected. Leaving now will reset your challenge progress.
            </p>
            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowLeaveConfirm(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Keep Playing
              </button>
              <button
                onClick={() => { setShowLeaveConfirm(false); setCurrentView('games'); }}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default QuizView;
