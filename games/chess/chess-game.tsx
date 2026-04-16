"use client";

import { Chess, Square } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const PIECES: Record<string, string> = {
  wp: "♙",
  wr: "♖",
  wn: "♘",
  wb: "♗",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  br: "♜",
  bn: "♞",
  bb: "♝",
  bq: "♛",
  bk: "♚",
};

const PIECE_VALUES = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 100,
} as const;

function createChess() {
  return new Chess();
}

function chooseComputerMove(game: Chess) {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) {
    return null;
  }

  const rankedMoves = moves
    .map((move) => {
      const next = new Chess(game.fen());
      next.move(move);

      let score = 0;
      if (move.captured) {
        score += PIECE_VALUES[move.captured] * 10;
      }
      if (move.promotion) {
        score += PIECE_VALUES[move.promotion] * 8;
      }
      if (next.isCheckmate()) {
        score += 1000;
      } else if (next.inCheck()) {
        score += 12;
      }

      const destinationFile = move.to.charCodeAt(0) - 96;
      const destinationRank = Number(move.to[1]);
      const centerDistance = Math.abs(4.5 - destinationFile) + Math.abs(4.5 - destinationRank);
      score += 6 - centerDistance;

      return { move, score };
    })
    .sort((a, b) => b.score - a.score);

  return rankedMoves[0]?.move ?? null;
}

export function ChessGame() {
  const [game, setGame] = useState(createChess);
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [moveTargets, setMoveTargets] = useState<Square[]>([]);
  const [statusMessage, setStatusMessage] = useState("Your move as White.");
  const [aiThinking, setAiThinking] = useState(false);
  const botMoveTimerRef = useRef<number | null>(null);

  const board = useMemo(() => game.board(), [game]);
  const turn = game.turn() === "w" ? "You" : "Computer";

  function updateStatus(nextGame: Chess) {
    if (nextGame.isCheckmate()) {
      const winner = nextGame.turn() === "w" ? "Computer" : "You";
      setStatusMessage(`${winner} wins by checkmate.`);
      return;
    }
    if (nextGame.isStalemate()) {
      setStatusMessage("Stalemate.");
      return;
    }
    if (nextGame.isDraw()) {
      setStatusMessage("Draw.");
      return;
    }
    const side = nextGame.turn() === "w" ? "Your move." : "Computer is preparing a move.";
    const checkLabel = nextGame.inCheck() ? " Check." : "";
    setStatusMessage(`${side}${checkLabel}`);
  }

  function clearSelection() {
    setSelectedSquare(null);
    setMoveTargets([]);
  }

  function handleSquareClick(square: Square) {
    if (game.turn() !== "w" || aiThinking || game.isGameOver()) {
      return;
    }

    const piece = game.get(square);

    if (selectedSquare && moveTargets.includes(square)) {
      const next = new Chess(game.fen());
      const move = next.move({ from: selectedSquare, to: square, promotion: "q" });
      if (move) {
        if (next.turn() === "b" && !next.isGameOver()) {
          setAiThinking(true);
        }
        setGame(next);
        clearSelection();
        updateStatus(next);
      }
      return;
    }

    if (piece && piece.color === "w") {
      const moves = game.moves({ square, verbose: true }).map((move) => move.to);
      setSelectedSquare(square);
      setMoveTargets(moves);
      return;
    }

    clearSelection();
  }

  function resetGame() {
    if (botMoveTimerRef.current !== null) {
      window.clearTimeout(botMoveTimerRef.current);
    }
    const fresh = createChess();
    setGame(fresh);
    clearSelection();
    setStatusMessage("Your move as White.");
    setAiThinking(false);
  }

  useEffect(() => {
    if (game.turn() !== "b" || game.isGameOver()) {
      return;
    }

    botMoveTimerRef.current = window.setTimeout(() => {
      const next = new Chess(game.fen());
      const botMove = chooseComputerMove(next);
      if (!botMove) {
        setAiThinking(false);
        updateStatus(next);
        botMoveTimerRef.current = null;
        return;
      }

      next.move(botMove);
      setGame(next);
      clearSelection();
      setAiThinking(false);
      updateStatus(next);
      botMoveTimerRef.current = null;
    }, 450);

    return () => {
      if (botMoveTimerRef.current !== null) {
        window.clearTimeout(botMoveTimerRef.current);
        botMoveTimerRef.current = null;
      }
    };
  }, [game]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="surface-panel">
        <div className="grid grid-cols-8 overflow-hidden rounded-[1.4rem] border border-white/10">
          {board.map((row, rowIndex) =>
            row.map((cell, columnIndex) => {
              const square = `${FILES[columnIndex]}${8 - rowIndex}` as Square;
              const isLight = (rowIndex + columnIndex) % 2 === 0;
              const isSelected = selectedSquare === square;
              const isTarget = moveTargets.includes(square);
              const piece = cell ? PIECES[`${cell.color}${cell.type}`] : "";

              return (
                <button
                  key={square}
                  type="button"
                  onClick={() => handleSquareClick(square)}
                  disabled={game.turn() !== "w" || aiThinking || game.isGameOver()}
                  className={`relative aspect-square text-[2rem] sm:text-[2.6rem] ${
                    isLight ? "checkerboard-light" : "checkerboard-dark"
                  } ${isSelected ? "ring-4 ring-cyan-300/60 ring-inset" : ""}`}
                >
                  {isTarget ? (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="h-4 w-4 rounded-full bg-cyan-200/85 sm:h-5 sm:w-5" />
                    </span>
                  ) : null}
                  <span className="relative drop-shadow-[0_4px_8px_rgba(0,0,0,0.35)]">
                    {piece}
                  </span>
                </button>
              );
            }),
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Turn
          </p>
          <p className="mt-3 text-2xl font-semibold text-white">{turn}</p>
          <p className="mt-3 text-sm leading-7 text-slate-300">{statusMessage}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">
            You play White. Computer plays Black.
          </p>
        </div>
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Controls
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={resetGame} className="game-button game-button-primary">
              Restart game
            </button>
            <button
              type="button"
              onClick={clearSelection}
              className="game-button game-button-secondary"
            >
              Clear selection
            </button>
          </div>
        </div>
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Move help
          </p>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            Tap one of your white pieces to show legal destinations, then tap a
            highlighted square to move. The computer automatically responds as
            Black, and promotions default to a queen.
          </p>
        </div>
      </div>
    </div>
  );
}
