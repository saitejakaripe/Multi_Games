"use client";

import { useEffect, useRef, useState } from "react";

type PlayerSide = "human" | "computer";

type Disk = {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  pocketed: boolean;
  type: "coin" | "striker";
  owner?: PlayerSide;
};

type ShotSummary = {
  humanPocketed: number;
  computerPocketed: number;
  strikerPocketed: boolean;
};

const BOARD_SIZE = 560;
const INNER_EDGE = 48;
const BORDER_GAP = 18;
const PLAYFIELD_INSET = INNER_EDGE + BORDER_GAP;
const POCKET_RADIUS = 20;
const POCKET_INSET = 16;
const STRIKER_RADIUS = 16;
const COIN_RADIUS = 13;
const FRICTION = 0.991;
const MIN_VELOCITY = 0.03;
const HUMAN_BASELINE_Y = BOARD_SIZE - 112;
const COMPUTER_BASELINE_Y = 112;
const BASELINE_MIN_X = 142;
const BASELINE_MAX_X = BOARD_SIZE - 142;
const BASELINE_GAP = 28;
const BASELINE_END_CIRCLE_RADIUS = 18;
const STRIKER_MARKING_GAP = 6;
const SIDE_BASELINE_X = 112;
const SIDE_BASELINE_TOP = 142;
const SIDE_BASELINE_BOTTOM = BOARD_SIZE - 142;
const CENTER_X = BOARD_SIZE / 2;
const CENTER_Y = BOARD_SIZE / 2;

