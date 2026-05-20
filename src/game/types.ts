export type Direction = 'up' | 'down' | 'left' | 'right' | 'none';
export type Tile = '#' | '.' | 'o' | ' ' | 'T' | 'F' | 'S' | 'D' | 'P';
export type PowerUpType = 'speed' | 'shield' | 'double';
export type GhostMode = 'scatter' | 'chase' | 'frightened' | 'eaten';
export type GameMode = 'menu' | 'playing' | 'paused' | 'gameOver' | 'victory' | 'levelComplete';

export interface Vec2 {
  x: number;
  y: number;
}

export interface LevelDefinition {
  id: number;
  name: string;
  map: string[];
  ghostSpeed: number;
  playerSpeed: number;
  fruitScore: number;
}

export interface Actor {
  id: string;
  tile: Vec2;
  pos: Vec2;
  dir: Direction;
  nextDir: Direction;
  speed: number;
}

export interface Ghost extends Actor {
  color: string;
  home: Vec2;
  scatterTarget: Vec2;
  mode: GhostMode;
  strategy: 'aggressive' | 'predictive' | 'hybrid' | 'defensive';
  frightenedUntil: number;
  flashAt: number;
}

export interface Particle {
  pos: Vec2;
  vel: Vec2;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface GameSnapshot {
  score: number;
  highScore: number;
  lives: number;
  level: number;
  mode: GameMode;
  pelletsLeft: number;
  combo: number;
  achievements: string[];
}

export interface Settings {
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
}

export interface HighScore {
  name: string;
  score: number;
  level: number;
  date: string;
}
