const COLS = 10, ROWS = 20, TOTAL_ROWS = 24, SIZE = 30;
const PIECE_ORDER = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
const COLORS = { I:'#22d3ee', O:'#facc15', T:'#c084fc', S:'#4ade80', Z:'#f87171', J:'#60a5fa', L:'#fb923c' };
const STORAGE_KEY = 'tetrochess.savedReplays.v1';
const PB_STORAGE_KEY = 'tetrochess.personalBests.v1';
const MAX_SAVED_REPLAYS = 12;

const MATRICES = {
  I: [
    [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
    [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
    [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]],
  ],
  O: [
    [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,1,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
  ],
  T: [
    [[0,1,0,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,0,0],[0,1,1,0],[0,1,0,0],[0,0,0,0]],
    [[0,0,0,0],[1,1,1,0],[0,1,0,0],[0,0,0,0]],
    [[0,1,0,0],[1,1,0,0],[0,1,0,0],[0,0,0,0]],
  ],
  S: [
    [[0,1,1,0],[1,1,0,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,0,0],[0,1,1,0],[0,0,1,0],[0,0,0,0]],
    [[0,0,0,0],[0,1,1,0],[1,1,0,0],[0,0,0,0]],
    [[1,0,0,0],[1,1,0,0],[0,1,0,0],[0,0,0,0]],
  ],
  Z: [
    [[1,1,0,0],[0,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,0,1,0],[0,1,1,0],[0,1,0,0],[0,0,0,0]],
    [[0,0,0,0],[1,1,0,0],[0,1,1,0],[0,0,0,0]],
    [[0,1,0,0],[1,1,0,0],[1,0,0,0],[0,0,0,0]],
  ],
  J: [
    [[1,0,0,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,1,0],[0,1,0,0],[0,1,0,0],[0,0,0,0]],
    [[0,0,0,0],[1,1,1,0],[0,0,1,0],[0,0,0,0]],
    [[0,1,0,0],[1,1,0,0],[0,1,0,0],[0,0,0,0]],
  ],
  L: [
    [[0,0,1,0],[1,1,1,0],[0,0,0,0],[0,0,0,0]],
    [[0,1,0,0],[0,1,0,0],[0,1,1,0],[0,0,0,0]],
    [[0,0,0,0],[1,1,1,0],[1,0,0,0],[0,0,0,0]],
    [[1,1,0,0],[0,1,0,0],[0,1,0,0],[0,0,0,0]],
  ],
};

const KICKS_JLSTZ = {
  '0>1': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '1>0': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
  '1>2': [[0,0],[1,0],[1,1],[0,-2],[1,-2]],
  '2>1': [[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
  '2>3': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
  '3>2': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
  '3>0': [[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
  '0>3': [[0,0],[1,0],[1,-1],[0,2],[1,2]],
};

const KICKS_I = {
  '0>1': [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
  '1>0': [[0,0],[2,0],[-1,0],[-2,1],[1,-2]],
  '1>2': [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
  '2>1': [[0,0],[1,0],[-2,0],[1,-2],[-2,1]],
  '2>3': [[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
  '3>2': [[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
  '3>0': [[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
  '0>3': [[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
};

const PRESETS = {
  sprint: { tag: 'SPRINT 40L', goal: 40, desc: 'Clear 40 lines fast with clean SRS stacking and low finesse faults.', board: null },
  cheese: { tag: 'CHEESE 12L', goal: 12, desc: 'Downstack through 8 lines of randomized cheese garbage.', garbage: 8 },
  tki: { tag: 'TKI OPENER', goal: 2, desc: 'Practice TKI/C-Spin opener setup: build a T-slot on the left/right for a T-Spin Double.', preset: 'tki' },
  dt: { tag: 'DT CANNON', goal: 4, desc: 'Practice DT Cannon structure: TSD overhang ready for a B2B TST follow-up.', preset: 'dt' },
};

class BrowserReplayRecorder {
  constructor() {
    this.reset();
  }
  reset() {
    this.records = [];
    this.startMs = performance.now();
  }
  record(entry) {
    this.records.push({
      ...entry,
      index: this.records.length,
      timestampMs: Math.round(performance.now() - this.startMs),
    });
  }
  findBlunders(records = this.records) {
    return records.filter((p) => p.finesseFault || (p.tSpin && p.linesCleared === 0));
  }
  toJSON(mode) {
    return {
      version: 1,
      mode,
      startedAt: new Date().toISOString(),
      durationMs: this.records.at(-1)?.timestampMs ?? 0,
      placements: [...this.records],
    };
  }
}

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const replay = new BrowserReplayRecorder();

let board, bag, current, hold, canHold, lines, pieces, combo, b2b, startTime, bannerText, runCompleted, pbRecordedForRun;
let placementKeys, finesseFaults, lastActionRotate, lastKickIdx;
let keysHeld = { left: false, right: false, down: false };
let dasTimer = { left: null, right: null };
let arrTimer = { left: null, right: null };
let gravityAccum = 0, lastFrame = performance.now();

// Two-click PB reset confirmation state
let pendingPbResetMode = null;
let pbResetTimeout = null;

// Replay playback state
let playbackSession = null;
let playbackIndex = 0;
let playbackPlaying = false;
let playbackTimer = null;

function clearPendingPbReset() {
  pendingPbResetMode = null;
  clearTimeout(pbResetTimeout);
  pbResetTimeout = null;
  const btn = document.getElementById('reset-pb');
  if (btn) {
    btn.textContent = 'Reset Mode PB';
    btn.classList.remove('confirm-armed');
  }
}

function readPersonalBests() {
  try {
    const raw = localStorage.getItem(PB_STORAGE_KEY);
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writePersonalBests(data) {
  try {
    localStorage.setItem(PB_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function resetActiveModePersonalBest() {
  const mode = document.getElementById('mode').value;
  const all = readPersonalBests();
  if (!(mode in all)) {
    clearPendingPbReset();
    bannerText = `No saved personal best for ${PRESETS[mode].tag}.`;
    updateHud();
    return;
  }

  if (pendingPbResetMode !== mode) {
    clearPendingPbReset();
    pendingPbResetMode = mode;
    const btn = document.getElementById('reset-pb');
    if (btn) {
      btn.textContent = `Confirm Reset ${PRESETS[mode].tag}?`;
      btn.classList.add('confirm-armed');
    }
    bannerText = `Click Reset Mode PB again within 4s to clear ${PRESETS[mode].tag} PB.`;
    pbResetTimeout = setTimeout(() => {
      clearPendingPbReset();
      updateHud();
    }, 4000);
    updateHud();
    return;
  }

  clearPendingPbReset();
  delete all[mode];
  writePersonalBests(all);
  pbRecordedForRun = false;
  renderPersonalBests();
  bannerText = `Reset personal bests for ${PRESETS[mode].tag}.`;
  updateHud();
}

function getCurrentMetrics() {
  const elapsed = Math.max((performance.now() - startTime) / 1000, 0.1);
  const pps = Number((pieces / elapsed).toFixed(2));
  const finPct = Math.max(0, Math.min(100, ((Math.max(pieces, 1) - finesseFaults) / Math.max(pieces, 1)) * 100));
  const acc = Math.round(Math.max(0, Math.min(100, finPct * 0.75 + (b2b ? 15 : 5))));
  return { pps, finPct, acc };
}

function recordPersonalBestForRun(force = false) {
  if (isPlaybackActive() || pieces === 0) return;
  if (pbRecordedForRun && !force) return;
  const mode = document.getElementById('mode').value;
  const { pps, acc } = getCurrentMetrics();
  const all = readPersonalBests();
  const prev = all[mode] || { pps: 0, lines: 0, accuracy: 0 };
  const improved = pps > prev.pps || lines > prev.lines || acc > prev.accuracy;

  all[mode] = {
    pps: Math.max(prev.pps || 0, pps),
    lines: Math.max(prev.lines || 0, lines),
    accuracy: Math.max(prev.accuracy || 0, acc),
    updatedAt: new Date().toISOString(),
  };
  writePersonalBests(all);
  pbRecordedForRun = true;
  renderPersonalBests();
  return improved;
}

function renderPersonalBests() {
  const mode = document.getElementById('mode').value;
  const cfg = PRESETS[mode];
  const pb = readPersonalBests()[mode] || { pps: 0, lines: 0, accuracy: 0 };
  document.getElementById('pb-mode-label').textContent = cfg.tag;
  document.getElementById('pb-pps').textContent = Number(pb.pps || 0).toFixed(2);
  document.getElementById('pb-lines').textContent = String(pb.lines || 0);
  document.getElementById('pb-acc').textContent = String(pb.accuracy || 0);
}

function readSavedReplays() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedReplays(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_SAVED_REPLAYS)));
    return true;
  } catch {
    return false;
  }
}

function renderSavedReplaysList() {
  const entries = readSavedReplays();
  const listEl = document.getElementById('saved-replay-list');
  document.getElementById('saved-count').textContent = String(entries.length);
  listEl.innerHTML = '';

  if (entries.length === 0) {
    const li = document.createElement('li');
    li.className = 'library-item';
    li.innerHTML = '<span class="muted">No saved replays yet.</span>';
    listEl.appendChild(li);
    return;
  }

  for (const entry of entries) {
    const li = document.createElement('li');
    li.className = 'library-item';
    const meta = document.createElement('span');
    const count = entry.session?.placements?.length ?? 0;
    meta.textContent = `${entry.mode} · ${count}p · ${entry.blunders ?? 0}b`;
    meta.title = entry.savedAt || entry.id;

    const actions = document.createElement('div');
    actions.className = 'library-actions';

    const loadBtn = document.createElement('button');
    loadBtn.textContent = 'Load';
    loadBtn.addEventListener('click', () => loadReplaySession(entry.session, `Loaded saved ${entry.mode} replay.`));

    const delBtn = document.createElement('button');
    delBtn.className = 'secondary';
    delBtn.textContent = '×';
    delBtn.title = 'Delete saved replay';
    delBtn.addEventListener('click', () => {
      const next = readSavedReplays().filter((item) => item.id !== entry.id);
      writeSavedReplays(next);
      renderSavedReplaysList();
      bannerText = 'Deleted saved replay.';
      updateHud();
    });

    actions.appendChild(loadBtn);
    actions.appendChild(delBtn);
    li.appendChild(meta);
    li.appendChild(actions);
    listEl.appendChild(li);
  }
}

function saveCurrentReplayLocal() {
  const session = isPlaybackActive()
    ? playbackSession
    : replay.toJSON(document.getElementById('mode').value);

  if (!Array.isArray(session.placements) || session.placements.length === 0) {
    bannerText = 'Place at least one piece before saving a replay.';
    updateHud();
    return;
  }

  const mode = session.mode || document.getElementById('mode').value;
  const blunders = replay.findBlunders(session.placements).length;
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode,
    savedAt: new Date().toLocaleTimeString(),
    blunders,
    session,
  };

  const existing = readSavedReplays();
  const ok = writeSavedReplays([entry, ...existing]);
  renderSavedReplaysList();
  bannerText = ok ? `Saved ${mode} replay to localStorage.` : 'Storage full — could not save replay.';
  updateHud();
}

function loadReplaySession(parsed, message = 'Replay loaded.') {
  if (!parsed || !Array.isArray(parsed.placements)) {
    bannerText = 'Invalid replay JSON: missing placements array.';
    updateHud();
    return;
  }
  stopPlaybackTimer();
  clearTimers();
  runCompleted = true;
  playbackSession = parsed;
  if (parsed.mode && PRESETS[parsed.mode]) {
    document.getElementById('mode').value = parsed.mode;
  }
  clearPendingPbReset();
  renderPersonalBests();
  renderPlaybackStep(0);
  bannerText = message;
  updateHud();
}

function isPlaybackActive() {
  return Boolean(playbackSession && Array.isArray(playbackSession.placements));
}

function stopPlaybackTimer() {
  clearInterval(playbackTimer);
  playbackTimer = null;
  playbackPlaying = false;
  document.getElementById('pb-play').textContent = 'Play';
}

function buildBoardAtPlacement(session, targetIndex) {
  const simBoard = Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(null));
  const placements = session.placements || [];
  const clamped = Math.max(0, Math.min(placements.length, targetIndex));
  let simLines = 0;
  let simPieces = 0;
  let simFaults = 0;

  for (let i = 0; i < clamped; i++) {
    const p = placements[i];
    const type = COLORS[p.piece] ? p.piece : 'T';
    const rot = ((Number(p.rot) % 4) + 4) % 4;
    const m = MATRICES[type][rot];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (m[r][c]) {
          const ny = Number(p.y) + r;
          const nx = Number(p.x) + c;
          if (ny >= 0 && ny < TOTAL_ROWS && nx >= 0 && nx < COLS) {
            simBoard[ny][nx] = type;
          }
        }
      }
    }
    let cleared = 0;
    for (let r = TOTAL_ROWS - 1; r >= 0; r--) {
      if (simBoard[r].every(Boolean)) {
        simBoard.splice(r, 1);
        simBoard.unshift(Array(COLS).fill(null));
        cleared += 1;
        r += 1;
      }
    }
    simLines += cleared;
    simPieces += 1;
    if (p.finesseFault) simFaults += 1;
  }

  return { simBoard, simLines, simPieces, simFaults, lastPlacement: placements[clamped - 1] || null };
}

function renderPlaybackStep(index) {
  if (!isPlaybackActive()) return;
  const placements = playbackSession.placements;
  playbackIndex = Math.max(0, Math.min(placements.length, index));
  const { simBoard, simLines, simPieces, simFaults, lastPlacement } = buildBoardAtPlacement(playbackSession, playbackIndex);
  board = simBoard;
  current = null;
  lines = simLines;
  pieces = simPieces;
  finesseFaults = simFaults;

  const blunders = replay.findBlunders(placements);
  document.getElementById('playback-pos').textContent = `${playbackIndex} / ${placements.length}`;
  document.getElementById('blunder-count').textContent = String(blunders.length);
  document.getElementById('review-summary').textContent = `Playback (${playbackSession.mode || 'replay'}): step ${playbackIndex} of ${placements.length}.`;

  const listEl = document.getElementById('blunder-list');
  listEl.innerHTML = '';
  if (blunders.length === 0) {
    const li = document.createElement('li');
    li.className = 'clean';
    li.textContent = 'No finesse faults or wasted T-spins in replay.';
    listEl.appendChild(li);
  } else {
    for (const b of blunders.slice().reverse()) {
      const li = document.createElement('li');
      const reasons = [];
      if (b.finesseFault) reasons.push('finesse fault');
      if (b.tSpin && b.linesCleared === 0) reasons.push('wasted T-spin');
      li.textContent = `#${b.index + 1} ${b.piece} @ (${b.x},${b.y}) — ${reasons.join(', ')}`;
      li.addEventListener('click', () => {
        stopPlaybackTimer();
        renderPlaybackStep(b.index + 1);
      });
      listEl.appendChild(li);
    }
  }

  bannerText = lastPlacement
    ? `Replay #${lastPlacement.index + 1}: ${lastPlacement.piece} @ (${lastPlacement.x},${lastPlacement.y}) rot ${lastPlacement.rot}`
    : 'Replay start (step 0)';
  render();
  updateHud();
}

function togglePlaybackPlay() {
  if (!isPlaybackActive()) return;
  if (playbackPlaying) {
    stopPlaybackTimer();
    return;
  }
  if (playbackIndex >= playbackSession.placements.length) {
    renderPlaybackStep(0);
  }
  playbackPlaying = true;
  document.getElementById('pb-play').textContent = 'Pause';
  playbackTimer = setInterval(() => {
    if (playbackIndex >= playbackSession.placements.length) {
      stopPlaybackTimer();
      return;
    }
    renderPlaybackStep(playbackIndex + 1);
  }, 350);
}

function exitPlayback() {
  stopPlaybackTimer();
  playbackSession = null;
  playbackIndex = 0;
  document.getElementById('playback-pos').textContent = '0 / 0';
  resetGame();
}

function importReplayFromFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      loadReplaySession(parsed, 'Imported replay JSON.');
    } catch {
      bannerText = 'Failed to parse replay JSON.';
      updateHud();
    }
  };
  reader.readAsText(file);
}

function getHandling() {
  return {
    das: Math.max(0, Number(document.getElementById('das').value) || 133),
    arr: Math.max(0, Number(document.getElementById('arr').value) || 10),
    sdf: Math.max(1, Number(document.getElementById('sdf').value) || 20),
  };
}

function refillBag() {
  const copy = [...PIECE_ORDER];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  bag.push(...copy);
}

function collides(type, rot, px, py) {
  const m = MATRICES[type][rot];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!m[r][c]) continue;
      const nx = px + c, ny = py + r;
      if (nx < 0 || nx >= COLS || ny >= TOTAL_ROWS) return true;
      if (ny >= 0 && board[ny][nx]) return true;
    }
  }
  return false;
}

function spawnPiece(forcedType = null) {
  if (bag.length < 7) refillBag();
  const type = forcedType || bag.shift();
  const x = 3, y = 1;
  current = { type, rot: 0, x, y };
  canHold = true;
  placementKeys = 0;
  lastActionRotate = false;
  lastKickIdx = -1;
  if (collides(type, 0, x, y)) {
    recordPersonalBestForRun();
    bannerText = 'Top-out! Reviewing run...';
    renderBlunderReview(true);
    resetGame();
  }
}

function moveHorizontal(dir) {
  if (!current || runCompleted || isPlaybackActive()) return false;
  if (!collides(current.type, current.rot, current.x + dir, current.y)) {
    current.x += dir;
    placementKeys += 1;
    lastActionRotate = false;
    return true;
  }
  return false;
}

function rotatePiece(delta) {
  if (!current || runCompleted || isPlaybackActive()) return;
  const from = current.rot;
  const to = (from + delta + 4) % 4;
  const key = `${from}>${to}`;
  const table = current.type === 'I' ? KICKS_I : KICKS_JLSTZ;
  const kicks = table[key] || [[0, 0]];
  for (let i = 0; i < kicks.length; i++) {
    const [dx, dy] = kicks[i];
    if (!collides(current.type, to, current.x + dx, current.y + dy)) {
      current.rot = to;
      current.x += dx;
      current.y += dy;
      placementKeys += 1;
      lastActionRotate = true;
      lastKickIdx = i;
      return;
    }
  }
}

function isTSpin(type, x, y) {
  if (type !== 'T' || !lastActionRotate) return false;
  const corners = [[0, 0], [2, 0], [0, 2], [2, 2]];
  let filled = 0;
  for (const [dc, dr] of corners) {
    const nx = x + dc, ny = y + dr;
    if (nx < 0 || nx >= COLS || ny >= TOTAL_ROWS || (ny >= 0 && board[ny][nx])) filled += 1;
  }
  return filled >= 3;
}

function ghostY() {
  let gy = current.y;
  while (!collides(current.type, current.rot, current.x, gy + 1)) gy += 1;
  return gy;
}

function renderBlunderReview(finalized = false) {
  if (isPlaybackActive()) return;
  const blunders = replay.findBlunders();
  const mode = document.getElementById('mode').value;
  const goal = PRESETS[mode].goal;
  const countEl = document.getElementById('blunder-count');
  const summaryEl = document.getElementById('review-summary');
  const listEl = document.getElementById('blunder-list');

  countEl.textContent = String(blunders.length);
  const status = finalized ? 'Run complete' : lines >= goal ? 'Goal reached' : 'Live snapshot';
  summaryEl.textContent = `${status}: ${replay.records.length} placements, ${blunders.length} flagged.`;

  listEl.innerHTML = '';
  if (blunders.length === 0) {
    const li = document.createElement('li');
    li.className = 'clean';
    li.textContent = 'No finesse faults or wasted T-spins detected.';
    listEl.appendChild(li);
    return;
  }

  for (const b of blunders.slice(-12).reverse()) {
    const li = document.createElement('li');
    const reasons = [];
    if (b.finesseFault) reasons.push('finesse fault');
    if (b.tSpin && b.linesCleared === 0) reasons.push('wasted T-spin');
    li.textContent = `#${b.index + 1} ${b.piece} @ (${b.x},${b.y}) — ${reasons.join(', ')}`;
    listEl.appendChild(li);
  }
}

function lockPiece() {
  const m = MATRICES[current.type][current.rot];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (m[r][c] && current.y + r >= 0) {
        board[current.y + r][current.x + c] = current.type;
      }
    }
  }

  const baseline = Math.abs(current.x - 3) + (current.rot === 2 ? 2 : current.rot ? 1 : 0) + 1;
  const finesseFault = placementKeys > baseline + 2;
  if (finesseFault) finesseFaults += 1;

  const tSpin = isTSpin(current.type, current.x, current.y);
  let cleared = 0;
  board = board.filter(row => {
    if (row.every(Boolean)) { cleared += 1; return false; }
    return true;
  });
  while (board.length < TOTAL_ROWS) board.unshift(Array(COLS).fill(null));

  replay.record({
    piece: current.type,
    x: current.x,
    y: current.y,
    rot: current.rot,
    linesCleared: cleared,
    tSpin,
    finesseFault,
  });

  pieces += 1;
  lines += cleared;
  if (cleared > 0) {
    combo += 1;
    const difficult = cleared === 4 || tSpin;
    const label = tSpin ? `T-SPIN ${['', 'SINGLE', 'DOUBLE', 'TRIPLE'][cleared] || ''}` : cleared === 4 ? 'TETRIS' : `${cleared} LINE`;
    bannerText = `${b2b && difficult ? 'B2B ' : ''}${label} (${combo}x combo)`;
    b2b = difficult ? 1 : 0;
  } else {
    combo = 0;
  }

  const mode = document.getElementById('mode').value;
  if (lines >= PRESETS[mode].goal) {
    runCompleted = true;
    const improved = recordPersonalBestForRun();
    bannerText = improved ? 'Goal cleared! New personal best saved.' : 'Goal cleared! Post-run blunder review ready.';
    renderBlunderReview(true);
    return;
  }

  spawnPiece();
}

function hardDrop() {
  if (!current || runCompleted || isPlaybackActive()) return;
  current.y = ghostY();
  placementKeys += 1;
  lockPiece();
}

function swapHold() {
  if (!current || !canHold || runCompleted || isPlaybackActive()) return;
  const prev = hold;
  hold = current.type;
  canHold = false;
  placementKeys += 1;
  if (prev) {
    current = { type: prev, rot: 0, x: 3, y: 1 };
  } else {
    spawnPiece();
  }
}

function applyPreset(mode) {
  const cfg = PRESETS[mode];
  if (cfg.garbage) {
    for (let r = TOTAL_ROWS - cfg.garbage; r < TOTAL_ROWS; r++) {
      const hole = Math.floor(Math.random() * COLS);
      board[r] = Array.from({ length: COLS }, (_, c) => (c === hole ? null : 'J'));
    }
  } else if (cfg.preset === 'tki') {
    const base = ['L','L','L','S','S','Z','Z','J','J','J'];
    for (let i = 0; i < 3; i++) {
      const row = [...base];
      row[3] = null; row[4] = null;
      board[TOTAL_ROWS - 1 - i] = row;
    }
  } else if (cfg.preset === 'dt') {
    for (let i = 0; i < 2; i++) {
      const row = Array(COLS).fill('I');
      row[3] = null; row[4] = null; row[5] = null;
      board[TOTAL_ROWS - 1 - i] = row;
    }
  }
}

function resetGame() {
  clearPendingPbReset();
  stopPlaybackTimer();
  playbackSession = null;
  playbackIndex = 0;
  document.getElementById('playback-pos').textContent = '0 / 0';
  clearTimers();
  replay.reset();
  board = Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(null));
  bag = [];
  refillBag();
  refillBag();
  hold = null;
  lines = 0;
  pieces = 0;
  combo = 0;
  b2b = 0;
  finesseFaults = 0;
  runCompleted = false;
  pbRecordedForRun = false;
  bannerText = 'Drill started';
  startTime = performance.now();
  const mode = document.getElementById('mode').value;
  applyPreset(mode);
  spawnPiece();
  renderPersonalBests();
  renderBlunderReview(false);
  updateHud();
}

function clearTimers() {
  for (const dir of ['left', 'right']) {
    clearTimeout(dasTimer[dir]);
    clearInterval(arrTimer[dir]);
    dasTimer[dir] = null;
    arrTimer[dir] = null;
  }
}

function startDas(dir) {
  const name = dir === -1 ? 'left' : 'right';
  if (keysHeld[name] || runCompleted || isPlaybackActive()) return;
  keysHeld[name] = true;
  moveHorizontal(dir);
  const { das, arr } = getHandling();
  dasTimer[name] = setTimeout(() => {
    if (arr === 0) {
      while (moveHorizontal(dir)) {}
      arrTimer[name] = setInterval(() => { while (moveHorizontal(dir)) {} }, 16);
    } else {
      arrTimer[name] = setInterval(() => moveHorizontal(dir), arr);
    }
  }, das);
}

function stopDas(dir) {
  const name = dir === -1 ? 'left' : 'right';
  keysHeld[name] = false;
  clearTimeout(dasTimer[name]);
  clearInterval(arrTimer[name]);
}

function drawMatrix(matrix, ox, oy, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!matrix[r][c]) continue;
      const vy = oy + r - (TOTAL_ROWS - ROWS);
      if (vy < 0) continue;
      ctx.fillRect((ox + c) * SIZE + 1, vy * SIZE + 1, SIZE - 2, SIZE - 2);
    }
  }
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let r = TOTAL_ROWS - ROWS; r < TOTAL_ROWS; r++) {
    const vy = r - (TOTAL_ROWS - ROWS);
    for (let c = 0; c < COLS; c++) {
      const cell = board[r][c];
      if (cell) {
        ctx.fillStyle = COLORS[cell];
        ctx.fillRect(c * SIZE + 1, vy * SIZE + 1, SIZE - 2, SIZE - 2);
      }
    }
  }
  if (current) {
    drawMatrix(MATRICES[current.type][current.rot], current.x, ghostY(), COLORS[current.type], 0.22);
    drawMatrix(MATRICES[current.type][current.rot], current.x, current.y, COLORS[current.type], 1);
  }
}

