import React, { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { getLocalizedText } from '../data/sportSpecificContent';
import apiService from '../services/api';
import confetti from 'canvas-confetti';
import { ProgressBar } from '../components/game/ProgressBar';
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
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadQuestions = () => {
    setIsLoading(true);
    setLoadError('');
    apiService.quizzes.getQuestions({
      sport: user.sport,
      limit: 5
    })
      .then(res => {
        if (res && res.success && Array.isArray(res.questions) && res.questions.length > 0) {
          const mapped = res.questions.map(q => ({
            id: q.id,
            topic: q.topic || 'Medicine Safety',
            topic_category: q.topic_category || 'medicine_safety',
            question: q.question,
            options: q.options || [],
            correctIndex: q.correct_index ?? 0,
            explanation: q.explanation,
            xp: q.xp_reward || 100,
            source_document: q.source_document,
            source_citation: q.source_citation,
            source_page: q.source_page,
            grounding_quote: q.grounding_quote
          }));
          setQuestions(mapped);
        } else {
          fallbackLocalQuestions();
        }
      })
      .catch(err => {
        console.warn('Could not load quiz questions from API:', err.message);
        fallbackLocalQuestions();
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const fallbackLocalQuestions = () => {
    if (activeSportContent.quizzes && activeSportContent.quizzes.length > 0) {
      setQuestions(activeSportContent.quizzes);
    } else {
      setQuestions([
        {
          id: 'q-fb-1',
          topic: 'Medicine Safety',
          question: 'Under the Strict Liability principle, who is solely responsible if a prohibited substance is found in your sample?',
          options: ['The athlete solely', 'The team coach', 'The sports doctor', 'The pharmacist'],
          correctIndex: 0,
          explanation: 'Under WADA rules, athletes are strictly liable for any substance found in their body.',
          xp: 100
        }
      ]);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [user.sport]);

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
          grounding_quote: q.grounding_quote
        };
        setQuestions(prev => [...prev, generated]);
        setCurrentIndex(questions.length);
        setSelectedOption(null);
        setIsSubmitted(false);
        setSubmissionFeedback(null);
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
      } else {
        setAiGenError('Grounded question generator unavailable right now.');
      }
    } catch (err) {
      console.warn('AI quiz error:', err);
      setAiGenError('AI generation error.');
    } finally {
      setIsGeneratingAiQ(false);
    }
  };

  const rawQuestions = questions;
  const currentRawQ = rawQuestions[currentIndex] || {};

  const handleSubmitOption = async () => {
    if (selectedOption === null) return;
    setIsSubmitting(true);

    const isCorrect = selectedOption === currentRawQ.correctIndex;
    const gainedXp = isCorrect ? (currentRawQ.xp || 100) : 10;

    if (isCorrect) {
      setScore(prev => prev + 1);
      addXp(gainedXp);
    }

    if (recordQuizResult) {
      recordQuizResult(currentRawQ.id, currentRawQ.topic || 'General', isCorrect, 'MEDIUM');
    }

    try {
      const res = await apiService.quizzes.submitAnswer({
        question_id: currentRawQ.id,
        selected_index: selectedOption,
        athlete_id: user.id
      });
      if (res && res.success && res.newly_unlocked_badges) {
        setSubmissionFeedback(res);
        if (updateAthleteStats) {
          updateAthleteStats({ newlyUnlockedBadges: res.newly_unlocked_badges });
        }
      }
    } catch (e) {
      console.warn('Answer submit offline fallback:', e.message);
    } finally {
      setIsSubmitting(false);
      setIsSubmitted(true);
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
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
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
      <div className="max-w-md mx-auto p-8 text-center space-y-4 bg-white border-2 border-pc-cream rounded-3xl my-12 shadow-soft">
        <RefreshCw className="w-8 h-8 text-pc-orange animate-spin mx-auto" />
        <p className="text-sm font-black font-outfit text-pc-brown">Loading Quiz Drill...</p>
        <p className="text-xs text-pc-brown-soft">Fetching verified questions from NADA/WADA database</p>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="max-w-lg mx-auto bg-white border-2 border-pc-cream rounded-3xl p-8 text-center space-y-6 shadow-soft my-8">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-pc-cream border-2 border-pc-orange flex items-center justify-center text-4xl shadow-sm">
          🏆
        </div>

        <div>
          <span className="text-xs uppercase font-black tracking-widest text-pc-orange font-outfit">
            {user.sportIcon} {user.sport} {t('quiz.completed_title', 'Quest Completed')}
          </span>
          <h2 className="text-3xl font-black text-pc-brown font-outfit mt-1">
            {t('quiz.great_job', 'Great Job, Champion!')}
          </h2>
          <p className="text-sm text-pc-brown-soft mt-2">
            {t('quiz.scored_text', 'You scored')} <strong className="text-pc-brown">{score}</strong> {t('quiz.out_of', 'out of')} {rawQuestions.length} {t('quiz.correctly', 'questions correctly and earned')} <span className="text-pc-orange font-black">+{score * 100} XP</span>!
          </p>
        </div>

        <div className="bg-pc-cream/40 p-4 rounded-2xl border border-[#e3d1b8] text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-pc-brown-soft font-medium">{t('quiz.accuracy', 'Accuracy')}:</span>
            <span className="font-bold font-outfit text-pc-brown">{Math.round((score / Math.max(1, rawQuestions.length)) * 100)}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-pc-brown-soft font-medium">{t('quiz.sport_discipline', 'Sport Discipline')}:</span>
            <span className="font-bold font-outfit text-pc-orange-dark">{user.sportIcon} {user.sport}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-pc-brown-soft font-medium">{t('quiz.rule_grounding', 'Rule Grounding')}:</span>
            <span className="font-bold font-outfit text-pc-brown">WADA / NADA 2026 Code</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleRestart}
            className="flex-1 bg-white hover:bg-pc-cream/50 text-pc-brown font-bold font-outfit py-3 rounded-2xl flex items-center justify-center space-x-2 text-xs border-2 border-pc-cream transition-all cursor-pointer uppercase tracking-wider"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t('quiz.try_again', 'Try Again')}</span>
          </button>
          <button
            onClick={() => setCurrentView('home')}
            className="flex-1 bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit py-3 rounded-2xl text-xs uppercase tracking-wider transition-all shadow-soft cursor-pointer"
          >
            {t('quiz.back_dashboard', 'Back to Home')}
          </button>
        </div>
      </div>
    );
  }

  const questionText = currentRawQ.question || '';
  const optionsArray = currentRawQ.options || [];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      
      {/* Back to Home Action */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center space-x-1.5 text-xs font-bold font-outfit uppercase tracking-wider text-pc-brown-soft hover:text-pc-orange transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleGenerateAiQuestion}
            disabled={isGeneratingAiQ}
            className="flex items-center space-x-1.5 bg-pc-cream border border-[#e3d1b8] text-pc-orange-dark px-3 py-1 rounded-full text-xs font-bold font-outfit uppercase tracking-wider transition-all hover:scale-105 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-3.5 h-3.5 text-pc-orange ${isGeneratingAiQ ? 'animate-spin' : ''}`} />
            <span>{isGeneratingAiQ ? 'Generating...' : '+AI Drill'}</span>
          </button>
          <div className="flex items-center space-x-1 bg-pc-cream/80 px-2.5 py-1 rounded-full text-pc-orange-dark text-xs font-black font-outfit">
            <Award className="w-3.5 h-3.5 text-pc-orange" />
            <span>+{currentRawQ.xp || 100} XP</span>
          </div>
        </div>
      </div>

      {/* Header Info & Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-outfit">
          <span className="font-bold uppercase tracking-wider text-pc-orange-dark">
            {user.sportIcon} {user.sport} • {currentRawQ.topic || 'Medicine Safety'}
          </span>
          <span className="font-black text-pc-brown">
            {t('quiz.question', 'Question')} {currentIndex + 1} / {rawQuestions.length}
          </span>
        </div>
        <ProgressBar 
          progress={((currentIndex + 1) / Math.max(1, rawQuestions.length)) * 100} 
          color="orange" 
          height="sm" 
        />
      </div>

      {/* Main Question Card */}
      <div className="bg-white border-2 border-pc-cream rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
        <h2 className="text-lg sm:text-xl font-black text-pc-brown leading-relaxed font-outfit m-0">
          {questionText}
        </h2>

        {/* Options */}
        <div className="space-y-3">
          {optionsArray.map((optionText, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentRawQ.correctIndex;
            let btnStyle = "bg-white border-2 border-pc-cream text-pc-brown hover:border-pc-orange hover:bg-pc-cream/20";

            if (isSubmitted) {
              if (isCorrect) btnStyle = "bg-green-50 border-2 border-green-500 text-green-900 font-bold";
              else if (isSelected) btnStyle = "bg-red-50 border-2 border-red-500 text-red-900 font-bold";
              else btnStyle = "bg-pc-off-white/60 border border-pc-cream text-pc-brown-soft/50 opacity-50";
            } else if (isSelected) {
              btnStyle = "border-2 border-pc-orange bg-pc-orange/10 text-pc-orange-dark font-black shadow-xs";
            }

            return (
              <button
                key={idx}
                disabled={isSubmitted || isSubmitting}
                onClick={() => setSelectedOption(idx)}
                className={`w-full p-4 rounded-2xl text-sm text-left transition-all flex items-center justify-between cursor-pointer font-medium ${btnStyle}`}
              >
                <span>{optionText}</span>
                {isSubmitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 ml-2" />}
                {isSubmitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>

        {/* Action / Explanation Footer */}
        {!isSubmitted ? (
          <button
            disabled={selectedOption === null || isSubmitting}
            onClick={handleSubmitOption}
            className={`w-full py-3.5 rounded-2xl font-black font-outfit text-xs sm:text-sm tracking-wider uppercase transition-all flex items-center justify-center space-x-2 ${
              selectedOption !== null && !isSubmitting
                ? 'bg-pc-orange hover:bg-pc-orange-dark text-white shadow-soft cursor-pointer' 
                : 'bg-pc-cream text-pc-brown-soft/50 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>VERIFYING...</span>
              </>
            ) : (
              <span>{t('quiz.submit', 'SUBMIT ANSWER')}</span>
            )}
          </button>
        ) : (
          <div className="space-y-4 animate-fade-in pt-2 border-t border-pc-cream">
            <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
              selectedOption === currentRawQ.correctIndex 
                ? 'bg-green-50 border-green-200 text-green-900' 
                : 'bg-red-50 border-red-200 text-red-900'
            }`}>
              <div className="font-black uppercase tracking-wider mb-1 flex items-center space-x-1.5 font-outfit">
                {selectedOption === currentRawQ.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span>Correct Decision!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>Incorrect — Study Rule Guidance</span>
                  </>
                )}
              </div>
              <p className="text-pc-brown font-normal mt-1 leading-relaxed">{currentRawQ.explanation}</p>

              {currentRawQ.source_citation && (
                <div className="mt-2 pt-2 border-t border-pc-cream/60 flex items-center justify-between text-[11px] font-medium text-pc-brown-soft">
                  <span>📜 Source: {currentRawQ.source_citation}</span>
                  {currentRawQ.source_page && <span>Page {currentRawQ.source_page}</span>}
                </div>
              )}
            </div>

            <button
              onClick={handleNextQuestion}
              className="w-full bg-pc-orange hover:bg-pc-orange-dark text-white font-black font-outfit py-3.5 rounded-2xl text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center space-x-2 shadow-soft transition-all cursor-pointer"
            >
              <span>{currentIndex < rawQuestions.length - 1 ? t('quiz.next', 'NEXT QUESTION') : t('quiz.summary', 'VIEW SCORE SUMMARY')}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default QuizView;
