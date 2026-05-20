import { DOUBLE_DURATION, DIRS, POWER_DURATION, SHIELD_DURATION, SPEED_DURATION, START_LIVES, TILE_SIZE } from './constants';
import { Maze } from './collision';
import { chooseGhostDirection } from './ghostAI';
import { distance, dirVector, isNearCenter, tileToWorld, worldToTile, clampToCenter } from './math';
import { renderGame } from './renderer';
import type { Actor, Direction, GameMode, GameSnapshot, Ghost, LevelDefinition, Particle, Settings, Tile, Vec2 } from './types';
import { levels } from '../levels/levels';
import { SoundManager } from '../audio/SoundManager';

export interface EngineCallbacks {
  onSnapshot(snapshot: GameSnapshot): void;
  onMode(mode: GameMode): void;
  onSaveScore(score: number, level: number): void;
  onUnlock(level: number): void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private audio: SoundManager;
  private settings: Settings;
  private levelIndex = 0;
  private maze: Maze;
  private player: Actor;
  private ghosts: Ghost[];
  private particles: Particle[] = [];
  private raf = 0;
  private last = 0;
  private score = 0;
  private highScore = 0;
  private lives = START_LIVES;
  private mode: GameMode = 'playing';
  private pelletsLeft = 0;
  private combo = 1;
  private powerUntil = 0;
  private speedUntil = 0;
  private shieldUntil = 0;
  private doubleUntil = 0;
  private scatter = true;
  private nextModeSwitch = 7000;
  private shake = 0;
  private achievements = new Set<string>();

