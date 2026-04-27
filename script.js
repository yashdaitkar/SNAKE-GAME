const board = document.querySelector('.board');
const startButton = document.querySelector('.btn-start');
const modal = document.querySelector('.modal');
const startGameModal = document.querySelector('.start-game');
const gameOverModal = document.querySelector('.game-over');
const restartButton = document.querySelector('.btn-restart');

const highScoreElement = document.querySelector('#high-score');
const scoreElement = document.querySelector('#score');
const timeElement = document.querySelector('#time');

const blockHeight = 50;
const blockWidth = 50;

let highScore = localStorage.getItem('highScore') || 0;
highScoreElement.innerText = highScore;
let score = 0;
let time = '00:00';

let blocks = [];
let snake = [{ x: 1, y: 3 }];

let direction = 'down';
let rows = 0;
let cols = 0;
let intervalId = null;
let timerIntervalId = null;
let food;

function setRandomFood() {
  if (rows <= 0 || cols <= 0) return;

  let x, y;
  do {
    x = Math.floor(Math.random() * rows);
    y = Math.floor(Math.random() * cols);
  } while (snake.some(segment => segment.x === x && segment.y === y));

  food = { x, y };
}

function initializeBoard() {
  cols = Math.floor(board.clientWidth / blockWidth);
  rows = Math.floor(board.clientHeight / blockHeight);

  board.innerHTML = '';
  blocks = [];
  snake = [{ x: 1, y: 3 }];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const block = document.createElement('div');
      block.classList.add('block');
      board.appendChild(block);
      blocks[`${row}-${col}`] = block;
    }
  }

  setRandomFood();
}

function render() {
  Object.values(blocks).forEach(block => {
    block.classList.remove('fill', 'food');
  });

  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`]?.classList.add('fill');
  });

  blocks[`${food.x}-${food.y}`]?.classList.add('food');
}

function startGame() {
  if (intervalId !== null) {
    clearInterval(intervalId);
  }

  intervalId = setInterval(() => {
    let head = null;

    if (direction === 'left') {
      head = { x: snake[0].x, y: snake[0].y - 1 };
    }
    if (direction === 'right') {
      head = { x: snake[0].x, y: snake[0].y + 1 };
    }
    if (direction === 'down') {
      head = { x: snake[0].x + 1, y: snake[0].y };
    }
    if (direction === 'up') {
      head = { x: snake[0].x - 1, y: snake[0].y };
    }

    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
      clearInterval(intervalId);
      intervalId = null;
      modal.classList.add('active');
      if (startGameModal) startGameModal.style.display = 'none';
      if (gameOverModal) gameOverModal.style.display = 'flex';
      return;
    }

    const ateFood = head.x === food.x && head.y === food.y;

    snake.unshift(head);
    if (!ateFood) {
      snake.pop();
    } else {
      score += 10;
      scoreElement.innerText = score;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore.toString());
        highScoreElement.innerText = highScore;
      }
      setRandomFood();
    }

    render();
  }, 300);
  timerIntervalId = setInterval(() => {
    let [min, sec] = time.split(':').map(Number);
    
    if (sec == 59) {
      min += 1;
      sec = 0;
    } else {
      sec += 1;
    }

    const paddedMin = String(min).padStart(2, '0');
    const paddedSec = String(sec).padStart(2, '0');
    time = `${paddedMin}:${paddedSec}`;
    timeElement.innerText = time;
  }, 1000);
}

function handleInitialization() {
  score = 0;
  scoreElement.innerText = score;
  initializeBoard();
  modal.classList.add('active');
  if (startGameModal) startGameModal.style.display = 'flex';
  if (gameOverModal) gameOverModal.style.display = 'none';
}


window.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') direction = 'left';
  if (event.key === 'ArrowRight') direction = 'right';
  if (event.key === 'ArrowDown') direction = 'down';
  if (event.key === 'ArrowUp') direction = 'up';
});

startButton.addEventListener('click', () => {
  modal.classList.remove('active');
  if (gameOverModal) gameOverModal.style.display = 'none';
  if (startGameModal) startGameModal.style.display = 'none';
  startGame();
});


restartButton.addEventListener('click',restartGame);


function restartGame() {
  blocks[`${food.x}-${food.y}`]?.classList.remove('food');
  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`]?.classList.remove('fill');
  });

  score = 0;
  time = '00:00';

  scoreElement.innerText = score;
  timeElement.innerText = time;
  highScoreElement.innerText = highScore;

  modal.classList.remove('active');
  if (startGameModal) startGameModal.style.display = 'none';
  if (gameOverModal) gameOverModal.style.display = 'none';
  snake = [{ x: 1, y: 3 }];
  setRandomFood();
  render();
  startGame();
}



window.addEventListener('DOMContentLoaded', handleInitialization);
window.addEventListener('resize', handleInitialization);
