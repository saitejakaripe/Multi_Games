# Game Zone Build Guide

## Overview

`Game Zone` is a multi-game website built with:

- `Next.js`
- `React`
- `TypeScript`
- `Tailwind CSS`
- `chess.js` for chess rules

The app is implemented with the App Router and organized so each game has:

- its own route under `app/games/...`
- its own game logic under `games/...`
- shared UI and layout components under `components/...`

The site currently includes:

- Chess
- Carrom
- Ludo
- Snakes and Ladders
- Uno
- Sudoku

## Install and Run

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Production build:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

## Project Structure

```text
app/
  layout.tsx
  page.tsx
  globals.css
  games/
    chess/page.tsx
    carrom/page.tsx
    ludo/page.tsx
    snakes-and-ladders/page.tsx
    uno/page.tsx
    sudoku/page.tsx

components/
  home/
    game-card.tsx
  shared/
    page-shell.tsx

games/
  chess/
    chess-game.tsx
  carrom/
    carrom-game.tsx
  ludo/
    ludo-game.tsx
  snakes-and-ladders/
    snakes-and-ladders-game.tsx
  uno/
    uno-game.tsx
  sudoku/
    sudoku-game.tsx

lib/
  game-data.ts
```

## How the Website Is Built

### 1. Global App Shell

The application root is defined in:

- [app/layout.tsx](/Users/udaykumar/all_games/app/layout.tsx)
- [app/globals.css](/Users/udaykumar/all_games/app/globals.css)

Responsibilities:

- sets page metadata
- loads global styles
- provides the top-level HTML/body structure
- defines shared visual tokens such as panels, buttons, and board styling helpers

### 2. Homepage

The homepage is implemented in:

- [app/page.tsx](/Users/udaykumar/all_games/app/page.tsx)
- [components/home/game-card.tsx](/Users/udaykumar/all_games/components/home/game-card.tsx)
- [lib/game-data.ts](/Users/udaykumar/all_games/lib/game-data.ts)

How it works:

- `lib/game-data.ts` defines the list of games, labels, descriptions, paths, and icons.
- `app/page.tsx` renders the landing page hero and maps over the game metadata.
- `GameCard` renders each clickable game tile and links to the proper route.

### 3. Shared Game Page Layout

Shared route framing is handled by:

- [components/shared/page-shell.tsx](/Users/udaykumar/all_games/components/shared/page-shell.tsx)

This component provides:

- consistent title/subtitle layout
- common `Home` navigation
- consistent stats/aside areas
- a shared panel system across all games

Each route page uses `PageShell` and mounts a specific game component inside it.

## Routes

### Homepage

- `/` → [app/page.tsx](/Users/udaykumar/all_games/app/page.tsx)

### Game Routes

- `/games/chess` → [app/games/chess/page.tsx](/Users/udaykumar/all_games/app/games/chess/page.tsx)
- `/games/carrom` → [app/games/carrom/page.tsx](/Users/udaykumar/all_games/app/games/carrom/page.tsx)
- `/games/ludo` → [app/games/ludo/page.tsx](/Users/udaykumar/all_games/app/games/ludo/page.tsx)
- `/games/snakes-and-ladders` → [app/games/snakes-and-ladders/page.tsx](/Users/udaykumar/all_games/app/games/snakes-and-ladders/page.tsx)
- `/games/uno` → [app/games/uno/page.tsx](/Users/udaykumar/all_games/app/games/uno/page.tsx)
- `/games/sudoku` → [app/games/sudoku/page.tsx](/Users/udaykumar/all_games/app/games/sudoku/page.tsx)

Each route file is intentionally thin. It:

- configures page copy
- supplies route-specific stats/help text
- renders the real game component from `games/...`

## Game-by-Game Implementation

### Chess

Files:

- [app/games/chess/page.tsx](/Users/udaykumar/all_games/app/games/chess/page.tsx)
- [games/chess/chess-game.tsx](/Users/udaykumar/all_games/games/chess/chess-game.tsx)

How it is built:

- Uses `chess.js` to enforce legal moves and game state.
- The player controls White.
- Black is a computer-controlled opponent.
- The UI shows legal move targets, turn state, check/checkmate/draw status, and restart controls.

### Carrom

Files:

