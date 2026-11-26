/**
 * Tic-Tac-Toe Web Application
 * Prodigy Infotech Internship - Task 3
 *
 * Implements Player vs Player and unbeatable Player vs Computer (Minimax)
 * modes, scoreboard persistence across rounds, and optional Web Audio feedback.
 */

"use strict";

const WINNING_COMBINATIONS = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Main diagonal
  [2, 4, 6], // Anti-diagonal
];

const AI_DELAY_MS = 420;

const state = {
  board: Array(9).fill(null),
  currentPlayer: "X",
  mode: "pvp", // "pvp" | "pvc"
  isGameActive: true,
  isComputerThinking: false,
  soundEnabled: true,
  aiTimeoutId: null,
  scores: {
    X: 0,
    O: 0,
    draw: 0,
  },
};

const dom = {
  board: document.getElementById("board"),
  cells: Array.from(document.querySelectorAll(".cell")),
  modePvpBtn: document.getElementById("mode-pvp"),
  modePvcBtn: document.getElementById("mode-pvc"),
  soundToggleBtn: document.getElementById("sound-toggle"),
  soundLabel: document.querySelector(".sound-label"),
  restartRoundBtn: document.getElementById("restart-round-btn"),
  newGameBtn: document.getElementById("new-game-btn"),
  resetScoresBtn: document.getElementById("reset-scores-btn"),
  statusBanner: document.getElementById("status-banner"),
  statusIndicator: document.getElementById("status-indicator"),
  statusText: document.getElementById("status-text"),
  scoreX: document.getElementById("score-x"),
  scoreO: document.getElementById("score-o"),
  scoreDraw: document.getElementById("score-draw"),
  labelO: document.getElementById("label-o"),
  cardX: document.getElementById("card-x"),
  cardO: document.getElementById("card-o"),
};

let audioContext = null;

/**
 * Lazily initializes and resumes the Web Audio API context on user interaction.
 */
function getAudioContext() {
  if (!state.soundEnabled) return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioContext) {
    audioContext = new AudioCtx();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }

  return audioContext;
}

/**
 * Plays a short synthesized tone without external audio assets.
 */
function playTone(frequency, duration, type = "sine", volume = 0.08, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

/**
 * Plays sound feedback for game events when sound is enabled.
 */
function playSound(eventType) {
  if (!state.soundEnabled) return;

  switch (eventType) {
    case "X":
      playTone(520, 0.11, "triangle", 0.07);
      break;
    case "O":
      playTone(390, 0.12, "sine", 0.08);
      break;
    case "win":
      playTone(523.25, 0.12, "triangle", 0.07, 0);
      playTone(659.25, 0.12, "triangle", 0.07, 0.09);
      playTone(783.99, 0.24, "triangle", 0.08, 0.18);
      break;
    case "draw":
      playTone(330, 0.14, "sine", 0.06, 0);
      playTone(293.66, 0.2, "sine", 0.06, 0.11);
      break;
    case "ui":
      playTone(620, 0.06, "sine", 0.04);
      break;
    default:
      break;
  }
}

/**
 * Creates the SVG markup for X or O symbols.
 */
function createMarkElement(player) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("mark", "mark--enter", player === "X" ? "mark--x" : "mark--o");

  if (player === "X") {
    const line1 = document.createElementNS(svgNS, "line");
    line1.setAttribute("x1", "22");
    line1.setAttribute("y1", "22");
    line1.setAttribute("x2", "78");
    line1.setAttribute("y2", "78");
    line1.classList.add("mark-stroke", "mark-stroke--1");

    const line2 = document.createElementNS(svgNS, "line");
    line2.setAttribute("x1", "78");
    line2.setAttribute("y1", "22");
    line2.setAttribute("x2", "22");
    line2.setAttribute("y2", "78");
    line2.classList.add("mark-stroke", "mark-stroke--2");

    svg.append(line1, line2);
  } else {
    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "50");
    circle.setAttribute("cy", "50");
    circle.setAttribute("r", "34");
    circle.classList.add("mark-stroke", "mark-stroke--circle");

    svg.append(circle);
  }

  return svg;
}

/**
 * Checks a board state for a winner and returns { winner, line } or null.
 */
function checkWinner(board) {
  for (const line of WINNING_COMBINATIONS) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return null;
}

/**
 * Returns true if all nine cells on the board are occupied.
 */
function isBoardFull(board) {
  return board.every((cell) => cell !== null);
}

