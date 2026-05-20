import { RotateCcw, Trophy, Home } from 'lucide-react';
import { Button } from '../ui/Button';
import { useArcadeStore } from '../hooks/useArcadeStore';

export function OverlayScreen() {
  const mode = useArcadeStore((state) => state.mode);
  const snapshot = useArcadeStore((state) => state.snapshot);
  const startGame = useArcadeStore((state) => state.startGame);
  const backToMenu = useArcadeStore((state) => state.backToMenu);

  const copy = {
    gameOver: ['Game Over', 'The maze kept its secrets this run. Your score is on the board.'],
    victory: ['Victory', 'Every circuit is clean. The ghosts have been comprehensively humbled.'],
    levelComplete: ['Level Clear', 'Next maze booting...']
  }[mode as 'gameOver' | 'victory' | 'levelComplete'];

  if (!copy) return null;
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/72 p-4 backdrop-blur-sm">
      <section className="w-full max-w-lg rounded-md border border-yellow-200/50 bg-slate-950 p-6 text-center shadow-gold">
        <Trophy className="mx-auto mb-3 text-yellow-200" size={42} />
        <h2 className="text-4xl font-black text-yellow-200">{copy[0]}</h2>
        <p className="mx-auto mt-3 max-w-sm text-cyan-50/80">{copy[1]}</p>
        <div className="my-5 rounded bg-slate-900 p-4 text-2xl font-black text-white">{snapshot.score.toLocaleString()}</div>
        {mode !== 'levelComplete' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={() => startGame(1)}><RotateCcw size={18} /> Restart</Button>
            <Button variant="ghost" onClick={backToMenu}><Home size={18} /> Menu</Button>
          </div>
        )}
      </section>
    </div>
  );
}
