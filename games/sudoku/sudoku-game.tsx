"use client";

import { useState } from "react";

type Puzzle = {
  puzzle: number[][];
  solution: number[][];
};

const PUZZLES: Puzzle[] = [
  {
    puzzle: [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
  },
  {
    puzzle: [
      [0, 2, 0, 6, 0, 8, 0, 0, 0],
      [5, 8, 0, 0, 0, 9, 7, 0, 0],
      [0, 0, 0, 0, 4, 0, 0, 0, 0],
      [3, 7, 0, 0, 0, 0, 5, 0, 0],
      [6, 0, 0, 0, 0, 0, 0, 0, 4],
      [0, 0, 8, 0, 0, 0, 0, 1, 3],
      [0, 0, 0, 0, 2, 0, 0, 0, 0],
      [0, 0, 9, 8, 0, 0, 0, 3, 6],
      [0, 0, 0, 3, 0, 6, 0, 9, 0],
    ],
    solution: [
      [1, 2, 3, 6, 7, 8, 9, 4, 5],
      [5, 8, 4, 2, 3, 9, 7, 6, 1],
      [9, 6, 7, 1, 4, 5, 3, 2, 8],
      [3, 7, 2, 4, 6, 1, 5, 8, 9],
      [6, 9, 1, 5, 8, 3, 2, 7, 4],
      [4, 5, 8, 7, 9, 2, 6, 1, 3],
      [8, 3, 6, 9, 2, 4, 1, 5, 7],
      [2, 1, 9, 8, 5, 7, 4, 3, 6],
      [7, 4, 5, 3, 1, 6, 8, 9, 2],
    ],
  },
];

function cloneGrid(grid: number[][]) {
  return grid.map((row) => [...row]);
}

function pickPuzzle(index: number) {
  return PUZZLES[index % PUZZLES.length];
}

function getConflicts(grid: number[][]) {
  const conflicts = new Set<string>();

  for (let row = 0; row < 9; row += 1) {
    for (let col = 0; col < 9; col += 1) {
      const value = grid[row][col];
      if (!value) continue;

      for (let nextCol = col + 1; nextCol < 9; nextCol += 1) {
        if (grid[row][nextCol] === value) {
          conflicts.add(`${row}-${col}`);
          conflicts.add(`${row}-${nextCol}`);
        }
      }

      for (let nextRow = row + 1; nextRow < 9; nextRow += 1) {
        if (grid[nextRow][col] === value) {
          conflicts.add(`${row}-${col}`);
          conflicts.add(`${nextRow}-${col}`);
        }
      }

      const boxRow = Math.floor(row / 3) * 3;
      const boxCol = Math.floor(col / 3) * 3;
      for (let r = boxRow; r < boxRow + 3; r += 1) {
        for (let c = boxCol; c < boxCol + 3; c += 1) {
          if ((r !== row || c !== col) && grid[r][c] === value) {
            conflicts.add(`${row}-${col}`);
            conflicts.add(`${r}-${c}`);
          }
        }
      }
    }
  }

  return conflicts;
}

export function SudokuGame() {
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [grid, setGrid] = useState<number[][]>(cloneGrid(pickPuzzle(0).puzzle));
  const [message, setMessage] = useState("Fill the empty cells with digits 1 through 9.");

  const current = pickPuzzle(puzzleIndex);
  const conflicts = getConflicts(grid);

  function resetPuzzle() {
    setGrid(cloneGrid(current.puzzle));
    setMessage("Puzzle reset to its starting state.");
  }

  function nextPuzzle() {
    const nextIndex = (puzzleIndex + 1) % PUZZLES.length;
    setPuzzleIndex(nextIndex);
    setGrid(cloneGrid(pickPuzzle(nextIndex).puzzle));
    setMessage("Loaded a new Sudoku puzzle.");
  }

  function updateCell(row: number, col: number, value: string) {
    if (current.puzzle[row][col] !== 0) return;
    const parsed = value === "" ? 0 : Number(value);
    if (Number.isNaN(parsed) || parsed < 0 || parsed > 9) return;

    const next = cloneGrid(grid);
    next[row][col] = parsed;
    setGrid(next);
  }

  function checkSolution() {
    const solved = grid.every((row, rowIndex) =>
      row.every((value, colIndex) => value === current.solution[rowIndex][colIndex]),
    );
    setMessage(solved ? "Correct solution. Puzzle solved." : "Not solved yet. Check the highlighted conflicts and missing values.");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="surface-panel overflow-x-auto">
        <div className="mx-auto grid w-fit grid-cols-9 gap-1 rounded-[1.3rem] border border-white/10 bg-slate-950/60 p-3">
          {grid.flatMap((row, rowIndex) =>
            row.map((value, colIndex) => {
              const fixed = current.puzzle[rowIndex][colIndex] !== 0;
              const conflicted = conflicts.has(`${rowIndex}-${colIndex}`);
              return (
                <input
                  key={`${rowIndex}-${colIndex}`}
                  inputMode="numeric"
                  pattern="[1-9]*"
                  maxLength={1}
                  value={value === 0 ? "" : value}
                  onChange={(event) => updateCell(rowIndex, colIndex, event.target.value)}
                  className={`h-12 w-12 rounded-xl border text-center text-lg font-semibold ${
                    fixed
                      ? "border-white/10 bg-slate-100 text-slate-950"
                      : conflicted
                        ? "border-rose-300/60 bg-rose-400/15 text-white"
                        : "border-white/10 bg-slate-900/80 text-white"
                  } ${
                    rowIndex % 3 === 2 ? "mb-2" : ""
                  } ${colIndex % 3 === 2 ? "mr-2" : ""}`}
                />
              );
            }),
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Controls
          </p>
          <div className="mt-4 grid gap-3">
            <button type="button" onClick={checkSolution} className="game-button game-button-primary">
              Check solution
            </button>
            <button type="button" onClick={resetPuzzle} className="game-button game-button-secondary">
              Reset puzzle
            </button>
            <button type="button" onClick={nextPuzzle} className="game-button game-button-secondary">
              New game
            </button>
          </div>
        </div>
        <div className="surface-panel">
          <p className="text-sm leading-7 text-slate-300">{message}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">
                {grid.flat().filter(Boolean).length}
              </p>
              <p className="mt-1 text-sm text-slate-400">Filled cells</p>
            </div>
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">{conflicts.size}</p>
              <p className="mt-1 text-sm text-slate-400">Conflicts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
