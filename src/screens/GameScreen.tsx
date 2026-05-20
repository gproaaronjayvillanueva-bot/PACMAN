import { useCallback, useEffect, useRef } from 'react';
import { Home } from 'lucide-react';
import { GameEngine } from '../game/GameEngine';
import type { Direction } from '../game/types';
import { useArcadeStore } from '../hooks/useArcadeStore';
import { useKeyboardControls } from '../hooks/useKeyboardControls';
import { useSwipe } from '../hooks/useSwipe';
import { HUD } from '../components/HUD';
import { TouchControls } from '../components/TouchControls';

export function GameScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playAreaRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine>();
  const settings = useArcadeStore((state) => state.settings);
  const setSnapshot = useArcadeStore((state) => state.setSnapshot);
  const setMode = useArcadeStore((state) => state.setMode);
  const snapshot = useArcadeStore((state) => state.snapshot);
  const addScore = useArcadeStore((state) => state.addScore);
  const unlock = useArcadeStore((state) => state.unlock);
  const backToMenu = useArcadeStore((state) => state.backToMenu);

  const onDirection = useCallback((dir: Direction) => engineRef.current?.setDirection(dir), []);
  const onPause = useCallback(() => engineRef.current?.togglePause(), []);
  useKeyboardControls(onDirection, onPause);
  useSwipe(playAreaRef, onDirection);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new GameEngine(canvas, settings, snapshot.highScore, {
      onSnapshot: setSnapshot,
      onMode: setMode,
      onSaveScore: addScore,
      onUnlock: unlock
    });
    engineRef.current = engine;
    engine.start(snapshot.level || 1);
    return () => engine.destroy();
    // Start once per game screen mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setSettings(settings);
  }, [settings]);

  return (
    <section className="min-h-screen bg-radial px-3 py-4 md:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <HUD onPause={onPause} />
        <div className="grid gap-4 lg:grid-cols-[1fr_230px]">
          <div ref={playAreaRef} className="canvas-shell relative grid min-h-[420px] place-items-center overflow-hidden rounded-md border border-cyan-300/35 bg-black/55 p-2 shadow-neon touch-none">
            <canvas ref={canvasRef} className="h-auto max-h-[72vh] w-full max-w-full image-render-crisp rounded" aria-label="Neon Waka game board" />
          </div>
          <aside className="rounded-md border border-cyan-300/30 bg-slate-950/80 p-4 text-sm text-cyan-50/80 shadow-neon">
            <h2 className="mb-3 text-xl font-black text-yellow-200">Run Status</h2>
            <p>Mode: <b className="text-cyan-100">{snapshot.mode}</b></p>
            <p>Level {snapshot.level} maze pressure increases ghost speed and bonus value.</p>
            <p className="mt-3">Power-ups: <b>S</b> speed, <b>D</b> double score, fruit bonus, and power pellets.</p>
            <button className="mt-5 flex w-full items-center justify-center gap-2 rounded border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 font-bold" onClick={backToMenu}>
              <Home size={16} /> Menu
            </button>
          </aside>
        </div>
        <TouchControls onDirection={onDirection} />
      </div>
    </section>
  );
}
