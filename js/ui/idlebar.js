// ⛵ The idle boat banner on the Build tab: a little raft bobbing along, the gold it has waiting, and Collect.
import { $, fmt } from '../util.js';
import { banked, cap, rate, msToFull, collect, bestRun } from '../idle.js';
import { drawBlock } from '../art.js';
import { updateTopBar } from './shell.js';
import { sfx } from '../audio/sound.js';
import { sailed } from '../unlocks.js';

let raf = 0, lastText = 0;
const left = ms => { const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };

export function renderIdle() {
  const el = $('idlebar'); if (!el) return; el.hidden = !sailed(); if (el.hidden) return; // (a new player meets it after the first run)
  el.innerHTML = `<canvas id="idlec" width="200" height="56" aria-hidden="true"></canvas>
    <div class="idtx"><b>⛵ Idle boat</b><span id="idnum"></span><i class="idbar"><i id="idfill"></i></i><small id="idsub"></small></div>
    <button class="idgo" id="idgo">Collect</button>`;
  $('idgo').onclick = () => {
    const n = collect(); if (!n) return;
    sfx.coin?.(3); updateTopBar(); text();
    const f = document.createElement('span'); f.className = 'idpop'; f.textContent = `+${fmt(n)} gold`; el.appendChild(f); setTimeout(() => f.remove(), 1400);
  };
  text();
  if (!raf) raf = requestAnimationFrame(anim);
}

function text() {
  const n = banked(), c = cap(), isFull = n >= c;
  $('idnum') && ($('idnum').innerHTML = `🪙 <b>${fmt(n)}</b><i class="idof"> / ${fmt(c)}</i>`);
  $('idfill') && ($('idfill').style.width = Math.min(100, n / c * 100) + '%');
  $('idsub') && ($('idsub').textContent = isFull ? 'Full! Collect it so it can earn more.' : `${fmt(rate())} gold an hour (10% of your best run) · full in ${left(msToFull())}`);
  const go = $('idgo'); if (go) { go.disabled = n < 1; go.classList.toggle('ready', isFull); }
  $('idlebar')?.classList.toggle('full', isFull);
}

function anim(now) {
  raf = 0;
  const c = $('idlec'); if (!c || !c.isConnected || c.offsetParent === null) return; // stops when the Build tab isn't showing
  if (now - lastText > 1000) { lastText = now; text(); }
  const g = c.getContext('2d'), t = now / 1000, W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#5ab8e8'); sea.addColorStop(1, '#2a7ab8'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
  // drifting wave lines
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) { const x = ((i * 53 - t * 30) % (W + 40) + W + 40) % (W + 40) - 20, y = 12 + (i % 3) * 14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 7, y - 4, x + 14, y); g.stroke(); }
  // the raft: a core and two planks with a little sail, bobbing; it sails slowly across and wraps around
  const bx = ((t * 14) % (W + 80)) - 40, by = H / 2 + 6 + Math.sin(t * 2.2) * 2, tilt = Math.sin(t * 1.7) * 0.06, s = 14;
  g.save(); g.translate(bx, by); g.rotate(tilt);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-s * 1.5 - 10, s / 2 - 2, 8, 2); g.fillRect(-s * 1.5 - 18, s / 2 + 2, 6, 2); // wake
  for (const [i, tp] of [[-1, 'wood'], [0, 'core'], [1, 'wood']].map(([i, tp]) => [i, tp])) drawBlock(g, tp, i * s - s / 2, -s / 2, s, 1, 0.3);
  g.strokeStyle = '#6a4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -s / 2); g.lineTo(0, -s * 2.1); g.stroke();
  g.fillStyle = '#fff6dc'; g.beginPath(); g.moveTo(2, -s * 2); g.quadraticCurveTo(s * 1.3 + Math.sin(t * 3) * 2, -s * 1.3, 2, -s * 0.7); g.closePath(); g.fill();
  g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(0, -s * 2.1); g.lineTo(7, -s * 2.1 + 3); g.lineTo(0, -s * 2.1 + 6); g.fill(); // flag
  g.restore();
  // coins popping up while it earns
  if (banked() < cap()) for (let i = 0; i < 2; i++) { const p = (t * 0.6 + i / 2) % 1; g.globalAlpha = 1 - p; g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(bx + 6 + i * 6, by - s * 2.3 - p * 14, 3, 0, 7); g.fill(); g.globalAlpha = 1; }
  raf = requestAnimationFrame(anim);
}
