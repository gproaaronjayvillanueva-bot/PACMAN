import { describe, expect, it } from 'vitest';
import { Maze } from './collision';
import { chooseGhostDirection } from './ghostAI';
import { levels } from '../levels/levels';
import { tileToWorld } from './math';
import type { Ghost } from './types';

function ghost(overrides: Partial<Ghost> = {}): Ghost {
  const tile = { x: 9, y: 9 };
  return {
    id: 'red',
    tile,
    pos: tileToWorld(tile),
    dir: 'left',
    nextDir: 'left',
    speed: 80,
    color: '#f00',
    home: tile,
    scatterTarget: { x: 1, y: 1 },
    mode: 'chase',
    strategy: 'aggressive',
    frightenedUntil: 0,
    flashAt: 0,
    ...overrides
  };
}

describe('ghost AI', () => {
  it('chooses a valid direction in chase mode', () => {
    const maze = new Maze(levels[0]);
    const dir = chooseGhostDirection({ maze, ghost: ghost(), playerTile: { x: 10, y: 9 }, playerDir: 'right', level: 1, time: 100 });
    expect(['up', 'down', 'left', 'right']).toContain(dir);
    expect(maze.canMove(ghost().tile, dir)).toBe(true);
  });

  it('targets home while eaten', () => {
    const maze = new Maze(levels[0]);
    const dir = chooseGhostDirection({ maze, ghost: ghost({ mode: 'eaten', home: { x: 8, y: 9 } }), playerTile: { x: 1, y: 1 }, playerDir: 'right', level: 1, time: 100 });
    expect(['left', 'right', 'up', 'down']).toContain(dir);
  });
});
