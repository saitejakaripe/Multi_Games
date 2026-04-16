"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Player = {
  name: string;
  tokenClass: string;
  accentClass: string;
  position: number;
};

type Jump = {
  from: number;
  to: number;
  kind: "snake" | "ladder";
  color: string;
};

type Point = {
  x: number;
  y: number;
};

const BOARD_SIZE = 10;
const CELL_UNIT = 10;

const JUMPS: Jump[] = [
  { from: 4, to: 25, kind: "ladder", color: "#c08457" },
  { from: 13, to: 46, kind: "ladder", color: "#a16207" },
  { from: 33, to: 49, kind: "ladder", color: "#92400e" },
  { from: 42, to: 63, kind: "ladder", color: "#d97706" },
  { from: 50, to: 69, kind: "ladder", color: "#b45309" },
  { from: 62, to: 81, kind: "ladder", color: "#854d0e" },
  { from: 74, to: 92, kind: "ladder", color: "#78350f" },
  { from: 27, to: 5, kind: "snake", color: "#ef4444" },
  { from: 40, to: 3, kind: "snake", color: "#ec4899" },
  { from: 43, to: 18, kind: "snake", color: "#f97316" },
  { from: 54, to: 31, kind: "snake", color: "#14b8a6" },
  { from: 66, to: 45, kind: "snake", color: "#10b981" },
  { from: 76, to: 58, kind: "snake", color: "#22c55e" },
  { from: 99, to: 41, kind: "snake", color: "#8b5cf6" },
];

const JUMP_MAP = Object.fromEntries(JUMPS.map((jump) => [jump.from, jump.to])) as Record<number, number>;

const TILE_COLORS = [
  "bg-[#fde68a]",
  "bg-[#93c5fd]",
  "bg-[#86efac]",
  "bg-[#fca5a5]",
  "bg-[#c4b5fd]",
];

const INITIAL_PLAYERS: Player[] = [
  { name: "You", tokenClass: "bg-amber-400", accentClass: "text-amber-200", position: 1 },
  { name: "Computer", tokenClass: "bg-cyan-400", accentClass: "text-cyan-200", position: 1 },
];

function getBoardNumbers() {
  const rows: number[][] = [];

  for (let visualRow = 0; visualRow < BOARD_SIZE; visualRow += 1) {
    const rowFromBottom = BOARD_SIZE - 1 - visualRow;
    const rowStart = rowFromBottom * BOARD_SIZE + 1;
    const numbers = Array.from({ length: BOARD_SIZE }, (_, index) => rowStart + index);
    rows.push(rowFromBottom % 2 === 0 ? numbers : numbers.reverse());
  }

  return rows;
}

function getCellCenter(cell: number): Point {
  const index = cell - 1;
  const rowFromBottom = Math.floor(index / BOARD_SIZE);
  const columnInRow = index % BOARD_SIZE;
  const serpentineColumn =
    rowFromBottom % 2 === 0 ? columnInRow : BOARD_SIZE - 1 - columnInRow;

  return {
    x: serpentineColumn * CELL_UNIT + CELL_UNIT / 2,
    y: (BOARD_SIZE - 1 - rowFromBottom) * CELL_UNIT + CELL_UNIT / 2,
  };
}

function getTokenOffsets(count: number) {
  if (count <= 1) return [{ left: "50%", top: "62%" }];
  if (count === 2) {
    return [
      { left: "39%", top: "62%" },
      { left: "61%", top: "62%" },
    ];
  }
  if (count === 3) {
    return [
      { left: "50%", top: "46%" },
      { left: "38%", top: "70%" },
      { left: "62%", top: "70%" },
    ];
  }
  return [
    { left: "38%", top: "48%" },
    { left: "62%", top: "48%" },
    { left: "38%", top: "74%" },
    { left: "62%", top: "74%" },
  ];
}

