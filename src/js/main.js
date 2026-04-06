// =============================================
// QuizMaster — main.js
// =============================================

// ── Config ──────────────────────────────────
const TOTAL_Q        = QUESTIONS.length;
const MINUTES_PER_Q  = 1;
const TOTAL_SECONDS  = TOTAL_Q * MINUTES_PER_Q * 60; // 600s = 10 min
const LETTERS        = ['A', 'B', 'C', 'D'];
const CIRC           = 2 * Math.PI * 50; // 314.16 for score ring

// ── State ────────────────────────────────────
let currentIndex    = 0;
let userAnswers     = [];   // null = unanswered, number = chosen (shuffled) index
let questionShuffles = []; // stores shuffled options & correctIdx per question
let timeLeft        = TOTAL_SECONDS;
let globalTimer     = null;
let timeUsed        = 0;
let slideDir        = 'right'; // 'right' or 'left' for animation

// ── DOM ──────────────────────────────────────
const screenWelcome  = document.getElementById('screen-welcome');
const screenQuiz     = document.getElementById('screen-quiz');
const screenResults  = document.getElementById('screen-results');
const screenReview   = document.getElementById('screen-review');

const btnStart       = document.getElementById('btn-start');
const btnPrev        = document.getElementById('btn-prev');
const btnNext        = document.getElementById('btn-next');
const btnSubmitEarly = document.getElementById('btn-submit-early');
const btnRestart     = document.getElementById('btn-restart');
const btnReview      = document.getElementById('btn-review');
const btnBackResults = document.getElementById('btn-back-results');

const qCurrentEl     = document.getElementById('q-current');
const qTotalEl       = document.getElementById('q-total');
const qTagNumEl      = document.getElementById('q-tag-num');
const questionTextEl = document.getElementById('question-text');
const optionsGridEl  = document.getElementById('options-grid');
const quizLayoutEl   = document.querySelector('.quiz-layout');

const timerDisplayEl = document.getElementById('timer-display');
const timerWidgetEl  = document.getElementById('timer-widget');
const timerBarFill   = document.getElementById('timer-bar-fill');

const answeredCountEl = document.getElementById('answered-count');
const qTotalRightEl   = document.getElementById('q-total-right');
const dotsContainer   = document.getElementById('q-dots');

const resultEmojiEl  = document.getElementById('result-emoji');
const resultGradeEl  = document.getElementById('result-grade');
const resultSubEl    = document.getElementById('result-sub');
const scoreNumberEl  = document.getElementById('score-number');
const scoreRingFill  = document.getElementById('score-ring-fill');
const rsCorrectEl    = document.getElementById('rs-correct');
const rsWrongEl      = document.getElementById('rs-wrong');
const rsSkippedEl    = document.getElementById('rs-skipped');
const rsTimeEl       = document.getElementById('rs-time');
const reviewListEl   = document.getElementById('review-list');

const submitModal    = document.getElementById('submit-modal');
const modalSubEl     = document.getElementById('modal-sub');
const modalAnswered  = document.getElementById('modal-answered');
const modalCancel    = document.getElementById('modal-cancel');
const modalConfirm   = document.getElementById('modal-confirm');

