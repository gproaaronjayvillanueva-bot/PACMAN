export const TILE_SIZE = 24;
export const START_LIVES = 3;
export const POWER_DURATION = 7200;
export const SPEED_DURATION = 6200;
export const SHIELD_DURATION = 5400;
export const DOUBLE_DURATION = 8200;
export const TICK = 1000 / 60;

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  none: { x: 0, y: 0 }
} as const;