/**
 * Evaluates board positions recursively using the Minimax algorithm.
 * Computer ("O") maximizes the score; Human ("X") minimizes the score.
 */
function minimax(board, depth, isMaximizing) {
  const result = checkWinner(board);
  if (result) {
    return result.winner === "O" ? 10 - depth : depth - 10;
  }
  if (isBoardFull(board)) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i += 1) {
      if (board[i] === null) {
        board[i] = "O";
        const score = minimax(board, depth + 1, false);
        board[i] = null;
        bestScore = Math.max(bestScore, score);
      }
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) {
      board[i] = "X";
      const score = minimax(board, depth + 1, true);
      board[i] = null;
      bestScore = Math.min(bestScore, score);
    }
  }
  return bestScore;
}

/**
 * Determines the optimal valid index for the computer ("O") using Minimax.
 */
function getBestComputerMove(board) {
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) {
      board[i] = "O";
      const score = minimax(board, 0, false);
      board[i] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
}

/**
 * Cancels any pending computer turn timer.
 */
function clearComputerTimer() {
  if (state.aiTimeoutId !== null) {
    window.clearTimeout(state.aiTimeoutId);
    state.aiTimeoutId = null;
  }
  state.isComputerThinking = false;
}

/**
 * Updates the accessible label of a single board cell.
 */
function updateCellAriaLabel(cell, index, value) {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  const stateLabel = value ? `occupied by ${value}` : "empty";
  cell.setAttribute("aria-label", `Row ${row}, Column ${col}, ${stateLabel}`);
}

/**
 * Renders the status banner and active turn indicators.
 */
function updateStatusUI(outcome = null) {
  dom.statusBanner.classList.remove(
    "status-banner--x",
    "status-banner--o",
    "status-banner--win",
    "status-banner--draw"
  );
  dom.cardX.classList.remove("is-turn");
  dom.cardO.classList.remove("is-turn");

  if (outcome?.type === "win") {
    const winnerLabel =
      outcome.winner === "O" && state.mode === "pvc"
        ? "Computer Wins!"
        : `Player ${outcome.winner} Wins!`;
    dom.statusBanner.classList.add("status-banner--win");
    dom.statusIndicator.textContent = outcome.winner;
    dom.statusText.textContent = winnerLabel;
    return;
  }

  if (outcome?.type === "draw") {
    dom.statusBanner.classList.add("status-banner--draw");
    dom.statusIndicator.textContent = "=";
    dom.statusText.textContent = "It's a Draw!";
    return;
  }

  if (state.currentPlayer === "X") {
    dom.statusBanner.classList.add("status-banner--x");
    dom.statusIndicator.textContent = "X";
    dom.statusText.textContent =
      state.mode === "pvc" ? "Your Turn (X)" : "Player X's Turn";
    dom.cardX.classList.add("is-turn");
  } else {
    dom.statusBanner.classList.add("status-banner--o");
    dom.statusIndicator.textContent = "O";
    dom.statusText.textContent =
      state.mode === "pvc" ? "Computer is thinking..." : "Player O's Turn";
    dom.cardO.classList.add("is-turn");
  }
}

/**
 * Updates the scoreboard values and opponent label in the DOM.
 */
function renderScoreboard() {
  dom.scoreX.textContent = String(state.scores.X);
  dom.scoreO.textContent = String(state.scores.O);
  dom.scoreDraw.textContent = String(state.scores.draw);
  dom.labelO.textContent = state.mode === "pvc" ? "Computer (O)" : "Player O";
}

/**
 * Synchronizes board lock state and cell interactivity.
 */
function syncBoardInteractivity() {
  const locked = !state.isGameActive || state.isComputerThinking;
  dom.board.classList.toggle("is-locked", locked);
  dom.board.dataset.turn = state.currentPlayer;

  dom.cells.forEach((cell, index) => {
    const isOccupied = state.board[index] !== null;
    cell.disabled = locked || isOccupied;
  });
}

/**
 * Places a player's mark at the given index and evaluates the game outcome.
 */
