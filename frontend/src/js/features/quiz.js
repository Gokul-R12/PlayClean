import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { PersonalizationEngine } from '../personalization/personalization.js';
import { GamificationBadges } from '../gamification/badges.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('learn');

  const user = appState.getUser();
  const urlParams = new URLSearchParams(window.location.search);
  const quizId = urlParams.get('id') || 'quiz-lesson-01';

  const quiz = await dataService.getQuizById(quizId);
  if (!quiz) {
    window.location.href = '/src/pages/learn.html';
    return;
  }

  const sport = PersonalizationEngine.getSportContext(user.sport);
  document.getElementById('quiz-sport-badge').innerHTML = `${sport.icon} ${sport.name.toUpperCase()} QUIZ ARENA`;

  let currentIdx = 0;
  let score = 0;
  let selectedOption = null;

  const totalQuestions = quiz.questions.length;

  const quizCard = document.getElementById('quiz-card');
  const quizResultsCard = document.getElementById('quiz-results-card');
  const questionCurrentNum = document.getElementById('question-current-num');
  const questionTotalNum = document.getElementById('question-total-num');
  const quizProgressBar = document.getElementById('quiz-progress-bar');
  const questionText = document.getElementById('question-text');
  const optionsContainer = document.getElementById('options-container');
  const feedbackBox = document.getElementById('feedback-box');
  const feedbackStatusTitle = document.getElementById('feedback-status-title');
  const feedbackExplanation = document.getElementById('feedback-explanation');
  const btnNextQuestion = document.getElementById('btn-next-question');

  questionTotalNum.textContent = totalQuestions;

  function renderQuestion() {
    selectedOption = null;
    feedbackBox.classList.add('hidden');
    
    const q = quiz.questions[currentIdx];

    questionCurrentNum.textContent = currentIdx + 1;
    quizProgressBar.style.width = `${((currentIdx + 1) / totalQuestions) * 100}%`;

    const formattedQ = PersonalizationEngine.formatText(q.question, user.sport);
    questionText.textContent = formattedQ;

    optionsContainer.innerHTML = q.options.map((opt, i) => `
      <div data-index="${i}" class="option-btn p-5 rounded-2xl bg-graphite border border-ash-border cursor-pointer hover:border-perf-orange transition-all flex items-center justify-between group">
        <span class="font-bold text-sm sm:text-base text-warm-white group-hover:text-perf-orange transition-colors">${opt.text}</span>
        <div class="w-6 h-6 rounded-full border-2 border-ash-border group-hover:border-perf-orange flex items-center justify-center shrink-0">
          <div class="w-3 h-3 rounded-full bg-transparent"></div>
        </div>
      </div>
    `).join('');

    const optionBtns = optionsContainer.querySelectorAll('.option-btn');
    optionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (selectedOption !== null) return;
        
        const idx = parseInt(btn.getAttribute('data-index'));
        selectedOption = q.options[idx];

        optionBtns.forEach(b => b.classList.add('pointer-events-none'));

        if (selectedOption.correct) {
          score++;
          btn.classList.remove('bg-graphite', 'border-ash-border');
          btn.classList.add('bg-success-green/15', 'border-success-green', 'shadow-green-glow');
          btn.querySelector('.w-3').classList.add('bg-success-green');

          feedbackBox.className = 'p-6 rounded-2xl space-y-3 bg-success-green/10 border-2 border-success-green text-success-green shadow-green-glow';
          feedbackStatusTitle.innerHTML = '<span>✅ CORRECT ANSWER (+25 XP)</span>';
        } else {
          btn.classList.remove('bg-graphite', 'border-ash-border');
          btn.classList.add('bg-danger-coral/15', 'border-danger-coral', 'shadow-coral-glow');
          btn.querySelector('.w-3').classList.add('bg-danger-coral');

          const correctIdx = q.options.findIndex(o => o.correct);
          if (correctIdx !== -1) {
            optionBtns[correctIdx].classList.add('border-success-green', 'bg-success-green/10');
          }

          feedbackBox.className = 'p-6 rounded-2xl space-y-3 bg-danger-coral/10 border-2 border-danger-coral text-danger-coral shadow-coral-glow';
          feedbackStatusTitle.innerHTML = '<span>⚠️ INCORRECT — EDUCATIONAL FEEDBACK</span>';
        }

        feedbackExplanation.textContent = PersonalizationEngine.formatText(q.explanation, user.sport);
        feedbackBox.classList.remove('hidden');
      });
    });
  }

  btnNextQuestion.addEventListener('click', () => {
    currentIdx++;
    if (currentIdx < totalQuestions) {
      renderQuestion();
    } else {
      finishQuiz();
    }
  });

  function finishQuiz() {
    quizCard.classList.add('hidden');
    quizResultsCard.classList.remove('hidden');

    const totalXP = score * 25 + (score === totalQuestions ? 100 : 0);
    
    appState.recordQuizScore(quiz.id, score, totalQuestions);
    GamificationBadges.checkBadgeUnlocks();

    document.getElementById('results-score-text').textContent = `${score} / ${totalQuestions}`;
    document.getElementById('results-total-xp').textContent = `+${totalXP} XP`;

    if (score === totalQuestions) {
      document.getElementById('results-feedback-msg').textContent = `PERFECT QUIZ SCORE! You earned a +100 XP Perfect Bonus!`;
    } else {
      document.getElementById('results-feedback-msg').textContent = `Good effort! Review the lesson module anytime to improve your score to 100%.`;
    }
  }

  renderQuestion();
});
