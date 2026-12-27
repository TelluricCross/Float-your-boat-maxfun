// ✨ "Build it for me": a good boat from the blocks you own. A rounded hull with the core in the middle, the toughest blocks
// around the outside (the front first), steering and active blocks tucked away inside, spikes on the nose, keels at the back.
import { save, owned, slots, gridW, gridH, maxBlocks } from './save.js';
import { PARTS, CORE } from './config.js';
import { attached } from './boat.js';

const ACTIVES = [['cannon', 4], ['bubble', 2], ['repair', 2], ['booster', 2], ['lumber', 2], ['spring', 1], ['horn', 3], ['revive', 3]]; // best first, and how many of each
export function autoBuild() {
  const stock = {}, GW = gridW(), GH = gridH(), max = maxBlocks(); for (const t of Object.keys(save.inv)) if (PARTS[t] && t !== CORE && !PARTS[t].hidden && owned(t) > 0) stock[t] = owned(t);
  const base = t => PARTS[t].base || t, take = (f, n) => { const out = []; for (const t of Object.keys(stock).filter(f).sort((a, b) => PARTS[b].hp - PARTS[a].hp)) while (stock[t] > 0 && out.length < n) { stock[t]--; out.push(t); } return out; };
  // what goes inside
  const inside = []; let kinds = 0; const auto = take(t => t === 'autodrive', 1); if (!auto.length) auto.push(...take(t => t === 'autosteer', 1));
  const total = Object.values(stock).reduce((a, n) => a + n, 0), big = Math.min(max, total); inside.push(...take(t => t === 'helm', Math.min(5, 1 + Math.floor(big / 35))), ...auto);
  for (const [kind, n] of ACTIVES) { if (kinds >= slots()) break; const got = take(t => PARTS[t].active === kind, Math.min(n, PARTS[kind]?.maxOnBoat || n, 1 + Math.floor(big / 25))); if (got.length) { inside.push(...got); kinds++; } }
  if (kinds) inside.push(...take(t => t === 'autoclicker', 1)); inside.push(...take(t => base(t) === 'magnet', 1), ...take(t => PARTS[t].regen, 2));
  const nose = take(t => base(t) === 'spike' && !PARTS[t].active, big >= 24 ? 3 : 1), tail = take(t => PARTS[t].spinDamp && !PARTS[t].active, big >= 24 ? 2 : 0);
  // the hull: toughest first, going easy on weight. Plain wood only fills what's left
  const worth = t => PARTS[t].hp - 6 * PARTS[t].mass, hull = []; const L = Object.keys(stock).filter(t => t !== 'helm' && !PARTS[t].active && !PARTS[t].spinDamp && !PARTS[t].autodrive && !PARTS[t].stageLuck && !PARTS[t].regen && base(t) !== 'magnet' && base(t) !== 'spike' && t !== 'autoclicker').sort((a, b) => worth(b) - worth(a));
  let room = max - 1 - inside.length - nose.length - tail.length; for (const t of L) { const weak = PARTS[t].hp < 15 && hull.length >= 40; let n = Math.min(stock[t], room, weak ? Math.floor(hull.length * 0.25) : 1e9); room -= n; while (n-- > 0) hull.push(t); }
  // the shape: the squares nearest the middle, longer than it is wide
  const cx = Math.floor((GW - 1) / 2), cy = Math.floor((GH - 1) / 2), N = 1 + inside.length + nose.length + tail.length + hull.length, cells = []; for (let c = 0; c < GW; c++) for (let r = 0; r < GH; r++) cells.push({ c, r, d: ((c - cx) / 1.45) ** 2 + (r - cy) ** 2 - (c > cx ? 0.01 : 0) }); cells.sort((a, b) => a.d - b.d);
  const S = cells.slice(0, N), has = new Set(S.map(q => q.c + ',' + q.r)), put = []; for (const q of S) { q.out = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !has.has((q.c + a) + ',' + (q.r + b))).length; q.near = Math.abs(q.c - cx) + Math.abs(q.r - cy); }
  let free = S.filter(q => q.near); put.push({ c: cx, r: cy, t: CORE }); const use = (q, t) => { put.push({ c: q.c, r: q.r, t }); free = free.filter(x => x !== q); };
  for (const t of nose) use([...free].filter(q => !q.lock).sort((a, b) => b.c - a.c || Math.abs(a.r - cy) - Math.abs(b.r - cy))[0], t);
  for (const t of tail) use([...free].sort((a, b) => a.c - b.c || Math.abs(a.r - cy) - Math.abs(b.r - cy))[0], t);
  for (const t of inside) use([...free].sort((a, b) => (a.out ? 1 : 0) - (b.out ? 1 : 0) || (a.near === 1 ? 1 : 0) - (b.near === 1 ? 1 : 0) || a.near - b.near || a.c - b.c)[0], t); // deep inside, but not right against the core if there's a choice
  const want = q => (q.out ? 10 + q.out * 2 + (q.c - cx) * 0.6 : q.near === 1 ? 9 : 5 - q.near * 0.1); free.sort((a, b) => want(b) - want(a)); const rest = [...free]; rest.forEach((q, i) => { if (hull[i]) use(q, hull[i]); });
  const ok = attached(put); return put.filter(b => ok.has(b)).map(({ c, r, t }) => ({ c, r, t }));
}
