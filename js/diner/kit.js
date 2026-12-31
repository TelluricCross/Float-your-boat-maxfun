// 🖌️ A short hand for painting legendary and mythic fish: legendshapes.js in the game, and shelf/ outside it. Also the kinds of tails
// All of it paints on `g`, in units of the fish: 1 is its size, facing right
// TAILS: the outline (from the body at 0.2 to the tips at -1) and its rays. No two fish that swim together should have the same one
// on: no halo, no sparkles, no loose bubbles. The 3D aquarium makes real ones around the fish
export const PLAIN = { on: false };
export const TAILS = {
  plain: ['M.2 0C-.15 -.15 -.45 -.7 -.9 -.76C-.74 -.4 -.66 -.15 -.58 0C-.66 .2 -.78 .5 -.88 .76C-.4 .68 -.15 .2 .2 0Z', [[-.74, -.56], [-.6, -.26], [-.6, .28], [-.72, .56]]],
  moon: ['M.2 0C-.1 -.06 -.24 -.24 -.52 -.94C-.62 -.5 -.54 -.2 -.44 0C-.54 .2 -.62 .5 -.52 .94C-.24 .24 -.1 .06 .2 0Z', [[-.46, -.6], [-.46, .6]]],
  fan: ['M.2 0C-.1 -.1 -.36 -.56 -.6 -.78C-.84 -.56 -.96 -.24 -.96 0C-.96 .24 -.84 .56 -.6 .78C-.36 .56 -.1 .1 .2 0Z', [[-.62, -.6], [-.82, -.3], [-.88, 0], [-.82, .3], [-.62, .6]]],
  fork: ['M.2 0C-.2 -.12 -.6 -.5 -.98 -.86C-.8 -.42 -.6 -.12 -.36 0C-.6 .12 -.8 .42 -.98 .86C-.6 .5 -.2 .12 .2 0Z', [[-.8, -.62], [-.8, .62]]],
  pad: ['M.2 0C0 -.2 -.3 -.5 -.6 -.46C-.9 -.4 -.94 .4 -.6 .46C-.3 .5 0 .2 .2 0Z', [[-.66, -.26], [-.72, 0], [-.66, .26]]],
  frill: ['M.2 0C-.1 -.12 -.3 -.56 -.5 -.86Q-.74 -.8 -.74 -.6Q-.96 -.48 -.86 -.28Q-1 0 -.86 .28Q-.96 .48 -.74 .6Q-.74 .8 -.5 .86C-.3 .56 -.1 .12 .2 0Z', [[-.52, -.66], [-.7, -.42], [-.8, -.14], [-.8, .14], [-.7, .42], [-.52, .66]]],
  spade: ['M.2 0C.04 -.34 -.26 -.6 -.46 -.36C-.62 -.2 -.76 -.08 -.98 0C-.76 .08 -.62 .2 -.46 .36C-.26 .6 .04 .34 .2 0Z', [[-.36, -.3], [-.8, 0], [-.36, .3]]],
  shark: ['M.2 0C-.1 -.14 -.5 -.6 -.94 -.94C-.86 -.5 -.66 -.2 -.46 .02C-.54 .2 -.6 .4 -.56 .58C-.34 .44 -.1 .16 .2 0Z', [[-.76, -.68], [-.46, .36]]],
  flag: ['M.2 -.1L-.94 -.42L-.68 0L-.94 .42L.2 .1Z', [[-.76, -.26], [-.76, .26]]],
  leaf: ['M.2 0C.1 -.4 -.3 -.9 -.86 -.9C-.9 -.5 -.6 -.1 -.2 0C-.6 .1 -.9 .5 -.86 .9C-.3 .9 .1 .4 .2 0Z', [[-.68, -.68], [-.68, .68]]],
  feather: ['M.2 0C0 -.24 -.4 -.62 -.76 -.7L-.68 -.46L-.94 -.38L-.78 -.18L-1 0L-.78 .18L-.94 .38L-.68 .46L-.76 .7C-.4 .62 0 .24 .2 0Z', [[-.56, -.46], [-.7, 0], [-.56, .46]]],
};
// the fins every fish of the diner has. style: one of TAILS
export function makeFins(H) {
  const tailOf = (g, id, px, x, c1, c2, t, sp = 9, k = 1, style = 'plain') => { const [d, r] = TAILS[style], s = H.bake(id + style, [-1.02, -.98, .25, .98], px, g => { H.path(g, H.grad(g, -.8, .8, c1, c2), d); H.rays(g, 'rgba(20,10,40,.28)', .045, 0, 0, r); }); g.save(); g.translate(x, 0); g.scale(k * (.82 + Math.sin(t * sp) * .27), k); H.stamp(g, s); g.restore(); };
  const flap = (g, c, x, y, t, k = 1) => { g.save(); g.translate(x, y); g.rotate(.2 + Math.sin(t * 7) * .35); g.scale(k, k); H.path(g, c, 'M.1 0C-.1 -.02 -.5 .1 -.5 .42C-.25 .5 .02 .35 .1 0Z'); g.restore(); };
  return { tailOf, flap };
}
export function makeKit(H, K, L) {
  const { bake, stamp, path, line, blob, grad, clipTo, eye, scales, glow, hash } = H, { tailOf, flap } = K, { dust, ribbon } = L, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const S = { F: {}, FISH: {}, water: '', t: 0, P: 60, id: '' }; let g;
  const use = (c, fn) => { const o = g; g = c; g.lineCap = g.lineJoin = 'round'; try { fn?.(); } finally { g = o; } };
  const p = (c, d) => path(g, c, d), l = (c, w, d) => line(g, c, w, d), b = (c, x, y, a, h = a, r = 0) => blob(g, c, x, y, a, h, r), G = (y0, y1, ...c) => grad(g, y0, y1, ...c), clip = (d, fn) => clipTo(g, d, fn), rep = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };
  const E = (x, y, r = .16, c) => eye(g, x, y, r, c), at = (x, y, a, s, fn) => { g.save(); g.translate(x, y); g.rotate(a); Array.isArray(s) ? g.scale(...s) : g.scale(s, s); fn(); g.restore(); };
  const R = (c, x, y, w, h, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, O = (c, w, x, y, a, h = a, s = 0, e = TAU) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, a, h, 0, s, e); g.stroke(); };
  const T = (s, x, y, z, c) => { g.font = `${z}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(s, x, y); }, fade = (a, fn) => { const o = g.globalAlpha; g.globalAlpha = o * Math.max(0, Math.min(1, a)); fn(); g.globalAlpha = o; };
  const smile = (x, y, w = .2, c = '#4a1c18') => l(c, .05, `M${x + w} ${y}Q${x + w * .5} ${y + w * .75} ${x} ${y + w * .3}`), brow = (x, y, w, a = 0, c = '#2a1a1c') => l(c, .06, `M${x} ${y}L${x + w} ${y + a}`), blush = (x, y, c = 'rgba(255,90,110,.4)') => b(c, x, y, .1, .065);
  const star = (x, y, r, c, n = 5, q = .45, a = -Math.PI / 2) => p(c, 'M' + Array.from({ length: n * 2 }, (_, i) => { const k = i % 2 ? r * q : r, u = a + i * Math.PI / n; return `${x + cos(u) * k} ${y + sin(u) * k}`; }).join('L') + 'Z');
  const flame = (x, y, s, c = ['#ff5a1a', '#ff9a2a', '#fff0a0'], a = 0) => at(x, y, a, s, () => rep(3, i => { const k = 1 - i * .3, w = sin(S.t * (10 + i * 2) + i + x * 5) * .16; p(c[i], `M${-k * .42} 0C${-k * .6} ${-k * .5} ${-k * .1 + w * .4} ${-k * .7} ${w} ${-k * 1.35}C${k * .2 + w * .4} ${-k * .8} ${k * .6} ${-k * .5} ${k * .42} 0Q0 ${k * .22} ${-k * .42} 0Z`); }));
  const steam = (x, y, n = 3, s = 1, c = '255,255,255') => rep(n, i => { const u = (S.t * .7 + i / n) % 1; b(`rgba(${c},${.42 * (1 - u)})`, x + sin(S.t * 2 + i * 2.1) * .12 * s, y - u * .8 * s, (.07 + u * .15) * s); });
  const BODY = 'M-.95 .02C-.62 -.5 .1 -.66 .6 -.5C.96 -.36 1.1 -.1 1.08 .06C1 .42 .56 .62 .06 .58C-.42 .54 -.74 .32 -.95 .02Z', FAT = 'M-.86 .02C-.8 -.5 -.36 -.76 .14 -.76C.66 -.76 1.02 -.44 1.04 .02C1.02 .5 .62 .78 .1 .78C-.42 .78 -.8 .5 -.86 .02Z';
  // other bodies to put a fish in. In all of them there's room for a face at (0.6 to 1, -0.1)
  const SHAPE = { TALL: 'M-.72 0C-.6 -.66 -.16 -1.12 .24 -1.08C.66 -1 1.06 -.44 1.06 .02C1.06 .5 .7 1.04 .24 1.1C-.16 1.14 -.6 .68 -.72 0Z', BOX: 'M-.9 -.34L-.66 -.66L.74 -.72Q1.06 -.68 1.06 -.36L1.06 .4Q1.04 .68 .74 .72L-.66 .66L-.9 .34Z', WEDGE: 'M-1 -.2C-.5 -.46 .2 -.56 .66 -.5C1 -.42 1.1 -.1 1.06 .1C1 .6 .5 1.02 .14 1.02C-.16 .9 -.4 .24 -1 -.02Z', HUMP: 'M-.96 .08C-.74 -.36 -.3 -.6 .06 -.7C.26 -1.14 .9 -1.1 1 -.6C1.06 -.4 1.12 -.1 1.08 .12C1 .46 .5 .66 .06 .62C-.42 .56 -.78 .36 -.96 .08Z', LONG: 'M-1.2 0C-.8 -.32 0 -.45 .5 -.45C.9 -.45 1.22 -.22 1.26 .04C1.22 .3 .9 .45 .4 .45C-.1 .45 -.8 .32 -1.2 0Z', TRI: 'M-.92 -.06L.06 -.9L.8 -.54Q1.1 -.24 1.1 .06Q1.06 .4 .78 .52L.06 .94L-.92 .1Z', LOAF: 'M-.92 .3C-.94 -.4 -.34 -.8 .28 -.78C.8 -.74 1.08 -.36 1.08 .1Q1.1 .62 .78 .64L-.66 .64Q-.92 .6 -.92 .3Z', HEX: 'M-.88 0L-.52 -.74L.56 -.78L1.08 -.2L1.04 .34L.56 .76L-.52 .74Z' };
  const body = (a, m, z, d = BODY) => p(G(-.66, .66, a, m, z), d), tail = (a, z, x = -.88, k = 1, sp = 7, style) => tailOf(g, S.id + '-t' + x, S.P, x, a, z, S.t, sp, k, style), fin = (c, x = -.1, y = .2, k = 1) => flap(g, c, x, y, S.t, k), still = (name, box, fn, face, o = {}) => stamp(g, bake(S.id + '-' + name, box, S.P, c => use(c, fn), o, c => use(c, face)));
  // a thick bendy shape through points [x, y, thickness], for necks and coils
  const tube = (c, L, n = 14) => { const m = (a, b, c, d, u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3), P = i => L[Math.max(0, Math.min(L.length - 1, i))]; g.fillStyle = c; g.beginPath(); for (let i = 0; i < L.length - 1; i++) for (let j = 0; j <= n; j++) { const q = [0, 1, 2].map(k => m(P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k], j / n)), r = Math.max(.01, q[2]); g.moveTo(q[0] + r, q[1]); g.arc(q[0], q[1], r, 0, TAU); } g.fill(); };
  // name, water depth 0 to 4, rarity 2 legendary or 3 mythic, what the book says, colour, and how it's painted: back (moves), body (once), face (once, no shading), front (moves)
  function def(id, n, z, rare, say, c, o) {
    const w = S.water; S.FISH[id] = { n, z, rare, say, c, water: w, glow: o.glow, r: o.r, kg: o.kg, as: o.as };
    S.F[id] = (c2, q, r, t) => { const was = [S.t, S.P, S.id]; S.t = t; S.P = r * 1.4; S.id = 'sh-' + id; use(c2, () => { glow(g, 0, 0, rare > 2 ? 2.8 : 2.2, o.glow || c, rare > 2 ? .55 : .42); o.back?.(t); if (o.body) stamp(g, bake(S.id, o.box || [-1.2, -1.2, 1.3, 1.1], S.P, k => use(k, o.body), o.fin || {}, k => use(k, o.face))); o.front?.(t); if (o.dust !== 0 && !PLAIN.on) dust(g, t, o.dust || ['#ffe27a', '#ffffff'], rare > 2 ? 14 : 6, rare > 2 ? 2.4 : 1.95); }); [S.t, S.P, S.id] = was; };
  }
  const WHITE = { blot: .12, grain: .45, shade: .3 }; // for pale fish: less grime
  return { S, WHITE, def, use, p, l, b, G, clip, rep, E, at, R, O, T, fade, smile, brow, blush, star, flame, steam, BODY, FAT, SHAPE, tube, body, tail, fin, still, sin, cos, hash, TAU, scales: (c, x0, x1, y0, y1, s) => scales(g, c, x0, x1, y0, y1, s), ribbon: (...a) => ribbon(g, ...a), glow: (x, y, r, c, a) => glow(g, x, y, r, c, a) };
}
