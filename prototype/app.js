const Q = window.QuadropCore;

const boardEl = document.getElementById("board");
const scoreLabel = document.getElementById("scoreLabel");
const targetLabel = document.getElementById("targetLabel");
const nextTileLabel = document.getElementById("nextTileLabel");
const gravityLabel = document.getElementById("gravityLabel");
const stageLabel = document.getElementById("stageLabel");
const timeLabel = document.getElementById("timeLabel");
const messageEl = document.getElementById("message");

const restartBtn = document.getElementById("restartBtn");
const nextStageBtn = document.getElementById("nextStageBtn");
const selectStageBtn = document.getElementById("selectStageBtn");

const stageModal = document.getElementById("stageModal");
const closeStageModalBtn = document.getElementById("closeStageModalBtn");
const stageGrid = document.getElementById("stageGrid");

const resultModal = document.getElementById("resultModal");
const resultTitle = document.getElementById("resultTitle");
const resultBody = document.getElementById("resultBody");
const resultRetryBtn = document.getElementById("resultRetryBtn");
const resultNextBtn = document.getElementById("resultNextBtn");
const resultSelectBtn = document.getElementById("resultSelectBtn");

let state = {
  board: Q.createEmptyBoard(),
  stageIndex: 0,
  gravityIndex: 0,
  score: 0,
  nextTile: 1,
  hoverCell: null,
  gameOver: true,
  timeLeft: Q.STAGES[0].time,
  timerId: null
};

function stage() {
  return Q.STAGES[state.stageIndex];
}

function openModal(el) {
  el.classList.add("active");
}

function closeModal(el) {
  el.classList.remove("active");
}

function updateMessage(msg) {
  messageEl.textContent = msg;
}

function buildBoard() {
  boardEl.innerHTML = "";
  for (let r = 0; r < Q.SIZE; r += 1) {
    for (let c = 0; c < Q.SIZE; c += 1) {
      const cell = document.createElement("button");
      cell.className = "cell";
      cell.dataset.row = String(r);
      cell.dataset.col = String(c);
      boardEl.appendChild(cell);
    }
  }
}

function buildStageSelect() {
  stageGrid.innerHTML = "";
  Q.STAGES.forEach((st, idx) => {
    const button = document.createElement("button");
    button.className = "stage-card";
    button.innerHTML = `<strong>Stage ${idx + 1}</strong><small>Target ${st.score} / Lv${st.target}</small>`;
    button.addEventListener("click", () => {
      startStage(idx);
      closeModal(stageModal);
    });
    stageGrid.appendChild(button);
  });
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function runTimer() {
  stopTimer();
  state.timerId = setInterval(() => {
    if (state.gameOver) return;
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishStage("Time Up", "制限時間に達しました。", false);
    }
    render();
  }, 1000);
}

function finishStage(title, body, clear) {
  state.gameOver = true;
  stopTimer();
  resultTitle.textContent = title;
  resultBody.textContent = `${body} Score: ${state.score}`;
  resultNextBtn.disabled = !clear || state.stageIndex >= Q.STAGES.length - 1;
  openModal(resultModal);
}

function evaluateState() {
  const st = stage();
  const reachedTarget = state.score >= st.score || Q.maxTile(state.board) >= st.target;

  if (reachedTarget) {
    finishStage("Stage Clear", `Stage ${state.stageIndex + 1} をクリアしました。`, true);
    return;
  }

  if (!Q.hasEmptyCell(state.board)) {
    finishStage("Game Over", "配置可能マスがありません。", false);
  }
}

function startStage(index) {
  state.stageIndex = Math.max(0, Math.min(Q.STAGES.length - 1, index));
  state.board = Q.createEmptyBoard();
  state.gravityIndex = 0;
  state.score = 0;
  state.hoverCell = null;
  state.gameOver = false;
  state.timeLeft = stage().time;

  Q.seededStoneCells(stage().stones).forEach((cell) => {
    state.board[cell.r][cell.c] = Q.STONE;
  });

  state.nextTile = Q.randomTile(stage().pool);
  closeModal(resultModal);
  runTimer();
  updateMessage("空マスをクリックしてタイルを置いてください。");
  render();
}