- [app/games/carrom/page.tsx](/Users/udaykumar/all_games/app/games/carrom/page.tsx)
- [games/carrom/carrom-game.tsx](/Users/udaykumar/all_games/games/carrom/carrom-game.tsx)

How it is built:

- Uses an HTML5 canvas rendered from React.
- Draws a custom carrom board with pockets, baselines, center marking, and token layout.
- Implements striker movement, aiming, collisions, pocket detection, turn flow, and reset logic.
- Supports player-versus-computer gameplay.

### Ludo

Files:

- [app/games/ludo/page.tsx](/Users/udaykumar/all_games/app/games/ludo/page.tsx)
- [games/ludo/ludo-game.tsx](/Users/udaykumar/all_games/games/ludo/ludo-game.tsx)

How it is built:

- Uses a custom 15×15 board representation.
- Supports `2`, `3`, or `4` players.
- Implements standard rules:
  - roll required to move
  - `6` to unlock from home
  - extra turn on `6`
  - exact roll to finish
  - safe cells
  - captures
  - home lanes
  - win detection
- Renders tokens directly inside the board’s home areas and track cells.

### Snakes and Ladders

Files:

- [app/games/snakes-and-ladders/page.tsx](/Users/udaykumar/all_games/app/games/snakes-and-ladders/page.tsx)
- [games/snakes-and-ladders/snakes-and-ladders-game.tsx](/Users/udaykumar/all_games/games/snakes-and-ladders/snakes-and-ladders-game.tsx)

How it is built:

- Uses a custom 10×10 serpentine board with `1` at the bottom-left and `100` at the top-left.
- The board is rendered as a styled square tile grid.
- Snakes and ladders are drawn with an SVG overlay so they sit above the tiles.
- The player competes against a computer-controlled opponent.
- Implements:
  - turn-based dice rolling
  - exact roll to reach `100`
  - snake and ladder jumps
  - win detection
  - restart

### Uno

Files:

- [app/games/uno/page.tsx](/Users/udaykumar/all_games/app/games/uno/page.tsx)
- [games/uno/uno-game.tsx](/Users/udaykumar/all_games/games/uno/uno-game.tsx)

How it is built:

- Builds a local deck in React state.
- Supports two-player local play.
- Implements:
  - draw pile
  - discard pile
  - card matching by color or value
  - `skip`
  - `draw2`
  - hand counts
  - restart

### Sudoku

Files:

- [app/games/sudoku/page.tsx](/Users/udaykumar/all_games/app/games/sudoku/page.tsx)
- [games/sudoku/sudoku-game.tsx](/Users/udaykumar/all_games/games/sudoku/sudoku-game.tsx)

How it is built:

- Uses predefined puzzle/solution pairs.
- Renders a playable 9×9 grid.
- Supports:
  - input validation
  - conflict highlighting
  - check solution
  - reset puzzle
  - new puzzle

## State Management Approach

The site does not use a separate global state library.

Instead:

- each game manages its own state with React hooks
- route-level state stays inside the game component
- shared app metadata is stored in `lib/game-data.ts`

This keeps the games isolated and easier to maintain.

## Styling Approach

Styling is handled through:

- Tailwind CSS utility classes
- shared global classes in [app/globals.css](/Users/udaykumar/all_games/app/globals.css)

The main style system includes:

- reusable panel surfaces
- shared button styles
- board-specific utility classes
- responsive spacing and layout behavior

## Design Pattern Used Across Games

Each game follows the same pattern:

1. Route file inside `app/games/...`
2. Shared `PageShell` wrapper
3. Real game logic in `games/...`
4. Local React state for turns, movement, and win conditions
5. Restart/reset controls inside the game UI

This makes it easy to add more games later without changing the overall site structure.

## Libraries Used

Runtime dependencies:

- `next`
- `react`
- `react-dom`
- `chess.js`

Development dependencies:

- `typescript`
- `tailwindcss`
- `eslint`
- `eslint-config-next`

## Validation Status

The project is currently validated with:

- `npm run lint`
- `npm run build`

## Notes for Future Extension

If you want to extend the website further, the easiest additions are:

- add more game entries to `lib/game-data.ts`
- create a new route under `app/games/...`
- create a new game module under `games/...`
- reuse `PageShell` and the existing panel/button styles

This keeps the overall architecture consistent with the current codebase.
