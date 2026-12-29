const COLS = 10;
const VISIBLE_ROWS = 20;
const BUFFER_ROWS = 4;
const TOTAL_ROWS = VISIBLE_ROWS + BUFFER_ROWS;
const CELL = 30;

const PIECES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
const COLORS = {
  I: '#22d3ee',
  O: '#facc15',
  T: '#c084fc',
  S: '#4ade80',
  Z: '#f87171',
  J: '#60a5fa',
  L: '#fb923c',
};

// Rotation matrices indexed by [type][rot 0..3]
const MATRICES = {
  I: [
    [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
    [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
    [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
  ],
  O: [
    [[1,1],[1,1]],
    [[1,1],[1,1]],
    [[1,1],[1,1]],
    [[1,1],[1,1]],
  ],
  T: [
    [[0,1,0],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,1],[0,1,0]],
    [[0,1,0],[1,1,0],[0,1,0]],
  ],
  S: [
    [[0,1,1],[1,1,0],[0,0,0]],
    [[0,1,0],[0,1,1],[0,0,1]],
    [[0,0,0],[0,1,1],[1,1,0]],
    [[1,0,0],[1,1,0],[0,1,0]],
  ],
  Z: [
    [[1,1,0],[0,1,1],[0,0,0]],
    [[0,0,1],[0,1,1],[0,1,0]],
    [[0,0,0],[1,1,0],[0,1,1]],
    [[0,1,0],[1,1,0],[1,0,0]],
  ],
  J: [
    [[1,0,0],[1,1,1],[0,0,0]],
    [[0,1,1],[0,1,0],[0,1,0]],
    [[0,0,0],[1,1,1],[0,0,1]],
    [[0,1,0],[0,1,0],[1,1,0]],
  ],
  L: [
    [[0,0,1],[1,1,1],[0,0,0]],
    [[0,1,0],[0,1,0],[0,1,1]],
    [[0,0,0],[1,1,1],[1,0,0]],
    [[1,1,0],[0,1,0],[0,1,0]],
  ],
};

// SRS wall kicks [from>to] -> [dx, dy] (y+ is down)
const SRS_JLSTZ = {
  '0>1': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '1>0': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
  '1>2': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
  '2>1': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '2>3': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
  '3>2': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
  '3>0': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '0>3': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
};

const SRS_I = {
  '0>1': [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
  '1>0': [[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
  '1>2': [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
  '2>1': [[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
  '2>3': [[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
  '3>2': [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
  '3>0': [[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
  '0>3': [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
};

// Preset puzzles (bottom rows in visible playfield)
const PUZZLES = [
  {
    title: 'T-Spin Double Slot',
    goal: 'Clear 2 lines with a T-Spin Double (TSD) using T.',
    queue: ['T', 'I', 'J', 'L'],
    rows: [
      'XXX...XXXX',
      'XX....XXXX',
      'XXX..XXXXX',
      'XXXXXXXX.X',
    ],
    targetLines: 2,
    requireTSpin: true,
  },
  {
    title: 'Tetris Clean-Up',
    goal: 'Drop an I piece into the open column for a 4-line Tetris.',
    queue: ['I', 'T', 'S', 'Z'],
    rows: [
      'XXXXXXXXX.',
      'XXXXXXXXX.',
      'XXXXXXXXX.',
      'XXXXXXXXX.',
    ],
    targetLines: 4,
    requireTSpin: false,
  },
  {
    title: 'Cheese Downstack 3L',
    goal: 'Clear at least 3 lines of garbage cleanly.',
    queue: ['I', 'L', 'J', 'T', 'S', 'Z', 'O'],
    rows: [
      'X.XXXXXXXX',
      '....XXXXXX',
      'XXXXXX.XXX',
      'XXX.XXXXXX',
      'XXXXXXXX.X',
      'XX.XXXXXXX',
    ],
    targetLines: 3,
    requireTSpin: false,
  },
];

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');

let mode = 'sprint';
let puzzleIndex = 0;
let board, bag, queue, hold, canHold, active;
let linesClearedTotal, piecesPlaced, b2b, combo, attackTotal;
let startTime, finished, finFaults, finPlacements;
let currentPieceInputs, lastActionRotate, lastKickIdx;
let handling = { das: 133, arr: 10, sdf: 20 };

// Input state
const keys = { left: false, right: false, down: false };
let dasTimer = 0;
let arrTimer = 0;
let dasDir = 0;
let gravityTimer = 0;
let lockTimer = 0;
let lockResets = 0;

function emptyBoard() {
  return Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(null));
}

function refillBag() {
  const copy = [...PIECES];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  queue.push(...copy);
}

function ensureQueue() {
  while (queue.length < 7) refillBag();
}

function buildCheeseBoard(garbageLines = 12) {
  const b = emptyBoard();
  for (let i = 0; i < garbageLines; i++) {
    const hole = Math.floor(Math.random() * COLS);
    const row = Array.from({ length: COLS }, (_, c) => (c === hole ? null : 'J'));
    b[TOTAL_ROWS - 1 - i] = row;
  }
  return b;
}

function buildPuzzleBoard(puzzle) {
  const b = emptyBoard();
  const startRow = TOTAL_ROWS - puzzle.rows.length;
  puzzle.rows.forEach((pattern, idx) => {
    for (let c = 0; c < COLS; c++) {
      b[startRow + idx][c] = pattern[c] === 'X' ? 'L' : null;
    }
  });
  return b;
}

function collides(type, rot, x, y) {
  const m = MATRICES[type][rot];
  for (let r = 0; r < m.length; r++) {
    for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      const nx = x + c;
      const ny = y + r;
      if (nx < 0 || nx >= COLS || ny >= TOTAL_ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function spawnPiece(forcedType = null) {
  ensureQueue();
  const type = forcedType || queue.shift();
  ensureQueue();
  const m = MATRICES[type][0];
  const x = Math.floor((COLS - m[0].length) / 2);
  const y = BUFFER_ROWS - 2;
  active = { type, rot: 0, x, y };
  canHold = true;
  currentPieceInputs = 0;
  lastActionRotate = false;
  lastKickIdx = 0;
  lockTimer = 0;
  lockResets = 0;
  if (collides(type, 0, x, y)) {
    finished = true;
    document.getElementById('status-badge').textContent = 'TOP OUT';
  }
}

function getGhostY() {
  if (!active) return 0;
  let gy = active.y;
  while (!collides(active.type, active.rot, active.x, gy + 1)) gy += 1;
  return gy;
}

function tryRotate(delta) {
  if (!active || finished) return;
  const from = active.rot;
  const to = (from + delta + 4) % 4;
  if (active.type === 'O') {
    active.rot = to;
    currentPieceInputs += 1;
    return;
  }
  const key = `${from}>${to}`;
  const kicks = active.type === 'I' ? (SRS_I[key] || [[0, 0]]) : (SRS_JLSTZ[key] || [[0, 0]]);
  for (let i = 0; i < kicks.length; i++) {
    const [dx, dy] = kicks[i];
    const nx = active.x + dx;
    const ny = active.y + dy;
    if (!collides(active.type, to, nx, ny)) {
      active.rot = to;
      active.x = nx;
      active.y = ny;
      lastActionRotate = true;
      lastKickIdx = i;
      currentPieceInputs += delta === 2 ? 2 : 1;
      if (lockResets < 15) {
        lockTimer = 0;
        lockResets += 1;
      }
      return;
    }
  }
}

function tryMove(dx) {
  if (!active || finished) return false;
  if (!collides(active.type, active.rot, active.x + dx, active.y)) {
    active.x += dx;
    lastActionRotate = false;
    currentPieceInputs += 1;
    if (lockResets < 15) {
      lockTimer = 0;
      lockResets += 1;
    }
    return true;
  }
  return false;
}

function detectTSpin(cleared) {
  if (active.type !== 'T' || !lastActionRotate) return { isTSpin: false, mini: false };
  const cx = active.x + 1;
  const cy = active.y + 1;
  const corners = [
    [cx - 1, cy - 1],
    [cx + 1, cy - 1],
    [cx - 1, cy + 1],
    [cx + 1, cy + 1],
  ];
  let filled = 0;
  for (const [x, y] of corners) {
    if (x < 0 || x >= COLS || y >= TOTAL_ROWS || (y >= 0 && board[y][x])) filled += 1;
  }
  if (filled < 3) return { isTSpin: false, mini: false };
  const mini = cleared === 1 && lastKickIdx < 4;
  return { isTSpin: true, mini };
}

function evaluateFinesseFault() {
  const rotCost = active.rot === 2 ? 2 : active.rot === 0 ? 0 : 1;
  const colDist = Math.abs(active.x - 3);
  const optimal = rotCost + Math.min(colDist, 4) + 1;
  const fault = currentPieceInputs > optimal + 2 ? 1 : 0;
  finPlacements += 1;
  finFaults += fault;
  document.getElementById('finesse-note').textContent =
    `Inputs: ${currentPieceInputs} (est. opt ~${optimal}) • Total faults: ${finFaults}`;
}

function lockAndClear() {
  const m = MATRICES[active.type][active.rot];
  for (let r = 0; r < m.length; r++) {
    for (let c = 0; c < m[r].length; c++) {
      if (!m[r][c]) continue;
      const ny = active.y + r;
      const nx = active.x + c;
      if (ny >= 0 && ny < TOTAL_ROWS && nx >= 0 && nx < COLS) {
        board[ny][nx] = active.type;
      }
    }
  }

  let cleared = 0;
  const kept = [];
  for (let r = 0; r < TOTAL_ROWS; r++) {
    if (board[r].every(Boolean)) cleared += 1;
    else kept.push(board[r]);
  }
  while (kept.length < TOTAL_ROWS) kept.unshift(Array(COLS).fill(null));
  board = kept;

  const tspin = detectTSpin(cleared);
  const difficult = cleared === 4 || tspin.isTSpin;
  let attack = 0;
  if (cleared > 0) {
    combo += 1;
    if (tspin.isTSpin) attack = tspin.mini ? cleared : cleared * 2;
    else if (cleared === 4) attack = 4;
    else if (cleared === 3) attack = 2;
    else if (cleared === 2) attack = 1;
    if (difficult && b2b > 0) attack += 1;
    b2b = difficult ? b2b + 1 : 0;
    attack += Math.floor(Math.log2(combo + 1));
  } else {
    combo = 0;
  }

  linesClearedTotal += cleared;
  piecesPlaced += 1;
  attackTotal += attack;
  evaluateFinesseFault();

  const label = tspin.isTSpin
    ? `T-Spin ${tspin.mini ? 'Mini ' : ''}${cleared}L (+${attack} atk)`
    : cleared > 0
      ? `${cleared}-Line Clear (+${attack} atk)`
      : `${active.type} locked`;
  document.getElementById('last-event').textContent = label;

  if (mode === 'sprint' && linesClearedTotal >= 40) {
    finished = true;
    document.getElementById('status-badge').textContent = 'SPRINT DONE';
  } else if (mode === 'cheese' && linesClearedTotal >= 12) {
    finished = true;
    document.getElementById('status-badge').textContent = 'CLEARED';
  } else if (mode === 'puzzle') {
    const p = PUZZLES[puzzleIndex];
    if (linesClearedTotal >= p.targetLines && (!p.requireTSpin || tspin.isTSpin)) {
      finished = true;
      document.getElementById('status-badge').textContent = 'SOLVED';
    }
  }

  if (!finished) spawnPiece();
}

function hardDrop() {
  if (!active || finished) return;
  while (!collides(active.type, active.rot, active.x, active.y + 1)) active.y += 1;
  currentPieceInputs += 1;
  lockAndClear();
}

function swapHold() {
  if (!active || !canHold || finished) return;
  const prev = hold;
  hold = active.type;
  canHold = false;
  if (prev) spawnPiece(prev);
  else spawnPiece();
}

function syncPuzzleUI() {
  const p = PUZZLES[puzzleIndex];
  document.getElementById('puzzle-title').textContent = p.title;
  document.getElementById('puzzle-progress').textContent = `${puzzleIndex + 1} / ${PUZZLES.length}`;
  document.getElementById('puzzle-desc').textContent = p.goal;
}

function resetRun() {
  mode = document.getElementById('mode-select').value;
  handling.das = Math.max(0, Number(document.getElementById('das-input').value) || 133);
  handling.arr = Math.max(0, Number(document.getElementById('arr-input').value) || 10);
  handling.sdf = Math.max(1, Number(document.getElementById('sdf-input').value) || 20);

  queue = [];
  hold = null;
  canHold = true;
  linesClearedTotal = 0;
  piecesPlaced = 0;
  b2b = 0;
  combo = 0;
  attackTotal = 0;
  finFaults = 0;
  finPlacements = 0;
  finished = false;
  startTime = performance.now();
  gravityTimer = 0;
  lockTimer = 0;
  document.getElementById('status-badge').textContent = 'ACTIVE';

  if (mode === 'cheese') {
    board = buildCheeseBoard(12);
    refillBag();
  } else if (mode === 'puzzle') {
    const p = PUZZLES[puzzleIndex];
    board = buildPuzzleBoard(p);
    queue = [...p.queue];
    refillBag();
  } else {
    board = emptyBoard();
    refillBag();
  }
  syncPuzzleUI();
  spawnPiece();
}

function drawCell(x, y, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  for (let r = 0; r < VISIBLE_ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.strokeRect(c * CELL, r * CELL, CELL, CELL);
      const cell = board[r + BUFFER_ROWS][c];
      if (cell) drawCell(c, r, COLORS[cell], 1);
    }
  }

  if (active && !finished) {
    const ghostY = getGhostY();
    const m = MATRICES[active.type][active.rot];
    for (let r = 0; r < m.length; r++) {
      for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const gy = ghostY + r - BUFFER_ROWS;
        if (gy >= 0) drawCell(active.x + c, gy, COLORS[active.type], 0.22);
        const ay = active.y + r - BUFFER_ROWS;
        if (ay >= 0) drawCell(active.x + c, ay, COLORS[active.type], 1);
      }
    }
  }

  const elapsed = finished ? elapsedFinal : Math.max((performance.now() - startTime) / 1000, 0.01);
  document.getElementById('hold-piece').textContent = hold || '-';
  document.getElementById('next-queue').textContent = queue.slice(0, 4).join(' ');
  document.getElementById('timer-display').textContent = `${elapsed.toFixed(2)}s`;
  document.getElementById('stat-lines').textContent =
    mode === 'sprint' ? `${linesClearedTotal}/40` : String(linesClearedTotal);
  document.getElementById('stat-pps').textContent = (piecesPlaced / elapsed).toFixed(2);
  const finPct = finPlacements
    ? Math.max(0, Math.round(((finPlacements - finFaults) / finPlacements) * 100))
    : 100;
  document.getElementById('stat-finesse').textContent = `${finPct}%`;
  document.getElementById('stat-b2b').textContent = `${b2b} / ${combo}`;
}

let elapsedFinal = 0;
let lastFrame = performance.now();

function tick(now) {
  const dt = Math.min(now - lastFrame, 100);
  lastFrame = now;

  if (!finished && active) {
    elapsedFinal = (now - startTime) / 1000;

    // DAS / ARR horizontal handling
    const dir = keys.left && !keys.right ? -1 : keys.right && !keys.left ? 1 : 0;
    if (dir !== 0) {
      if (dir !== dasDir) {
        dasDir = dir;
        dasTimer = 0;
        arrTimer = 0;
        tryMove(dir);
      } else {
        dasTimer += dt;
        if (dasTimer >= handling.das) {
          if (handling.arr === 0) {
            while (tryMove(dir)) { /* teleport to wall */ }
          } else {
            arrTimer += dt;
            while (arrTimer >= handling.arr) {
              arrTimer -= handling.arr;
              if (!tryMove(dir)) break;
            }
          }
        }
      }
    } else {
      dasDir = 0;
      dasTimer = 0;
      arrTimer = 0;
    }

    // Gravity / Soft Drop
    const baseGravityMs = mode === 'puzzle' ? 1200 : 750;
    const stepMs = keys.down ? Math.max(16, baseGravityMs / handling.sdf) : baseGravityMs;
    gravityTimer += dt;
    while (gravityTimer >= stepMs) {
      gravityTimer -= stepMs;
      if (!collides(active.type, active.rot, active.x, active.y + 1)) {
        active.y += 1;
      } else {
        break;
      }
    }

    // Lock delay
    if (collides(active.type, active.rot, active.x, active.y + 1)) {
      lockTimer += dt;
      if (lockTimer >= 500) lockAndClear();
    } else {
      lockTimer = 0;
    }
  }

  render();
  requestAnimationFrame(tick);
}

document.addEventListener('keydown', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'ArrowLeft') keys.left = true;
  if (e.code === 'ArrowRight') keys.right = true;
  if (e.code === 'ArrowDown') keys.down = true;
  if (e.repeat) return;
  if (e.code === 'ArrowUp' || e.code === 'KeyX') tryRotate(1);
  if (e.code === 'KeyZ') tryRotate(-1);
  if (e.code === 'KeyA') tryRotate(2);
  if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') swapHold();
  if (e.code === 'Space') hardDrop();
  if (e.code === 'KeyR') resetRun();
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft') keys.left = false;
  if (e.code === 'ArrowRight') keys.right = false;
  if (e.code === 'ArrowDown') keys.down = false;
});

document.querySelectorAll('.touch-pad button').forEach((btn) => {
  const act = btn.dataset.act;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (act === 'left') { keys.left = true; tryMove(-1); }
    if (act === 'right') { keys.right = true; tryMove(1); }
    if (act === 'sd') keys.down = true;
    if (act === 'cw') tryRotate(1);
    if (act === 'ccw') tryRotate(-1);
    if (act === 'rot180') tryRotate(2);
    if (act === 'hold') swapHold();
    if (act === 'hd') hardDrop();
  });
  const clear = () => {
    if (act === 'left') keys.left = false;
    if (act === 'right') keys.right = false;
    if (act === 'sd') keys.down = false;
  };
  btn.addEventListener('pointerup', clear);
  btn.addEventListener('pointercancel', clear);
  btn.addEventListener('pointerleave', clear);
});

document.getElementById('restart-btn').addEventListener('click', resetRun);
document.getElementById('mode-select').addEventListener('change', resetRun);
document.getElementById('reset-puzzle').addEventListener('click', resetRun);
document.getElementById('prev-puzzle').addEventListener('click', () => {
  puzzleIndex = (puzzleIndex - 1 + PUZZLES.length) % PUZZLES.length;
  document.getElementById('mode-select').value = 'puzzle';
  resetRun();
});
document.getElementById('next-puzzle').addEventListener('click', () => {
  puzzleIndex = (puzzleIndex + 1) % PUZZLES.length;
  document.getElementById('mode-select').value = 'puzzle';
  resetRun();
});

resetRun();
requestAnimationFrame(tick);
