import Link from "next/link";
import { GameCard } from "@/components/home/game-card";
import { GAMES } from "@/lib/game-data";

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <div className="portal-grid absolute inset-0 opacity-30" />
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 pb-16 pt-10 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-white/6 px-6 py-12 shadow-[0_30px_120px_rgba(4,14,24,0.45)] backdrop-blur sm:px-10 lg:px-14">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.28),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.24),_transparent_30%)]" />
          <div className="relative flex flex-col gap-12">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl space-y-5">
                <span className="inline-flex w-fit items-center rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-sm uppercase tracking-[0.25em] text-amber-100">
                  Multiplayer Arcade
                </span>
                <div className="space-y-4">
                  <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
                    Game Zone
                  </h1>
                  <p className="max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl">
                    Choose a game and start playing. Each card opens a working
                    browser game built for quick local matches on desktop and
                    mobile.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 rounded-[1.5rem] border border-white/10 bg-slate-950/40 p-5 text-sm text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] sm:grid-cols-3 lg:w-[26rem]">
                <div>
                  <p className="font-mono text-2xl text-white">6</p>
                  <p className="mt-1 text-slate-400">Playable games</p>
                </div>
                <div>
                  <p className="font-mono text-2xl text-white">Local</p>
                  <p className="mt-1 text-slate-400">No sign-in required</p>
                </div>
                <div>
                  <p className="font-mono text-2xl text-white">MVP</p>
                  <p className="mt-1 text-slate-400">Built for instant play</p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {GAMES.map((game) => (
                <GameCard key={game.slug} game={game} />
              ))}
            </div>
          </div>
        </div>

        <section className="mt-10 grid gap-4 text-sm text-slate-300 md:grid-cols-3">
          <div className="surface-panel">
            <p className="text-base font-medium text-white">Play instantly</p>
            <p className="mt-2 leading-7 text-slate-400">
              Each route loads a working local game instead of a placeholder
              screen.
            </p>
          </div>
          <div className="surface-panel">
            <p className="text-base font-medium text-white">Consistent controls</p>
            <p className="mt-2 leading-7 text-slate-400">
              Every game includes navigation back home and reset or restart
              actions.
            </p>
          </div>
          <div className="surface-panel">
            <p className="text-base font-medium text-white">Responsive layout</p>
            <p className="mt-2 leading-7 text-slate-400">
              The portal and all game screens are tuned for both mobile and
              larger screens.
            </p>
          </div>
        </section>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 px-1 text-sm text-slate-400">
          <p>Built with Next.js, React, TypeScript, Tailwind CSS, and chess.js.</p>
          <Link
            href="/games/chess"
            className="inline-flex items-center rounded-full border border-white/10 px-4 py-2 text-white transition hover:border-cyan-300/60 hover:bg-cyan-300/10"
          >
            Start with Chess
          </Link>
        </footer>
      </section>
    </main>
  );
}
