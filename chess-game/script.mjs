import { Chess } from "./vendor/chess.mjs";
/**
 * Jogo de Xadrez — Cleiton Ndona
 *
 * Usa chess.js para validação de movimentos e renderização
 * via DOM. Dois jogadores (Branco X Preto).
 */

// ─── Estado do Jogo ─────────────────────────────────────────────────────────
const chess = new Chess();
let currentBoard = chess;
let selectedSquare = null;
let legalTargets = [];
let moveHistory = [];
let gameOver = false;

// DOM refs
const boardEl = document.getElementById("board");
const turnPiece = document.getElementById("turn-piece");
const turnName = document.getElementById("turn-name");
const statusBox = document.getElementById("status-box");
const statusValue = document.getElementById("status-value");
const moveNumberEl = document.getElementById("move-number");
const moveListEl = document.getElementById("move-list");
const btnNewGame = document.getElementById("btn-new-game");
const btnUndo = document.getElementById("btn-undo");

// ─── Inicialização ───────────────────────────────────────────────────────────
function init() {
  renderBoard();
  updateTurnUI();
  updateStatusUI();
  updateMoveNumber();
  updateUndoButton();
  clearHighlights();
}

// ─── Renderização do Tabuleiro ───────────────────────────────────────────────
function renderBoard() {
  boardEl.innerHTML = "";

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = boardEl.appendChild(createSquare(row, col));
      square.dataset.row = row;
      square.dataset.col = col;
      square.dataset.index = sq(row, col);

      // Peça atual
      const piece = currentBoard.get(sqToString(Number(square.dataset.index)));
      if (piece) {
        const glyph = { w: "♔♕♖♗♘♙", b: "♚♛♜♝♞♟" }[piece.color]["kqrbnp".indexOf(piece.type)];
        const span = square.appendChild(
          createEl("span", `piece ${piece.color === "b" ? "black" : "white"}`, glyph)
        );
      }

      square.style.flex = "1 1 0";
      square.style.minWidth = "0";
    }
  }
}