// =============================================
// Screens
// =============================================
function showScreen(screen) {
  [screenWelcome, screenQuiz, screenResults, screenReview].forEach(s => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

// =============================================
// Start Quiz
// =============================================
function startQuiz() {
  currentIndex     = 0;
  userAnswers      = new Array(TOTAL_Q).fill(null);
  questionShuffles = new Array(TOTAL_Q).fill(null);
  timeLeft         = TOTAL_SECONDS;
  timeUsed         = 0;
  slideDir         = 'right';

  // Init totals
  qTotalEl.textContent      = TOTAL_Q;
  qTotalRightEl.textContent = TOTAL_Q;

  buildDots();
  showScreen(screenQuiz);
  loadQuestion('right');
  startGlobalTimer();
}

// =============================================
// Shuffle options for a question (fisher-yates)
// =============================================
function shuffleQuestion(qIdx) {
  const q    = QUESTIONS[qIdx];
  const opts = q.options.map((text, i) => ({ text, originalIdx: i }));
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  questionShuffles[qIdx] = {
    options:    opts.map(o => o.text),
    correctIdx: opts.findIndex(o => o.originalIdx === q.answer)
  };
}

// =============================================
// Global Timer
// =============================================
function startGlobalTimer() {
  clearInterval(globalTimer);
  renderTimer(timeLeft);

  globalTimer = setInterval(() => {
    timeLeft--;
    timeUsed++;
    renderTimer(timeLeft);

    if (timeLeft <= 0) {
      clearInterval(globalTimer);
      submitQuiz(true); // auto-submit
    }
  }, 1000);
}

function renderTimer(t) {
  const min = Math.floor(t / 60).toString().padStart(2, '0');
  const sec = (t % 60).toString().padStart(2, '0');
  timerDisplayEl.textContent = `${min}:${sec}`;

  // Timer bar fill ratio
  const ratio = t / TOTAL_SECONDS;
  timerBarFill.style.width = (ratio * 100) + '%';

  // Color state
  timerWidgetEl.classList.remove('warning', 'urgent');
  timerBarFill.classList.remove('warning', 'urgent');

  if (t <= 60) {
    timerWidgetEl.classList.add('urgent');
    timerBarFill.classList.add('urgent');
  } else if (t <= 180) {
    timerWidgetEl.classList.add('warning');
    timerBarFill.classList.add('warning');
  }
}

// =============================================
// Build Navigation Dots
// =============================================
function buildDots() {
  dotsContainer.innerHTML = '';
  for (let i = 0; i < TOTAL_Q; i++) {
    const dot = document.createElement('button');
    dot.className = 'q-dot';
    dot.id        = `dot-${i}`;
    dot.textContent = i + 1;
    dot.title     = `Go to Question ${i + 1}`;
    dot.addEventListener('click', () => goToQuestion(i));
    dotsContainer.appendChild(dot);
  }
}

function updateDots() {
  for (let i = 0; i < TOTAL_Q; i++) {
    const dot = document.getElementById(`dot-${i}`);
    if (!dot) continue;
    dot.className = 'q-dot';
    if (i === currentIndex)          dot.classList.add('current');
    else if (userAnswers[i] !== null) dot.classList.add('answered');
  }
}

// =============================================
// Load Question
// =============================================
function loadQuestion(direction = 'right') {
  const q = QUESTIONS[currentIndex];

  // Slide direction class on quiz layout
  quizLayoutEl.classList.remove('slide-right', 'slide-left');
  // Force reflow for animation restart
  void quizLayoutEl.offsetWidth;
  quizLayoutEl.classList.add(direction === 'right' ? 'slide-right' : 'slide-left');

  // Update header
  qCurrentEl.textContent  = currentIndex + 1;
  qTagNumEl.textContent   = currentIndex + 1;

  // Question text
  questionTextEl.textContent = q.question;

  // Shuffle options on first visit, reuse shuffle on revisit
  if (!questionShuffles[currentIndex]) shuffleQuestion(currentIndex);
  const shuffle = questionShuffles[currentIndex];
  const alreadyAnswered = userAnswers[currentIndex] !== null;

  // Build options using shuffled order
  optionsGridEl.innerHTML = '';
  shuffle.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className   = 'option-btn';
    btn.setAttribute('role', 'listitem');
    btn.id          = `opt-${i}`;
    btn.innerHTML   = `
      <span class="option-letter">${LETTERS[i]}</span>
      <span class="option-text">${opt}</span>
    `;
    // Restore green/red state when revisiting an answered question
    if (alreadyAnswered) {
      btn.disabled = true;
      if (i === shuffle.correctIdx) {
        btn.classList.add('correct');
      } else if (i === userAnswers[currentIndex]) {
        btn.classList.add('wrong');
      }
    } else {
      btn.addEventListener('click', () => selectAnswer(i));
    }
    optionsGridEl.appendChild(btn);
  });

  // Update navigation buttons
  btnPrev.disabled = (currentIndex === 0);

  if (currentIndex === TOTAL_Q - 1) {
    btnNext.textContent = 'Finish Quiz ✓';
    btnNext.classList.add('finish');
  } else {
    btnNext.innerHTML = 'Next <span>→</span>';
    btnNext.classList.remove('finish');
  }

  // Update dots + answered count
  updateDots();
  updateAnsweredCount();
}

