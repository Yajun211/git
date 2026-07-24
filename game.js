const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const highScoreEl = document.querySelector('#high-score');
const message = document.querySelector('#message');
const pauseButton = document.querySelector('#pause');
const grid = 20;
const cell = canvas.width / grid;
let snake, food, direction, nextDirection, score, running, paused, timer;
let highScore = Number(localStorage.getItem('pixel-snake-high-score') || 0);

function reset() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  direction = { x: 1, y: 0 }; nextDirection = { ...direction };
  score = 0; running = false; paused = false; updateScore();
  placeFood(); draw(); showMessage('READY?', '按方向键开始'); pauseButton.innerHTML = '暂停 <span>[P]</span>';
}
function placeFood() {
  do { food = { x: Math.floor(Math.random() * grid), y: Math.floor(Math.random() * grid) }; }
  while (snake?.some(part => part.x === food.x && part.y === food.y));
}
function updateScore() { scoreEl.textContent = String(score).padStart(3, '0'); highScoreEl.textContent = String(highScore).padStart(3, '0'); }
function showMessage(kicker, text) { message.querySelector('.message-kicker').textContent = kicker; message.lastElementChild.textContent = text; message.classList.remove('hidden'); }
function hideMessage() { message.classList.add('hidden'); }
function draw() {
  ctx.fillStyle = '#0f380f'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#306230';
  for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) if ((x + y) % 2 === 0) ctx.fillRect(x * cell, y * cell, cell, cell);
  ctx.fillStyle = '#e34b3f'; ctx.fillRect(food.x * cell + 4, food.y * cell + 4, cell - 8, cell - 8);
  snake.forEach((part, index) => { ctx.fillStyle = index === 0 ? '#f4f0d0' : '#9bbc0f'; ctx.fillRect(part.x * cell + 2, part.y * cell + 2, cell - 4, cell - 4); });
}
function tick() {
  direction = nextDirection; const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  const hitWall = head.x < 0 || head.x >= grid || head.y < 0 || head.y >= grid;
  const hitSelf = snake.some(part => part.x === head.x && part.y === head.y);
  if (hitWall || hitSelf) return gameOver();
  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) { score += 10; if (score > highScore) { highScore = score; localStorage.setItem('pixel-snake-high-score', highScore); } placeFood(); updateScore(); } else snake.pop();
  draw();
}
function start() { if (!running) { running = true; hideMessage(); timer = setInterval(() => { if (!paused) tick(); }, 115); } }
function gameOver() { running = false; clearInterval(timer); draw(); showMessage('GAME OVER', `得分 ${score} · 按 R 重来`); }
function setDirection(name) { const vectors = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }; const chosen = vectors[name]; if (!chosen || (chosen.x === -direction.x && chosen.y === -direction.y)) return; nextDirection = chosen; start(); }
document.addEventListener('keydown', event => { const keys = { ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right' }; if (keys[event.key]) { event.preventDefault(); setDirection(keys[event.key]); } if (event.key.toLowerCase() === 'p') togglePause(); if (event.key.toLowerCase() === 'r') reset(); });
document.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => setDirection(button.dataset.direction)));
function togglePause() { if (!running) return; paused = !paused; pauseButton.innerHTML = paused ? '继续 <span>[P]</span>' : '暂停 <span>[P]</span>'; if (paused) showMessage('PAUSED', '按 P 继续'); else hideMessage(); }
pauseButton.addEventListener('click', togglePause); document.querySelector('#restart').addEventListener('click', reset); reset();