function getPreview() {
  if (!state.hoverCell || state.gameOver) return null;
  if (state.board[state.hoverCell.r][state.hoverCell.c] !== Q.EMPTY) return null;
  return Q.simulateTurn(state.board, state.hoverCell, state.nextTile, state.gravityIndex);
}

function render() {
  scoreLabel.textContent = String(state.score);
  stageLabel.textContent = String(state.stageIndex + 1);
  targetLabel.textContent = `${stage().score} / Lv${stage().target}`;
  nextTileLabel.textContent = String(state.nextTile);
  gravityLabel.textContent = Q.GRAVITY[state.gravityIndex].arrow;
  timeLabel.textContent = String(state.timeLeft);

  const preview = getPreview();
  const previewMap = new Set();
  const warningMap = new Set();

  if (preview) {
    for (let r = 0; r < Q.SIZE; r += 1) {
      for (let c = 0; c < Q.SIZE; c += 1) {
        if (preview.finalBoard[r][c] > 0) previewMap.add(Q.cellToIndex(r, c));
      }
    }
    preview.compressCells.forEach((cell) => warningMap.add(Q.cellToIndex(cell.r, cell.c)));
  }

  const cells = boardEl.children;
  for (let r = 0; r < Q.SIZE; r += 1) {
    for (let c = 0; c < Q.SIZE; c += 1) {
      const el = cells[Q.cellToIndex(r, c)];
      const value = state.board[r][c];
      el.className = "cell";
      el.textContent = "";
      if (value === Q.EMPTY) {
        el.classList.add("empty");
      } else if (value === Q.STONE) {
        el.classList.add("stone");
        el.textContent = "■";
      } else {
        el.classList.add("tile", `v${Math.min(value, 9)}`);
        el.textContent = String(value);
      }
      const idx = Q.cellToIndex(r, c);
      if (previewMap.has(idx)) el.classList.add("ghost");
      if (warningMap.has(idx)) el.classList.add("warning");
    }
  }
}

function placeTile(r, c) {
  if (state.gameOver) return;
  if (!Q.inBounds(r, c)) return;
  if (state.board[r][c] !== Q.EMPTY) return;

  const result = Q.simulateTurn(state.board, { r, c }, state.nextTile, state.gravityIndex);
  state.board = result.finalBoard;
  state.gravityIndex = result.newGravityIndex;
  state.score += result.gained - result.penalty;
  state.nextTile = Q.randomTile(stage().pool);

  if (result.chainCount > 0) {
    updateMessage(`Chain ${result.chainCount} | +${result.gained} | Penalty -${result.penalty}`);
  } else {
    updateMessage(`+0 | Penalty -${result.penalty}`);
  }

  evaluateState();
  render();
}

boardEl.addEventListener("click", (evt) => {
  const target = evt.target.closest(".cell");
  if (!target) return;
  placeTile(Number(target.dataset.row), Number(target.dataset.col));
});

boardEl.addEventListener("mouseover", (evt) => {
  const target = evt.target.closest(".cell");
  if (!target) return;
  state.hoverCell = { r: Number(target.dataset.row), c: Number(target.dataset.col) };
  render();
});

boardEl.addEventListener("mouseleave", () => {
  state.hoverCell = null;
  render();
});

restartBtn.addEventListener("click", () => startStage(state.stageIndex));
nextStageBtn.addEventListener("click", () => startStage(Math.min(state.stageIndex + 1, Q.STAGES.length - 1)));
selectStageBtn.addEventListener("click", () => openModal(stageModal));
closeStageModalBtn.addEventListener("click", () => closeModal(stageModal));

resultRetryBtn.addEventListener("click", () => startStage(state.stageIndex));
resultNextBtn.addEventListener("click", () => startStage(Math.min(state.stageIndex + 1, Q.STAGES.length - 1)));
resultSelectBtn.addEventListener("click", () => {
  closeModal(resultModal);
  openModal(stageModal);
});

buildBoard();
buildStageSelect();
render();
openModal(stageModal);
