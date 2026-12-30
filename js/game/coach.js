// 🎓 The second half of the first-sail tutorial (the first half, building, is in ui/tutorial.js): a speech bubble on the
// river that teaches by doing. The river waits until you've touched the stick, then one rock and some coins are put
// right ahead, then it gets out of the way. The first upgrade pick waits for you too.
import { WORLD } from '../config.js';
import { centerY } from '../world/river.js';
import { input } from './input.js';
import { seen, markSeen, FIRST } from '../ui/seen.js';

const ROCK_AT = 1150, CLEAR = 1900; // px from the start: the practice rock, and where the river's own obstacles begin
const touch = matchMedia('(pointer: coarse)').matches;
let next = false, C = null, el = null, sayT = 0;
export const coachNext = () => { next = true; }; // the next run is the tutorial's
export const coachHolds = () => !!C?.hold;       // the river stands still (waiting for the first touch of the stick)

function bubble(html, at = '') {
  if (!el) { el = document.createElement('div'); el.className = 'coachb'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.className = 'coachb ' + at; el.innerHTML = html;
}
function hide() { clearTimeout(sayT); el?.remove(); el = null; }
export function coachSay(html, secs = 5) { bubble(html); clearTimeout(sayT); sayT = setTimeout(hide, secs * 1000); }

export function coachStart(run) {
  hide(); C = null; if (!next) return; next = false;
  if (!run.hadWheel) return done(); // (replaying it on a boat with no wheel: nothing to steer)
  const w = run.world, x = WORLD.START_X + ROCK_AT, y = centerY(x), R = 52;
  w.nextX = WORLD.START_X + CLEAR; w.features = [];
  w.rocks.push({ x, y, R, pts: Array.from({ length: 9 }, () => 0.85 + Math.random() * 0.25), hp: 166, max: 166, style: 'river', hue: 1 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) w.coins.push({ x: x - 60 + i * 40, y: y + s * 165, v: 1, spin: i, sure: true });
  C = { step: 'steer', hold: true, t: 0, x, from: run.picked };
  bubble(touch ? `<b>Steer with this stick</b>Put your thumb on it and slide ${run.opts?.three ? 'left or right' : 'up or down'}.` : run.opts?.three ? '<b>Steer with ← and →</b>(or A and D). Try it now.' : '<b>Steer with ↑ and ↓</b>(or W and S). Try it now.', touch ? 'stickside' : '');
}
// every frame, even while the river stands still
export function coachFrame(run, dt) {
  if (!C || run.over || run.paused) return;
  const steering = input.up || input.down;
  if (C.step === 'steer') {
    if (steering) { C.hold = false; C.t += dt; }
    if (C.t > 0.35) { C.step = 'rock'; bubble('<b>Rock ahead!</b>Steer around it and grab the coins.'); }
  } else if (C.step === 'rock') {
    if (run.boat.x > C.x + 130) { const got = run.picked > C.from; C = null; done(); coachSay(`<b>${got ? 'Nice sailing!' : 'You made it past!'}</b>Now ride the current to the end of the stage.`, 5); }
  }
}
function done() { C = null; markSeen([FIRST]); dispatchEvent(new Event('coachdone')); }
export function coachStop() { if (C) done(); hide(); } // the run ended, or was left for later

// the first upgrade pick: no countdown, and a word about what it is
export const firstPick = () => { const s = seen(); return !s.has('intro50') && !s.has('pick103'); };
export function pickedFirst() { markSeen(['pick103']); coachSay('<b>That\'s all you need to know!</b>Get to the end of stage 10 and bring everyone home. For everything else, tap ❓ Help back at the dock.', 6.5); }