// =============================================
// Select Answer — locks immediately with green/red feedback
// =============================================
function selectAnswer(chosenIdx) {
  userAnswers[currentIndex] = chosenIdx;
  const correctIdx = questionShuffles[currentIndex].correctIdx; // use shuffled index
  const buttons    = optionsGridEl.querySelectorAll('.option-btn');

  // Disable all options (answer locked)
  buttons.forEach(btn => {
    btn.disabled = true;
    btn.removeEventListener('click', selectAnswer);
  });

  // Highlight correct answer green
  buttons[correctIdx].classList.add('correct');

  if (chosenIdx === correctIdx) {
    // Correct! — pop animation
    buttons[chosenIdx].animate([
      { transform: 'scale(0.96)' },
      { transform: 'scale(1.06)' },
      { transform: 'scale(1)' }
    ], { duration: 350, easing: 'ease' });
    triggerConfetti(80); // small burst
  } else {
    // Wrong — highlight chosen red, correct stays green
    buttons[chosenIdx].classList.add('wrong');
    buttons[chosenIdx].animate([
      { transform: 'translateX(0)' },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(0)' }
    ], { duration: 320, easing: 'ease' });
  }

  updateDots();
  updateAnsweredCount();
}

function updateAnsweredCount() {
  const count = userAnswers.filter(a => a !== null).length;
  answeredCountEl.textContent = count;
}

// =============================================
// Navigation
// =============================================
function nextQuestion() {
  if (currentIndex < TOTAL_Q - 1) {
    slideDir = 'right';
    currentIndex++;
    loadQuestion('right');
  } else {
    openSubmitModal();
  }
}

function prevQuestion() {
  if (currentIndex > 0) {
    slideDir = 'left';
    currentIndex--;
    loadQuestion('left');
  }
}

function goToQuestion(idx) {
  if (idx === currentIndex) return;
  const dir = idx > currentIndex ? 'right' : 'left';
  currentIndex = idx;
  loadQuestion(dir);
}

// =============================================
// Submit Modal
// =============================================
function openSubmitModal() {
  const answered = userAnswers.filter(a => a !== null).length;
  const unanswered = TOTAL_Q - answered;
  modalAnswered.textContent = answered;

  if (unanswered > 0) {
    modalSubEl.innerHTML = `You have answered <strong>${answered}</strong> of <strong>${TOTAL_Q}</strong> questions.
      <br/><span style="color:#ffb347;font-size:0.85rem;">${unanswered} question${unanswered > 1 ? 's' : ''} still unanswered.</span>`;
  } else {
    modalSubEl.innerHTML = `You have answered <strong>all ${TOTAL_Q} questions</strong>. Ready to submit?`;
  }
  submitModal.classList.remove('hidden');
}

function closeSubmitModal() {
  submitModal.classList.add('hidden');
}

// =============================================
// Submit Quiz
// =============================================
function submitQuiz(autoSubmit = false) {
  clearInterval(globalTimer);
  closeSubmitModal();

  if (!autoSubmit) {
    timeUsed = TOTAL_SECONDS - timeLeft;
  }

  showResults();
}

// =============================================
// Results
// =============================================
function showResults() {
  const correct  = userAnswers.filter((ans, i) => ans === questionShuffles[i]?.correctIdx).length;
  const wrong    = userAnswers.filter((ans, i) => ans !== null && ans !== questionShuffles[i]?.correctIdx).length;
  const skipped  = userAnswers.filter(a => a === null).length;
  const percent  = Math.round((correct / TOTAL_Q) * 100);

  // Time used display
  const tMin = Math.floor(timeUsed / 60).toString().padStart(2, '0');
  const tSec = (timeUsed % 60).toString().padStart(2, '0');
  rsTimeEl.textContent = `${tMin}:${tSec}`;

  scoreNumberEl.textContent = correct;
  rsCorrectEl.textContent   = correct;
  rsWrongEl.textContent     = wrong;
  rsSkippedEl.textContent   = skipped;

  // Grade
  let grade, emoji, sub;
  if (percent === 100)     { grade = 'Perfect Score!';  emoji = '🏆'; sub = 'You nailed every question. Genius level!'; }
  else if (percent >= 80)  { grade = 'Excellent!';      emoji = '🌟'; sub = 'Fantastic job! You really know your stuff.'; }
  else if (percent >= 60)  { grade = 'Good Job!';       emoji = '😊'; sub = 'Solid performance! A little more practice.'; }
  else if (percent >= 40)  { grade = 'Keep Going!';     emoji = '💪'; sub = "Don't give up — you can do better!"; }
  else                     { grade = 'Try Again!';      emoji = '🔄'; sub = 'Practice makes perfect. Give it another shot!'; }

  resultEmojiEl.textContent = emoji;
  resultGradeEl.textContent = grade;
  resultSubEl.textContent   = sub;

  showScreen(screenResults);

  // Animate score ring
  requestAnimationFrame(() => {
    const fraction = correct / TOTAL_Q;
    const offset   = CIRC * (1 - fraction);
    scoreRingFill.style.strokeDashoffset = offset;
  });

  // Confetti if good score
  if (percent >= 60) triggerConfetti(percent);
}

