"use client";

import { useMemo, useState } from "react";

type PlayerColor = "red" | "green" | "yellow" | "blue";

type Cell = {
  row: number;
  col: number;
};

type Token = {
  id: string;
  color: PlayerColor;
  progress: number;
};

const COLORS: PlayerColor[] = ["red", "green", "yellow", "blue"];
const PLAYER_COUNT_OPTIONS = [2, 3, 4] as const;
const TOKENS_PER_PLAYER = 4;
const ENTRY_ROLL = 6;
const MAIN_TRACK_STEPS = 50;
const HOME_LANE_STEPS = 6;
const FINISH_PROGRESS = MAIN_TRACK_STEPS + HOME_LANE_STEPS + 1;

const PATH: Cell[] = [
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 },
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  { row: 0, col: 7 },
  { row: 0, col: 8 },
  { row: 1, col: 8 },
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 },
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  { row: 7, col: 14 },
  { row: 8, col: 14 },
  { row: 8, col: 13 },
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 },
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  { row: 14, col: 7 },
  { row: 14, col: 6 },
  { row: 13, col: 6 },
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 },
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  { row: 7, col: 0 },
  { row: 6, col: 0 },
];

const START_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

const HOME_LANES: Record<PlayerColor, Cell[]> = {
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
    { row: 7, col: 6 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
    { row: 6, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
    { row: 7, col: 8 },
  ],
  blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
    { row: 8, col: 7 },
  ],
};

const YARDS: Record<PlayerColor, Cell[]> = {
  red: [
    { row: 2, col: 2 },
    { row: 2, col: 4 },
    { row: 4, col: 2 },
    { row: 4, col: 4 },
  ],
  green: [
    { row: 2, col: 10 },
    { row: 2, col: 12 },
    { row: 4, col: 10 },
    { row: 4, col: 12 },
  ],
  yellow: [
    { row: 10, col: 10 },
    { row: 10, col: 12 },
    { row: 12, col: 10 },
    { row: 12, col: 12 },
  ],
  blue: [
    { row: 10, col: 2 },
    { row: 10, col: 4 },
    { row: 12, col: 2 },
    { row: 12, col: 4 },
  ],
};

const COLOR_CLASSES: Record<
  PlayerColor,
  { token: string; tokenText: string; area: string; lane: string; text: string; slot: string; star: string }
> = {
  red: {
    token: "bg-rose-500 border-rose-200",
    tokenText: "text-white",
    area: "bg-rose-500/25",
    lane: "bg-rose-500/35",
    text: "text-rose-200",
    slot: "bg-white/90 border-rose-300/70",
    star: "text-rose-500",
  },
  green: {
    token: "bg-emerald-500 border-emerald-200",
    tokenText: "text-white",
    area: "bg-emerald-500/25",
    lane: "bg-emerald-500/35",
    text: "text-emerald-200",
    slot: "bg-white/90 border-emerald-300/70",
    star: "text-emerald-500",
  },
  yellow: {
    token: "bg-amber-400 border-amber-50",
    tokenText: "text-slate-950",
    area: "bg-amber-400/25",
    lane: "bg-amber-400/35",
    text: "text-amber-100",
    slot: "bg-white/90 border-amber-300/80",
    star: "text-amber-500",
  },
  blue: {
    token: "bg-sky-500 border-sky-200",
    tokenText: "text-white",
    area: "bg-sky-500/25",
    lane: "bg-sky-500/35",
    text: "text-sky-200",
    slot: "bg-white/90 border-sky-300/70",
    star: "text-sky-500",
  },
};

const PLAYER_LABELS: Record<PlayerColor, string> = {
  red: "Red",
  green: "Green",
  yellow: "Yellow",
  blue: "Blue",
};

function getActiveColors(playerCount: number) {
  if (playerCount === 2) return ["red", "yellow"] as PlayerColor[];
  if (playerCount === 3) return ["red", "green", "yellow"] as PlayerColor[];
  return COLORS;
}

function createTokens(activeColors: PlayerColor[]) {
  return activeColors.flatMap((color) =>
    Array.from({ length: TOKENS_PER_PLAYER }, (_, index) => ({
      id: `${color}-${index + 1}`,
      color,
      progress: -1,
    })),
  );
}

function getAbsoluteTrackIndex(color: PlayerColor, progress: number) {
  return (START_INDEX[color] + progress) % PATH.length;
}

function getTokenCell(token: Token) {
  if (token.progress < 0) return null;
  if (token.progress <= MAIN_TRACK_STEPS) {
    return PATH[getAbsoluteTrackIndex(token.color, token.progress)];
  }
  if (token.progress < FINISH_PROGRESS) {
    return HOME_LANES[token.color][token.progress - MAIN_TRACK_STEPS - 1];
  }
  return null;
}

