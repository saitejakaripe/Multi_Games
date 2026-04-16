import { PageShell } from "@/components/shared/page-shell";
import { SudokuGame } from "@/games/sudoku/sudoku-game";

export default function SudokuPage() {
  return (
    <PageShell
      title="Sudoku"
      subtitle="Fill the 9×9 grid, avoid conflicts, check your solution, and load a fresh puzzle when you want another round."
      aside={
        <>
          <div className="game-stat">
            <p className="font-mono text-white">Puzzle</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Each board comes from a predefined valid puzzle and solution pair.
            </p>
          </div>
          <div className="game-stat">
            <p className="font-mono text-white">Validation</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Conflicts are highlighted live while you type values into cells.
            </p>
          </div>
        </>
      }
    >
      <SudokuGame />
    </PageShell>
  );
}