// =============================================
// Review
// =============================================
function buildReview() {
  reviewListEl.innerHTML = '';
  QUESTIONS.forEach((q, i) => {
    const shuffle   = questionShuffles[i];
    const chosen    = userAnswers[i];
    const correctIdx = shuffle ? shuffle.correctIdx : q.answer;
    const isCorrect = chosen === correctIdx;
    const isSkipped = chosen === null;

    let cls, badge;
    if (isSkipped)     { cls = 'r-skipped'; badge = '⏩ Skipped'; }
    else if (isCorrect){ cls = 'r-correct';  badge = '✅ Correct'; }
    else               { cls = 'r-wrong';    badge = '❌ Wrong'; }

    // Get display text from shuffled options (or original if not shuffled)
    const optList = shuffle ? shuffle.options : q.options;

    const item = document.createElement('div');
    item.className = `review-item ${cls}`;
    item.style.animationDelay = `${i * 0.05}s`;

    let answersHTML = `
      <div class="r-answer-row r-correct-ans">
        <span class="r-answer-icon">✔</span>
        <span>Correct: <strong>${optList[correctIdx]}</strong></span>
      </div>`;

    if (!isCorrect && !isSkipped) {
      answersHTML += `
        <div class="r-answer-row r-user-wrong">
          <span class="r-answer-icon">✘</span>
          <span>Your answer: ${optList[chosen]}</span>
        </div>`;
    }

    item.innerHTML = `
      <div class="r-item-header">
        <span class="r-item-num">Q${i + 1}</span>
        <span class="r-item-badge">${badge}</span>
      </div>
      <div class="r-item-question">${q.question}</div>
      <div class="r-item-answers">${answersHTML}</div>
    `;
    reviewListEl.appendChild(item);
  });
}

// =============================================
// Confetti
// =============================================
function triggerConfetti(percent) {
  const count  = percent >= 80 ? 30 : 16;
  const colors = ['#7c6fff','#ff6b9d','#22d3a5','#ffb347','#ffffff','#a89dff'];

  for (let i = 0; i < count; i++) {
    const el    = document.createElement('div');
    const size  = Math.random() * 10 + 5;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left  = Math.random() * 100;
    const delay = Math.random() * 0.6;
    const dur   = Math.random() * 0.8 + 0.7;

    el.style.cssText = `
      position:fixed; width:${size}px; height:${size}px;
      border-radius:${Math.random() > 0.5 ? '50%' : '3px'};
      background:${color}; left:${left}vw; top:60%;
      pointer-events:none; z-index:999;
      animation: cfFly ${dur}s ease ${delay}s forwards;
    `;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), (dur + delay) * 1000 + 100);
  }
}

// Confetti keyframes (injected once)
const cfStyle = document.createElement('style');
cfStyle.textContent = `
  @keyframes cfFly {
    from { transform: translateY(0)    rotate(0deg);   opacity: 1; }
    to   { transform: translateY(-280px) rotate(540deg); opacity: 0; }
  }
`;
document.head.appendChild(cfStyle);

// =============================================
// Event Listeners
// =============================================
btnStart.addEventListener('click', startQuiz);

btnPrev.addEventListener('click', prevQuestion);
btnNext.addEventListener('click', nextQuestion);

btnSubmitEarly.addEventListener('click', openSubmitModal);
modalCancel.addEventListener('click',   closeSubmitModal);
modalConfirm.addEventListener('click',  () => submitQuiz(false));

btnRestart.addEventListener('click', () => {
  showScreen(screenWelcome);
  clearInterval(globalTimer);
});

btnReview.addEventListener('click', () => {
  buildReview();
  showScreen(screenReview);
});

btnBackResults.addEventListener('click', () => showScreen(screenResults));

// Close modal on overlay click
submitModal.addEventListener('click', (e) => {
  if (e.target === submitModal) closeSubmitModal();
});

// =============================================
// Init
// =============================================
console.log('%c🧠 QuizMaster v2.0', 'color:#7c6fff;font-size:16px;font-weight:800;');
console.log('%c← Previous • Navigate Freely • Change Answers • Submit when ready →', 'color:#9090b0;font-size:12px;');
