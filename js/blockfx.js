// 🧱 Block finish: turns a flat block drawing into a lit, textured one. It works out what is the block's body and what
// is a detail on top (cannon, bolts, runes...), then adds: a material (wood grain, brushed metal, stone, rubber, enamel),
// a rounded edge that catches the light, raised details, and the shadow each detail throws on the body.
// Runs once per kind of block (art.js keeps the finished picture), so it costs nothing while you play.

const Q = 4, N = 36 * Q, OFF = 6 * Q; // Q pixels per art unit; the block is 24 units with 6 of room around it
const MATS = {
  wood: 'wood hardwood yggdrasil ironwood helm keel cannon lumber plank longship treasure core shield prow toyplank ghostplank'.split(' '),
  metal: 'iron metal steel tungsten titanium plate armor spike hull alien jammer alloy booster'.split(' '),
  stone: ['stone', 'shell', 'bone', 'obsidian'], rubber: ['bumper', 'firebumper'],
};
export const matOf = t => Object.keys(MATS).find(k => MATS[k].includes(t)) || 'enamel';

// smooth repeatable noise, 0..1
const RND = new Float32Array(4096); for (let i = 0; i < 4096; i++) { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; RND[i] = s - Math.floor(s); }
const h2 = (x, y) => RND[(Math.imul(x | 0, 374761) + Math.imul(y | 0, 668265) ^ (x | 0) >> 3) & 4095];
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k);
  return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v;
}
function blur(src, r) { // two quick box blurs
  let a = src, b = new Float32Array(N * N); const tmp = new Float32Array(N * N), w = 1 / (2 * r + 1);
  for (let pass = 0; pass < 2; pass++) {
    const m = tmp;
    for (let y = 0; y < N; y++) { let s = 0; for (let x = -r; x < N; x++) { s += (x + r < N ? a[y * N + x + r] : 0) - (x - r - 1 >= 0 ? a[y * N + x - r - 1] : 0); if (x >= 0) m[y * N + x] = s * w; } }
    for (let x = 0; x < N; x++) { let s = 0; for (let y = -r; y < N; y++) { s += (y + r < N ? m[(y + r) * N + x] : 0) - (y - r - 1 >= 0 ? m[(y - r - 1) * N + x] : 0); if (y >= 0) b[y * N + x] = s * w; } }
    a = b; if (!pass) b = new Float32Array(N * N);
  }
  return a;
}

// How light or dark the material is at (u, v), in art units: 1 = the plain colour
const TEX = {
  wood(u, v, seed) { // three planks with their own tone, wavy grain, the odd knot, and dark gaps between them
    const p = Math.max(0, Math.min(2, Math.floor(v / 8))), y = v - p * 8, s = seed + p * 17;
    const warp = noise(u * 0.16 + s, p * 3.1) * 2.6, grain = noise(u * 0.13 + s, (v + warp) * 2.3), fine = noise(u * 0.5 + s, (v + warp) * 6);
    const kx = 5 + h2(s, 2) * 14, k = Math.hypot((u - kx) * 0.6, y - 4), knot = h2(s, 5) > 0.45 ? Math.max(0, 1 - k / 1.9) : 0;
    const gap = Math.min(y, 8 - y), edge = (p > 0 && y < 1) || (p < 2 && y > 7) ? 1 - Math.min(1, gap / 0.62) : 0;
    const lip = p > 0 && y > 0.6 && y < 1.5 ? 0.13 : 0; // light on the top edge of the plank below a gap
    return (0.9 + h2(s, 9) * 0.16) * (0.74 + grain * 0.4 + fine * 0.1) * (1 - knot * 0.42) * (1 - edge * 0.62) + lip;
  },
  metal(u, v, seed) { // brushed lines, faint smudges and a soft band of reflected sky
    const d = (u + v) / 48 - 0.4; return 0.9 + noise(u * 0.35 + seed, v * 5) * 0.14 + noise(u * 0.25, v * 0.25 + seed) * 0.08 + Math.exp(-d * d * 46) * 0.24;
  },
  stone(u, v, seed) { const c = noise(u * 0.32 + seed, v * 0.32), f = noise(u * 1.3, v * 1.3 + seed); return 0.72 + c * 0.34 + f * 0.26 - (Math.abs(c - 0.5) < 0.025 ? 0.22 : 0); },
  rubber(u, v) { return 0.98 + ((Math.floor(u * 1.2) + Math.floor(v * 1.2)) % 2 ? 0.05 : -0.05) + Math.max(0, 1 - Math.hypot(u - 7, v - 6) / 10) * 0.35; },
  enamel(u, v, seed) { return 0.95 + noise(u * 0.3 + seed, v * 0.3) * 0.07 + Math.max(0, 1 - Math.hypot(u - 6, v - 5) / 14) * 0.2; },
};
// edge: how strongly the rounded edge is lit, shine: how white its highlight is
const LOOK = { wood: { edge: 0.9, shine: 0.16 }, metal: { edge: 1.25, shine: 0.5 }, stone: { edge: 1, shine: 0.1 }, rubber: { edge: 1.1, shine: 0.22 }, enamel: { edge: 1.05, shine: 0.36 } };

