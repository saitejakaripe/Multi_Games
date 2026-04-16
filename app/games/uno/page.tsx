import { PageShell } from "@/components/shared/page-shell";
import { UnoGame } from "@/games/uno/uno-game";

export default function UnoPage() {
  return (
    <PageShell
      title="Uno"
      subtitle="A two-player browser Uno MVP with matching rules, draw actions, skip cards, and restart."
      aside={
        <>
          <div className="game-stat">
            <p className="font-mono text-white">Play</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Match the discard pile by color or rank, or draw when you cannot.
            </p>
          </div>
          <div className="game-stat">
            <p className="font-mono text-white">Actions</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Skip and Draw Two cards change the turn flow immediately.
            </p>
          </div>
        </>
      }
    >
      <UnoGame />
    </PageShell>
  );
}
