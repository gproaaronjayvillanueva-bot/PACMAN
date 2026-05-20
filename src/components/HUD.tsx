import { Heart, Pause, Trophy, Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { useArcadeStore } from '../hooks/useArcadeStore';

export function HUD({ onPause }: { onPause: () => void }) {
  const snapshot = useArcadeStore((state) => state.snapshot);
  return (
    <header className="grid w-full grid-cols-2 gap-2 rounded-md border border-cyan-300/30 bg-slate-950/80 p-3 text-sm shadow-neon backdrop-blur md:grid-cols-5">
      <Stat label="Score" value={snapshot.score.toLocaleString()} />
      <Stat label="High" value={snapshot.highScore.toLocaleString()} icon={<Trophy size={16} />} />
      <Stat label="Level" value={snapshot.level} />
      <Stat label="Lives" value={snapshot.lives} icon={<Heart size={16} className="fill-rose-400 text-rose-300" />} />
      <button className="flex items-center justify-center gap-2 rounded border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 font-bold text-cyan-50" onClick={onPause}>
        <Pause size={16} /> Pause
      </button>
      <div className="col-span-2 flex items-center gap-2 text-xs text-cyan-100/80 md:col-span-5">
        <Zap size={14} className="text-yellow-200" /> Combo x{snapshot.combo} · Pellets {snapshot.pelletsLeft} · {snapshot.achievements.join(' · ') || 'Daily challenge active'}
      </div>
    </header>
  );
}

function Stat({ label, value, icon }: { label: string; value: string | number; icon?: ReactNode }) {
  return (
    <div className="rounded bg-slate-900/70 px-3 py-2">
      <div className="flex items-center gap-1 text-[11px] uppercase text-cyan-100/70">{icon}{label}</div>
      <div className="text-lg font-black text-white">{value}</div>
    </div>
  );
}
