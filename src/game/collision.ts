import type { Direction, LevelDefinition, Tile, Vec2 } from './types';
import { add, dirVector } from './math';

export class Maze {
  readonly width: number;
  readonly height: number;
  readonly ghostHome: Vec2;
  private tiles: Tile[][];

  constructor(level: LevelDefinition) {
    this.height = level.map.length;
    this.width = Math.max(...level.map.map((row) => row.length));
    this.ghostHome = this.findInRows(level.map, 'G') ?? { x: Math.floor(this.width / 2), y: Math.floor(this.height / 2) };
    this.tiles = level.map.map((row) =>
      Array.from({ length: this.width }, (_, x) => {
        const char = row[x] ?? '#';
        return (char === 'G' ? ' ' : char) as Tile;
      })
    );
  }

  private findInRows(rows: string[], token: string): Vec2 | undefined {
    for (let y = 0; y < rows.length; y += 1) {
      const x = rows[y].indexOf(token);
      if (x >= 0) return { x, y };
    }
    return undefined;
  }

  get(tile: Vec2): Tile {
    const wrapped = this.wrap(tile);
    return this.tiles[wrapped.y]?.[wrapped.x] ?? '#';
  }

  set(tile: Vec2, value: Tile) {
    const wrapped = this.wrap(tile);
    this.tiles[wrapped.y][wrapped.x] = value;
  }

  isWall(tile: Vec2) {
    return this.get(tile) === '#';
  }

  canMove(tile: Vec2, dir: Direction) {
    if (dir === 'none') return false;
    return !this.isWall(add(tile, dirVector(dir)));
  }

  wrap(tile: Vec2): Vec2 {
    let x = tile.x;
    if (x < 0) x = this.width - 1;
    if (x >= this.width) x = 0;
    return { x, y: Math.max(0, Math.min(this.height - 1, tile.y)) };
  }

  find(token: string, fallback: Vec2): Vec2 {
    for (let y = 0; y < this.height; y += 1) {
      const x = this.tiles[y].findIndex((tile) => tile === token);
      if (x >= 0) return { x, y };
    }
    return fallback;
  }

  pelletCount() {
    return this.tiles.flat().filter((tile) => tile === '.' || tile === 'o').length;
  }

  forEach(fn: (tile: Tile, x: number, y: number) => void) {
    this.tiles.forEach((row, y) => row.forEach((tile, x) => fn(tile, x, y)));
  }
}
