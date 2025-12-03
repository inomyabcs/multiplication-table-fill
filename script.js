let difficulty = 'easy';
let score = 0;
let totalScore = 0;
let timer = 60;
let isGameActive = false;
let missingCells = [];
let timerInterval;

const difficultySelect = document.getElementById('difficulty');
const startButton = document.getElementById('start-game');
const endButton = document.getElementById('end-game');
const scoreDisplay = document.getElementById('score');
const totalScoreDisplay = document.getElementById('total-score');
const timerDisplay = document.getElementById('timer');
const table = document.getElementById('multiplication-table');

difficultySelect.addEventListener('change', (e) => {
  difficulty = e.target.value;
});

startButton.addEventListener('click', startGame);
endButton.addEventListener('click', endGame);

function startGame() {
  isGameActive = true;
  score = 0;
  timer = 60;
  missingCells = [];
  scoreDisplay.textContent = score;
  timerDisplay.textContent = timer;
  startButton.disabled = true;
  endButton.disabled = false;
  generateGrid();
  timerInterval = setInterval(() => {
    timer--;
    timerDisplay.textContent = timer;
    if (timer === 0) {
      endGame();
    }
  }, 1000);
}

function endGame() {
  isGameActive = false;
  totalScore += score;
  totalScoreDisplay.textContent = totalScore;
  startButton.disabled = false;
  endButton.disabled = true;
  clearInterval(timerInterval);
  table.innerHTML = '';
}

function generateGrid() {
  const maxNumber = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 12;
  table.innerHTML = '';
  missingCells = [];

  for (let i = 1; i <= maxNumber; i++) {
    const row = document.createElement('tr');
    for (let j = 1; j <= maxNumber; j++) {
      const cell = document.createElement('td');
      const value = i * j;
      const isMissing = Math.random() < (difficulty === 'easy' ? 0.1 : difficulty === 'medium' ? 0.2 : 0.3);

      if (isMissing) {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = '?';
        input.addEventListener('blur', (e) => handleCellBlur(i - 1, j - 1, value, e));
        cell.appendChild(input);
        missingCells.push({ row: i - 1, col: j - 1, value });
      } else {
        cell.textContent = value;
      }

      row.appendChild(cell);
    }
    table.appendChild(row);
  }

  // Ensure at least one cell is missing
  if (missingCells.length === 0) {
    const randomRow = Math.floor(Math.random() * maxNumber);
    const randomCol = Math.floor(Math.random() * maxNumber);
    const value = (randomRow + 1) * (randomCol + 1);
    const cell = table.rows[randomRow].cells[randomCol];
    cell.innerHTML = '';
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = '?';
    input.addEventListener('blur', (e) => handleCellBlur(randomRow, randomCol, value, e));
    cell.appendChild(input);
    missingCells.push({ row: randomRow, col: randomCol, value });
  }
}

function handleCellBlur(row, col, correctValue, event) {
  const input = event.target;
  const value = parseInt(input.value, 10);

  if (value === correctValue) {
    score++;
    scoreDisplay.textContent = score;
    input.parentElement.classList.add('cell-correct');
  } else {
    input.parentElement.classList.add('cell-incorrect');
  }

  setTimeout(() => {
    input.parentElement.classList.remove('cell-correct', 'cell-incorrect');
  }, 1000);

  input.disabled = true;
}