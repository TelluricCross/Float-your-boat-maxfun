// 🪵 The small panels in the run screen's corners (distance, combo, toasts): painted wood-and-brass plates instead of flat
// boxes. Each size is painted once and kept, so drawing one costs no more than the flat box did.
const kept = new Map(); let cloth = null;
function weave() { // a little sailcloth, painted once
  cloth = document.createElement('canvas'); cloth.width = cloth.height = 48; const q = cloth.getContext('2d'); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 48; y += 2) for (let x = 0; x < 48; x += 2) { const v = ((x + y) / 2 % 2 ? 0.05 : -0.05) + (r() - 0.5) * 0.09; q.fillStyle = v > 0 ? `rgba(190,225,255,${v})` : `rgba(0,0,0,${-v * 1.6})`; q.fillRect(x, y, 2, 2); }
  return cloth;
}
export function plate(g, x, y, w, h, r = 10) {
  const W = Math.ceil(w / 4) * 4, d = Math.min(3, Math.max(1, Math.abs(g.getTransform().a) || 1)), key = W + 'x' + h + 'x' + r + '@' + d.toFixed(2); let c = kept.get(key);
  if (!c) {
    if (kept.size > 80) kept.clear(); c = document.createElement('canvas'); const P = 4; c.width = Math.ceil((W + P * 2) * d); c.height = Math.ceil((h + P * 2) * d); const q = c.getContext('2d'); q.scale(d, d); q.translate(P, P);
    const box = (m, rr) => { q.beginPath(); q.roundRect(m, m, W - m * 2, h - m * 2, Math.max(2, rr)); };
    q.save(); q.shadowColor = 'rgba(0,10,20,.55)'; q.shadowBlur = 4 * d; q.shadowOffsetY = 1.5 * d; q.fillStyle = 'rgba(12,34,50,.8)'; box(0, r); q.fill(); q.restore();
    q.save(); box(0, r); q.clip(); q.fillStyle = q.createPattern(cloth || weave(), 'repeat'); q.fillRect(0, 0, W, h); const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(150,205,240,.22)'); gr.addColorStop(0.45, 'rgba(120,180,220,.03)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); q.fillStyle = gr; q.fillRect(0, 0, W, h); q.restore();
    const br = q.createLinearGradient(0, 0, 0, h); br.addColorStop(0, '#e9bd72'); br.addColorStop(0.5, '#a56b2f'); br.addColorStop(1, '#6d4118'); q.strokeStyle = 'rgba(30,14,2,.7)'; q.lineWidth = 3; box(0.6, r); q.stroke(); q.strokeStyle = br; q.lineWidth = 1.7; box(0.8, r - 0.5); q.stroke();
    if (h >= 33 && W > 90) for (const [a, b] of [[6, 6], [W - 6, 6], [6, h - 6], [W - 6, h - 6]]) { q.fillStyle = 'rgba(0,0,0,.5)'; q.beginPath(); q.arc(a + 0.4, b + 0.7, 2.1, 0, 7); q.fill(); q.fillStyle = '#d9a659'; q.beginPath(); q.arc(a, b, 1.7, 0, 7); q.fill(); q.fillStyle = '#fff0c4'; q.beginPath(); q.arc(a - 0.5, b - 0.6, 0.6, 0, 7); q.fill(); } // brass pins
    kept.set(key, c);
  }
  g.drawImage(c, x - 4, y - 4, c.width / d, c.height / d);
}