function createSquare(row, col) {
  const isLight = (row + col) % 2 === 0;
  const div = createEl("div", `squared ${isLight ? "light" : "dark"}`);
  div.addEventListener("click", () => onSquareClick(div, row, col));
  return div;
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

// ─── Lógica de Clique ────────────────────────────────────────────────────────
function onSquareClick(squareEl, row, col) {
  if (gameOver) return;
  const index = sq(row, col);
  const target = sqToString(index);
  if (selectedSquare !== null && legalTargets.some((move) => move.to === target)) {
    executeMove(selectedSquare, index);
    return;
  }
  clearHighlights();
  selectedSquare = null;
  legalTargets = [];
  const piece = currentBoard.get(target);
  if (piece?.color === currentBoard.turn()) {
    selectedSquare = index;
    legalTargets = currentBoard.moves({ square: target, verbose: true });
    highlightLegalTargets();
    squareEl.classList.add("selected");
  }
}

function isLegalTarget(index) {
  return legalTargets.some((m) => m.to === sqToString(index));
}

function highlightLegalTargets() {
  clearHighlights();
  for (const move of legalTargets) {
    const div = Array.from(boardEl.querySelectorAll("[data-index]")).find((square) => sqToString(Number(square.dataset.index)) === move.to);
    if (div) div.classList.add("highlight");
  }
}

function clearHighlights() {
  boardEl.querySelectorAll(".squared").forEach((s) => {
    s.classList.remove("selected", "highlight", "capture-target");
  });
}

// ─── Executar Movimento ──────────────────────────────────────────────────────
function executeMove(from, to) {
  if (selectedSquare === null) return;

  const piece = currentBoard.get(sqToString(selectedSquare));
  const move = currentBoard.move({
    from: sqToString(from),
    to: sqToString(to),
    promotion: "q",
  });

  if (!move) return;

  // Registrando
  moveHistory.push({
    from: sqToString(from),
    to: sqToString(to),
    piece: piece.type.toUpperCase(),
    captured: move.captured || null,
    moveNum: currentBoard.moveNumber(),
  });

  selectedSquare = null;
  legalTargets = [];
  clearHighlights();
  gameOver = currentBoard.isGameOver();

  renderBoard();
  updateTurnUI();
  updateStatusUI();
  updateMoveNumber();
  updateUndoButton();
  renderMoveList();
}

// ─── Atualizações de UI ──────────────────────────────────────────────────────
function updateTurnUI() {
  const turn = currentBoard.turn();
  const piece = turn === "w" ? "\u2654" : "\u265A";
  const name = turn === "w" ? "Branco" : "Preto";

  turnPiece.textContent = piece;
  turnName.textContent = name;
  turnPiece.className = `turn-piece ${turn === "w" ? "white" : "black"}`;
}

function updateStatusUI() {
  statusBox.classList.remove("check", "checkmate", "stalemate");
  statusValue.textContent = "";

  if (currentBoard.isCheckmate()) {
    statusValue.textContent = `Xeque-mate! ${currentBoard.turn() === "w" ? "Preto" : "Branco"} venceu!`;
    statusBox.classList.add("checkmate");
  } else if (currentBoard.isStalemate()) {
    statusValue.textContent = "Empate por afogamento.";
    statusBox.classList.add("stalemate");
  } else if (currentBoard.isDraw()) {
    statusValue.textContent = "Empate.";
  } else if (currentBoard.isCheck()) {
    const side = currentBoard.turn() === "w" ? "Branco" : "Preto";
    statusValue.textContent = `Xeque! ${side} está em xeque.`;
    statusBox.classList.add("check");
  } else {
    const side = currentBoard.turn() === "w" ? "Branco" : "Preto";
    statusValue.textContent = `Vez de ${side}`;
  }
}

function updateMoveNumber() {
  const num = moveHistory.length;
  moveNumberEl.textContent = num;
}

function updateUndoButton() {
  btnUndo.disabled = moveHistory.length === 0;
}

// ─── Lista de Movimentos ─────────────────────────────────────────────────────
function renderMoveList() {
  moveListEl.innerHTML = "";

  const entries = moveHistory.map((m, i) => {
    const half = Math.floor(i / 2) + 1;
    const isBlackHalf = i % 2 === 1;
    const piece = m.piece === "\u2659" ? "\u265F" : m.piece;

    const div = createEl("div", "move-entry");
    div.dataset.from = m.from;
    div.dataset.to = m.to;

    const text = createEl("span", "move-text");
    text.textContent = `${half}.${isBlackHalf ? "..." : " "}`;

    const point = createEl("span", "move-point");
    point.textContent = `${m.from}${m.to}${m.captured ? "\u00D7" : ""}`;

    div.appendChild(text);
    div.appendChild(point);
    return div;
  });

  moveListEl.append(...entries);
}

// ─── Novo Jogo ───────────────────────────────────────────────────────────────
function newGame() {
  currentBoard = new Chess();
  moveHistory = [];
  gameOver = false;
  selectedSquare = null;
  legalTargets = [];
  clearHighlights();

  renderBoard();
  updateTurnUI();
  updateStatusUI();
  updateMoveNumber();
  updateUndoButton();
  renderMoveList();
}

// ─── Undo ────────────────────────────────────────────────────────────────────
function undo() {
  if (moveHistory.length === 0) return;

  const last = moveHistory.pop();
  currentBoard.undo();
  gameOver = currentBoard.isGameOver();
  selectedSquare = null;
  legalTargets = [];

  renderBoard();
  updateTurnUI();
  updateStatusUI();
  updateMoveNumber();
  updateUndoButton();
  renderMoveList();

}

// ─── Event Listeners ─────────────────────────────────────────────────────────

// ─── Event Listeners ─────────────────────────────────────────────────────────
btnNewGame.addEventListener("click", newGame);
btnUndo.addEventListener("click", undo);

// ═════════════════════════════════════════════════════════════════════════════
// API auxiliar: sq(row, col) → índice 0-63, sqToString(index) → ex: "e2"
// ═════════════════════════════════════════════════════════════════════════════
function sq(row, col) {
  return row * 8 + col;
}

function sqToString(idx) {
  const file = "abcdefgh"[idx % 8];
  const rank = 8 - Math.floor(idx / 8);
  return `${file}${rank}`;
}

// ─── Inicia ──────────────────────────────────────────────────────────────────
init();
