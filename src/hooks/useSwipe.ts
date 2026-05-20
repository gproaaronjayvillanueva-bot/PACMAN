import { useEffect } from 'react';
import type { RefObject } from 'react';
import type { Direction } from '../game/types';

export function useSwipe(target: RefObject<HTMLElement>, onDirection: (dir: Direction) => void) {
  useEffect(() => {
    const node = target.current;
    if (!node) return;
    let start = { x: 0, y: 0 };
    const down = (event: TouchEvent) => {
      start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };
    const up = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      onDirection(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    };
    node.addEventListener('touchstart', down, { passive: true });
    node.addEventListener('touchend', up, { passive: true });
    return () => {
      node.removeEventListener('touchstart', down);
      node.removeEventListener('touchend', up);
    };
  }, [target, onDirection]);
}
