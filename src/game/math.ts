import { DIRS, TILE_SIZE } from './constants';
import type { Direction, Vec2 } from './types';

export const add = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x + b.x, y: a.y + b.y });
export const mul = (a: Vec2, n: number): Vec2 => ({ x: a.x * n, y: a.y * n });
export const distance = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y);
export const manhattan = (a: Vec2, b: Vec2) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const tileToWorld = (tile: Vec2): Vec2 => ({ x: tile.x * TILE_SIZE + TILE_SIZE / 2, y: tile.y * TILE_SIZE + TILE_SIZE / 2 });
export const worldToTile = (pos: Vec2): Vec2 => ({ x: Math.floor(pos.x / TILE_SIZE), y: Math.floor(pos.y / TILE_SIZE) });
export const tileCenterDelta = (pos: Vec2) => ({ x: pos.x % TILE_SIZE - TILE_SIZE / 2, y: pos.y % TILE_SIZE - TILE_SIZE / 2 });
export const dirVector = (dir: Direction): Vec2 => DIRS[dir];
export const opposite = (dir: Direction): Direction => ({ up: 'down', down: 'up', left: 'right', right: 'left', none: 'none' })[dir] as Direction;

export function isNearCenter(pos: Vec2, tolerance = 2.5) {
  const delta = tileCenterDelta(pos);
  return Math.abs(delta.x) <= tolerance && Math.abs(delta.y) <= tolerance;
}

export function clampToCenter(pos: Vec2, tile: Vec2, dir: Direction): Vec2 {
  const center = tileToWorld(tile);
  if (dir === 'left' || dir === 'right') return { x: pos.x, y: center.y };
  if (dir === 'up' || dir === 'down') return { x: center.x, y: pos.y };
  return center;
}