const pocketPositions = [
  { x: INNER_EDGE + POCKET_INSET, y: INNER_EDGE + POCKET_INSET },
  { x: BOARD_SIZE - INNER_EDGE - POCKET_INSET, y: INNER_EDGE + POCKET_INSET },
  { x: INNER_EDGE + POCKET_INSET, y: BOARD_SIZE - INNER_EDGE - POCKET_INSET },
  { x: BOARD_SIZE - INNER_EDGE - POCKET_INSET, y: BOARD_SIZE - INNER_EDGE - POCKET_INSET },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getBaselineOffset(side: PlayerSide) {
  return side === "human" ? -BASELINE_GAP : BASELINE_GAP;
}

function getStrikerBaselineY(side: PlayerSide) {
  return (side === "human" ? HUMAN_BASELINE_Y : COMPUTER_BASELINE_Y) + getBaselineOffset(side) / 2;
}

function getStrikerXBounds() {
  return {
    min:
      BASELINE_MIN_X +
      BASELINE_END_CIRCLE_RADIUS +
      STRIKER_RADIUS +
      STRIKER_MARKING_GAP,
    max:
      BASELINE_MAX_X -
      BASELINE_END_CIRCLE_RADIUS -
      STRIKER_RADIUS -
      STRIKER_MARKING_GAP,
  };
}

function normalizeStrikerX(x?: number) {
  const bounds = getStrikerXBounds();
  return Math.round(clamp(x ?? CENTER_X, bounds.min, bounds.max));
}

function createInitialPieces() {
  const center = CENTER_X;
  const pieces: Disk[] = [
    {
      id: "striker",
      x: center,
      y: HUMAN_BASELINE_Y,
      vx: 0,
      vy: 0,
      radius: STRIKER_RADIUS,
      color: "#f4f7fb",
      pocketed: false,
      type: "striker",
    },
  ];

  const stepX = COIN_RADIUS * 1.86;
  const stepY = COIN_RADIUS * 1.62;
  const rowPattern = [2, 4, 6, 4, 2];
  const rackPositions: Array<{ dx: number; dy: number; owner: PlayerSide }> = [];
  const owners: PlayerSide[] = [
    "human",
    "computer",
    "computer",
    "human",
    "human",
    "computer",
    "computer",
    "human",
    "human",
    "computer",
    "computer",
    "human",
    "human",
    "computer",
    "computer",
    "human",
    "human",
    "computer",
  ];
  let ownerIndex = 0;

  rowPattern.forEach((count, rowIndex) => {
    const dy = (rowIndex - 2) * stepY;
    const rowOffset = ((count - 1) * stepX) / 2;
    for (let index = 0; index < count; index += 1) {
      const dx = index * stepX - rowOffset;
      const owner = owners[ownerIndex];
      ownerIndex += 1;
      rackPositions.push({ dx, dy, owner });
    }
  });

  rackPositions.forEach(({ dx, dy, owner }, index) => {
    pieces.push({
      id: `coin-${owner}-${index}`,
      x: center + dx,
      y: CENTER_Y + dy,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      color: owner === "human" ? "#f6efe3" : "#1a1a1a",
      pocketed: false,
      type: "coin",
      owner,
    });
  });

  return pieces;
}

function findNearestPocket(x: number, y: number) {
  return pocketPositions.reduce((best, pocket) => {
    const distance = Math.hypot(pocket.x - x, pocket.y - y);
    if (!best || distance < best.distance) {
      return { pocket, distance };
    }
    return best;
  }, null as null | { pocket: { x: number; y: number }; distance: number })?.pocket;
}

export function CarromGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const piecesRef = useRef<Disk[]>(createInitialPieces());
  const dragPointRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const interactionModeRef = useRef<"idle" | "position" | "aim">("idle");
  const rafRef = useRef<number | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const wasMovingRef = useRef(false);
  const shotSummaryRef = useRef<ShotSummary>({
    humanPocketed: 0,
    computerPocketed: 0,
    strikerPocketed: false,
  });

  const [currentTurn, setCurrentTurn] = useState<PlayerSide>("human");
  const [humanScore, setHumanScore] = useState(0);
  const [computerScore, setComputerScore] = useState(0);
  const [shots, setShots] = useState(0);
  const [message, setMessage] = useState("Your turn. Drag from the striker on the bottom baseline to shoot.");
  const [isDragging, setIsDragging] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [selectedStriker, setSelectedStriker] = useState(false);
  const [winner, setWinner] = useState<PlayerSide | null>(null);

  const humanRemaining = 9 - humanScore;
  const computerRemaining = 9 - computerScore;

  function resetShotSummary() {
    shotSummaryRef.current = {
      humanPocketed: 0,
      computerPocketed: 0,
      strikerPocketed: false,
    };
  }

  function placeStriker(side: PlayerSide, x?: number) {
    const striker = piecesRef.current.find((piece) => piece.id === "striker");
    if (!striker) return;
    striker.pocketed = false;
    striker.vx = 0;
    striker.vy = 0;
    striker.x = normalizeStrikerX(x);
    striker.y = getStrikerBaselineY(side);
  }

  function resetHumanStriker() {
    placeStriker("human");
    dragPointRef.current = null;
    pointerStartRef.current = null;
    interactionModeRef.current = "idle";
    setIsDragging(false);
    setSelectedStriker(false);
  }

  function finishTurn() {
    const summary = shotSummaryRef.current;
    const nextHumanScore =
      humanScore + summary.humanPocketed - (summary.strikerPocketed && currentTurn === "human" ? 1 : 0);
    const nextComputerScore =
      computerScore +
      summary.computerPocketed -
      (summary.strikerPocketed && currentTurn === "computer" ? 1 : 0);

    const safeHumanScore = clamp(nextHumanScore, 0, 9);
    const safeComputerScore = clamp(nextComputerScore, 0, 9);
    setHumanScore(safeHumanScore);
    setComputerScore(safeComputerScore);

    if (safeHumanScore >= 9) {
      setWinner("human");
      setMessage("You cleared all 9 white coins and won the board.");
      setCurrentTurn("human");
      placeStriker("human");
      resetShotSummary();
      return;
    }

    if (safeComputerScore >= 9) {
      setWinner("computer");
      setMessage("The computer cleared all 9 black coins and won the board.");
      setCurrentTurn("computer");
      placeStriker("computer");
      resetShotSummary();
      return;
    }

    const scoredOwnCoin =
      currentTurn === "human"
        ? summary.humanPocketed > 0 && !summary.strikerPocketed
        : summary.computerPocketed > 0 && !summary.strikerPocketed;
    const nextTurn = scoredOwnCoin ? currentTurn : currentTurn === "human" ? "computer" : "human";

    placeStriker(nextTurn);
    setCurrentTurn(nextTurn);
    dragPointRef.current = null;
    pointerStartRef.current = null;
    interactionModeRef.current = "idle";
    setIsDragging(false);
    setSelectedStriker(false);

    if (summary.strikerPocketed) {
      setMessage(
        nextTurn === "human"
          ? "Foul on the last shot. Your striker was pocketed, so the computer gets the next turn."
          : "Computer fouled by pocketing the striker. Your turn from the bottom baseline.",
      );
    } else if (scoredOwnCoin) {
      setMessage(
        nextTurn === "human"
          ? "You pocketed one of your white coins. Shoot again."
          : "The computer pocketed one of its black coins and keeps the turn.",
      );
    } else {
      setMessage(
        nextTurn === "human"
          ? "Computer turn over. Your move from the bottom baseline."
          : "Your turn ended. The computer is preparing a reply.",
      );
    }

    resetShotSummary();
  }

  function drawBoard(context: CanvasRenderingContext2D, pieces: Disk[]) {
    context.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    const wood = context.createLinearGradient(0, 0, BOARD_SIZE, BOARD_SIZE);
    wood.addColorStop(0, "#bf8c55");
    wood.addColorStop(0.5, "#ddb27a");
    wood.addColorStop(1, "#aa7443");
    context.fillStyle = wood;
    context.fillRect(0, 0, BOARD_SIZE, BOARD_SIZE);

    context.fillStyle = "#f8e7c7";
    context.fillRect(INNER_EDGE, INNER_EDGE, BOARD_SIZE - INNER_EDGE * 2, BOARD_SIZE - INNER_EDGE * 2);

    context.strokeStyle = "#8a5a31";
    context.lineWidth = 6;
    context.strokeRect(INNER_EDGE, INNER_EDGE, BOARD_SIZE - INNER_EDGE * 2, BOARD_SIZE - INNER_EDGE * 2);

    context.strokeStyle = "#ab7a46";
    context.lineWidth = 2.5;
    context.strokeRect(PLAYFIELD_INSET, PLAYFIELD_INSET, BOARD_SIZE - PLAYFIELD_INSET * 2, BOARD_SIZE - PLAYFIELD_INSET * 2);

    context.strokeStyle = "#c28f55";
    context.lineWidth = 1.2;
    context.strokeRect(
      PLAYFIELD_INSET + BORDER_GAP,
      PLAYFIELD_INSET + BORDER_GAP,
      BOARD_SIZE - (PLAYFIELD_INSET + BORDER_GAP) * 2,
      BOARD_SIZE - (PLAYFIELD_INSET + BORDER_GAP) * 2,
    );

    pocketPositions.forEach((pocket) => {
      context.beginPath();
      context.fillStyle = "#26150c";
      context.arc(pocket.x, pocket.y, POCKET_RADIUS, 0, Math.PI * 2);
      context.fill();

      context.beginPath();
      context.strokeStyle = "rgba(0, 0, 0, 0.28)";
      context.lineWidth = 2;
      context.arc(pocket.x, pocket.y, POCKET_RADIUS + 6, 0, Math.PI * 2);
      context.stroke();
    });

    context.beginPath();
    context.strokeStyle = "#b33c26";
    context.lineWidth = 2.5;
    context.arc(CENTER_X, CENTER_Y, 46, 0, Math.PI * 2);
    context.stroke();

    context.beginPath();
    context.fillStyle = "#b33c26";
    context.arc(CENTER_X, CENTER_Y, 7, 0, Math.PI * 2);
    context.fill();

    context.beginPath();
    context.strokeStyle = "#d7a268";
    context.lineWidth = 1.1;
    context.arc(CENTER_X, CENTER_Y, 24, 0, Math.PI * 2);
    context.stroke();

    [HUMAN_BASELINE_Y, COMPUTER_BASELINE_Y].forEach((baselineY) => {
      const isHumanBaseline = baselineY === HUMAN_BASELINE_Y;
      const offset = isHumanBaseline ? -BASELINE_GAP : BASELINE_GAP;
      context.beginPath();
      context.strokeStyle = "#8f2c21";
      context.lineWidth = 2.6;
      context.moveTo(BASELINE_MIN_X, baselineY);
      context.lineTo(BASELINE_MAX_X, baselineY);
      context.stroke();

      context.beginPath();
      context.moveTo(BASELINE_MIN_X, baselineY + offset);
      context.lineTo(BASELINE_MAX_X, baselineY + offset);
      context.stroke();

      context.beginPath();
      context.arc(BASELINE_MIN_X, baselineY, 18, 0, Math.PI * 2);
      context.arc(BASELINE_MAX_X, baselineY, 18, 0, Math.PI * 2);
      context.stroke();

      context.beginPath();
      context.arc(CENTER_X, baselineY + offset / 2, 19, 0, Math.PI * 2);
      context.stroke();

      if (isHumanBaseline && !winner) {
        const { min, max } = getStrikerXBounds();
        const strikerLaneY = getStrikerBaselineY("human");
        context.beginPath();
        context.strokeStyle = "rgba(34, 211, 238, 0.25)";
        context.lineWidth = 1.5;
        context.moveTo(min, strikerLaneY);
        context.lineTo(max, strikerLaneY);
        context.stroke();
      }
    });

    [SIDE_BASELINE_X, BOARD_SIZE - SIDE_BASELINE_X].forEach((baselineX) => {
      const offset = baselineX === SIDE_BASELINE_X ? 28 : -28;
      context.beginPath();
      context.strokeStyle = "#8f2c21";
      context.lineWidth = 2.6;
      context.moveTo(baselineX, SIDE_BASELINE_TOP);
      context.lineTo(baselineX, SIDE_BASELINE_BOTTOM);
      context.stroke();

      context.beginPath();
      context.moveTo(baselineX + offset, SIDE_BASELINE_TOP);
      context.lineTo(baselineX + offset, SIDE_BASELINE_BOTTOM);
      context.stroke();

      context.beginPath();
      context.arc(baselineX, SIDE_BASELINE_TOP, 18, 0, Math.PI * 2);
      context.arc(baselineX, SIDE_BASELINE_BOTTOM, 18, 0, Math.PI * 2);
      context.stroke();
    });

    [
      { x: 128, y: 128, rotation: 0 },
      { x: BOARD_SIZE - 128, y: 128, rotation: Math.PI / 2 },
      { x: BOARD_SIZE - 128, y: BOARD_SIZE - 128, rotation: Math.PI },
      { x: 128, y: BOARD_SIZE - 128, rotation: -Math.PI / 2 },
    ].forEach(({ x, y, rotation }) => {
      context.save();
      context.translate(x, y);
      context.rotate(rotation);
      context.strokeStyle = "#b33c26";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(-18, 0);
      context.lineTo(16, 0);
      context.lineTo(0, -16);
      context.closePath();
      context.stroke();
      context.restore();
    });

    pieces.forEach((piece) => {
      if (piece.pocketed) return;
      context.beginPath();
      context.fillStyle = piece.color;
      context.arc(piece.x, piece.y, piece.radius, 0, Math.PI * 2);
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle =
        piece.type === "striker" ? "#224864" : piece.owner === "human" ? "#bfa776" : "#3d3d3d";
      context.stroke();

      if (piece.type === "striker") {
        if (selectedStriker && currentTurn === "human" && !winner && !isMoving) {
          context.beginPath();
          context.strokeStyle = "rgba(34, 211, 238, 0.9)";
          context.lineWidth = 3;
          context.arc(piece.x, piece.y, piece.radius + 6, 0, Math.PI * 2);
          context.stroke();
        }
        context.beginPath();
        context.strokeStyle = "#6dcff6";
        context.lineWidth = 1.5;
        context.arc(piece.x, piece.y, piece.radius - 4, 0, Math.PI * 2);
        context.stroke();
      }
    });

    const striker = pieces.find((piece) => piece.id === "striker");
    if (
      isDragging &&
      dragPointRef.current &&
      striker &&
      currentTurn === "human" &&
      !winner &&
      interactionModeRef.current === "aim"
    ) {
      context.beginPath();
      context.setLineDash([10, 8]);
      context.strokeStyle = "rgba(14, 165, 233, 0.9)";
      context.lineWidth = 3;
      context.moveTo(striker.x, striker.y);
      context.lineTo(dragPointRef.current.x, dragPointRef.current.y);
      context.stroke();
      context.setLineDash([]);
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const step = () => {
      const pieces = piecesRef.current;
      let moving = false;

      for (const piece of pieces) {
        if (piece.pocketed) continue;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.vx *= FRICTION;
        piece.vy *= FRICTION;

        if (Math.abs(piece.vx) > MIN_VELOCITY || Math.abs(piece.vy) > MIN_VELOCITY) {
          moving = true;
        } else {
          piece.vx = 0;
          piece.vy = 0;
        }

        if (piece.x - piece.radius <= INNER_EDGE || piece.x + piece.radius >= BOARD_SIZE - INNER_EDGE) {
          piece.vx *= -1;
          piece.x = clamp(piece.x, INNER_EDGE + piece.radius, BOARD_SIZE - INNER_EDGE - piece.radius);
        }
        if (piece.y - piece.radius <= INNER_EDGE || piece.y + piece.radius >= BOARD_SIZE - INNER_EDGE) {
          piece.vy *= -1;
          piece.y = clamp(piece.y, INNER_EDGE + piece.radius, BOARD_SIZE - INNER_EDGE - piece.radius);
        }
      }

      for (let i = 0; i < pieces.length; i += 1) {
        for (let j = i + 1; j < pieces.length; j += 1) {
          const a = pieces[i];
          const b = pieces[j];
          if (a.pocketed || b.pocketed) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy);
          const minDistance = a.radius + b.radius;
          if (distance <= 0 || distance >= minDistance) continue;

          const nx = dx / distance;
          const ny = dy / distance;
          const overlap = minDistance - distance;
          a.x -= nx * overlap * 0.5;
          a.y -= ny * overlap * 0.5;
          b.x += nx * overlap * 0.5;
          b.y += ny * overlap * 0.5;

          const dvx = b.vx - a.vx;
          const dvy = b.vy - a.vy;
          const impulse = dvx * nx + dvy * ny;
          if (impulse < 0) {
            const bounce = -impulse;
            a.vx -= bounce * nx;
            a.vy -= bounce * ny;
            b.vx += bounce * nx;
            b.vy += bounce * ny;
          }
        }
      }

      pieces.forEach((piece) => {
        if (piece.pocketed) return;
        const pocketed = pocketPositions.some(
          (pocket) => Math.hypot(piece.x - pocket.x, piece.y - pocket.y) < POCKET_RADIUS - 2,
        );
        if (!pocketed) return;

        piece.pocketed = true;
        piece.vx = 0;
        piece.vy = 0;

        if (piece.type === "coin") {
          if (piece.owner === "human") {
            shotSummaryRef.current.humanPocketed += 1;
          } else {
            shotSummaryRef.current.computerPocketed += 1;
          }
        } else {
          shotSummaryRef.current.strikerPocketed = true;
          piece.pocketed = false;
          placeStriker(currentTurn);
        }
      });

      if (wasMovingRef.current && !moving) {
        finishTurn();
      }

      wasMovingRef.current = moving;
      setIsMoving(moving);
      drawBoard(context, pieces);
      rafRef.current = window.requestAnimationFrame(step);
    };

    drawBoard(context, piecesRef.current);
    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  });

  useEffect(() => {
    if (winner || isMoving || currentTurn !== "computer") {
      return;
    }

    aiTimerRef.current = window.setTimeout(() => {
      const striker = piecesRef.current.find((piece) => piece.id === "striker");
      const computerCoins = piecesRef.current.filter(
        (piece) => piece.type === "coin" && piece.owner === "computer" && !piece.pocketed,
      );
      if (!striker || computerCoins.length === 0) return;

      const target = computerCoins.reduce((best, coin) => {
        const pocket = findNearestPocket(coin.x, coin.y);
        const score =
          Math.abs(coin.x - striker.x) +
          Math.abs(coin.y - striker.y) +
          (pocket ? Math.hypot(coin.x - pocket.x, coin.y - pocket.y) : 0);
        if (!best || score < best.score) {
          return { coin, score };
        }
        return best;
      }, null as null | { coin: Disk; score: number })?.coin;

      if (!target) return;

      const preferredX = clamp(target.x, BASELINE_MIN_X, BASELINE_MAX_X);
      placeStriker("computer", preferredX);

      const updatedStriker = piecesRef.current.find((piece) => piece.id === "striker");
      if (!updatedStriker) return;

      const pocket = findNearestPocket(target.x, target.y);
      const shotVectorX = pocket ? target.x - pocket.x : 0;
      const shotVectorY = pocket ? target.y - pocket.y : 0;
      const aimX = target.x + shotVectorX * 0.18;
      const aimY = target.y + shotVectorY * 0.18;
      const dx = aimX - updatedStriker.x;
      const dy = aimY - updatedStriker.y;
      const distance = Math.max(Math.hypot(dx, dy), 1);
      const speed = 7.2;

      updatedStriker.vx = (dx / distance) * speed;
      updatedStriker.vy = (dy / distance) * speed;
      resetShotSummary();
      wasMovingRef.current = true;
      setShots((current) => current + 1);
      setIsMoving(true);
      setMessage("Computer shoots from the top baseline.");
    }, 900);

    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
        aiTimerRef.current = null;
      }
    };
  }, [currentTurn, isMoving, winner]);

  function getCanvasPoint(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const scaleX = BOARD_SIZE / rect.width;
    const scaleY = BOARD_SIZE / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function isPointNearStriker(point: { x: number; y: number }, striker: Disk) {
    return Math.hypot(point.x - striker.x, point.y - striker.y) <= striker.radius + 18;
  }

  function isPointOnHumanBaseline(point: { x: number; y: number }) {
    return Math.abs(point.y - getStrikerBaselineY("human")) <= 24;
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (winner || isMoving || currentTurn !== "human") return;
    const striker = piecesRef.current.find((piece) => piece.id === "striker");
    if (!striker) return;
    const point = getCanvasPoint(event);
    event.currentTarget.setPointerCapture(event.pointerId);

    if (isPointNearStriker(point, striker)) {
      setSelectedStriker(true);
      pointerStartRef.current = point;
      dragPointRef.current = point;
      interactionModeRef.current = isPointOnHumanBaseline(point) ? "position" : "aim";
      setIsDragging(true);
      return;
    }

    if (selectedStriker && isPointOnHumanBaseline(point)) {
      placeStriker("human", point.x);
      pointerStartRef.current = point;
      dragPointRef.current = {
        x: normalizeStrikerX(point.x),
        y: getStrikerBaselineY("human"),
      };
      interactionModeRef.current = "position";
      setIsDragging(true);
      return;
    }

    setSelectedStriker(false);
    dragPointRef.current = null;
    pointerStartRef.current = null;
    interactionModeRef.current = "idle";
    setIsDragging(false);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDragging || winner || currentTurn !== "human") return;
    const striker = piecesRef.current.find((piece) => piece.id === "striker");
    if (!striker) return;
    const point = getCanvasPoint(event);
    const start = pointerStartRef.current;

    if (interactionModeRef.current === "position") {
      placeStriker("human", point.x);
      dragPointRef.current = {
        x: normalizeStrikerX(point.x),
        y: getStrikerBaselineY("human"),
      };
      if (start && Math.abs(point.y - start.y) > 22) {
        interactionModeRef.current = "aim";
        dragPointRef.current = point;
      }
      return;
    }

    if (interactionModeRef.current === "aim") {
      dragPointRef.current = point;
      return;
    }
  }

  function handlePointerUp(event: React.PointerEvent<HTMLCanvasElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!isDragging || isMoving || winner || currentTurn !== "human") return;
    const striker = piecesRef.current.find((piece) => piece.id === "striker");
    if (!striker) return;

    const point = getCanvasPoint(event);
    const mode = interactionModeRef.current;
    interactionModeRef.current = "idle";

    if (mode !== "aim") {
      dragPointRef.current = null;
      pointerStartRef.current = null;
      setIsDragging(false);
      return;
    }

    const dx = striker.x - point.x;
    const dy = striker.y - point.y;
    const power = Math.min(Math.hypot(dx, dy), 180);
    if (power < 12) {
      dragPointRef.current = null;
      pointerStartRef.current = null;
      setIsDragging(false);
      return;
    }

    striker.vx = (dx / 28) * (power / 30);
    striker.vy = (dy / 28) * (power / 30);
    dragPointRef.current = null;
    pointerStartRef.current = null;
    setIsDragging(false);
    setIsMoving(true);
    wasMovingRef.current = true;
    resetShotSummary();
    setShots((current) => current + 1);
    setSelectedStriker(false);
    setMessage("Shot released. Wait for the coins to settle.");
  }

  function resetGame() {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    piecesRef.current = createInitialPieces();
    resetHumanStriker();
    wasMovingRef.current = false;
    resetShotSummary();
    setCurrentTurn("human");
    setHumanScore(0);
    setComputerScore(0);
    setShots(0);
    setIsMoving(false);
    setMessage("Your turn. Drag from the striker on the bottom baseline to shoot.");
    setWinner(null);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="surface-panel">
        <canvas
          ref={canvasRef}
          width={BOARD_SIZE}
          height={BOARD_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="aspect-square w-full touch-none rounded-[1.5rem] bg-[#d7aa72]"
        />
      </div>

      <div className="space-y-4">
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Match state
          </p>
          <div className="mt-4 grid gap-3">
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">
                {winner ? (winner === "human" ? "You win" : "Computer wins") : currentTurn === "human" ? "Your turn" : "Computer turn"}
              </p>
              <p className="mt-1 text-sm text-slate-400">Turn flow</p>
            </div>
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">{humanScore} / 9</p>
              <p className="mt-1 text-sm text-slate-400">Your white coins pocketed</p>
            </div>
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">{computerScore} / 9</p>
              <p className="mt-1 text-sm text-slate-400">Computer black coins pocketed</p>
            </div>
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">{humanRemaining}-{computerRemaining}</p>
              <p className="mt-1 text-sm text-slate-400">Coins still on the board</p>
            </div>
            <div className="game-stat">
              <p className="font-mono text-2xl text-white">{shots}</p>
              <p className="mt-1 text-sm text-slate-400">Total shots taken</p>
            </div>
          </div>
        </div>
        <div className="surface-panel">
          <p className="text-sm leading-7 text-slate-300">{message}</p>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            You control the striker from the bottom baseline and play the white coins.
            The computer shoots automatically from the top baseline and targets the black coins.
          </p>
          <button type="button" onClick={resetGame} className="game-button game-button-primary mt-4 w-full">
            Restart board
          </button>
        </div>
      </div>
    </div>
  );
}
