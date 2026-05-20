import { DIRS } from './constants';
import { distance, manhattan, opposite, tileToWorld } from './math';
import type { Direction, Ghost, Vec2 } from './types';
import { Maze } from './collision';

const directions = Object.keys(DIRS).filter((dir) => dir !== 'none') as Direction[];

export interface GhostDecisionContext {
  maze: Maze;
  ghost: Ghost;
  playerTile: Vec2;
  playerDir: Direction;
  level: number;
  time: number;
}

function availableDirections(maze: Maze, tile: Vec2, current: Direction): Direction[] {
  const reverse = opposite(current);
  const options = directions.filter((dir) => maze.canMove(tile, dir));
  return options.length > 1 ? options.filter((dir) => dir !== reverse) : options;
}

function predictiveTarget(playerTile: Vec2, playerDir: Direction, distanceAhead: number): Vec2 {
  const d = DIRS[playerDir];
  return { x: playerTile.x + d.x * distanceAhead, y: playerTile.y + d.y * distanceAhead };
}

export function chooseGhostDirection(ctx: GhostDecisionContext): Direction {
  const { maze, ghost, playerTile, playerDir, time } = ctx;
  const options = availableDirections(maze, ghost.tile, ghost.dir);
  if (options.length === 0) return opposite(ghost.dir);

  if (ghost.mode === 'frightened') {
    const index = Math.abs(Math.floor(Math.sin(time / 331 + ghost.tile.x * 7) * 999)) % options.length;
    return options[index];
  }

  if (ghost.mode === 'eaten') {
    return nearestDirection(maze, ghost.tile, options, ghost.home);
  }

  let target = playerTile;
  if (ghost.mode === 'scatter') target = ghost.scatterTarget;
  if (ghost.strategy === 'predictive') target = predictiveTarget(playerTile, playerDir, 4);
  if (ghost.strategy === 'hybrid' && Math.sin(time / 900) > -0.35) target = predictiveTarget(playerTile, playerDir, 2);
  if (ghost.strategy === 'defensive') {
    target = manhattan(ghost.tile, playerTile) < 7 ? ghost.scatterTarget : playerTile;
  }
  if (ghost.strategy === 'aggressive' && distance(tileToWorld(ghost.tile), tileToWorld(playerTile)) < 80) target = playerTile;

  return nearestDirection(maze, ghost.tile, options, target);
}

function nearestDirection(maze: Maze, tile: Vec2, options: Direction[], target: Vec2): Direction {
  return options
    .map((dir) => {
      const d = DIRS[dir];
      const next = maze.wrap({ x: tile.x + d.x, y: tile.y + d.y });
      return { dir, score: manhattan(next, target) };
    })
    .sort((a, b) => a.score - b.score)[0].dir;
}
