// 🎪 The mini games' own screen: pick any game, or play six in a row with one boat. Only in the test copy for now (js/diner.js TEST)
import { makeStage } from './stage.js';
import { GAMES, aRun } from './list.js';
import { unlock } from '../audio/sound.js';
import { setMusicStyle } from '../audio/music.js';

const KEY = 'fyb-mini-v2', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, D = { best: {}, played: {}, ...read() }, keepIt = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* ignore */ } };
let el = null, G = null, solo = null, onExit = () => {};
const $ = s => el.querySelector(s), stars = n => `<i class="on">${'★'.repeat(n)}</i><i>${'★'.repeat(3 - n)}</i>`, N = 6;
function build() {
  el = document.createElement('div'); el.id = 'mini'; el.innerHTML = '<canvas class="stage"></canvas><button class="mx" aria-label="Close">&#10005;</button><div class="mm"></div><div class="me" hidden></div><div class="mr" hidden><div class="trn">📱</div><h2>Turn your phone sideways</h2></div>'; document.body.append(el);
  G = makeStage($('canvas.stage'), done); $('.mx').onclick = () => { if ($('.mm').hidden) menu(); else close(); };
  const turned = () => { const up = innerHeight > innerWidth && innerWidth < 620; $('.mr').hidden = !up || el.hidden || !$('.mm').hidden; G.paused = !$('.mr').hidden || document.hidden; }; el.turned = turned; addEventListener('resize', turned); document.addEventListener('visibilitychange', turned);
  $('.mm').addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (e.target.closest('.go')) return play(aRun(N, D.played), false); if (g) play([GAMES.find(q => q.id === g.dataset.g)], true); });
}
function menu() {
  G.quit(); $('.me').hidden = true; const m = $('.mm'), y = m.scrollTop, got = Object.values(D.best).reduce((a, b) => a + b, 0);
  m.innerHTML = `<div class="mh"><h2>Mini Games <small>★ ${got} / ${GAMES.length * 3}</small></h2><button class="go">▶ Play ${N} in a row</button></div><div class="mg">${GAMES.map(g => `<button class="gc" data-g="${g.id}" style="background:linear-gradient(150deg,${g.card})"><img src="img/mini/${g.id}.webp" alt="" loading="lazy" onerror="this.remove()"><span class="ic">${g.icon}</span><b>${g.name}</b><small>${g.how}</small><span class="st">${stars(D.best[g.id] || 0)}</span></button>`).join('')}</div>`; m.hidden = false; m.scrollTop = y; el.turned();
}
function play(list, one) { unlock(); solo = one ? list[0] : null; $('.mm').hidden = true; $('.me').hidden = true; try { setMusicStyle('river'); } catch { /* ignore */ } G.told = 0; G.start(list, one); el.turned(); }
function done(g, sunk, bad) {
  if (bad) { G.idle(); const e = $('.me'); e.hidden = false; e.innerHTML = '<h2>That one would not load</h2><p>Check your internet, then try again.</p><div class="row"><button class="go">All games</button></div>'; e.onclick = q => { if (q.target.closest('.go')) menu(); }; return; }
  g.stars.forEach((n, i) => { const id = g.list[i].id; if (i >= g.told) { D.played[id] = (D.played[id] || 0) + 1; D.best[id] = Math.max(D.best[id] || 0, n); } }); g.told = g.stars.length; keepIt(); G.idle(); const e = $('.me'), n = g.stars.reduce((a, b) => a + b, 0), more = g.i + 1 < g.list.length; e.hidden = false;
  const btn = (a, t, c = '') => `<button class="go ${c}" data-a="${a}">${t}</button>`;
  e.innerHTML = solo ? `<h2>${solo.name}</h2><div class="big3">${stars(g.stars[0])}</div><div class="row">${btn('again', '↻ Again')}${btn('next', 'Next game ▶', 'b')}${btn('menu', 'All games', 'b')}</div>` : `<h2>${sunk ? 'Your boat sank!' : 'You made it!'}</h2><div class="ls">${g.stars.map((s, i) => `<span>${g.list[i].icon} ${g.list[i].name}</span><em>${stars(s)}</em>`).join('')}</div><p>★ ${n} of ${g.list.length * 3}</p><div class="row">${sunk && more ? btn('fix', '🔧 Fix it, keep going') : ''}${btn('run', '▶ New run', sunk && more ? 'b' : '')}${btn('menu', 'All games', 'b')}</div>`;
  e.onclick = q => { const a = q.target.closest('[data-a]')?.dataset.a; if (a === 'menu') menu(); else if (a === 'again') play([solo], true); else if (a === 'next') play([GAMES[(GAMES.indexOf(solo) + 1) % GAMES.length]], true); else if (a === 'run') play(aRun(N, D.played), false); else if (a === 'fix') { e.hidden = true; G.revive(); } };
}
export function openMini(back) { onExit = back || (() => {}); if (!el) build(); el.hidden = false; document.body.classList.add('miniopen'); menu(); }
export function close() { G.quit(); el.hidden = true; document.body.classList.remove('miniopen'); onExit(); }
export const stage = () => G; // (for tests)
