"use client";

import { useState } from "react";

type UnoColor = "red" | "yellow" | "green" | "blue";
type UnoValue = number | "skip" | "draw2";
type Card = {
  id: string;
  color: UnoColor;
  value: UnoValue;
};

type PlayerState = {
  name: string;
  hand: Card[];
};

type UnoState = {
  players: PlayerState[];
  drawPile: Card[];
  discardPile: Card[];
  currentPlayer: number;
  message: string;
  winner: string | null;
};

const COLORS: UnoColor[] = ["red", "yellow", "green", "blue"];

function shuffleCards(cards: Card[]) {
  const shuffled = [...cards];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function createDeck() {
  const deck: Card[] = [];
  let id = 0;
  COLORS.forEach((color) => {
    for (let number = 0; number <= 9; number += 1) {
      deck.push({ id: `card-${id++}`, color, value: number });
      if (number !== 0) {
        deck.push({ id: `card-${id++}`, color, value: number });
      }
    }
    deck.push({ id: `card-${id++}`, color, value: "skip" });
    deck.push({ id: `card-${id++}`, color, value: "skip" });
    deck.push({ id: `card-${id++}`, color, value: "draw2" });
    deck.push({ id: `card-${id++}`, color, value: "draw2" });
  });
  return shuffleCards(deck);
}

function drawCards(deck: Card[], count: number) {
  return {
    cards: deck.slice(0, count),
    remaining: deck.slice(count),
  };
}

function setupGame(): UnoState {
  const deck = createDeck();
  const firstDeal = drawCards(deck, 7);
  const secondDeal = drawCards(firstDeal.remaining, 7);
  const discard = secondDeal.remaining[0];

  return {
    players: [
      { name: "Player 1", hand: firstDeal.cards },
      { name: "Player 2", hand: secondDeal.cards },
    ],
    drawPile: secondDeal.remaining.slice(1),
    discardPile: [discard],
    currentPlayer: 0,
    message: `Player 1 begins. Match ${discard.color} ${discard.value}.`,
    winner: null,
  };
}

function canPlay(card: Card, topCard: Card) {
  return card.color === topCard.color || card.value === topCard.value;
}

function cardClass(color: UnoColor) {
  return {
    red: "bg-rose-500",
    yellow: "bg-amber-400 text-slate-950",
    green: "bg-emerald-500",
    blue: "bg-sky-500",
  }[color];
}

function rotateTurn(currentPlayer: number, totalPlayers: number, offset = 1) {
  return (currentPlayer + offset) % totalPlayers;
}

function replenishDrawPile(drawPile: Card[], discardPile: Card[]) {
  if (drawPile.length > 0) {
    return { drawPile, discardPile };
  }

  const topCard = discardPile[discardPile.length - 1];
  const recyclable = discardPile.slice(0, -1);
  return {
    drawPile: shuffleCards(recyclable),
    discardPile: topCard ? [topCard] : [],
  };
}

function takeCards(drawPile: Card[], discardPile: Card[], count: number) {
  let nextDrawPile = [...drawPile];
  let nextDiscardPile = [...discardPile];
  const drawn: Card[] = [];

  while (drawn.length < count) {
    if (nextDrawPile.length === 0) {
      const replenished = replenishDrawPile(nextDrawPile, nextDiscardPile);
      nextDrawPile = replenished.drawPile;
      nextDiscardPile = replenished.discardPile;
      if (nextDrawPile.length === 0) {
        break;
      }
    }

    const nextCard = nextDrawPile.shift();
    if (nextCard) {
      drawn.push(nextCard);
    }
  }

  return {
    drawn,
    drawPile: nextDrawPile,
    discardPile: nextDiscardPile,
  };
}

export function UnoGame() {
  const [state, setState] = useState<UnoState>(setupGame);

  function restartGame() {
    setState(setupGame());
  }

  function playCard(cardId: string) {
    if (state.winner) return;

    const topCard = state.discardPile[state.discardPile.length - 1];
    const currentPlayer = state.players[state.currentPlayer];
    const chosenCard = currentPlayer.hand.find((card) => card.id === cardId);
    if (!chosenCard || !canPlay(chosenCard, topCard)) return;

    let nextPlayers = state.players.map((player, index) =>
      index === state.currentPlayer
        ? { ...player, hand: player.hand.filter((card) => card.id !== cardId) }
        : player,
    );
    let nextDrawPile = [...state.drawPile];
    let nextDiscardPile = [...state.discardPile, chosenCard];
    let nextPlayerIndex = rotateTurn(state.currentPlayer, state.players.length);
    let message = `${currentPlayer.name} played ${chosenCard.color} ${chosenCard.value}.`;

    if (chosenCard.value === "skip") {
      nextPlayerIndex = rotateTurn(state.currentPlayer, state.players.length, 2);
      message = `${currentPlayer.name} played Skip. Opponent loses the turn.`;
    }

    if (chosenCard.value === "draw2") {
      const opponentIndex = rotateTurn(state.currentPlayer, state.players.length);
      const drawResult = takeCards(nextDrawPile, nextDiscardPile, 2);
      nextDrawPile = drawResult.drawPile;
      nextDiscardPile = drawResult.discardPile;
      nextPlayers = nextPlayers.map((player, index) =>
        index === opponentIndex
          ? { ...player, hand: [...player.hand, ...drawResult.drawn] }
          : player,
      );
      nextPlayerIndex = rotateTurn(state.currentPlayer, state.players.length, 2);
      message = `${currentPlayer.name} played Draw Two. Opponent draws 2 and loses the turn.`;
    }

    if (nextPlayers[state.currentPlayer].hand.length === 0) {
      setState({
        players: nextPlayers,
        drawPile: nextDrawPile,
        discardPile: nextDiscardPile,
        currentPlayer: state.currentPlayer,
        message: `${currentPlayer.name} wins the round.`,
        winner: currentPlayer.name,
      });
      return;
    }

    setState({
      players: nextPlayers,
      drawPile: nextDrawPile,
      discardPile: nextDiscardPile,
      currentPlayer: nextPlayerIndex,
      message,
      winner: null,
    });
  }

  function drawCard() {
    if (state.winner) return;

    const currentPlayer = state.players[state.currentPlayer];
    const drawResult = takeCards(state.drawPile, state.discardPile, 1);
    setState({
      players: state.players.map((player, index) =>
        index === state.currentPlayer
          ? { ...player, hand: [...player.hand, ...drawResult.drawn] }
          : player,
      ),
      drawPile: drawResult.drawPile,
      discardPile: drawResult.discardPile,
      currentPlayer: rotateTurn(state.currentPlayer, state.players.length),
      message: `${currentPlayer.name} drew a card and ended the turn.`,
      winner: null,
    });
  }

  const topCard = state.discardPile[state.discardPile.length - 1];
  const currentPlayer = state.players[state.currentPlayer];

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Discard pile
          </p>
          <div className="mt-4 flex flex-wrap gap-4">
            <div
              className={`flex h-32 w-24 flex-col justify-between rounded-[1.4rem] p-4 text-white shadow-lg ${cardClass(topCard.color)}`}
            >
              <span className="text-sm uppercase">{topCard.color}</span>
              <span className="text-center text-3xl font-bold">
                {String(topCard.value).toUpperCase()}
              </span>
              <span className="text-right text-sm uppercase">{topCard.color}</span>
            </div>
            <div className="game-stat flex min-w-[10rem] flex-col justify-center">
              <p className="font-mono text-2xl text-white">{state.drawPile.length}</p>
              <p className="mt-1 text-sm text-slate-400">Cards left in draw pile</p>
            </div>
          </div>
        </div>

        <div className="surface-panel">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
                {currentPlayer.name}
              </p>
              <p className="mt-2 text-sm leading-7 text-slate-300">{state.message}</p>
            </div>
            <button type="button" onClick={drawCard} className="game-button game-button-secondary">
              Draw card
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {currentPlayer.hand.map((card) => {
              const playable = canPlay(card, topCard);
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={!playable || state.winner !== null}
                  onClick={() => playCard(card.id)}
                  className={`flex min-h-28 flex-col justify-between rounded-[1.35rem] border p-4 text-left text-white ${
                    playable
                      ? `${cardClass(card.color)} border-white/20 hover:-translate-y-1`
                      : "border-white/10 bg-slate-900/70 text-slate-500"
                  }`}
                >
                  <span className="text-xs uppercase">{card.color}</span>
                  <span className="text-2xl font-semibold">
                    {String(card.value).toUpperCase()}
                  </span>
                  <span className="text-xs uppercase">
                    {playable ? "Playable" : "Blocked"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="surface-panel">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-200">
            Hands
          </p>
          <div className="mt-4 space-y-3">
            {state.players.map((player, index) => (
              <div key={player.name} className="game-stat flex items-center justify-between">
                <div>
                  <p className="text-white">{player.name}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {index === state.currentPlayer && !state.winner ? "Current turn" : "Waiting"}
                  </p>
                </div>
                <p className="font-mono text-2xl text-white">{player.hand.length}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="surface-panel">
          <button type="button" onClick={restartGame} className="game-button game-button-primary w-full">
            Restart round
          </button>
        </div>
      </div>
    </div>
  );
}
