import { initApp } from '../main.js';
import { appState } from '../core/state.js';
import { dataService } from '../services/dataService.js';
import { PersonalizationEngine } from '../personalization/personalization.js';
import { UIComponents } from '../ui/components.js';

document.addEventListener('DOMContentLoaded', async () => {
  initApp('learn');

  const user = appState.getUser();
  const progress = appState.getProgress();
  const urlParams = new URLSearchParams(window.location.search);
  const lessonId = urlParams.get('id') || 'lesson-01';

  const lesson = await dataService.getLessonById(lessonId);
  if (!lesson) {
    window.location.href = '/src/pages/learn.html';
    return;
  }

  const sport = PersonalizationEngine.getSportContext(user.sport);

  document.getElementById('lesson-category').textContent = lesson.category.toUpperCase();
  document.getElementById('lesson-duration').textContent = `⏱️ ${lesson.duration.toUpperCase()} READ`;
  document.getElementById('lesson-title').textContent = lesson.title;
  document.getElementById('lesson-sport-context').innerHTML = `<span>${sport.icon}</span><span>Personalized for ${sport.name} Athletes</span>`;

  // Render Sections
  const sectionsContainer = document.getElementById('lesson-sections-container');
  sectionsContainer.innerHTML = lesson.sections.map(sec => {
    const formattedHeading = PersonalizationEngine.formatText(sec.heading, user.sport);
    const formattedContent = PersonalizationEngine.formatText(sec.content, user.sport)
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-warm-white font-bold">$1</strong>')
      .replace(/\n/g, '<br>');

    return `
      <div class="card-surface p-6 space-y-3">
        <h2 class="text-xl font-bold text-perf-orange flex items-center gap-2">
          <span>📌</span>
          <span>${formattedHeading}</span>
        </h2>
        <div class="text-warm-gray text-sm sm:text-base leading-relaxed">
          ${formattedContent}
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('lesson-takeaway').textContent = PersonalizationEngine.formatText(lesson.keyTakeaway, user.sport);
  document.getElementById('lesson-xp-reward').textContent = `+${lesson.xpReward} XP`;

  // Check if already completed
  const btnComplete = document.getElementById('btn-complete-lesson');
  const isAlreadyDone = (progress.completedLessons || []).includes(lesson.id);

  if (isAlreadyDone) {
    btnComplete.innerHTML = '<span>COMPLETED ✓</span>';
    btnComplete.classList.add('border-athletic-lime', 'text-athletic-lime');
  }

  btnComplete.addEventListener('click', () => {
    if (!isAlreadyDone) {
      appState.completeLesson(lesson.id);
      UIComponents.renderToast(`Lesson Completed! +${lesson.xpReward} XP Awarded!`, 'lime');
      btnComplete.innerHTML = '<span>COMPLETED ✓</span>';
      btnComplete.classList.add('border-athletic-lime', 'text-athletic-lime');
    }
  });

  // Start Quiz link
  const quizId = `quiz-${lesson.id}`;
  document.getElementById('btn-start-quiz').href = `/src/pages/quiz.html?id=${quizId}`;
});
