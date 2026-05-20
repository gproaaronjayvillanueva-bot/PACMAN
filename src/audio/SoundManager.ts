import type { Settings } from '../game/types';

export type SoundName = 'pellet' | 'power' | 'ghost' | 'death' | 'click' | 'fruit' | 'level';

export class SoundManager {
  private context?: AudioContext;
  private master?: GainNode;
  private settings: Settings;
  private musicOsc?: OscillatorNode;
  private musicGain?: GainNode;

  constructor(settings: Settings) {
    this.settings = settings;
  }

  update(settings: Settings) {
    this.settings = settings;
    if (this.master) this.master.gain.value = settings.muted ? 0 : settings.volume;
  }

  private ensure() {
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = this.settings.muted ? 0 : this.settings.volume;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') void this.context.resume();
    return this.context;
  }

  play(name: SoundName) {
    if (this.settings.muted) return;
    const ctx = this.ensure();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const shape: Record<SoundName, [number, number, OscillatorType, number]> = {
      pellet: [880, 1320, 'square', 0.055],
      power: [220, 880, 'sawtooth', 0.22],
      ghost: [520, 260, 'triangle', 0.18],
      death: [180, 50, 'sawtooth', 0.55],
      click: [640, 860, 'triangle', 0.08],
      fruit: [760, 1140, 'sine', 0.16],
      level: [330, 990, 'square', 0.32]
    };
    const [start, end, type, length] = shape[name];
    osc.type = type;
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, end), now + length);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain).connect(this.master!);
    osc.start(now);
    osc.stop(now + length + 0.02);
  }

  startMusic() {
    if (this.settings.muted || this.musicOsc) return;
    const ctx = this.ensure();
    this.musicOsc = ctx.createOscillator();
    this.musicGain = ctx.createGain();
    this.musicOsc.type = 'triangle';
    this.musicOsc.frequency.value = 110;
    this.musicGain.gain.value = 0.035;
    this.musicOsc.connect(this.musicGain).connect(this.master!);
    this.musicOsc.start();
  }

  stopMusic() {
    this.musicOsc?.stop();
    this.musicOsc = undefined;
    this.musicGain = undefined;
  }
}