function renderLadder(jump: Jump) {
  const start = getCellCenter(jump.from);
  const end = getCellCenter(jump.to);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  const railOffset = 1.2;

  const leftStart = { x: start.x + nx * railOffset, y: start.y + ny * railOffset };
  const leftEnd = { x: end.x + nx * railOffset, y: end.y + ny * railOffset };
  const rightStart = { x: start.x - nx * railOffset, y: start.y - ny * railOffset };
  const rightEnd = { x: end.x - nx * railOffset, y: end.y - ny * railOffset };

  const rungCount = Math.max(4, Math.floor(length / 8));

  return (
    <g key={`ladder-${jump.from}-${jump.to}`}>
      <line x1={leftStart.x} y1={leftStart.y} x2={leftEnd.x} y2={leftEnd.y} stroke={jump.color} strokeWidth="0.9" strokeLinecap="round" />
      <line x1={rightStart.x} y1={rightStart.y} x2={rightEnd.x} y2={rightEnd.y} stroke={jump.color} strokeWidth="0.9" strokeLinecap="round" />
      {Array.from({ length: rungCount }, (_, index) => {
        const t = (index + 1) / (rungCount + 1);
        return (
          <line
            key={index}
            x1={leftStart.x + (leftEnd.x - leftStart.x) * t}
            y1={leftStart.y + (leftEnd.y - leftStart.y) * t}
            x2={rightStart.x + (rightEnd.x - rightStart.x) * t}
            y2={rightStart.y + (rightEnd.y - rightStart.y) * t}
            stroke="#f8d89b"
            strokeWidth="0.72"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function renderSnake(jump: Jump) {
  const head = getCellCenter(jump.from);
  const tail = getCellCenter(jump.to);
  const control1 = { x: head.x + (tail.x > head.x ? 7 : -7), y: head.y + 12 };
  const control2 = { x: tail.x + (tail.x > head.x ? -7 : 7), y: tail.y - 12 };
  const bodyPath = `M ${head.x} ${head.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${tail.x} ${tail.y}`;

  return (
    <g key={`snake-${jump.from}-${jump.to}`}>
      <path d={bodyPath} fill="none" stroke={jump.color} strokeWidth="1.9" strokeLinecap="round" />
      <path d={bodyPath} fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="0.45" strokeLinecap="round" strokeDasharray="1.8 1.1" />
      <circle cx={head.x} cy={head.y} r="1.9" fill={jump.color} />
      <circle cx={head.x - 0.5} cy={head.y - 0.25} r="0.16" fill="#111827" />
      <circle cx={head.x + 0.5} cy={head.y - 0.25} r="0.16" fill="#111827" />
      <path d={`M ${tail.x - 0.8} ${tail.y + 0.65} Q ${tail.x} ${tail.y + 1.55} ${tail.x + 0.8} ${tail.y + 0.65}`} fill="none" stroke={jump.color} strokeWidth="0.35" strokeLinecap="round" />
    </g>
  );
}

const boardNumbers = getBoardNumbers();

export function SnakesAndLaddersGame() {
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [message, setMessage] = useState("You begin. Roll the dice to start the race.");
  const [winner, setWinner] = useState<string | null>(null);
  const [aiRolling, setAiRolling] = useState(false);
  const aiTurnTimeoutRef = useRef<number | null>(null);

  const takeTurn = useCallback((playerIndex: number) => {
    if (winner) return;

    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceValue(roll);

    const player = players[playerIndex];
    let landing = player.position + roll;
    let exactRollBlocked = false;

    if (landing > 100) {
      landing = player.position;
      exactRollBlocked = true;
    }

    const jumpedTo = JUMP_MAP[landing];
    const finalPosition = jumpedTo ?? landing;

    const updatedPlayers = players.map((entry, index) =>
      index === playerIndex ? { ...entry, position: finalPosition } : entry,
    );
    setPlayers(updatedPlayers);

    if (finalPosition === 100) {
      setWinner(player.name);
      setAiRolling(false);
      setMessage(`${player.name} rolled ${roll} and won by landing exactly on 100.`);
      return;
    }

    const jumpMessage = jumpedTo
      ? jumpedTo > landing
        ? ` Climbed a ladder from ${landing} to ${jumpedTo}.`
        : ` Slid down a snake from ${landing} to ${jumpedTo}.`
      : "";
    const exactRollMessage = exactRollBlocked ? " Exact roll required to reach 100." : "";

    setMessage(
      `${player.name} rolled ${roll} and moved to ${finalPosition}.${jumpMessage}${exactRollMessage}`,
    );
    setCurrentPlayer((playerIndex + 1) % players.length);
    setAiRolling(false);
  }, [players, winner]);

  function rollDice() {
    if (winner || currentPlayer !== 0 || aiRolling) return;
    takeTurn(0);
  }

  function resetGame() {
    if (aiTurnTimeoutRef.current !== null) {
      window.clearTimeout(aiTurnTimeoutRef.current);
      aiTurnTimeoutRef.current = null;
    }
    setPlayers(INITIAL_PLAYERS);
    setCurrentPlayer(0);
    setDiceValue(null);
    setWinner(null);
    setAiRolling(false);
    setMessage("You begin. Roll the dice to start the race.");
  }

  const playersByCell = useMemo(() => {
    return players.reduce<Record<number, Player[]>>((acc, player) => {
      acc[player.position] = acc[player.position] ? [...acc[player.position], player] : [player];
      return acc;
    }, {});
  }, [players]);

  useEffect(() => {
    if (winner || currentPlayer !== 1) {
      return;
    }

    aiTurnTimeoutRef.current = window.setTimeout(() => {
      takeTurn(1);
      aiTurnTimeoutRef.current = null;
    }, 900);

    return () => {
      if (aiTurnTimeoutRef.current !== null) {
        window.clearTimeout(aiTurnTimeoutRef.current);
        aiTurnTimeoutRef.current = null;
      }
    };
  }, [currentPlayer, winner, takeTurn]);

  return (
    <div className="space-y-6">
      <div className="surface-panel">
        <div className="mx-auto w-full max-w-[52rem]">
          <div className="rounded-[2.2rem] bg-[linear-gradient(180deg,#fef3c7_0%,#ffedd5_40%,#e0f2fe_100%)] p-4 shadow-[0_28px_90px_rgba(0,0,0,0.24)]">
            <div className="rounded-[1.9rem] border-[8px] border-[#8b5e34] bg-[#f6efe0] p-3 shadow-[inset_0_2px_0_rgba(255,255,255,0.4)]">
              <div className="relative aspect-square overflow-hidden rounded-[1.3rem] border-[4px] border-[#365314] bg-[#fff9ea] p-2">
                <div className="grid h-full grid-cols-10 gap-[3px] rounded-[1rem] bg-[#365314]/20 p-[3px]">
                  {boardNumbers.flat().map((cell, index) => {
                    const isStart = cell === 1;
                    const isFinish = cell === 100;
                    const tileClass = TILE_COLORS[index % TILE_COLORS.length];
                    const cellPlayers = playersByCell[cell] ?? [];
                    const offsets = getTokenOffsets(cellPlayers.length);

                    return (
                      <div
                        key={cell}
                        className={`relative aspect-square overflow-hidden rounded-[0.55rem] border border-white/70 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] ${
                          isStart
                            ? "bg-gradient-to-br from-emerald-300 to-emerald-500"
                            : isFinish
                              ? "bg-gradient-to-br from-amber-200 to-orange-400"
                              : tileClass
                        }`}
                      >
                        <span className="font-mono text-[0.72rem] font-semibold text-slate-800 sm:text-[1rem]">
                          {cell}
                        </span>
                        {isStart ? (
                          <span className="absolute bottom-1 left-1 text-[0.48rem] font-bold uppercase tracking-[0.18em] text-slate-950/80 sm:text-[0.58rem]">
                            Start
                          </span>
                        ) : null}
                        {isFinish ? (
                          <span className="absolute bottom-1 left-1 text-[0.48rem] font-bold uppercase tracking-[0.18em] text-slate-950/80 sm:text-[0.58rem]">
                            Finish
                          </span>
                        ) : null}

                        {cellPlayers.length > 0 ? (
                          <div className="absolute inset-0">
                            {cellPlayers.map((player, playerIndex) => (
                              <span
                                key={player.name}
                                className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/90 shadow-[0_4px_10px_rgba(0,0,0,0.2)] sm:h-6 sm:w-6 ${player.tokenClass}`}
                                style={offsets[playerIndex]}
                              >
                                <span className="text-[0.55rem] font-bold text-slate-950 sm:text-[0.65rem]">
                                  {player.name[0]}
                                </span>
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                <svg
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)]"
                  aria-hidden="true"
                >
                  {JUMPS.filter((jump) => jump.kind === "ladder").map(renderLadder)}
                  {JUMPS.filter((jump) => jump.kind === "snake").map(renderSnake)}
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="surface-panel">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">Turn status</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {winner ? `${winner} wins` : currentPlayer === 0 ? "Your turn" : "Computer turn"}
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{message}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={rollDice}
                disabled={currentPlayer !== 0 || aiRolling || winner !== null}
                className="game-button game-button-primary disabled:opacity-50"
              >
                Roll dice
              </button>
              <div className="game-stat px-4 py-3">
                <p className="font-mono text-2xl text-white">{diceValue ?? "—"}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="surface-panel md:min-w-[14rem]">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">Players</p>
          <div className="mt-4 space-y-3">
            {players.map((player, index) => (
              <div key={player.name} className="game-stat flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`h-4 w-4 rounded-full border border-white/80 ${player.tokenClass}`} />
                  <p className={`${player.accentClass} font-medium`}>
                    {player.name}
                    {index === currentPlayer && !winner ? " • turn" : ""}
                  </p>
                </div>
                <p className="font-mono text-slate-300">{player.position}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-panel md:min-w-[14rem]">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">Controls</p>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            Roll on your turn, then watch the computer answer automatically. Reach 100 with an exact roll.
          </p>
          <button type="button" onClick={resetGame} className="game-button game-button-secondary mt-4 w-full">
            Restart match
          </button>
        </div>
      </div>
    </div>
  );
}