function updateHud() {
  const mode = document.getElementById('mode').value;
  const cfg = PRESETS[mode];
  const { pps, finPct, acc } = getCurrentMetrics();

  document.getElementById('hold').textContent = hold || '-';
  document.getElementById('queue').textContent = bag ? bag.slice(0, 3).join(' ') : '-';
  document.getElementById('goal').textContent = `${cfg.goal} Lines`;
  document.getElementById('lines').textContent = String(lines);
  document.getElementById('pieces').textContent = String(pieces);
  document.getElementById('pps').textContent = isPlaybackActive() ? 'REPLAY' : pps.toFixed(2);
  document.getElementById('b2b').textContent = `${b2b} / ${combo}`;
  document.getElementById('finesse').textContent = `${finPct.toFixed(1)}%`;
  document.getElementById('acc').textContent = String(acc);
  document.getElementById('drill-tag').textContent = isPlaybackActive() ? 'REPLAY LAB' : cfg.tag;
  document.getElementById('drill-desc').textContent = cfg.desc;
  document.getElementById('banner').textContent = bannerText;
}

function exportReplayJson() {
  const session = isPlaybackActive()
    ? playbackSession
    : replay.toJSON(document.getElementById('mode').value);
  const mode = session.mode || document.getElementById('mode').value;
  const payload = JSON.stringify(session, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tetrochess-${mode}-replay.json`;
  a.click();
  URL.revokeObjectURL(url);
  bannerText = 'Replay JSON exported.';
  updateHud();
}

function loop(now) {
  const dt = now - lastFrame;
  lastFrame = now;
  const { sdf } = getHandling();
  const stepMs = keysHeld.down ? Math.max(25, 750 / sdf) : 750;
  gravityAccum += dt;
  if (!runCompleted && !isPlaybackActive() && gravityAccum >= stepMs) {
    gravityAccum = 0;
    if (current && !collides(current.type, current.rot, current.x, current.y + 1)) {
      current.y += 1;
    } else if (current) {
      lockPiece();
    }
  }
  render();
  updateHud();
  requestAnimationFrame(loop);
}

document.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (isPlaybackActive()) {
    if (e.key === 'ArrowLeft') { stopPlaybackTimer(); renderPlaybackStep(playbackIndex - 1); }
    if (e.key === 'ArrowRight') { stopPlaybackTimer(); renderPlaybackStep(playbackIndex + 1); }
    if (e.code === 'Space') { e.preventDefault(); togglePlaybackPlay(); }
    return;
  }
  if (e.key === 'ArrowLeft' || e.key === 'a') startDas(-1);
  if (e.key === 'ArrowRight' || e.key === 'd') startDas(1);
  if (e.key === 'ArrowDown' || e.key === 's') keysHeld.down = true;
  if (e.key === 'ArrowUp' || e.key === 'x') rotatePiece(1);
  if (e.key === 'z') rotatePiece(-1);
  if (e.code === 'Space') { e.preventDefault(); hardDrop(); }
  if (e.key === 'c' || e.key === 'Shift') swapHold();
});

document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a') stopDas(-1);
  if (e.key === 'ArrowRight' || e.key === 'd') stopDas(1);
  if (e.key === 'ArrowDown' || e.key === 's') keysHeld.down = false;
});

document.querySelectorAll('.touch-pad button').forEach(btn => {
  btn.addEventListener('click', () => {
    const act = btn.dataset.act;
    if (act === 'left') moveHorizontal(-1);
    if (act === 'right') moveHorizontal(1);
    if (act === 'rotCW') rotatePiece(1);
    if (act === 'drop') hardDrop();
    render();
    updateHud();
  });
});

document.getElementById('mode').addEventListener('change', resetGame);
document.getElementById('restart').addEventListener('click', resetGame);
document.getElementById('reset-pb').addEventListener('click', resetActiveModePersonalBest);
document.getElementById('finish-review').addEventListener('click', () => {
  if (isPlaybackActive()) return;
  runCompleted = true;
  const improved = recordPersonalBestForRun();
  bannerText = improved ? 'Run finalized! New personal best saved.' : 'Run finalized for blunder review.';
  renderBlunderReview(true);
  updateHud();
});
document.getElementById('save-replay').addEventListener('click', saveCurrentReplayLocal);
document.getElementById('export-replay').addEventListener('click', exportReplayJson);
document.getElementById('import-replay-btn').addEventListener('click', () => {
  document.getElementById('import-replay-file').click();
});
document.getElementById('import-replay-file').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) importReplayFromFile(file);
  e.target.value = '';
});
document.getElementById('pb-start').addEventListener('click', () => { stopPlaybackTimer(); renderPlaybackStep(0); });
document.getElementById('pb-prev').addEventListener('click', () => { stopPlaybackTimer(); renderPlaybackStep(playbackIndex - 1); });
document.getElementById('pb-play').addEventListener('click', togglePlaybackPlay);
document.getElementById('pb-next').addEventListener('click', () => { stopPlaybackTimer(); renderPlaybackStep(playbackIndex + 1); });
document.getElementById('pb-exit').addEventListener('click', exitPlayback);

renderSavedReplaysList();
resetGame();
requestAnimationFrame(loop);
