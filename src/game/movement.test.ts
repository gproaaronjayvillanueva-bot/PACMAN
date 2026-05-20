import { describe, expect, it } from 'vitest';
import { dirVector, opposite, tileToWorld, worldToTile } from './math';

describe('movement math', () => {
  it('round-trips tile centers', () => {
    const tile = { x: 4, y: 7 };
    expect(worldToTile(tileToWorld(tile))).toEqual(tile);
  });

  it('maps directions consistently', () => {
    expect(dirVector('left')).toEqual({ x: -1, y: 0 });
    expect(opposite('up')).toBe('down');
  });
});
