// 🧊 The switch for the river's 3D stage. River Run (stage 1) is drawn in 3D by river3d.js; the rules of the run don't change at all.
// The run waits a moment at the start while the 3D pictures load. If a phone can't do 3D, or it takes too long, the stage is drawn flat like before.
import { TEST } from '../diner.js';
import { course, TUNNEL } from '../world/river.js';
import { WORLD } from '../config.js';
import { sideStick } from './input.js';

const WAIT = 12000; // ms to wait for the 3D pictures before sailing off without them
let V = null, loading = null, dead = false;
const tunnelX = () => (course()[1].start - TUNNEL.before) * WORLD.PX + WORLD.START_X;
export function load3() { if (!TEST || dead) return null; return (loading ||= import('./river3d.js').then(async m => { await m.load(document.getElementById('gc')); V = m; }).catch(e => { console.warn('3D river:', e); dead = true; })); }
export function start3(run, tutorial) {
  off(); run.three = null; const o = run.opts || {}, C = course();
  if (!TEST || dead || tutorial || o.build || o.fishing || o.event || o.region || run.fish || C[0]?.theme !== 'river' || !C[1] || run.boat.x > tunnelX() - 1200) return;
  run.three = { st: 'load', t: performance.now() }; load3();
}
// is the run waiting for its pictures?
export function hold3(run) {
  const S = run.three; if (!S || S.st !== 'load') return false;
  if (dead || performance.now() - S.t > WAIT) { run.three = null; return false; }
  if (!V) return true;
  try { V.build(run, tunnelX()); S.st = 'on'; document.body.classList.add('run3'); sideStick(true); } catch (e) { console.warn('3D river:', e); dead = true; run.three = null; off(); return false; }
  return false;
}
function off() { document.body.classList.remove('run3'); sideStick(false); V?.close(); }
export const in3 = run => !!run.three;
export const ahead3 = run => (run.three ? 3300 : 0); // you can see further in 3D, so the river fills up further ahead
// draws one frame. false: this frame is flat
export function draw3(run, dt) {
  const S = run.three; if (!S) return false;
  if (S.st === 'load') return true;
  if (V.gone() || V.done(run)) { run.three = null; run.snapView = true; run.fade3 = 0.7; off(); return false; }
  V.frame(run, dt); return true;
}
export const place3 = (x, y, h) => V.place(x, y, h); // where a spot on the river is in the picture, 0..1
export const picture3 = () => V.picture();
// the whole picture for a photo: the 3D river with the score panels on top
export function photo3(run, gc) { V.frame(run, 0); const c = document.createElement('canvas'); c.width = gc.width; c.height = gc.height; const g = c.getContext('2d'); g.drawImage(V.picture(), 0, 0, c.width, c.height); g.drawImage(gc, 0, 0); return c; }
