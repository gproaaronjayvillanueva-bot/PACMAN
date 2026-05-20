import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Direction } from '../game/types';

export function TouchControls({ onDirection }: { onDirection: (dir: Direction) => void }) {
  const button = (dir: Direction, icon: ReactNode, className = '') => (
    <button
      aria-label={`Move ${dir}`}
      className={`flex h-14 w-14 items-center justify-center rounded-md border border-cyan-300/40 bg-cyan-200/15 text-cyan-50 shadow-neon active:scale-95 ${className}`}
      onPointerDown={() => onDirection(dir)}
    >
      {icon}
    </button>
  );
  return (
    <nav className="grid grid-cols-3 place-items-center gap-2 md:hidden" aria-label="Touch movement controls">
      <span />
      {button('up', <ArrowUp />)}
      <span />
      {button('left', <ArrowLeft />)}
      {button('down', <ArrowDown />)}
      {button('right', <ArrowRight />)}
    </nav>
  );
}
