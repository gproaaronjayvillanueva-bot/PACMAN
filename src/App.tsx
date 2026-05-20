import { GameScreen } from './screens/GameScreen';
import { MainMenu } from './screens/MainMenu';
import { OverlayScreen } from './screens/OverlayScreen';
import { SettingsModal } from './components/SettingsModal';
import { useArcadeStore } from './hooks/useArcadeStore';

export function App() {
  const mode = useArcadeStore((state) => state.mode);
  const showSettings = useArcadeStore((state) => state.showSettings);
  const runId = useArcadeStore((state) => state.runId);

  return (
    <main className="min-h-screen overflow-hidden bg-space text-slate-50">
      {mode === 'menu' ? <MainMenu /> : <GameScreen key={runId} />}
      {['gameOver', 'victory', 'levelComplete'].includes(mode) && <OverlayScreen />}
      {showSettings && <SettingsModal />}
    </main>
  );
}
