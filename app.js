const setup = document.getElementById('setup');
const quiz = document.getElementById('quiz');
const result = document.getElementById('result');
const startBtn = document.getElementById('startBtn');
const submitBtn = document.getElementById('submitBtn');
const nextBtn = document.getElementById('nextBtn');
const restartBtn = document.getElementById('restartBtn');
const answerInput = document.getElementById('answer');
const questionEl = document.getElementById('question');
const progressEl = document.getElementById('progress');
const scoreEl = document.getElementById('score');
const feedbackEl = document.getElementById('feedback');
const finalScoreEl = document.getElementById('finalScore');
const mistakeCountEl = document.getElementById('mistakeCount');
const mistakeListEl = document.getElementById('mistakeList');
const practiceMistakesBtn = document.getElementById('practiceMistakesBtn');
const clearMistakesBtn = document.getElementById('clearMistakesBtn');
const celebration = document.getElementById('celebration');
const closeCelebrationBtn = document.getElementById('closeCelebrationBtn');
const backToSetupBtn = document.getElementById('backToSetupBtn');
const starsEl = document.getElementById('stars');
let questions = [];
let currentIndex = 0;
let score = 0;
let stars = 0;
let currentQuestion = null;
let mistakeMode = false;

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getSelectedOps() {
  return Array.from(document.querySelectorAll('.op:checked')).map(item => item.value);
}

function calculate(nums, ops) {
  let total = nums[0];
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const n = nums[i + 1];
    if (op === '+') total += n;
    if (op === '-') total -= n;
    if (op === '×') total *= n;
    if (op === '÷') total /= n;
  }
  return total;
}

function makeQuestion(min, max, numberCount, allowedOps) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const nums = [];
    const ops = [];

    for (let i = 0; i < numberCount; i++) {
      nums.push(rand(min, max));
    }
    for (let i = 0; i < numberCount - 1; i++) {
      ops.push(allowedOps[rand(0, allowedOps.length - 1)]);
    }

    // 为了适合儿童：避免除以0、避免小数答案、避免负数答案、避免结果超过1000太夸张
    if (nums.slice(1).some((n, i) => ops[i] === '÷' && n === 0)) continue;

    const ans = calculate(nums, ops);
    if (!Number.isInteger(ans)) continue;
    if (ans < 0) continue;
    if (ans > 1000) continue;

    const text = nums.map((n, i) => i === 0 ? String(n) : `${ops[i - 1]} ${n}`).join(' ');
    return { text, answer: ans };
  }

  // 如果设置太难，就退回简单加减法
  const a = rand(min, max);
  const b = rand(min, max);
  return { text: `${a} + ${b}`, answer: a + b };
}

function startNormalQuiz() {
  const min = Number(document.getElementById('minNumber').value);
  const max = Number(document.getElementById('maxNumber').value);
  const questionCount = Number(document.getElementById('questionCount').value);
  const numberCount = Number(document.getElementById('numberCount').value);
  const allowedOps = getSelectedOps();

  if (allowedOps.length === 0) {
    alert('请至少选择一种题型。');
    return;
  }
  if (min < 0 || max > 100 || min > max) {
    alert('数字范围建议设置在0到100之间，并且最小值不能大于最大值。');
    return;
  }

  questions = [];
  for (let i = 0; i < questionCount; i++) {
    questions.push(makeQuestion(min, max, numberCount, allowedOps));
  }

  mistakeMode = false;
  beginQuiz();
}

function beginQuiz() {
  currentIndex = 0;
  score = 0;
  stars = 0;
  setup.classList.add('hidden');
  result.classList.add('hidden');
  quiz.classList.remove('hidden');
  showQuestion();
}

function showQuestion() {
  currentQuestion = questions[currentIndex];
  questionEl.textContent = `${currentQuestion.text} = ?`;
  progressEl.textContent = `第 ${currentIndex + 1} / ${questions.length} 题`;
  scoreEl.textContent = `得分：${score}`;
  feedbackEl.textContent = '';
  answerInput.value = '';
  answerInput.disabled = false;
  submitBtn.classList.remove('hidden');
  nextBtn.classList.add('hidden');
  answerInput.focus();
}

function submitAnswer() {
  const userAnswer = Number(answerInput.value);
  if (answerInput.value.trim() === '') {
    alert('请先输入答案。');
    return;
  }

  answerInput.disabled = true;
  submitBtn.classList.add('hidden');
  nextBtn.classList.remove('hidden');

  if (userAnswer === currentQuestion.answer) {
    score++;
        stars++;
        starsEl.textContent = `⭐ 星星：${stars}`;
    feedbackEl.textContent = '✅ 正确！太棒了！';
  } else {
    feedbackEl.textContent = `❌ 再加油！正确答案是 ${currentQuestion.answer}`;
    saveMistake(currentQuestion, userAnswer);
  }
  scoreEl.textContent = `得分：${score}`;
}

