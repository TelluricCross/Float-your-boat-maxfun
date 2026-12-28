// The Ranks tab: online leaderboards. Daily River (today's shared course), This week and All time by distance,
// Most gold in one run, and the Endless River. Each entry shows the River+ difficulty it was played on.
import { $, fmt } from '../util.js';
import { showScreen } from '../ui/shell.js';
import { openRivals } from './fun.js';
import { FISH_RIVER } from '../off.js';
import { LEVELS, lbReady, lbName, lbUid, lbStatus, setLbName, cleanName, nameProblem, topOf, dayBoard, weekBoard, flushPending, renameEverywhere } from '../leaderboard.js';

const BOARDS = [
  { id: 'daily', label: 'Daily River', key: dayBoard, note: "Today's Daily River: the same course for everyone. Start it from the Launch tab." },
  { id: 'weekly', label: 'This week', key: weekBoard, note: 'Your best run of any kind this week. Resets every Monday.' },
  { id: 'alltime', label: 'All time', key: () => 'alltime', note: 'The furthest anyone has ever sailed.' },
  { id: 'gold', label: 'Most gold', key: () => 'gold', note: 'The most gold earned in a single run on the normal river (everything the end-of-run total adds up).', unit: 'gold' },
  { id: 'endless', label: '♾ Endless', key: () => 'endless', note: 'The furthest anyone has sailed on the Endless River (start it from the Launch tab).' },
  { id: 'fish', label: '🎣 Fishing', key: () => 'fish', note: 'The most fish caught in one Fishing River run (start it from the Fishing tab).', unit: 'fish' },
  { id: 'build', label: '🧱 Build-as-You-Go', key: () => 'build', note: 'The furthest anyone has sailed on the endless Build-as-You-Go river, starting with just a ship core (start it from the Launch tab).' },
].filter(b => FISH_RIVER || b.id !== 'fish');
let tab = 'daily', level = 'all', loading = 0; // level: 'all' or a River+ level (0 = normal)
let renamed = '';

export function renderRanks() {
  const box = $('rankbox');
  if (!lbReady()) {
    box.innerHTML = `<h2 class="phead">Leaderboards</h2><div class="photoempty">🏆<p>Online leaderboards aren't switched on yet.</p></div>
      <p class="note">(Game owner: the Firebase settings go in <code>js/leaderboard-config.js</code>.)</p>`;
    return;
  }
  const B = BOARDS.find(b => b.id === tab);
  box.innerHTML = `<h2 class="phead">Leaderboards</h2>
    <div class="lbname">${lbName() ? `<span id="lbShow">Playing as <b>${esc(lbName())}</b> <button class="lbrename" id="lbRename">✏️ Change name</button></span>` : `<span>Pick a name to join the leaderboards:</span>`}
      <form id="lbForm" ${lbName() ? 'hidden' : ''}><input id="lbInput" maxlength="16" placeholder="Your name" value="${esc(lbName())}" autocomplete="off"><button class="tb">Save</button>${lbName() ? '<button type="button" class="tb" id="lbCancel">Cancel</button>' : ''}</form>
      <span class="small lbmsg" id="lbMsg">${renamed ? esc(renamed) : ''}</span></div>
    <div class="paltabs lbtabs">${BOARDS.map(b => `<button class="paltab${b.id === tab ? ' on' : ''}" data-lb="${b.id}">${b.label}</button>`).join('')}</div>
    <div class="lblevels"><span class="small">Difficulty:</span>${['all', 0, ...Array.from({ length: LEVELS }, (_, k) => k + 1)].map(L =>
      `<button class="lblv${L === level ? ' on' : ''}" data-lv="${L}">${L === 'all' ? 'All' : L ? 'River+' + L : 'Normal'}</button>`).join('')}</div>
    <p class="small">${B.note}${level === 'all' ? ' Showing each player\'s best run on any difficulty.' : ''}</p>
    ${B.id === 'daily' ? '<button class="tb" id="lbRace">👻 Race one of these players</button>' : ''}
    <div class="lbstatus" id="lbStatus"></div>
    <div class="lblist" id="lbList"><p class="small">Loading…</p></div>`;
  box.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { tab = b.dataset.lb; renderRanks(); });
  box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { level = b.dataset.lv === 'all' ? 'all' : +b.dataset.lv; renderRanks(); });
  if ($('lbRace')) $('lbRace').onclick = () => { showScreen('launch'); openRivals(); };
  const f = $('lbForm');
  f.onsubmit = async e => { e.preventDefault(); const n = cleanName($('lbInput').value); const bad = nameProblem(n); if (bad) { $('lbMsg').textContent = bad; return; }
    const was = lbName(); if (n === was) { renderRanks(); return; }
    f.querySelectorAll('button,input').forEach(x => x.disabled = true); $('lbMsg').textContent = 'Saving…';
    setLbName(n); await renameEverywhere(); renamed = was ? `Name changed to ${n} on all your scores.` : ''; renderRanks(); setTimeout(() => { renamed = ''; const m = $('lbMsg'); if (m) m.textContent = ''; }, 4000); };
  const rn = $('lbRename'); if (rn) rn.onclick = () => { f.hidden = false; $('lbShow').hidden = true; const i = $('lbInput'); i.value = lbName(); i.focus(); i.select(); };
  const cx = $('lbCancel'); if (cx) cx.onclick = () => { f.hidden = true; $('lbShow').hidden = false; };
  const my = ++loading;
  const status = () => { const s = lbStatus(), el = $('lbStatus'); if (!el) return;
    el.innerHTML = s.waiting ? `<p class="small">${s.waiting} score${s.waiting > 1 ? 's' : ''} waiting to upload${s.error ? `: <b class="lberr">${esc(s.error)}</b>` : lbName() ? '…' : ' (pick a name first)'}</p>` : ''; };
  status();
  flushPending().then(() => { status(); return topOf(B.key(), 50, B.id === 'fish' ? 0 : level); }).then(list => {
    if (my !== loading) return;
    const me = lbUid();
    $('lbList').innerHTML = list.length ? `<ol>${list.map((e, i) => `<li class="${me && (e.id === me) ? 'me' : ''}${i < 3 ? ' top' + (i + 1) : ''}">
        <span class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="nm">${esc(e.name || '?')}${e.id === me ? ' (you)' : ''}</span>
        <span class="st">${e.plus ? `<em class="lbplus">River+${e.plus}</em> ` : ''}${e.won ? '🏆 Treasure!' : esc(e.stage || '')}${B.unit && e.dist ? ' · ' + fmt(e.dist) + ' m' : ''}</span><b>${fmt(e.score)} ${B.unit || 'm'}</b></li>`).join('')}</ol>`
      : '<p class="small">No scores yet. Be the first!</p>';
  }).catch(err => { if (my === loading) $('lbList').innerHTML = /setup step|apiKey/.test(err.message) ? `<p class="small"><b class="lberr">${esc(err.message)}</b></p>` : `<p class="small">Couldn't reach the leaderboard (${esc(err.message)}). Check your connection and try again.</p>`; });
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
