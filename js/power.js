// Battery use. The game normally runs at up to 60 frames a second (phones with 120 Hz screens would
// otherwise draw twice as often for no visible gain). Battery saver (Settings) trades some looks for
// a lot less work: 30 frames a second, a lower-resolution picture, fewer particles and water streaks,
// and no glow effects.
import { save } from './save.js';

export const saver = () => !!save.saver;
export const POWER = {
  fps: () => (saver() ? 30 : 60),
  dpr: () => Math.min(saver() ? 1.25 : 2, devicePixelRatio || 1),
  streaks: () => (saver() ? 160 : 420),
  particles: () => (saver() ? 0.5 : 1),
  glow: () => !saver(),
};
