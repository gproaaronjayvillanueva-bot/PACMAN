import { TILE_SIZE } from './constants';
import type { Actor, GameSnapshot, Ghost, Particle, Settings, Vec2 } from './types';
import { Maze } from './collision';

export interface RenderState {
  maze: Maze;
  player: Actor;
  ghosts: Ghost[];
  particles: Particle[];
  snapshot: GameSnapshot;
  elapsed: number;
  powerUntil: number;
  shieldUntil: number;
  doubleUntil: number;
  settings: Settings;
  shake: number;
}

export function renderGame(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { maze, player, ghosts, particles, elapsed, snapshot, settings } = state;
  const width = maze.width * TILE_SIZE;
  const height = maze.height * TILE_SIZE;
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, width, height);
  if (state.shake > 0 && !settings.reducedMotion) ctx.translate(Math.sin(elapsed * 0.07) * state.shake, Math.cos(elapsed * 0.05) * state.shake);

  maze.forEach((tile, x, y) => {
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;
    if (tile === '#') {
      ctx.strokeStyle = '#00c2ff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#00c2ff';
      ctx.shadowBlur = 10;
      roundRect(ctx, px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 6, 5);
      ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (tile === '.' || tile === 'o') {
      ctx.fillStyle = tile === 'o' ? '#fffb8f' : '#e7f8ff';
      ctx.shadowColor = tile === 'o' ? '#ffe14f' : '#8ee8ff';
      ctx.shadowBlur = tile === 'o' ? 13 : 7;
      ctx.beginPath();
      ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, tile === 'o' ? 5.5 + Math.sin(elapsed / 130) : 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (['F', 'S', 'D'].includes(tile)) {
      drawPowerUp(ctx, tile, px, py, elapsed);
    }
  });

  particles.forEach((p) => {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.pos.x, p.pos.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  drawPlayer(ctx, player, elapsed, state);
  ghosts.forEach((ghost) => drawGhost(ctx, ghost, elapsed));
  if (snapshot.mode === 'paused') drawPaused(ctx, width, height);
  ctx.restore();
}

function drawPowerUp(ctx: CanvasRenderingContext2D, tile: string, px: number, py: number, elapsed: number) {
  const color = tile === 'S' ? '#39ff88' : tile === 'D' ? '#ff58f2' : '#ff9f1c';
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.font = 'bold 13px Trebuchet MS';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile, px + TILE_SIZE / 2, py + TILE_SIZE / 2 + Math.sin(elapsed / 180) * 2);
  ctx.shadowBlur = 0;
}

function drawPlayer(ctx: CanvasRenderingContext2D, player: Actor, elapsed: number, state: RenderState) {
  const r = TILE_SIZE * 0.42;
  const mouth = (Math.sin(elapsed / 70) + 1) * 0.22 + 0.08;
  const angle = { right: 0, down: Math.PI / 2, left: Math.PI, up: Math.PI * 1.5, none: 0 }[player.dir];
  const shielded = elapsed < state.shieldUntil;
  ctx.save();
  ctx.translate(player.pos.x, player.pos.y);
  ctx.shadowColor = '#ffe14f';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#ffdd40';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, angle + mouth, angle - mouth + Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  if (shielded) {
    ctx.strokeStyle = '#39ff88';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGhost(ctx: CanvasRenderingContext2D, ghost: Ghost, elapsed: number) {
  const frightened = ghost.mode === 'frightened';
  const flashing = frightened && elapsed > ghost.flashAt && Math.floor(elapsed / 180) % 2 === 0;
  const color = ghost.mode === 'eaten' ? '#8adfff' : frightened ? (flashing ? '#ffffff' : '#244bff') : ghost.color;
  const x = ghost.pos.x;
  const y = ghost.pos.y;
  ctx.save();
  ctx.translate(x, y + Math.sin(elapsed / 160 + x) * 1.4);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(0, -2, 10, Math.PI, 0);
  ctx.lineTo(10, 8);
  for (let i = 0; i < 4; i += 1) ctx.lineTo(5 - i * 6, i % 2 ? 11 : 8);
  ctx.lineTo(-10, 8);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  const eyeOffset = ghost.dir === 'left' ? -2 : ghost.dir === 'right' ? 2 : 0;
  ctx.fillStyle = '#fff';
  ctx.fillRect(-6, -5, 5, 6);
  ctx.fillRect(3, -5, 5, 6);
  ctx.fillStyle = '#08111e';
  ctx.fillRect(-4 + eyeOffset, -3, 2, 2);
  ctx.fillRect(5 + eyeOffset, -3, 2, 2);
  ctx.restore();
}

function drawPaused(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = 'rgba(5, 8, 20, .72)';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#e7f8ff';
  ctx.font = 'bold 28px Trebuchet MS';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', width / 2, height / 2);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
