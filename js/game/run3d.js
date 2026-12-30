// 🧊 The switch for 3D: every river is drawn by river3d.js (its worlds: maps3d.js). The rules of the run don't change at all.
// Each world loads while you sail the one before it, and worlds change inside the dark tunnels. If a phone can't do 3D, or a world won't load, the run is drawn flat.
import { course } from '../world/river.js';
import { sideStick } from './input.js';

const WAIT = 40000; // ms to wait for a world before sailing on without it
// who you find in each stage (River+ has up to 15)
export const FOUND = ['Rosa the baker', 'Old Finn the fisherman', 'Pip and Poppy the twins', 'Greta the blacksmith', 'Doc Willow', 'Bjorn the boatbuilder', 'Sparks the clockmaker', 'Miss Opal the teacher', 'Nova the stargazer', 'Mayor Barnaby', 'Hazel the beekeeper', 'Professor Quill', 'Tilly the lighthouse keeper', 'Grandpa Moss', 'Juno the pilot'];
let V = null, H = null, loading = null, dead = false;
export function load3() { if (dead) return null; return (loading ||= Promise.all([import('./river3d.js'), import('./harbor3d.js')]).then(async ([m, h]) => { await m.load(document.getElementById('gc')); V = m; H = h; }).catch(e => { console.warn('3D river:', e); dead = true; })); }
export function start3(run) {
  off(); run.three = null; if (dead || !run.opts?.three) return;
  run.three = { st: 'load', t: performance.now(), si: -1 }; load3();
}
// is the run waiting for a world?
export function hold3(run) {
  const S = run.three; if (!S || S.st !== 'load') return false;
  if (dead || performance.now() - S.t > WAIT) { run.three = null; off(); return false; }
  if (!V) return true;
  const si = V.worldAt(run.boat.x); if (!V.ready3(si)) { V.fetch3(si); return true; }
  try { V.build(run, si); S.st = 'on'; S.si = si; document.body.classList.add('run3'); sideStick(true); } catch (e) { console.warn('3D river:', e); dead = true; run.three = null; off(); }
  return false;
}
function off() { document.body.classList.remove('run3', 'home3'); sideStick(false); H?.close(); V?.close(); }
export const in3 = run => !!run.three;
export const ahead3 = run => (run.three ? 3300 : 0); // you can see further in 3D, so the river fills up further ahead
// draws one frame. false: this frame is flat
export function draw3(run, dt) {
  const S = run.three; if (!S) return false;
  if (S.st === 'load') return true;
  if (S.st === 'home') { if (H.gone()) { run.three = null; off(); return false; } H.frame(dt); return true; }
  if (V.gone()) { run.three = null; run.snapView = true; off(); return false; }
  if (V.done(run)) { S.st = 'load'; S.t = performance.now(); if (!hold3(run) && !run.three) return false; if (S.st !== 'on') return true; } // into the next world
  try { V.frame(run, dt); S.bad = 0; } catch (e) { if (!S.bad) console.warn('3D river:', e); if ((S.bad = (S.bad || 0) + 1) > 90) { run.three = null; run.snapView = true; off(); return false; } } // (one bad frame never stops the run; if it keeps happening, the river is drawn flat)
  if (S.st === 'on' && (S.n = (S.n || 0) + 1) % 120 === 60) { V.fetch3(S.si + 1); if (S.si > 7) H.people(); }
  return true;
}
// 🏠 the end: your ship comes home to the harbor town. wins: how many times it has come home, this one included
export function home3(run, wins) { const S = run.three; if (!S || S.st !== 'on' || !H) return false; try { const b = run.boat.blocks.map(x => ({ c: x.c, r: x.r, t: x.t })); V.close(); H.build(V.art(), wins, b); S.st = 'home'; sideStick(false); document.body.classList.add('home3'); return true; } catch (e) { console.warn('3D harbor:', e); run.three = null; off(); return false; } }
export const place3 = (x, y, h) => (V ? V.place(x, y, h) : { x: .5, y: .5 }); // where a spot on the river is in the picture, 0..1
export const picture3 = () => V.picture();
// the whole picture for a photo: the 3D river with the score panels on top
export function photo3(run, gc) { draw3(run, 0); const c = document.createElement('canvas'); c.width = gc.width; c.height = gc.height; const g = c.getContext('2d'); g.drawImage(V.picture(), 0, 0, c.width, c.height); g.drawImage(gc, 0, 0); return c; }
export const say3 = wins => { const n = H?.nowNew(wins), x = H?.nextUp(wins); return { got: n ? n[1] : `${H?.houses(wins) || wins} houses now`, next: x ? `${x[1]} in ${x[0] - wins} more win${x[0] - wins === 1 ? '' : 's'}` : '' }; };
export const name3 = run => course()[V?.worldAt(run.boat.x) ?? 0]?.name || '';
