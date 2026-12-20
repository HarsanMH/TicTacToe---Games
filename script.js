const cells = [...document.querySelectorAll(".cell")];
const modeButtons = [...document.querySelectorAll(".mode-button")];
const botSettings = document.getElementById("botSettings");
const playerSettings = document.getElementById("playerSettings");
const botLevel = document.getElementById("botLevel");
const gameModeLabel = document.getElementById("gameMode");
const gameStatus = document.getElementById("gameStatus");
const modeDescription = document.getElementById("modeDescription");
const restartButton = document.getElementById("restartButton");

let mode = "bot";
let board = Array(9).fill("");
let gameOver = false;
let botThinking = false;

const wins = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function setMode(nextMode) {
  mode = nextMode;
  modeButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  const isBot = mode === "bot";
  botSettings.hidden = !isBot;
  playerSettings.hidden = isBot;
  gameModeLabel.textContent = isBot ? "VS BOT" : "VS PLAYER";
  modeDescription.textContent = isBot
    ? "Play against computer"
    : "Multiplayer connection required";

  resetGame();
}

modeButtons.forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

function getWinner(state) {
  for (const line of wins) {
    const [a, b, c] = line;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return { mark: state[a], line };
    }
  }
  return null;
}

function render() {
  cells.forEach((cell, index) => {
    cell.textContent = board[index];
    cell.classList.toggle("o", board[index] === "O");
    cell.classList.remove("winner");
    cell.disabled = gameOver || botThinking || Boolean(board[index]) || mode === "player";
  });
}

function finishIfNeeded() {
  const result = getWinner(board);
  if (result) {
    gameOver = true;
    result.line.forEach(index => cells[index].classList.add("winner"));
    gameStatus.textContent = result.mark === "X" ? "YOU WIN" : "BOT WINS";
    render();
    return true;
  }

  if (board.every(Boolean)) {
    gameOver = true;
    gameStatus.textContent = "DRAW";
    render();
    return true;
  }
  return false;
}

function availableMoves(state) {
  return state.map((value, index) => value ? -1 : index).filter(index => index !== -1);
}

function randomMove(state) {
  const moves = availableMoves(state);
  return moves[Math.floor(Math.random() * moves.length)];
}

function findWinningMove(state, mark) {
  for (const move of availableMoves(state)) {
    const copy = [...state];
    copy[move] = mark;
    if (getWinner(copy)) return move;
  }
  return null;
}

function minimax(state, maximizing) {
  const result = getWinner(state);
  if (result?.mark === "O") return 10;
  if (result?.mark === "X") return -10;
  if (state.every(Boolean)) return 0;

  const moves = availableMoves(state);
  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      const copy = [...state];
      copy[move] = "O";
      best = Math.max(best, minimax(copy, false));
    }
    return best;
  }

  let best = Infinity;
  for (const move of moves) {
    const copy = [...state];
    copy[move] = "X";
    best = Math.min(best, minimax(copy, true));
  }
  return best;
}

function smartMove(state) {
  let bestScore = -Infinity;
  let bestMoves = [];
  for (const move of availableMoves(state)) {
    const copy = [...state];
    copy[move] = "O";
    const score = minimax(copy, false);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function chooseBotMove() {
  const level = botLevel.value;
  const moves = availableMoves(board);

  if (level === "Peaceful") return randomMove(board);
  if (level === "Easy") {
    if (Math.random() < 0.55) return randomMove(board);
    return smartMove(board);
  }
  if (level === "Normal") {
    const win = findWinningMove(board, "O");
    const block = findWinningMove(board, "X");
    if (win !== null) return win;
    if (block !== null && Math.random() < 0.8) return block;
    return Math.random() < 0.35 ? randomMove(board) : smartMove(board);
  }
  if (level === "Hard") {
    const win = findWinningMove(board, "O");
    const block = findWinningMove(board, "X");
    if (win !== null) return win;
    if (block !== null) return block;
    return Math.random() < 0.12 ? randomMove(board) : smartMove(board);
  }
  // Extreme and Deadly use optimal play.
  return smartMove(board);
}

function botTurn() {
  if (gameOver || mode !== "bot") return;
  botThinking = true;
  gameStatus.textContent = "BOT THINKING...";
  render();

  window.setTimeout(() => {
    const move = chooseBotMove();
    if (move !== undefined) board[move] = "O";
    botThinking = false;
    if (!finishIfNeeded()) {
      gameStatus.textContent = "YOUR TURN";
      render();
    }
  }, 350);
}

function playerTurn(index) {
  if (gameOver || botThinking || board[index]) return;
  if (mode !== "bot") {
    gameStatus.textContent = "CONNECT WHATSAPP BOT";
    return;
  }

  board[index] = "X";
  if (finishIfNeeded()) return;
  render();
  botTurn();
}

cells.forEach((cell, index) => {
  cell.addEventListener("click", () => playerTurn(index));
});

function resetGame() {
  board = Array(9).fill("");
  gameOver = false;
  botThinking = false;
  gameStatus.textContent = mode === "bot" ? "YOUR TURN" : "WAITING FOR PLAYER";
  render();
}

restartButton.addEventListener("click", resetGame);
botLevel.addEventListener("change", resetGame);

setMode("bot");
