// 🗄️ The shelf: fish that are finished but not in the game. Nothing in the game loads this folder. shelf.js says how to take one down.
// A short hand for painting them. All of it paints on `g`, in units of the fish: 1 is its size, facing right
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
  const body = (a, m, z, d = BODY) => p(G(-.66, .66, a, m, z), d), tail = (a, z, x = -.88, k = 1, sp = 7) => tailOf(g, S.id + '-t' + x, S.P, x, a, z, S.t, sp, k), fin = (c, x = -.1, y = .2, k = 1) => flap(g, c, x, y, S.t, k), still = (name, box, fn, face, o = {}) => stamp(g, bake(S.id + '-' + name, box, S.P, c => use(c, fn), o, c => use(c, face)));
  // name, water depth 0 to 4, rarity 2 legendary or 3 mythic, what the book says, colour, and how it's painted: back (moves), body (once), face (once, no shading), front (moves)
  function def(id, n, z, rare, say, c, o) {
    const w = S.water; S.FISH[id] = { n, z, rare, say, c, water: w, glow: o.glow, r: o.r, kg: o.kg, as: o.as };
    S.F[id] = (c2, q, r, t) => { const was = [S.t, S.P, S.id]; S.t = t; S.P = r * 1.4; S.id = 'sh-' + id; use(c2, () => { glow(g, 0, 0, rare > 2 ? 2.8 : 2.2, o.glow || c, rare > 2 ? .55 : .42); o.back?.(t); if (o.body) stamp(g, bake(S.id, o.box || [-1.2, -1.2, 1.3, 1.1], S.P, k => use(k, o.body), o.fin || {}, k => use(k, o.face))); o.front?.(t); if (o.dust !== 0) dust(g, t, o.dust || ['#ffe27a', '#ffffff'], rare > 2 ? 14 : 6, rare > 2 ? 2.4 : 1.95); }); [S.t, S.P, S.id] = was; };
  }
  const WHITE = { blot: .12, grain: .45, shade: .3 }; // for pale fish: less grime
  return { S, WHITE, def, use, p, l, b, G, clip, rep, E, at, R, O, T, fade, smile, brow, blush, star, flame, steam, BODY, FAT, body, tail, fin, still, sin, cos, hash, TAU, scales: (c, x0, x1, y0, y1, s) => scales(g, c, x0, x1, y0, y1, s), ribbon: (...a) => ribbon(g, ...a), glow: (x, y, r, c, a) => glow(g, x, y, r, c, a) };
}
