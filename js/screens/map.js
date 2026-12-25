// 🗺️ The World map (Launch tab): 12 regions on a sea chart, each with its boss, how much of it you've beaten, prizes at
// 25, 50, 75 and 100%, and a voyage that sails the stages you're missing. (What belongs where: regions.js.)
import { $, fmt } from '../util.js';
import { meta } from '../meta.js';
import { save } from '../save.js';
import { THEMES } from '../config.js';
import { BOSSES } from '../meta.js';
import { REGIONS, REGION, PRIZES, regionStages, regionCount, worldCount, claimed, canClaim, claim } from '../regions.js';
import { trophyPic } from '../game/trophies.js';
import { updateTopBar, openModal, closeModal } from '../ui/shell.js';
import { bagLine } from '../ui/bag.js';
import { boatOk, FIX } from './fun.js';
import { sfx } from '../audio/sound.js';

const BITS = { jungle: '🌴🌿🦋🌳', pirate: '⚓🏴‍☠️⛵🌴', coral: '🐚🐠🪸🐙', sands: '🌵🏜️🐪🌵', frozen: '⛄🌲🧊🐧', fire: '🌋🔥🐉🪨', haunted: '🎃🪦👻🌲', toybox: '🍭🎪🍩🎠', story: '🏰🍄🧙🌷', scrap: '⚙️🛞🏭🔩', neon: '🌃🤖🏢💡', stars: '🪐👽🚀⭐' };
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
let launch = () => false, chart = null, chartKey = '';
function blob(g, x, y, r, seed, grow = 0) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, k = 0.82 + 0.13 * Math.sin(a * 3 + seed) + 0.1 * Math.sin(a * 5 + seed * 2.3) + 0.05 * Math.sin(a * 9 + seed * 4); g.lineTo(x + Math.cos(a) * (r * k + grow) * 1.28, y + Math.sin(a) * (r * k + grow) * 0.82); } g.closePath(); }
// the whole chart, painted once (and again when something on it changes)
function paint(cv) {
  const W = cv.width = 1400, H = cv.height = 760, g = cv.getContext('2d'), sea = g.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.62); sea.addColorStop(0, '#8fd0d4'); sea.addColorStop(0.7, '#5fb0bf'); sea.addColorStop(1, '#3d8ba3'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,248,220,.16)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * W / 12, 0); g.lineTo(i * W / 12, H); g.stroke(); } for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(0, i * H / 7); g.lineTo(W, i * H / 7); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const x = hash(i) * W, y = hash(i + 0.4) * H; g.beginPath(); g.arc(x, y, 7, 3.5, 5.9); g.arc(x + 13, y, 7, 3.5, 5.9); g.stroke(); }
  // the sailing route, from isle to isle
  const at = r => [r.x * W, r.y * H - 14], way = ['jungle', 'coral', 'sands', 'frozen', 'fire', 'haunted', 'pirate', 'toybox', 'story', 'scrap', 'neon', 'stars'].map(id => at(REGION[id])); g.setLineDash([4, 15]); for (const [c, w] of [['rgba(70,30,10,.55)', 9], ['#fff3d0', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); way.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y); return; } const [a, b] = way[i - 1]; g.quadraticCurveTo((a + x) / 2 + (y - b) * 0.18, (b + y) / 2 - (x - a) * 0.18, x, y); }); g.stroke(); } g.setLineDash([]);
  REGIONS.forEach((r, i) => { const [x, y] = at(r), R = 84, c = regionCount(r.id), beaten = !!meta.book.bosses[r.boss];
    g.fillStyle = 'rgba(255,255,255,.28)'; blob(g, x, y, R, i * 1.9, 20); g.fill(); g.fillStyle = 'rgba(20,60,80,.28)'; blob(g, x + 4, y + 11, R, i * 1.9, 5); g.fill(); g.fillStyle = r.edge; blob(g, x, y, R, i * 1.9, 6); g.fill(); g.fillStyle = r.col; blob(g, x, y, R, i * 1.9, -5); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.14)'; blob(g, x - 14, y - 18, R * 0.8, i + 3); g.fill(); g.fillStyle = 'rgba(0,0,0,.1)'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(x + (hash(i * 9 + k) - 0.5) * 200, y + (hash(i * 7 + k + 0.5) - 0.5) * 130, 5 + hash(k) * 8, 0, 7); g.fill(); } g.restore();
    const bits = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(BITS[r.id])].map(s => s.segment); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [k, dx, dy, s] of [[0, -58, -20, 40], [1, -16, -36, 36], [2, -46, 24, 34], [3, 74, 14, 32]]) { g.font = `${s}px sans-serif`; g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + dx, y + dy + s * 0.42, s * 0.4, s * 0.13, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillText(bits[k], x + dx, y + dy); }
    g.save(); if (!beaten) g.filter = 'brightness(.12) opacity(.72)'; g.drawImage(trophyPic(r.boss), x - 14, y - 52, 92, 92); g.restore(); if (!beaten) { g.font = '700 34px "Lilita One",sans-serif'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText('?', x + 33, y - 6); }
    const fog = Math.ceil((1 - c.f) * 9); for (let k = 0; k < fog; k++) { const a = k * 2.4 + i, d = 46 + hash(k + i) * 48, fx = x + Math.cos(a) * d * 1.3, fy = y + Math.sin(a) * d * 0.75; g.fillStyle = 'rgba(255,255,255,.34)'; for (const [dx, dy, q] of [[-15, 3, 13], [0, -5, 18], [16, 2, 14]]) { g.beginPath(); g.arc(fx + dx, fy + dy, q, 0, 7); g.fill(); } } // mist over what you haven't beaten
    if (c.f >= 1) { g.font = '44px sans-serif'; g.fillText('🚩', x + 4, y - 62); } });
  g.save(); g.translate(W * 0.5, H * 0.485); g.globalAlpha = 0.75; for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); const L = k % 2 ? 26 : 44; g.fillStyle = '#7a3a1a'; g.beginPath(); g.moveTo(0, -L); g.lineTo(7, 0); g.lineTo(0, 0); g.fill(); g.fillStyle = '#fff3d0'; g.beginPath(); g.moveTo(0, -L); g.lineTo(-7, 0); g.lineTo(0, 0); g.fill(); g.restore(); } g.font = '700 20px "Lilita One",sans-serif'; g.fillStyle = '#7a3a1a'; g.textAlign = 'center'; g.fillText('N', 0, -56); g.restore();
  const v = g.createRadialGradient(W / 2, H / 2, H * 0.5, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(60,30,8,0)'); v.addColorStop(1, 'rgba(60,30,8,.42)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
export function renderMap() {
  const wc = worldCount(), pct = Math.floor(wc.have / wc.total * 100), tre = Object.keys(THEMES).filter(k => THEMES[k].treasure && !THEMES[k].fishing), found = tre.filter(k => save.beaten?.[k]).length, key = REGIONS.map(r => regionCount(r.id).have + ',' + (meta.book.bosses[r.boss] ? 1 : 0)).join('|');
  $('mapbox').innerHTML = `<div class="maptop"><h2 class="phead">🗺️ World map</h2><div class="mapall"><div class="qbar"><i style="width:${wc.have / wc.total * 100}%"></i></div><span><b>${fmt(wc.have)}</b> of ${fmt(wc.total)} stages beaten (${pct}%) &middot; 💎 ${found} of ${tre.length} treasure stages</span></div></div>
    <p class="info">Tap a region to set sail for it. Beating a stage on <b>any</b> river counts here.</p>
    <div class="wmap"><div class="wmapin"><canvas id="wchart" aria-hidden="true"></canvas>${REGIONS.map(r => { const c = regionCount(r.id); return `<button class="isle${c.f >= 1 ? ' done' : ''}" data-r="${r.id}" style="left:${r.x * 100}%;top:${r.y * 100}%"><span>${r.name}</span><i style="--f:${c.f * 100}%"><u>${Math.floor(c.f * 100)}%</u></i>${canClaim(r.id) ? '<em>🎁</em>' : ''}</button>`; }).join('')}</div></div>`;
  const cv = $('wchart'); if (chart && chartKey === key) { cv.width = chart.width; cv.height = chart.height; cv.getContext('2d').drawImage(chart, 0, 0); } else { paint(cv); chart = document.createElement('canvas'); chart.width = cv.width; chart.height = cv.height; chart.getContext('2d').drawImage(cv, 0, 0); chartKey = key; }
}
function openRegion(id) {
  const r = REGION[id], c = regionCount(id), L = regionStages()[id], n = claimed(id), wins = meta.book.bosses[r.boss] || 0, left = L.filter(k => !save.beaten?.[k]), hardLeft = left.filter(k => THEMES[k].hard).length;
  openModal(`<div class="regionm"><div class="rgtop" style="--rc:${r.col}"><canvas id="rgBoss" width="176" height="176" class="${wins ? '' : 'dark'}"></canvas><div><h2>${r.icon} ${r.name}</h2><p>${r.say}</p><p class="info">Ruled by <b>${wins ? 'the ' + BOSSES[r.boss] : '???'}</b>${wins ? ` &middot; beaten ${wins} time${wins === 1 ? '' : 's'}` : ' (beat this boss to reveal it)'}</p></div></div>
    <div class="qbar big"><i style="width:${c.f * 100}%"></i></div><p class="info">${c.have} of ${c.total} stages beaten${left.length ? ` &middot; ${left.length} to go${hardLeft ? `, ${hardLeft} of them hard` : ''}` : ' &middot; all of them!'}</p>
    <div class="msg" id="rgMsg"></div><div class="rgbtns"><button class="big" id="rgGo">⛵ Sail to ${r.name}</button><button class="tb" id="rgX">Close</button></div>
    <div class="prizes">${PRIZES.map((p, i) => `<div class="prz${i < n ? ' got' : c.f >= p.f ? ' rdy' : ''}"><b>${Math.round(p.f * 100)}%</b><span>${fmt(p.gold)} gold${p.spin ? '<br>+ a 🎡 spin' : ''}</span>${i < n ? '<em>✓ Collected</em>' : i === n && c.f >= p.f ? '<button class="cb" id="rgClaim">Collect</button>' : ''}</div>`).join('')}</div>
    <details><summary>Stages here (${c.have} / ${c.total})</summary><div class="book">${L.slice().sort((a, b) => !!save.beaten?.[b] - !!save.beaten?.[a]).map(k => { const b = save.beaten?.[k]; return `<span class="bk${b ? '' : ' no'}">${b || save.seen?.[k] ? THEMES[k].name : '???'}${THEMES[k].hard ? ' 💀' : THEMES[k].chill ? ' 🌴' : THEMES[k].boss ? ' 👹' : ''}</span>`; }).join('')}</div></details>
    <p class="info">A voyage is 10 stages of this region${meta.plusSel ? ` (River+${meta.plusSel}: ${10 + meta.plusSel})` : ''}, the ones you haven't beaten first. It pays like any river, but isn't on the leaderboards.</p>
    ${bagLine()}</div>`);
  $('rgBoss').getContext('2d').drawImage(trophyPic(r.boss), 0, 0); $('rgX').onclick = () => { closeModal(); renderMap(); };
  const cl = $('rgClaim'); if (cl) cl.onclick = () => { const p = claim(id); if (!p) return; sfx.achievement(); for (let i = 0; i < 5; i++) setTimeout(() => sfx.coin(5), 100 + i * 80); updateTopBar(); openRegion(id); };
  $('rgGo').onclick = () => { if (!boatOk()) { $('rgMsg').textContent = FIX(); return; } closeModal(); launch({ region: id }); };
}
export const mapGifts = () => REGIONS.filter(r => canClaim(r.id)).length;
export function initMap(startRun) { launch = startRun; $('mapbox').addEventListener('click', e => { const b = e.target.closest('.isle'); if (b) openRegion(b.dataset.r); }); }
