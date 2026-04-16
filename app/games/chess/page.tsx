import { PageShell } from "@/components/shared/page-shell";
import { ChessGame } from "@/games/chess/chess-game";

export default function ChessPage() {
  return (
    <PageShell
      title="Chess"
      subtitle="Play as White against an automatic computer opponent with legal move enforcement, turn tracking, and restart controls."
      aside={
        <>
          <div className="game-stat">
            <p className="font-mono text-white">Rules</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Pieces move according to standard chess rules using `chess.js`.
            </p>
          </div>
          <div className="game-stat">
            <p className="font-mono text-white">Opponent</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              You play White, and the browser-controlled Black side replies automatically.
            </p>
          </div>
        </>
      }
    >
      <ChessGame />
    </PageShell>
  );
}
