import { useEffect, useMemo } from 'react';
import { CalendarDays, Gamepad2, Info, Play, Settings, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { SoundManager } from '../audio/SoundManager';
import { Button } from '../ui/Button';
import { useArcadeStore } from '../hooks/useArcadeStore';

export function MainMenu() {
  const startGame = useArcadeStore((state) => state.startGame);
  const toggleSettings = useArcadeStore((state) => state.toggleSettings);
  const scores = useArcadeStore((state) => state.scores);
  const unlocked = useArcadeStore((state) => state.unlockedLevel);
  const dailySeed = useArcadeStore((state) => state.dailySeed);
  const settings = useArcadeStore((state) => state.settings);
  const audio = useMemo(() => new SoundManager(settings), []);

  useEffect(() => {
    audio.update(settings);
  }, [audio, settings]);

  useEffect(() => {
    const start = () => audio.startMusic();
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      audio.stopMusic();
    };
  }, [audio]);

  return (
    <section className="relative grid min-h-screen place-items-center px-4 py-8">
      <div className="stars" aria-hidden="true" />
      <div className="relative z-10 grid w-full max-w-6xl gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex min-h-[620px] flex-col justify-between rounded-md border border-cyan-300/30 bg-slate-950/78 p-6 shadow-neon backdrop-blur">
          <div>
            <p className="mb-3 text-sm font-bold uppercase text-cyan-200">Modern arcade survival</p>
            <h1 className="max-w-3xl text-5xl font-black leading-none text-yellow-200 drop-shadow-[0_0_18px_rgba(255,221,64,.55)] md:text-7xl">Neon Waka</h1>
            <p className="mt-5 max-w-2xl text-lg text-cyan-50/80">
              Clear the neon mazes, chain combos, and outsmart four distinct ghost behaviors across escalating arcade levels.
            </p>
          </div>
          <div className="my-10 grid gap-3 sm:max-w-md">
            <Button onClick={() => { audio.play('click'); startGame(1); }}><Play size={18} /> Start Game</Button>
            <Button variant="ghost" onClick={() => { audio.play('click'); startGame(Math.min(unlocked, 3)); }}><Gamepad2 size={18} /> Continue Level {Math.min(unlocked, 3)}</Button>
            <Button variant="ghost" onClick={() => toggleSettings(true)}><Settings size={18} /> Settings</Button>
          </div>
          <div className="grid gap-3 text-sm text-cyan-50/75 sm:grid-cols-3">
            <Badge icon={<CalendarDays size={16} />} label="Daily" value={dailySeed} />
            <Badge icon={<Trophy size={16} />} label="Leaderboard" value={`${scores.length || 0} scores`} />
            <Badge icon={<Info size={16} />} label="Credits" value="Canvas + Web Audio" />
          </div>
        </div>
        <aside className="rounded-md border border-cyan-300/30 bg-slate-950/78 p-5 shadow-neon backdrop-blur">
          <h2 className="mb-4 flex items-center gap-2 text-2xl font-black text-yellow-200"><Trophy /> High Scores</h2>
          <ol className="space-y-2">
            {(scores.length ? scores : [{ name: 'AAA', score: 1000, level: 1, date: new Date().toISOString() }]).map((score, index) => (
              <li key={`${score.date}-${index}`} className="grid grid-cols-[34px_1fr_auto] items-center gap-3 rounded bg-slate-900/90 p-3">
                <span className="font-black text-cyan-200">#{index + 1}</span>
                <span>
                  <b>{score.name}</b>
                  <small className="block text-cyan-100/55">Level {score.level}</small>
                </span>
                <b className="text-yellow-200">{score.score.toLocaleString()}</b>
              </li>
            ))}
          </ol>
          <div className="mt-5 rounded bg-slate-900/80 p-4 text-sm text-cyan-50/75">
            <b className="text-cyan-100">Controls:</b> Arrow keys or WASD, Space/P/Esc to pause, swipe or touch pad on mobile.
          </div>
        </aside>
      </div>
    </section>
  );
}

function Badge({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded bg-slate-900/75 p-3">
      <div className="flex items-center gap-2 text-cyan-200">{icon}<b>{label}</b></div>
      <div className="mt-1 truncate text-cyan-50/70">{value}</div>
    </div>
  );
}
