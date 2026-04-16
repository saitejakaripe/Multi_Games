import { PageShell } from "@/components/shared/page-shell";
import { SnakesAndLaddersGame } from "@/games/snakes-and-ladders/snakes-and-ladders-game";

export default function SnakesAndLaddersPage() {
  return (
    <PageShell
      title="Snakes & Ladders"
      subtitle="A colorful classic 10×10 Snakes and Ladders board with illustrated jumps, readable numbering, dice controls, and local two-player play."
      aside={
        <>
          <div className="game-stat">
            <p className="font-mono text-white">Board</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              The 10×10 board uses the classic serpentine numbering pattern with bright vector-style squares.
            </p>
          </div>
          <div className="game-stat">
            <p className="font-mono text-white">Rules</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Landing on a snake or ladder immediately changes your position on the same turn.
            </p>
          </div>
        </>
      }
    >
      <SnakesAndLaddersGame />
    </PageShell>
  );
}
