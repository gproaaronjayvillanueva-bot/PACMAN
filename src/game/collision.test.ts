import { describe, expect, it } from 'vitest';
import { Maze } from './collision';
import { levels } from '../levels/levels';

describe('Maze collision', () => {
  it('blocks walls and permits paths', () => {
    const maze = new Maze(levels[0]);
    expect(maze.isWall({ x: 0, y: 0 })).toBe(true);
    expect(maze.isWall({ x: 1, y: 1 })).toBe(false);
  });

  it('wraps horizontal tunnel coordinates', () => {
    const maze = new Maze(levels[0]);
    expect(maze.wrap({ x: -1, y: 7 }).x).toBe(maze.width - 1);
    expect(maze.wrap({ x: maze.width, y: 7 }).x).toBe(0);
  });
});