function makeMove(index, player) {
  if (!state.isGameActive || state.board[index] !== null) {
    return;
  }

  state.board[index] = player;
  const cell = dom.cells[index];
  cell.classList.add("is-occupied");
  cell.replaceChildren(createMarkElement(player));
  updateCellAriaLabel(cell, index, player);

  const winResult = checkWinner(state.board);
  if (winResult) {
    state.isGameActive = false;
    state.scores[winResult.winner] += 1;

    winResult.line.forEach((winIdx) => {
      dom.cells[winIdx].classList.add("is-winning");
    });

    renderScoreboard();
    updateStatusUI({ type: "win", winner: winResult.winner });
    syncBoardInteractivity();
    playSound("win");
    return;
  }

  if (isBoardFull(state.board)) {
    state.isGameActive = false;
    state.scores.draw += 1;

    renderScoreboard();
    updateStatusUI({ type: "draw" });
    syncBoardInteractivity();
    playSound("draw");
    return;
  }

  playSound(player);
  state.currentPlayer = player === "X" ? "O" : "X";

  if (state.mode === "pvc" && state.currentPlayer === "O") {
    state.isComputerThinking = true;
    updateStatusUI();
    syncBoardInteractivity();

    state.aiTimeoutId = window.setTimeout(() => {
      state.aiTimeoutId = null;
      state.isComputerThinking = false;
      if (!state.isGameActive || state.mode !== "pvc") return;

      const aiIndex = getBestComputerMove(state.board);
      if (aiIndex !== -1) {
        makeMove(aiIndex, "O");
      }
    }, AI_DELAY_MS);
  } else {
    updateStatusUI();
    syncBoardInteractivity();
  }
}

/**
 * Handles clicks on any of the nine board cells.
 */
function handleCellClick(event) {
  const cell = event.currentTarget;
  const index = Number(cell.dataset.index);

  if (
    !state.isGameActive ||
    state.isComputerThinking ||
    state.board[index] !== null
  ) {
    return;
  }

  if (state.mode === "pvc" && state.currentPlayer !== "X") {
    return;
  }

  makeMove(index, state.currentPlayer);
}

/**
 * Clears the board for a fresh round while preserving existing scores.
 */
function restartRound() {
  clearComputerTimer();
  state.board.fill(null);
  state.currentPlayer = "X";
  state.isGameActive = true;

  dom.cells.forEach((cell, index) => {
    cell.classList.remove("is-occupied", "is-winning");
    cell.replaceChildren();
    updateCellAriaLabel(cell, index, null);
  });

  updateStatusUI();
  syncBoardInteractivity();
}

/**
 * Resets all scoreboard counters to zero.
 */
function resetScores() {
  state.scores.X = 0;
  state.scores.O = 0;
  state.scores.draw = 0;
  renderScoreboard();
}

/**
 * Starts a completely fresh game session (clears board and resets scores).
 */
function startNewGame() {
  resetScores();
  restartRound();
}

/**
 * Switches between Player vs Player and Player vs Computer modes.
 */
function setGameMode(newMode) {
  if (state.mode === newMode) return;

  state.mode = newMode;
  const isPvp = newMode === "pvp";

  dom.modePvpBtn.classList.toggle("is-active", isPvp);
  dom.modePvpBtn.setAttribute("aria-pressed", String(isPvp));

  dom.modePvcBtn.classList.toggle("is-active", !isPvp);
  dom.modePvcBtn.setAttribute("aria-pressed", String(!isPvp));

  resetScores();
  restartRound();
  playSound("ui");
}

/**
 * Toggles synthesized sound effects on or off.
 */
function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  dom.soundToggleBtn.setAttribute("aria-pressed", String(state.soundEnabled));
  dom.soundToggleBtn.setAttribute(
    "aria-label",
    state.soundEnabled ? "Mute sound effects" : "Unmute sound effects"
  );
  dom.soundLabel.textContent = state.soundEnabled ? "Sound On" : "Muted";

  if (state.soundEnabled) {
    playSound("ui");
  }
}

/**
 * Registers all event listeners and initializes the UI.
 */
function initGame() {
  dom.cells.forEach((cell) => {
    cell.addEventListener("click", handleCellClick);
  });

  dom.modePvpBtn.addEventListener("click", () => setGameMode("pvp"));
  dom.modePvcBtn.addEventListener("click", () => setGameMode("pvc"));

  dom.restartRoundBtn.addEventListener("click", () => {
    playSound("ui");
    restartRound();
  });

  dom.newGameBtn.addEventListener("click", () => {
    playSound("ui");
    startNewGame();
  });

  dom.resetScoresBtn.addEventListener("click", () => {
    playSound("ui");
    resetScores();
  });

  dom.soundToggleBtn.addEventListener("click", toggleSound);

  renderScoreboard();
  updateStatusUI();
  syncBoardInteractivity();
}

initGame();