function nextQuestion() {
  currentIndex++;
  if (currentIndex >= questions.length) finishQuiz();
  else showQuestion();
}

function finishQuiz() {
  quiz.classList.add('hidden');
  result.classList.remove('hidden');
  finalScoreEl.textContent = `本次得分：${score} / ${questions.length}`;

  if (score === questions.length) {
    celebration.classList.remove('hidden');
  }
}

function saveMistake(question, userAnswer) {
  const mistakes = getMistakes();
  mistakes.push({
    text: question.text,
    answer: question.answer,
    userAnswer,
    time: new Date().toLocaleString()
  });
  localStorage.setItem('jasperMathMistakes', JSON.stringify(mistakes));
  renderMistakes();
}

function getMistakes() {
  return JSON.parse(localStorage.getItem('jasperMathMistakes') || '[]');
}

function renderMistakes() {
  const mistakes = getMistakes();
  mistakeCountEl.textContent = mistakes.length;
  practiceMistakesBtn.disabled = mistakes.length < 10;
  mistakeListEl.innerHTML = '';

  mistakes.slice(-10).reverse().forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.text} = ${item.answer}，上次答：${item.userAnswer}`;
    mistakeListEl.appendChild(li);
  });
}

function startMistakePractice() {
  const mistakes = getMistakes();
  questions = mistakes.slice(-10).map(item => ({ text: item.text, answer: item.answer }));
  mistakeMode = true;
  beginQuiz();
}

function clearMistakes() {
  if (confirm('确定要清空错题本吗？')) {
    localStorage.removeItem('jasperMathMistakes');
    renderMistakes();
  }
}

startBtn.addEventListener('click', startNormalQuiz);
submitBtn.addEventListener('click', submitAnswer);
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', () => {
  setup.classList.remove('hidden');
  result.classList.add('hidden');
});
practiceMistakesBtn.addEventListener('click', startMistakePractice);
clearMistakesBtn.addEventListener('click', clearMistakes);
closeCelebrationBtn.addEventListener('click', () => celebration.classList.add('hidden'));
answerInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    if (!submitBtn.classList.contains('hidden')) submitAnswer();
    else nextQuestion();
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js');
}

renderMistakes();
backToSetupBtn.addEventListener('click', () => {
  const confirmBack = confirm('要返回设置吗？当前练习进度会结束。');

  if (!confirmBack) return;

  quiz.classList.add('hidden');
  result.classList.add('hidden');
  celebration.classList.add('hidden');
  setup.classList.remove('hidden');

  questions = [];
  currentIndex = 0;
  score = 0;
  currentQuestion = null;
  mistakeMode = false;
  feedbackEl.textContent = '';
  answerInput.value = '';
});
function selectLevel(level) {

  if (level === 1) {
    document.getElementById('minNumber').value = 0;
    document.getElementById('maxNumber').value = 10;
    document.getElementById('questionCount').value = 10;
    document.getElementById('numberCount').value = 2;

    document.querySelectorAll('.op').forEach(op => op.checked = false);

    document.querySelector('.op[value="+"]').checked = true;
    document.querySelector('.op[value="-"]').checked = true;

    alert('欢迎来到哥谭小学！');
  }

  if (level === 2) {
    document.getElementById('minNumber').value = 0;
    document.getElementById('maxNumber').value = 20;
    document.getElementById('questionCount').value = 10;
    document.getElementById('numberCount').value = 2;

    document.querySelectorAll('.op').forEach(op => op.checked = false);

    document.querySelector('.op[value="+"]').checked = true;
    document.querySelector('.op[value="-"]').checked = true;

    alert('欢迎来到蝙蝠洞训练营！');
  }

  if (level === 3) {
    document.getElementById('minNumber').value = 0;
    document.getElementById('maxNumber').value = 50;
    document.getElementById('questionCount').value = 15;
    document.getElementById('numberCount').value = 3;

    document.querySelectorAll('.op').forEach(op => op.checked = false);

    document.querySelector('.op[value="+"]').checked = true;
    document.querySelector('.op[value="-"]').checked = true;
    document.querySelector('.op[value="×"]').checked = true;

    alert('阿卡姆挑战开始！');
  }

  if (level === 4) {
    document.getElementById('minNumber').value = 0;
    document.getElementById('maxNumber').value = 100;
    document.getElementById('questionCount').value = 20;
    document.getElementById('numberCount').value = 4;

    document.querySelectorAll('.op').forEach(op => op.checked = true);

    alert('高谭市需要你的守护！');
  }
    startNormalQuiz();
}

