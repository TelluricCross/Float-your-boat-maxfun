export const $ = id => document.getElementById(id);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const fmt = n => Math.floor(n).toLocaleString();
export const rand = (a, b) => a + Math.random() * (b - a);

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function mixColor(a, b, f) {
  const A = hex(a), B = hex(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',') + ')';
}
