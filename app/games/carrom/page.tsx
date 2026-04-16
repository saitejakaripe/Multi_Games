import { PageShell } from "@/components/shared/page-shell";
import { CarromGame } from "@/games/carrom/carrom-game";

export default function CarromPage() {
  return (
    <PageShell
      title="Carrom"
      subtitle="A turn-based carrom match against the computer with 9 coins per side, automatic opponent shots, and a more realistic board layout."
      aside={
        <>
          <div className="game-stat">
            <p className="font-mono text-white">Control</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Drag from the bottom striker baseline to set direction and power, then release.
            </p>
          </div>
          <div className="game-stat">
            <p className="font-mono text-white">Loop</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              You play the white coins while the computer answers from the opposite side with automatic turns.
            </p>
          </div>
        </>
      }
    >
      <CarromGame />
    </PageShell>
  );
}
