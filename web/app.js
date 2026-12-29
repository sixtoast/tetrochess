const COLS = 10, ROWS = 20, SIZE = 30;
const SHAPES = {
  I: [[1,1,1,1]],
  O: [[1,1],[1,1]],
  T: [[0,1,0],[1,1,1]],
  S: [[0,1,1],[1,1,0]],
  Z: [[1,1,0],[0,1,1]],
  J: [[1,0,0],[1,1,1]],
  L: [[0,0,1],[1,1,1]],
};
const COLORS = { I:'#22d3ee', O:'#facc15', T:'#c084fc', S:'#4ade80', Z:'#f87171', J:'#60a5fa', L:'#fb923c' };

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
let board, bag, current, hold, canHold, lines, pieces, startTime;

function refillBag() {
  const keys = Object.keys(SHAPES);
  for (let i = keys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  bag.push(...keys);
}

function spawn() {
  if (bag.length < 7) refillBag();
  const type = bag.shift();
  const matrix = SHAPES[type];
  current = { type, matrix, x: Math.floor((COLS - matrix[0].length) / 2), y: 0 };
  canHold = true;
  if (collides(current.matrix, current.x, current.y)) resetGame();
}

function collides(matrix, px, py) {
  for (let y = 0; y < matrix.length; y++) {
    for (let x = 0; x < matrix[y].length; x++) {
      if (!matrix[y][x]) continue;
      const nx = px + x, ny = py + y;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function rotate(matrix) {
  return matrix[0].map((_, i) => matrix.map(row => row[i]).reverse());
}

function lockPiece() {
  for (let y = 0; y < current.matrix.length; y++) {
    for (let x = 0; x < current.matrix[y].length; x++) {
      if (current.matrix[y][x] && current.y + y >= 0) {
        board[current.y + y][current.x + x] = current.type;
      }
    }
  }
  pieces += 1;
  let cleared = 0;
  board = board.filter(row => {
    if (row.every(Boolean)) { cleared += 1; return false; }
    return true;
  });
  while (board.length < ROWS) board.unshift(Array(COLS).fill(null));
  lines += cleared;
  spawn();
}

function hardDrop() {
  while (!collides(current.matrix, current.x, current.y + 1)) current.y += 1;
  lockPiece();
}

function swapHold() {
  if (!canHold) return;
  const prevHold = hold;
  hold = current.type;
  canHold = false;
  if (prevHold) {
    const matrix = SHAPES[prevHold];
    current = { type: prevHold, matrix, x: Math.floor((COLS - matrix[0].length) / 2), y: 0 };
  } else {
    spawn();
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const cell = board[y][x];
      if (cell) {
        ctx.fillStyle = COLORS[cell];
        ctx.fillRect(x * SIZE + 1, y * SIZE + 1, SIZE - 2, SIZE - 2);
      }
    }
  }
  if (current) {
    ctx.fillStyle = COLORS[current.type];
    for (let y = 0; y < current.matrix.length; y++) {
      for (let x = 0; x < current.matrix[y].length; x++) {
        if (current.matrix[y][x]) {
          ctx.fillRect((current.x + x) * SIZE + 1, (current.y + y) * SIZE + 1, SIZE - 2, SIZE - 2);
        }
      }
    }
  }
  const elapsed = Math.max((performance.now() - startTime) / 1000, 0.1);
  document.getElementById('hold').textContent = hold || '-';
  document.getElementById('lines').textContent = `${Math.min(lines, 40)} / 40`;
  document.getElementById('pieces').textContent = String(pieces);
  document.getElementById('pps').textContent = (pieces / elapsed).toFixed(2);
  document.getElementById('acc').textContent = '100%';
}

function resetGame() {
  board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  bag = [];
  hold = null;
  lines = 0;
  pieces = 0;
  startTime = performance.now();
  spawn();
}

document.addEventListener('keydown', (e) => {
  if (!current) return;
  if (e.key === 'ArrowLeft' && !collides(current.matrix, current.x - 1, current.y)) current.x -= 1;
  if (e.key === 'ArrowRight' && !collides(current.matrix, current.x + 1, current.y)) current.x += 1;
  if (e.key === 'ArrowDown' && !collides(current.matrix, current.x, current.y + 1)) current.y += 1;
  if (e.key === 'ArrowUp' || e.key === 'x') {
    const next = rotate(current.matrix);
    if (!collides(next, current.x, current.y)) current.matrix = next;
  }
  if (e.code === 'Space') { e.preventDefault(); hardDrop(); }
  if (e.key === 'c' || e.key === 'Shift') swapHold();
  render();
});

document.getElementById('restart').addEventListener('click', resetGame);
resetGame();
setInterval(() => {
  if (!collides(current.matrix, current.x, current.y + 1)) current.y += 1;
  else lockPiece();
  render();
}, 650);
