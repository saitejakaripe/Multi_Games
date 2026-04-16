import { PageShell } from "@/components/shared/page-shell";
import { LudoGame } from "@/games/ludo/ludo-game";

export default function LudoPage() {
  return (
    <PageShell
      title="Ludo"
      subtitle="A full Ludo match with 2 to 4 players, proper unlock rules, captures, safe cells, home lanes, exact finishing rolls, and restart controls."
      aside={
        <>
          <div className="game-stat">
            <p className="font-mono text-white">Players</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Choose 2, 3, or 4 players and race all four tokens to the center.
            </p>
          </div>
          <div className="game-stat">
            <p className="font-mono text-white">Moves</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Roll first, then move any highlighted legal token based on standard Ludo rules.
            </p>
          </div>
        </>
      }
    >
      <LudoGame />
    </PageShell>
  );
}
