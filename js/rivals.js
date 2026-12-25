// 👻 Racing other players on the Daily River. When you set your best Daily River run of the day, the way you sailed it goes
// online with it: the path, your boat's blocks, and its paint, flag, wake, trophy and pet. Anyone can then race that ghost
// today. Yours is replaced by a better run, and deleted when you sail another day's river.
// (Kept in the same database as the leaderboards, in ghosts_YYYY-MM-DD: see firestore-rules.txt. Custom pixel paint
// isn't shared: other players would see whatever was drawn.)
// Everything that comes back from the internet is checked piece by piece before the game uses it.
import { PARTS } from './config.js';
import { meta, saveMeta, today, COSMETICS } from './meta.js';
import { save, persist } from './save.js';
import { PET_BY_ID } from './game/pets.js';
import { lbReady, lbName, lbUid, cleanName, nameProblem, readDoc, writeDoc, dropDoc, listDocs } from './leaderboard.js';

const board = (d = today()) => 'ghosts_' + d, MAX = 60000, STEP = 0.25; // STEP: seconds between the points a run records (maxfun.js GHOST_STEP)
const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

/* ---------- packing a run up, and unpacking someone else's ---------- */
export function pack(rec, design, look) { // rec: x, y, angle, x, y, angle...
  for (let every = 2; every <= 16; every *= 2) { // (a very long run keeps fewer points, so it always fits)
    const p = []; let lx = 0, ly = 0; for (let i = 0; i + 2 < rec.length; i += 3 * every) { p.push(rec[i] - lx, rec[i + 1] - ly, Math.round(rec[i + 2] * 100)); lx = rec[i]; ly = rec[i + 1]; }
    const s = JSON.stringify({ s: STEP * every, p, d: design.map(b => `${b.c},${b.r},${b.t}`).join(';'), k: look }); if (s.length <= MAX) return s;
  } return '';
}
export function unpack(text) {
  let o; try { o = JSON.parse(String(text).slice(0, MAX + 10)); } catch { return null; } if (!o || typeof o !== 'object' || !Array.isArray(o.p) || typeof o.d !== 'string') return null;
  const step = Math.min(8, Math.max(0.25, +o.s || 0.5)), path = []; let x = 0, y = 0; for (let i = 0; i + 2 < Math.min(o.p.length, 30000); i += 3) { const [a, b, c] = [o.p[i], o.p[i + 1], o.p[i + 2]].map(v => (typeof v === 'number' && Number.isFinite(v) ? Math.max(-1e7, Math.min(1e7, v)) : 0)); x += a; y += b; path.push(x, y, c / 100); }
  const used = new Set(), design = []; for (const q of o.d.split(';').slice(0, 400)) { const m = /^(\d{1,2}),(\d{1,2}),([\w:~-]{1,60})$/.exec(q); if (!m || +m[1] > 39 || +m[2] > 39 || used.has(m[1] + ',' + m[2])) continue; used.add(m[1] + ',' + m[2]); design.push({ c: +m[1], r: +m[2], t: own(PARTS, m[3]) ? m[3] : 'wood' }); } // (a block this phone doesn't know, like a synthesized one: wood)
  if (path.length < 9 || !design.length) return null; const k = o.k && typeof o.k === 'object' ? o.k : {}, look = {}; for (const c of ['trail', 'flag', 'paint', 'trophy']) look[c] = own(COSMETICS[c], k[c]) && !COSMETICS[c][k[c]].custom ? k[c] : ''; look.pet = own(PET_BY_ID, k.pet) ? k.pet : '';
  return { step, path, design, look };
}
const myLook = pet => ({ trail: meta.cos.trail, flag: save.flagOff ? '' : meta.cos.flag, paint: meta.cos.paint === 'custom' ? '' : meta.cos.paint, trophy: meta.cos.trophy, pet: pet || '' });

/* ---------- online ---------- */
// after a Daily River run that's your best today: put it up for others to race
export async function shareGhost(rec, design, dist, pet) {
  if (!lbReady() || !lbName() || nameProblem(lbName()) || dist < 300 || rec.length < 24) return false; const R = rivalState(); if (R.up >= dist) return false;
  const data = pack(rec, design, myLook(pet)); if (!data) return false;
  try { await writeDoc(board(), { name: lbName(), score: Math.min(64800, Math.round(dist)), data, time: Date.now(), v: 1 }); const old = meta.rivals.last; meta.rivals.up = Math.round(dist); meta.rivals.last = today(); saveMeta(); if (old && old !== today()) dropDoc(board(old)).catch(() => {}); return true; } catch { return false; } // (offline, or the database rules don't have ghosts yet: nothing is lost, there's just no ghost to race)
}
// who can be raced today, furthest first, your friends on top: [{ id, name, score, friend }]
export async function raceList() { const me = lbUid(), L = await listDocs(board(), ['name', 'score'], 60); return L.filter(e => e.id !== me && typeof e.score === 'number' && e.score > 0).map(e => ({ id: String(e.id), name: nameProblem(cleanName(e.name)) ? 'Sailor' : cleanName(e.name), score: Math.min(64800, Math.round(e.score)), friend: isFriend(e.id) })).sort((a, b) => b.friend - a.friend || b.score - a.score); }
export async function fetchRival(e) { const d = await readDoc(board(), e.id), g = d && unpack(d.data); return g ? { ...g, id: e.id, name: e.name, score: e.score } : null; }

/* ---------- friends, and who you've beaten today ---------- */
export const PRIZE = 500, PRIZES_A_DAY = 3;
export function rivalState() { const t = today(); if (meta.rivals.day !== t) { Object.assign(meta.rivals, { day: t, up: 0, beat: [] }); saveMeta(); } return meta.rivals; }
export const isFriend = id => own(meta.rivals.friends, id);
export function toggleFriend(id, name) { const F = meta.rivals.friends; if (isFriend(id)) delete F[id]; else if (Object.keys(F).length < 100 && /^[\w-]{4,128}$/.test(id)) F[id] = cleanName(name); saveMeta(); }
export function beatRival(id) { const R = rivalState(); if (R.beat.includes(id)) return 0; R.beat.push(id); const g = R.beat.length <= PRIZES_A_DAY ? PRIZE : 0; save.coins += g; persist(); saveMeta(); return g; }
