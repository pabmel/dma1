(function () {
  const COLS = 20;
  const ROWS = 20;
  const CELL = 20; // pixels per cell

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const highscoreEl = document.getElementById('highscore');
  const msgText = document.getElementById('msg-text');

  const DIR = { UP: 'UP', DOWN: 'DOWN', LEFT: 'LEFT', RIGHT: 'RIGHT' };
  const OPPOSITE = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };

  let snake, dir, nextDir, food, score, highscore, state, loopId;

  highscore = 0;

  function init() {
    snake = [
      { x: 10, y: 10 },
      { x: 9,  y: 10 },
      { x: 8,  y: 10 }
    ];
    dir = DIR.RIGHT;
    nextDir = DIR.RIGHT;
    score = 0;
    scoreEl.textContent = '0';
    placeFood();
    state = 'idle';
    showMsg('Presiona <strong>Enter</strong> o <strong>Espacio</strong> para comenzar');
    draw();
  }

  function placeFood() {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * COLS),
        y: Math.floor(Math.random() * ROWS)
      };
    } while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function showMsg(html) {
    msgText.innerHTML = html;
  }

  function start() {
    if (state === 'running') return;
    if (state === 'dead') init();
    state = 'running';
    showMsg('');
    clearInterval(loopId);
    loopId = setInterval(tick, 130);
  }

  function tick() {
    dir = nextDir;
    const head = { x: snake[0].x, y: snake[0].y };

    if (dir === DIR.UP)    head.y -= 1;
    if (dir === DIR.DOWN)  head.y += 1;
    if (dir === DIR.LEFT)  head.x -= 1;
    if (dir === DIR.RIGHT) head.x += 1;

    // Wall collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
      return gameOver();
    }

    // Self collision
    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      return gameOver();
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = score;
      if (score > highscore) {
        highscore = score;
        highscoreEl.textContent = highscore;
      }
      placeFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function gameOver() {
    clearInterval(loopId);
    state = 'dead';
    draw();
    showMsg('&#128128; Game Over &mdash; Presiona <strong>Enter</strong> para reiniciar');
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid (subtle)
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(canvas.width, y * CELL); ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#ff4444';
    ctx.shadowColor = '#ff4444';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
      food.x * CELL + CELL / 2,
      food.y * CELL + CELL / 2,
      CELL / 2 - 2, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    snake.forEach((seg, i) => {
      const ratio = 1 - i / snake.length;
      ctx.fillStyle = i === 0
        ? '#4cff72'
        : `hsl(135, 80%, ${20 + ratio * 30}%)`;
      ctx.shadowColor = i === 0 ? '#4cff72' : 'transparent';
      ctx.shadowBlur = i === 0 ? 8 : 0;
      ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
    });
    ctx.shadowBlur = 0;

    // Eyes on head
    if (snake.length > 0) {
      drawEyes(snake[0]);
    }

    // Death overlay
    if (state === 'dead') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function drawEyes(head) {
    ctx.fillStyle = '#000';
    let e1, e2;
    const o = 4, r = 2.5;
    if (dir === DIR.RIGHT) { e1 = {x: head.x*CELL+CELL-5, y: head.y*CELL+o};    e2 = {x: head.x*CELL+CELL-5, y: head.y*CELL+CELL-o-2}; }
    else if (dir === DIR.LEFT)  { e1 = {x: head.x*CELL+4,       y: head.y*CELL+o};    e2 = {x: head.x*CELL+4,       y: head.y*CELL+CELL-o-2}; }
    else if (dir === DIR.UP)    { e1 = {x: head.x*CELL+o,       y: head.y*CELL+4};    e2 = {x: head.x*CELL+CELL-o-2, y: head.y*CELL+4}; }
    else                        { e1 = {x: head.x*CELL+o,       y: head.y*CELL+CELL-5}; e2 = {x: head.x*CELL+CELL-o-2, y: head.y*CELL+CELL-5}; }
    [e1, e2].forEach(e => {
      ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, Math.PI * 2); ctx.fill();
    });
  }

  // Keyboard
  document.addEventListener('keydown', function (e) {
    const keyMap = {
      ArrowUp: DIR.UP, ArrowDown: DIR.DOWN,
      ArrowLeft: DIR.LEFT, ArrowRight: DIR.RIGHT,
      w: DIR.UP, s: DIR.DOWN, a: DIR.LEFT, d: DIR.RIGHT,
      W: DIR.UP, S: DIR.DOWN, A: DIR.LEFT, D: DIR.RIGHT
    };
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      start();
      return;
    }
    if (keyMap[e.key]) {
      e.preventDefault();
      const desired = keyMap[e.key];
      if (desired !== OPPOSITE[dir]) nextDir = desired;
    }
  });

  // Touch buttons
  document.getElementById('btn-up').addEventListener('click',    () => changeDir(DIR.UP));
  document.getElementById('btn-down').addEventListener('click',  () => changeDir(DIR.DOWN));
  document.getElementById('btn-left').addEventListener('click',  () => changeDir(DIR.LEFT));
  document.getElementById('btn-right').addEventListener('click', () => changeDir(DIR.RIGHT));

  function changeDir(desired) {
    if (state === 'idle' || state === 'dead') { start(); return; }
    if (desired !== OPPOSITE[dir]) nextDir = desired;
  }

  // Swipe support
  let touchStartX = 0, touchStartY = 0;
  canvas.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  canvas.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) { start(); return; }
    if (Math.abs(dx) > Math.abs(dy)) {
      changeDir(dx > 0 ? DIR.RIGHT : DIR.LEFT);
    } else {
      changeDir(dy > 0 ? DIR.DOWN : DIR.UP);
    }
  }, { passive: true });

  init();
})();
