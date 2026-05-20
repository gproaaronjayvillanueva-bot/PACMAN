import { Volume2, VolumeX, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useArcadeStore } from '../hooks/useArcadeStore';

export function SettingsModal() {
  const settings = useArcadeStore((state) => state.settings);
  const updateSettings = useArcadeStore((state) => state.updateSettings);
  const close = useArcadeStore((state) => state.toggleSettings);
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/70 p-4 backdrop-blur">
      <section className="w-full max-w-md rounded-md border border-cyan-300/40 bg-slate-950 p-5 shadow-neon">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-black text-yellow-200">Settings</h2>
          <button className="rounded p-2 text-cyan-100 hover:bg-white/10" onClick={() => close(false)} aria-label="Close settings"><X /></button>
        </div>
        <label className="mb-4 flex items-center justify-between rounded bg-slate-900 p-3">
          <span className="flex items-center gap-2 font-bold">{settings.muted ? <VolumeX /> : <Volume2 />} Sound</span>
          <input type="checkbox" checked={!settings.muted} onChange={(event) => updateSettings({ ...settings, muted: !event.target.checked })} />
        </label>
        <label className="mb-4 block rounded bg-slate-900 p-3 font-bold">
          Volume
          <input className="mt-3 w-full accent-yellow-300" type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(event) => updateSettings({ ...settings, volume: Number(event.target.value) })} />
        </label>
        <label className="mb-5 flex items-center justify-between rounded bg-slate-900 p-3 font-bold">
          Reduced motion
          <input type="checkbox" checked={settings.reducedMotion} onChange={(event) => updateSettings({ ...settings, reducedMotion: event.target.checked })} />
        </label>
        <Button className="w-full" onClick={() => close(false)}>Done</Button>
      </section>
    </div>
  );
}
