export type GameMeta = {
  slug: string;
  name: string;
  path: string;
  description: string;
  accent: string;
  icon: string;
  details: string;
};

export const GAMES: GameMeta[] = [
  {
    slug: "chess",
    name: "Chess",
    path: "/games/chess",
    description: "Local 2-player chess with legal moves and live game status.",
    accent: "from-amber-300/30 to-orange-500/20",
    icon: "♞",
    details: "Plan your attack, read the board, and restart any time.",
  },
  {
    slug: "carrom",
    name: "Carrom",
    path: "/games/carrom",
    description: "Canvas-based striking game with pockets, rebounds, and score.",
    accent: "from-rose-300/30 to-red-500/20",
    icon: "◎",
    details: "Drag from the striker to aim and release power into the coins.",
  },
  {
    slug: "ludo",
    name: "Ludo",
    path: "/games/ludo",
    description: "Turn-based race for two players with dice, tokens, and captures.",
    accent: "from-emerald-300/30 to-lime-500/20",
    icon: "⚄",
    details: "Roll a six to enter, race around the loop, and reach the finish lane.",
  },
  {
    slug: "snakes-and-ladders",
    name: "Snakes & Ladders",
    path: "/games/snakes-and-ladders",
    description: "Classic climb-and-slide board game with quick local matches.",
    accent: "from-cyan-300/30 to-sky-500/20",
    icon: "↟",
    details: "Dice movement is automatic, and snakes or ladders resolve instantly.",
  },
  {
    slug: "uno",
    name: "Uno",
    path: "/games/uno",
    description: "Local 2-player card game with matching rules and action cards.",
    accent: "from-fuchsia-300/30 to-pink-500/20",
    icon: "🂠",
    details: "Play matching color or rank cards, draw when stuck, and force pickups.",
  },
  {
    slug: "sudoku",
    name: "Sudoku",
    path: "/games/sudoku",
    description: "Playable puzzle grid with conflict checks, reset, and new boards.",
    accent: "from-violet-300/30 to-indigo-500/20",
    icon: "▦",
    details: "Fill the grid, validate your entries, and check the final solution.",
  },
];
