import Link from "next/link";
import type { GameMeta } from "@/lib/game-data";

type GameCardProps = {
  game: GameMeta;
};

export function GameCard({ game }: GameCardProps) {
  return (
    <Link
      href={game.path}
      className="group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.28)] backdrop-blur transition hover:-translate-y-1.5 hover:border-cyan-300/40 hover:bg-slate-900/80"
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${game.accent} opacity-70 transition duration-300 group-hover:opacity-100`}
      />
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/12 bg-white/10 text-3xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
            {game.icon}
          </div>
          <span className="rounded-full border border-white/12 bg-slate-950/50 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-200">
            Playable
          </span>
        </div>

        <div className="mt-8 flex-1">
          <h2 className="text-2xl font-semibold text-white">{game.name}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-200/90">
            {game.description}
          </p>
          <p className="mt-4 text-sm leading-7 text-slate-300">{game.details}</p>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <span className="game-button game-button-primary min-w-[7rem]">
            Play now
          </span>
          <span className="text-sm text-white/80 transition group-hover:translate-x-1">
            Open route →
          </span>
        </div>
      </div>
    </Link>
  );
}
