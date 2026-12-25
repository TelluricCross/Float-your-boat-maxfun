// 👁 Previews of the boat cosmetics (Daily tab, Boat style): a small moving picture on every tile, and a big one on your own
// boat when you tap it, whether you own it or not. Everything is drawn by the same code as in a run, so it looks the same.
import { COSMETICS, meta, trophyGold } from '../meta.js';
import { S, CORE } from '../config.js';
import { save } from '../save.js';
import { attached } from '../boat.js';
import { saver } from '../power.js';
import { Vessel } from '../game/vessel.js';
import { drawBoatOn } from '../game/render.js';
import { drawWakeBit, drawFlagAt, paintOf } from '../game/maxfun.js';
import { drawTrophy, bowOf } from '../game/trophies.js';
import { newWake, stepWake, drawWake } from '../game/wake.js';

const SPEED = 380; // how fast the boat sails, px a second
const SMALL = [['wood', 'iron', 'wood'], ['iron', CORE, 'steel'], ['wood', 'iron', 'wood']].flatMap((row, r) => row.map((t, c) => ({ c, r, t })));
const DEMO = ['#e8323c', '#ff8a1a', '#ffd23a', '#2fa84a', '#3ac8ff', '#9b3fd4']; // custom paint before you've painted anything: rainbow stripes
const pixFor = blocks => (Object.keys(meta.cos.pix || {}).length && blocks !== 'small' ? meta.cos.pix : null);

// style: { trail, flag, paint } ids. design: the boat's blocks.
export function makeScene(design, style, narrow = 0.36) {
  const boat = new Vessel(design.map(b => ({ c: b.c, r: b.r, t: b.t }))), wake = newWake(), lx = boat.blocks.map(b => b.lx), ly = boat.blocks.map(b => b.ly);
  const box = { x0: Math.min(...lx) - S / 2, x1: Math.max(...lx) + S / 2, y0: Math.min(...ly) - S / 2, y1: Math.max(...ly) + S / 2 }; let t = 0;
  const pix = style.paint === 'custom' ? pixFor(design === SMALL ? 'small' : design) || Object.fromEntries(design.filter(b => b.t !== CORE).map(b => [b.c + ',' + b.r, DEMO[(b.c + b.r) % DEMO.length]])) : null;
  const paint = paintOf(style.paint, pix || {});
  boat.vx = SPEED;
  return { box, step(dt) {
    t += dt; boat.x += SPEED * dt; boat.y = Math.sin(t * 1.3) * 5; boat.a = Math.sin(t * 0.9) * 0.05;
    stepWake(wake, boat, style.trail, dt, t, true, true, narrow);
  }, draw(g, W, H, zoom, at) { // at: where on the picture the boat's middle is, 0 to 1
    const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#3da2cc'); sea.addColorStop(1, '#246f9c'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W * at, H / 2); g.scale(zoom, zoom); g.translate(-boat.x, 0); const half = W / zoom, tall = H / zoom;
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = Math.floor((boat.x - half) / 90); i * 90 < boat.x + half; i++) { const y = ((Math.abs(Math.sin(i * 91.7)) * 997) % 1 - 0.5) * tall; g.moveTo(i * 90, y); g.lineTo(i * 90 + 34, y); } g.stroke();
    drawWake(g, wake, t, drawWakeBit); g.globalAlpha = 1;
    drawBoatOn(g, boat, t, paint); if (style.trophy) { const q = bowOf(boat); drawTrophy(g, style.trophy, q.x, q.y, boat.a, t, 62, trophyGold(style.trophy)); } const core = boat.core(); if (style.flag && core) { const p = boat.pos(core); drawFlagAt(g, style.flag, p.x, p.y, Math.PI, t); } g.restore();
  } };
}
const run = (sc, sec) => { for (let i = 0; i < sec * 30; i++) sc.step(1 / 30); };
function size(cv) { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } return d; }

/* ---------- the tiles ---------- */
let tiles = [], watch = null, ticking = false, last = 0;
function drawTile(o) { const d = size(o.cv), g = o.cv.getContext('2d'), W = o.cv.width, H = o.cv.height; if (!W) return; g.setTransform(1, 0, 0, 1, 0, 0); const z = d * (o.k === 'trophy' ? 0.92 : o.k === 'flag' ? 0.68 : o.k === 'paint' ? 0.62 : 0.34); o.sc.draw(g, W, H, z, o.k === 'trophy' ? 0.34 : o.k === 'flag' ? 0.64 : o.k === 'paint' ? 0.5 : 0.78); }
function tick(now) {
  tiles = tiles.filter(o => o.cv.isConnected); if (!tiles.length || saver()) { ticking = false; return; }
  requestAnimationFrame(tick); if (now - last < 62 || document.hidden || !document.getElementById('modal').hidden) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now; for (const o of tiles) if (o.on) { o.sc.step(dt); drawTile(o); }
}
export function wireTiles(root) { // every <canvas data-cosk data-cosid> inside root
  watch?.disconnect(); watch = new IntersectionObserver(L => { for (const e of L) { const o = tiles.find(q => q.cv === e.target); if (!o) continue; o.on = e.isIntersecting; if (o.on && !o.ready) { o.ready = true; run(o.sc, 1.6); drawTile(o); } } }, { rootMargin: '60px' });
  tiles = [...root.querySelectorAll('canvas[data-cosid]')].map(cv => ({ cv, k: cv.dataset.cosk, on: false, sc: makeScene(SMALL, { [cv.dataset.cosk]: cv.dataset.cosid }) })); for (const o of tiles) watch.observe(o.cv);
  if (!ticking && !saver()) { ticking = true; requestAnimationFrame(tick); }
}

/* ---------- the big one ---------- */
// Plays on canvas cv until it leaves the page: your boat, with everything you have equipped plus this one
export function playBig(cv, k, id) {
  const mine = [...attached(save.design)], sc = makeScene(mine.length > 1 ? mine : SMALL, { trail: meta.cos.trail, flag: meta.cos.flag, paint: meta.cos.paint, trophy: meta.cos.trophy, [k]: id }, 0.7); run(sc, 1.6); let was = 0;
  const w = sc.box.x1 - sc.box.x0, h = sc.box.y1 - sc.box.y0;
  const frame = now => {
    if (!cv.isConnected || cv.dataset.cosid !== id || document.getElementById('modal').hidden) return; requestAnimationFrame(frame); if (now - was < 1000 / (saver() ? 15 : 45)) return;
    const dt = Math.min(0.1, (now - was) / 1000 || 0.03), d = size(cv), g = cv.getContext('2d'); was = now; sc.step(dt); g.setTransform(1, 0, 0, 1, 0, 0);
    const z = Math.min(1.5 * d, cv.height * 0.84 / (k === 'trail' ? h + 150 : h), cv.width * 0.5 / w), tail = k === 'trail' || meta.cos.trail; sc.draw(g, cv.width, cv.height, z, k === 'flag' || tail ? Math.min(0.72, 1 - (w * z / 2 + 14 * d) / cv.width) : 0.5);
  }; cv.dataset.cosid = id; requestAnimationFrame(frame);
}