let work = null;
/*
  art(g, snap): draws the block; it calls snap() once the plain body is down, before any details (base() does this).
  Returns the finished picture (36 × 36 units, Q pixels each).
*/
export function finishBlock(type, art) {
  if (!work) { work = document.createElement('canvas'); work.width = work.height = N; }
  const w = work.getContext('2d', { willReadFrequently: true });
  w.setTransform(1, 0, 0, 1, 0, 0); w.clearRect(0, 0, N, N); w.save(); w.scale(Q, Q); w.translate(6, 6);
  let body = null; art(w, () => { if (!body) body = w.getImageData(0, 0, N, N).data; });
  w.restore();
  const img = w.getImageData(0, 0, N, N), D = img.data, mat = matOf(type), tex = TEX[mat], look = LOOK[mat];
  let seed = 0; for (const c of type) seed = (seed * 31 + c.charCodeAt(0)) % 97;

  const A = new Float32Array(N * N), M = new Float32Array(N * N); // the whole shape, and the details on it
  for (let i = 0; i < N * N; i++) {
    const k = i * 4; A[i] = D[k + 3] / 255;
    if (body) { const d = Math.abs(D[k] - body[k]) + Math.abs(D[k + 1] - body[k + 1]) + Math.abs(D[k + 2] - body[k + 2]) + Math.abs(D[k + 3] - body[k + 3]); M[i] = Math.min(1, d / 110); }
  }
  const round = blur(A, Math.round(Q * 1.15)), high = body ? blur(M, Math.max(1, Math.round(Q * 0.55))) : M, soft = body ? blur(M, Q) : M;
  const sx = Math.round(Q * 0.8), sy = Math.round(Q * 1.1);
  for (let y = sy; y < N - 1; y++) for (let x = sx; x < N - 1; x++) { // (nothing is drawn right at the picture's edge)
    const i = y * N + x, k = i * 4; if (!D[k + 3]) continue;
    const u = (x - OFF + 0.5) / Q, v = (y - OFF + 0.5) / Q, m = M[i];
    // light comes from the top left: slopes facing it get brighter, the others darker
    const e = ((round[i + 1] - round[i - 1]) * 0.6 + (round[i + N] - round[i - N]) * 0.8) * Q * look.edge;
    const r = body ? ((high[i + 1] - high[i - 1]) * 0.6 + (high[i + N] - high[i - N]) * 0.8) * Q * 0.55 : 0;
    const cast = body ? soft[i - sy * N - sx] * (1 - m) * 0.55 : 0; // shadow thrown by a detail
    const t = 1 + (tex(u, v, seed) - 1) * (1 - m * 0.85), s = e * 1.5 + r * m;
    const rim = Math.min(u, v, 24 - u, 24 - v), seam = rim > -0.2 && rim < 0.55 && m < 0.5 ? 0.62 : 1; // the dark joint between blocks
    const mul = t * (1 + Math.max(-0.55, Math.min(0.5, s))) * (1 - cast) * seam, add = Math.max(0, s) * look.shine * 150 * (seam < 1 ? 0.3 : 1);
    D[k] = D[k] * mul + add; D[k + 1] = D[k + 1] * mul + add; D[k + 2] = D[k + 2] * mul + add;
  }
  const out = document.createElement('canvas'); out.width = out.height = N; out.getContext('2d').putImageData(img, 0, 0);
  return out;
}
// A smaller copy for the river, where blocks are drawn small (shrinking a big picture every frame would shimmer)
export function shrink(c, size) {
  const o = document.createElement('canvas'); o.width = o.height = size; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, size, size); return o;
}
