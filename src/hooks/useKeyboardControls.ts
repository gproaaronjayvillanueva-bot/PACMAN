import { useEffect } from 'react';
import type { Direction } from '../game/types';

const keyMap: Record<string, Direction> = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right'
};

export function useKeyboardControls(onDirection: (dir: Direction) => void, onPause: () => void) {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const dir = keyMap[event.key];
      if (dir) {
        event.preventDefault();
        onDirection(dir);
      }
      if (event.key === ' ' || event.key === 'Escape' || event.key.toLowerCase() === 'p') {
        event.preventDefault();
        onPause();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onDirection, onPause]);
}