function isSafePosition(token: Token) {
  if (token.progress < 0 || token.progress > MAIN_TRACK_STEPS) {
    return false;
  }
  return SAFE_CELLS.has(getAbsoluteTrackIndex(token.color, token.progress));
}

function canMoveToken(token: Token, diceValue: number) {
  if (token.progress === FINISH_PROGRESS) return false;
  if (token.progress < 0) return diceValue === ENTRY_ROLL;
  return token.progress + diceValue <= FINISH_PROGRESS;
}

function getNextTurnIndex(currentTurn: number, totalPlayers: number) {
  return (currentTurn + 1) % totalPlayers;
}

function getCellKey(cell: Cell) {
  return `${cell.row}-${cell.col}`;
}

function isHomeAreaCell(color: PlayerColor, row: number, col: number) {
  if (color === "red") return row <= 5 && col <= 5;
  if (color === "green") return row <= 5 && col >= 9;
  if (color === "yellow") return row >= 9 && col >= 9;
  return row >= 9 && col <= 5;
}

export function LudoGame() {
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(4);
  const [activeColors, setActiveColors] = useState<PlayerColor[]>(getActiveColors(4));
  const [tokens, setTokens] = useState<Token[]>(createTokens(getActiveColors(4)));
  const [currentTurn, setCurrentTurn] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [message, setMessage] = useState("Red starts. Roll the dice.");
  const [winner, setWinner] = useState<PlayerColor | null>(null);
  const [consecutiveSixes, setConsecutiveSixes] = useState(0);

  const currentColor = activeColors[currentTurn];

  const movableTokenIds = useMemo(() => {
    if (diceValue === null || !currentColor) return new Set<string>();
    return new Set(
      tokens
        .filter((token) => token.color === currentColor && canMoveToken(token, diceValue))
        .map((token) => token.id),
    );
  }, [tokens, diceValue, currentColor]);

  const tokensByCell = useMemo(() => {
    const byCell = tokens.reduce<Record<string, Token[]>>((acc, token) => {
      const cell = getTokenCell(token);
      if (!cell) return acc;
      const key = getCellKey(cell);
      acc[key] = acc[key] ? [...acc[key], token] : [token];
      return acc;
    }, {});

    activeColors.forEach((color) => {
      const yardSlots = YARDS[color];
      const homeTokens = tokens.filter((token) => token.color === color && token.progress < 0);
      homeTokens.forEach((token, index) => {
        const slot = yardSlots[index];
        if (!slot) return;
        const key = getCellKey(slot);
        byCell[key] = byCell[key] ? [...byCell[key], token] : [token];
      });
    });

    return byCell;
  }, [tokens, activeColors]);

  const finishedCounts = useMemo(() => {
    return activeColors.reduce<Record<PlayerColor, number>>(
      (acc, color) => {
        acc[color] = tokens.filter(
          (token) => token.color === color && token.progress === FINISH_PROGRESS,
        ).length;
        return acc;
      },
      { red: 0, green: 0, yellow: 0, blue: 0 },
    );
  }, [tokens, activeColors]);

  const yardSlotKeys = useMemo(() => {
    return new Set(
      activeColors.flatMap((color) => YARDS[color].map((cell) => getCellKey(cell))),
    );
  }, [activeColors]);

  const yardSlotColorByKey = useMemo(() => {
    return activeColors.reduce<Record<string, PlayerColor>>((acc, color) => {
      YARDS[color].forEach((cell) => {
        acc[getCellKey(cell)] = color;
      });
      return acc;
    }, {});
  }, [activeColors]);

  function advanceTurn(nextConsecutiveSixes = 0) {
    const nextTurn = getNextTurnIndex(currentTurn, activeColors.length);
    setCurrentTurn(nextTurn);
    setDiceValue(null);
    setConsecutiveSixes(nextConsecutiveSixes);
    setMessage(`${PLAYER_LABELS[activeColors[nextTurn]]} to roll.`);
  }

  function resetMatch(nextPlayerCount = playerCount) {
    const nextColors = getActiveColors(nextPlayerCount);
    setPlayerCount(nextPlayerCount as 2 | 3 | 4);
    setActiveColors(nextColors);
    setTokens(createTokens(nextColors));
    setCurrentTurn(0);
    setDiceValue(null);
    setWinner(null);
    setConsecutiveSixes(0);
    setMessage(`${PLAYER_LABELS[nextColors[0]]} starts. Roll the dice.`);
  }

  function rollDice() {
    if (diceValue !== null || winner) {
      return;
    }

    const roll = Math.floor(Math.random() * 6) + 1;
    const nextSixCount = roll === 6 ? consecutiveSixes + 1 : 0;

    if (nextSixCount === 3) {
      setDiceValue(null);
      setConsecutiveSixes(0);
      setMessage(`${PLAYER_LABELS[currentColor]} rolled three 6s in a row and forfeits the turn.`);
      const nextTurn = getNextTurnIndex(currentTurn, activeColors.length);
      window.setTimeout(() => {
        setCurrentTurn(nextTurn);
        setMessage(`${PLAYER_LABELS[activeColors[nextTurn]]} to roll.`);
      }, 900);
      return;
    }

    setDiceValue(roll);
    setConsecutiveSixes(nextSixCount);

    const possibleMoves = tokens.filter(
      (token) => token.color === currentColor && canMoveToken(token, roll),
    );

    if (possibleMoves.length === 0) {
      setMessage(`${PLAYER_LABELS[currentColor]} rolled ${roll} but has no legal move.`);
      window.setTimeout(() => {
        if (roll === 6) {
          setDiceValue(null);
          setMessage(`${PLAYER_LABELS[currentColor]} rolled a 6 and rolls again.`);
          return;
        }
        advanceTurn();
      }, 900);
      return;
    }

    setMessage(`${PLAYER_LABELS[currentColor]} rolled ${roll}. Select a token to move.`);
  }

  function moveToken(tokenId: string) {
    if (diceValue === null || !movableTokenIds.has(tokenId)) {
      return;
    }

    const movingToken = tokens.find((token) => token.id === tokenId);
    if (!movingToken) return;

    const nextProgress =
      movingToken.progress < 0 ? 0 : movingToken.progress + diceValue;

    let nextTokens = tokens.map((token) =>
      token.id === tokenId ? { ...token, progress: nextProgress } : token,
    );

    const updatedToken = nextTokens.find((token) => token.id === tokenId)!;
    const landingCell = getTokenCell(updatedToken);
    let capturedCount = 0;

    if (landingCell && updatedToken.progress <= MAIN_TRACK_STEPS && !isSafePosition(updatedToken)) {
      const landingKey = getCellKey(landingCell);
      nextTokens = nextTokens.map((token) => {
        if (
          token.id !== tokenId &&
          token.color !== updatedToken.color &&
          token.progress >= 0 &&
          token.progress <= MAIN_TRACK_STEPS
        ) {
          const cell = getTokenCell(token);
          if (cell && getCellKey(cell) === landingKey) {
            capturedCount += 1;
            return { ...token, progress: -1 };
          }
        }
        return token;
      });
    }

    const playerFinishedCount = nextTokens.filter(
      (token) => token.color === currentColor && token.progress === FINISH_PROGRESS,
    ).length;

    setTokens(nextTokens);
    setDiceValue(null);
    if (playerFinishedCount === TOKENS_PER_PLAYER) {
      setWinner(currentColor);
      setMessage(`${PLAYER_LABELS[currentColor]} wins the match.`);
      return;
    }

    const finishedThisMove = nextProgress === FINISH_PROGRESS;
    const keepTurn = diceValue === 6;

    if (finishedThisMove) {
      setMessage(`${PLAYER_LABELS[currentColor]} moved a token home.`);
    } else if (capturedCount > 0) {
      setMessage(`${PLAYER_LABELS[currentColor]} captured ${capturedCount} token${capturedCount > 1 ? "s" : ""}.`);
    } else {
      setMessage(`${PLAYER_LABELS[currentColor]} completed the move.`);
    }

    if (keepTurn) {
      setMessage(`${PLAYER_LABELS[currentColor]} rolled a 6 and gets another turn.`);
      return;
    }

    setConsecutiveSixes(0);
    const nextTurn = getNextTurnIndex(currentTurn, activeColors.length);
    setCurrentTurn(nextTurn);
    setMessage(`${PLAYER_LABELS[activeColors[nextTurn]]} to roll.`);
  }

  function renderToken(token: Token, variant: "board" | "yard" = "board") {
    const isMovable = movableTokenIds.has(token.id) && token.color === currentColor && diceValue !== null;
    return (
      <button
        key={token.id}
        type="button"
        onClick={() => moveToken(token.id)}
        disabled={!isMovable}
        className={`flex items-center justify-center rounded-full border-2 shadow-[0_4px_10px_rgba(0,0,0,0.2)] transition ${
          variant === "yard" ? "h-11 w-11 text-[0.78rem]" : "h-5 w-5 text-[0.55rem]"
        } ${COLOR_CLASSES[token.color].token} ${
          isMovable ? "ring-2 ring-cyan-300/80 scale-105" : ""
        }`}
      >
        <span className={`font-mono ${COLOR_CLASSES[token.color].tokenText}`}>
          {token.id.split("-")[1]}
        </span>
      </button>
    );
  }

  return (
    <div className="space-y-6">
      <div className="surface-panel">
        <div className="mx-auto w-full max-w-[48rem]">
          <div className="aspect-square rounded-[2rem] bg-[#f6f1df] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
            <div className="grid h-full grid-cols-15 gap-[2px] rounded-[1.6rem] border-[6px] border-[#23403a] bg-[#23403a] p-[2px]">
            {Array.from({ length: 225 }, (_, index) => {
              const row = Math.floor(index / 15);
              const col = index % 15;
              const key = `${row}-${col}`;
              const cellTokens = tokensByCell[key] ?? [];

              const pathIndex = PATH.findIndex((cell) => cell.row === row && cell.col === col);
              const isPath = pathIndex >= 0;
              const isYardSlot = yardSlotKeys.has(key);
              const yardSlotColor = yardSlotColorByKey[key];
              const laneColor = COLORS.find((color) =>
                HOME_LANES[color].some((cell) => cell.row === row && cell.col === col),
              );
              const homeColor = COLORS.find((color) => isHomeAreaCell(color, row, col));
              const isCenter = row >= 6 && row <= 8 && col >= 6 && col <= 8;

              let cellClass = "bg-[#fffdf7]";
              if (homeColor && !isPath && !laneColor && !isCenter) {
                cellClass = `${COLOR_CLASSES[homeColor].area} border-transparent`;
              }
              if (laneColor) {
                cellClass = `${COLOR_CLASSES[laneColor].lane} border-transparent`;
              }
              if (isPath) {
                cellClass = "bg-[#fffdf7]";
              }
              if (isCenter) {
                cellClass =
                  "bg-[conic-gradient(from_45deg,_#f43f5e_0_25%,_#22c55e_25%_50%,_#facc15_50%_75%,_#0ea5e9_75%_100%)]";
              }
              if (isYardSlot && yardSlotColor) {
                cellClass = `${COLOR_CLASSES[yardSlotColor].slot} shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]`;
              }

              const safeColor =
                pathIndex >= 0
                  ? pathIndex === 0 || pathIndex === 47
                    ? "red"
                    : pathIndex === 13 || pathIndex === 8
                      ? "green"
                      : pathIndex === 26 || pathIndex === 21
                        ? "yellow"
                        : "blue"
                  : null;

              return (
                <div
                  key={key}
                  className={`board-cell ${
                    isYardSlot
                      ? "min-h-0 rounded-[0.85rem] border-[3px]"
                      : isCenter
                        ? "min-h-0 rounded-[0.2rem] border border-[#23403a]"
                        : "min-h-0 rounded-[0.2rem] border border-[#23403a]/30"
                  } aspect-square ${cellClass}`}
                >
                  {cellTokens.length > 0 ? (
                    <div
                      className={`flex flex-wrap items-center justify-center ${
                        isYardSlot ? "h-full w-full gap-0" : "gap-1"
                      }`}
                    >
                      {cellTokens.map((token) => renderToken(token, isYardSlot ? "yard" : "board"))}
                    </div>
                  ) : SAFE_CELLS.has(pathIndex) ? (
                    <span className={`text-[0.7rem] font-mono ${safeColor ? COLOR_CLASSES[safeColor].star : "text-slate-700"}`}>
                      ★
                    </span>
                  ) : null}
                </div>
              );
            })}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="surface-panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">Match</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {winner ? `${PLAYER_LABELS[winner]} wins` : `${PLAYER_LABELS[currentColor]} turn`}
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{message}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={rollDice}
                disabled={diceValue !== null}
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
          <div className="mt-4 flex flex-wrap gap-2">
            {PLAYER_COUNT_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => resetMatch(count)}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  playerCount === count
                    ? "bg-cyan-300 text-slate-950"
                    : "bg-white/6 text-slate-300"
                }`}
              >
                {count}P
              </button>
            ))}
          </div>
        </div>

        <div className="surface-panel md:min-w-[14rem]">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">Status</p>
          <div className="mt-4 space-y-2">
            {activeColors.map((color) => (
              <div key={color} className="flex items-center justify-between text-sm">
                <span className={`font-mono ${COLOR_CLASSES[color].text}`}>{PLAYER_LABELS[color]}</span>
                <span className="text-slate-300">{finishedCounts[color]}/4 home</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => resetMatch()}
            className="game-button game-button-secondary mt-4 w-full"
          >
            Restart match
          </button>
        </div>
      </div>
    </div>
  );
}