  constructor(canvas: HTMLCanvasElement, settings: Settings, highScore: number, callbacks: EngineCallbacks) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is not available.');
    this.canvas = canvas;
    this.ctx = ctx;
    this.settings = settings;
    this.highScore = highScore;
    this.callbacks = callbacks;
    this.audio = new SoundManager(settings);
    this.maze = new Maze(levels[0]);
    this.player = this.createPlayer(levels[0]);
    this.ghosts = this.createGhosts();
  }

  start(level = 1, score = 0, lives = START_LIVES) {
    this.score = score;
    this.lives = lives;
    this.loadLevel(Math.max(0, Math.min(level - 1, levels.length - 1)));
    this.mode = 'playing';
    this.audio.startMusic();
    this.emit();
    this.last = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.audio.stopMusic();
  }

  setSettings(settings: Settings) {
    this.settings = settings;
    this.audio.update(settings);
  }

  setDirection(dir: Direction) {
    this.player.nextDir = dir;
  }

  togglePause() {
    if (this.mode === 'playing') this.mode = 'paused';
    else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.last = performance.now();
    }
    this.callbacks.onMode(this.mode);
    this.emit();
  }

  private loop = (time: number) => {
    const dt = Math.min(40, time - this.last) / 1000;
    this.last = time;
    if (this.mode === 'playing') this.update(dt, time);
    this.resizeCanvas();
    renderGame(this.ctx, {
      maze: this.maze,
      player: this.player,
      ghosts: this.ghosts,
      particles: this.particles,
      snapshot: this.snapshot(),
      elapsed: time,
      powerUntil: this.powerUntil,
      shieldUntil: this.shieldUntil,
      doubleUntil: this.doubleUntil,
      settings: this.settings,
      shake: this.shake
    });
    this.raf = requestAnimationFrame(this.loop);
  };

  private update(dt: number, time: number) {
    if (time > this.nextModeSwitch) {
      this.scatter = !this.scatter;
      this.nextModeSwitch = time + (this.scatter ? 6500 : 12000);
    }
    if (time > this.powerUntil) this.combo = 1;
    this.moveActor(this.player, dt, time < this.speedUntil ? this.player.speed * 1.36 : this.player.speed);
    this.handleTile(time);
    this.ghosts.forEach((ghost) => this.updateGhost(ghost, dt, time));
    this.handleCollisions(time);
    this.particles = this.particles
      .map((p) => ({ ...p, pos: { x: p.pos.x + p.vel.x * dt, y: p.pos.y + p.vel.y * dt }, life: p.life - dt * 1000 }))
      .filter((p) => p.life > 0);
    this.shake = Math.max(0, this.shake - dt * 20);
    if (this.pelletsLeft <= 0) this.completeLevel();
    this.emit();
  }

  private loadLevel(index: number) {
    this.levelIndex = index;
    const level = levels[index];
    this.maze = new Maze(level);
    this.resizeCanvas(true);
    this.player = this.createPlayer(level);
    this.ghosts = this.createGhosts();
    this.pelletsLeft = this.maze.pelletCount();
    this.powerUntil = this.speedUntil = this.shieldUntil = this.doubleUntil = 0;
    this.nextModeSwitch = performance.now() + 6500;
  }

  private createPlayer(level: LevelDefinition): Actor {
    const start = this.maze.find('P', { x: 1, y: 1 });
    this.maze.set(start, ' ');
    return { id: 'player', tile: start, pos: tileToWorld(start), dir: 'left', nextDir: 'left', speed: level.playerSpeed };
  }

  private createGhosts(): Ghost[] {
    const home = this.maze.ghostHome;
    const starts = [
      { id: 'red', color: '#ff3864', strategy: 'aggressive' as const, offset: { x: 0, y: 0 }, scatterTarget: { x: this.maze.width - 2, y: 1 } },
      { id: 'pink', color: '#ff8bd6', strategy: 'predictive' as const, offset: { x: -1, y: 0 }, scatterTarget: { x: 1, y: 1 } },
      { id: 'blue', color: '#30d5ff', strategy: 'hybrid' as const, offset: { x: 1, y: 0 }, scatterTarget: { x: this.maze.width - 2, y: this.maze.height - 2 } },
      { id: 'orange', color: '#ff9f1c', strategy: 'defensive' as const, offset: { x: 0, y: 1 }, scatterTarget: { x: 1, y: this.maze.height - 2 } }
    ];
    return starts.map((g) => {
      const tile = { x: home.x + g.offset.x, y: home.y + g.offset.y };
      return {
        id: g.id,
        color: g.color,
        strategy: g.strategy,
        tile,
        home,
        pos: tileToWorld(tile),
        dir: 'left',
        nextDir: 'left',
        speed: levels[this.levelIndex].ghostSpeed,
        mode: 'scatter',
        scatterTarget: g.scatterTarget,
        frightenedUntil: 0,
        flashAt: 0
      };
    });
  }

  private moveActor(actor: Actor, dt: number, speed: number) {
    actor.tile = this.maze.wrap(worldToTile(actor.pos));
    if (isNearCenter(actor.pos)) {
      actor.pos = clampToCenter(actor.pos, actor.tile, actor.dir);
      if (this.maze.canMove(actor.tile, actor.nextDir)) actor.dir = actor.nextDir;
      if (!this.maze.canMove(actor.tile, actor.dir)) actor.dir = 'none';
    }
    const delta = dirVector(actor.dir);
    actor.pos = { x: actor.pos.x + delta.x * speed * dt, y: actor.pos.y + delta.y * speed * dt };
    if (actor.pos.x < -TILE_SIZE / 2) actor.pos.x = this.maze.width * TILE_SIZE - TILE_SIZE / 2;
    if (actor.pos.x > this.maze.width * TILE_SIZE + TILE_SIZE / 2) actor.pos.x = TILE_SIZE / 2;
    actor.tile = this.maze.wrap(worldToTile(actor.pos));
  }

  private updateGhost(ghost: Ghost, dt: number, time: number) {
    if (time > ghost.frightenedUntil && ghost.mode === 'frightened') ghost.mode = this.scatter ? 'scatter' : 'chase';
    if (ghost.mode !== 'frightened' && ghost.mode !== 'eaten') ghost.mode = this.scatter ? 'scatter' : 'chase';
    if (isNearCenter(ghost.pos)) {
      ghost.tile = this.maze.wrap(worldToTile(ghost.pos));
      ghost.nextDir = chooseGhostDirection({
        maze: this.maze,
        ghost,
        playerTile: this.player.tile,
        playerDir: this.player.dir,
        level: this.levelIndex + 1,
        time
      });
    }
    const speed = ghost.mode === 'frightened' ? ghost.speed * 0.58 : ghost.mode === 'eaten' ? ghost.speed * 1.55 : ghost.speed;
    this.moveActor(ghost, dt, speed);
    if (ghost.mode === 'eaten' && distance(ghost.pos, tileToWorld(ghost.home)) < 8) ghost.mode = 'scatter';
  }

  private handleTile(time: number) {
    if (!isNearCenter(this.player.pos, 5)) return;
    const tile = this.maze.get(this.player.tile);
    if (tile === '.' || tile === 'o') {
      this.maze.set(this.player.tile, ' ');
      this.pelletsLeft -= 1;
      this.addScore(tile === 'o' ? 50 : 10);
      this.burst(this.player.pos, tile === 'o' ? '#ffe14f' : '#8ee8ff', tile === 'o' ? 14 : 6);
      this.audio.play(tile === 'o' ? 'power' : 'pellet');
      if (tile === 'o') this.powerMode(time);
    }
    if (['F', 'S', 'D'].includes(tile)) {
      this.maze.set(this.player.tile, ' ');
      this.audio.play('fruit');
      this.burst(this.player.pos, '#ff58f2', 18);
      if (tile === 'F') this.addScore(levels[this.levelIndex].fruitScore);
      if (tile === 'S') this.speedUntil = time + SPEED_DURATION;
      if (tile === 'D') this.doubleUntil = time + DOUBLE_DURATION;
      this.achievements.add('Power Collector');
    }
  }

  private powerMode(time: number) {
    this.powerUntil = time + POWER_DURATION;
    this.shieldUntil = Math.max(this.shieldUntil, time + 1200);
    this.ghosts.forEach((ghost) => {
      if (ghost.mode !== 'eaten') {
        ghost.mode = 'frightened';
        ghost.frightenedUntil = this.powerUntil;
        ghost.flashAt = this.powerUntil - 1800;
      }
    });
  }

  private handleCollisions(time: number) {
    for (const ghost of this.ghosts) {
      if (distance(this.player.pos, ghost.pos) > TILE_SIZE * 0.65) continue;
      if (ghost.mode === 'frightened') {
        ghost.mode = 'eaten';
        this.combo += 1;
        this.addScore(200 * this.combo);
        this.audio.play('ghost');
        this.burst(ghost.pos, ghost.color, 22);
      } else if (ghost.mode !== 'eaten' && time > this.shieldUntil) {
        this.loseLife();
        break;
      }
    }
  }

  private loseLife() {
    this.lives -= 1;
    this.audio.play('death');
    this.shake = 10;
    this.burst(this.player.pos, '#ffdd40', 32);
    if (this.lives <= 0) {
      this.mode = 'gameOver';
      this.callbacks.onMode(this.mode);
      this.callbacks.onSaveScore(this.score, this.levelIndex + 1);
      this.audio.stopMusic();
      return;
    }
    const level = levels[this.levelIndex];
    this.player = this.createPlayer(level);
    this.ghosts = this.createGhosts();
    this.shieldUntil = performance.now() + SHIELD_DURATION;
  }

  private completeLevel() {
    this.audio.play('level');
    this.callbacks.onUnlock(this.levelIndex + 2);
    if (this.levelIndex >= levels.length - 1) {
      this.mode = 'victory';
      this.callbacks.onMode(this.mode);
      this.callbacks.onSaveScore(this.score, this.levelIndex + 1);
      this.audio.stopMusic();
      return;
    }
    this.mode = 'levelComplete';
    this.callbacks.onMode(this.mode);
    setTimeout(() => {
      if (this.mode === 'levelComplete') {
        this.loadLevel(this.levelIndex + 1);
        this.mode = 'playing';
        this.callbacks.onMode(this.mode);
      }
    }, 1400);
  }

  private addScore(points: number) {
    const multiplier = performance.now() < this.doubleUntil ? 2 : 1;
    this.score += points * multiplier;
    this.highScore = Math.max(this.highScore, this.score);
    if (this.score >= 5000) this.achievements.add('Neon Hunter');
    if (this.combo >= 4) this.achievements.add('Combo Master');
  }

  private burst(pos: Vec2, color: string, count: number) {
    if (this.settings.reducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      const a = (Math.PI * 2 * i) / count;
      const speed = 22 + Math.random() * 60;
      this.particles.push({ pos: { ...pos }, vel: { x: Math.cos(a) * speed, y: Math.sin(a) * speed }, color, life: 420, maxLife: 420, size: 1.5 + Math.random() * 2.5 });
    }
  }

  private resizeCanvas(force = false) {
    const width = this.maze.width * TILE_SIZE;
    const height = this.maze.height * TILE_SIZE;
    const ratio = window.devicePixelRatio || 1;
    if (force || this.canvas.width !== width * ratio || this.canvas.height !== height * ratio) {
      this.canvas.width = width * ratio;
      this.canvas.height = height * ratio;
      this.canvas.style.aspectRatio = `${width} / ${height}`;
      this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
  }

  private snapshot(): GameSnapshot {
    return {
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      level: this.levelIndex + 1,
      mode: this.mode,
      pelletsLeft: this.pelletsLeft,
      combo: this.combo,
      achievements: Array.from(this.achievements)
    };
  }

  private emit() {
    this.callbacks.onSnapshot(this.snapshot());
  }
}

export function isCollectible(tile: Tile) {
  return tile === '.' || tile === 'o' || tile === 'F' || tile === 'S' || tile === 'D';
}
