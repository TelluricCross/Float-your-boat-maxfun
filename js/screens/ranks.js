// The Ranks tab: online leaderboards. Daily River (today's shared course), This week and All time by distance,
// Most gold in one run, and the Endless River. Each entry shows the River+ difficulty it was played on.
import { $, fmt } from '../util.js';
import { lbReady, lbName, lbUid, lbStatus, setLbName, cleanName, topOf, dayBoard, weekBoard, flushPending, renameEverywhere } from '../leaderboard.js';

const BOARDS = [
  { id: 'daily', label: 'Daily River', key: dayBoard, note: "Today's Daily River: the same course for everyone. Start it from the Max Fun tab." },
  { id: 'weekly', label: 'This week', key: weekBoard, note: 'Your best run of any kind this week. Resets every Monday.' },
  { id: 'alltime', label: 'All time', key: () => 'alltime', note: 'The furthest anyone has ever sailed.' },
  { id: 'gold', label: 'Most gold', key: () => 'gold', note: 'The most gold earned in a single run on the normal river (everything the end-of-run total adds up).', unit: 'gold' },
  { id: 'endless', label: '♾ Endless', key: () => 'endless', note: 'The furthest anyone has sailed on the Endless River (start it from the Max Fun tab).' },
];
let tab = 'daily', loading = 0;

export function renderRanks() {
  const box = $('rankbox');
  if (!lbReady()) {
    box.innerHTML = `<h2 class="phead">Leaderboards</h2><div class="photoempty">🏆<p>Online leaderboards aren't switched on yet.</p></div>
      <p class="note">(Game owner: the Firebase settings go in <code>js/leaderboard-config.js</code>.)</p>`;
    return;
  }
  const B = BOARDS.find(b => b.id === tab);
  box.innerHTML = `<h2 class="phead">Leaderboards</h2>
    <div class="lbname">${lbName() ? `Playing as <b>${esc(lbName())}</b> <button class="tb small" id="lbRename">Change name</button>` : `<span>Pick a name to join the leaderboards:</span>`}
      <form id="lbForm" ${lbName() ? 'hidden' : ''}><input id="lbInput" maxlength="16" placeholder="Your name" value="${esc(lbName())}" autocomplete="off"><button class="tb">Save</button></form></div>
    <div class="paltabs lbtabs">${BOARDS.map(b => `<button class="paltab${b.id === tab ? ' on' : ''}" data-lb="${b.id}">${b.label}</button>`).join('')}</div>
    <p class="small">${B.note}</p>
    <div class="lbstatus" id="lbStatus"></div>
    <div class="lblist" id="lbList"><p class="small">Loading…</p></div>`;
  box.querySelectorAll('[data-lb]').forEach(b => b.onclick = () => { tab = b.dataset.lb; renderRanks(); });
  const f = $('lbForm');
  f.onsubmit = async e => { e.preventDefault(); const n = cleanName($('lbInput').value); if (n.length < 2) { $('lbInput').placeholder = 'At least 2 letters'; $('lbInput').value = ''; return; }
    setLbName(n); await renameEverywhere(); renderRanks(); };
  const rn = $('lbRename'); if (rn) rn.onclick = () => { f.hidden = false; rn.hidden = true; $('lbInput').focus(); };
  const my = ++loading;
  const status = () => { const s = lbStatus(), el = $('lbStatus'); if (!el) return;
    el.innerHTML = s.waiting ? `<p class="small">${s.waiting} score${s.waiting > 1 ? 's' : ''} waiting to upload${s.error ? `: <b class="lberr">${esc(s.error)}</b>` : lbName() ? '…' : ' (pick a name first)'}</p>` : ''; };
  status();
  flushPending().then(() => { status(); return topOf(B.key()); }).then(list => {
    if (my !== loading) return;
    const me = lbUid();
    $('lbList').innerHTML = list.length ? `<ol>${list.map((e, i) => `<li class="${e.id === me ? 'me' : ''}${i < 3 ? ' top' + (i + 1) : ''}">
        <span class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="nm">${esc(e.name || '?')}${e.id === me ? ' (you)' : ''}</span>
        <span class="st">${e.plus ? `<em class="lbplus">River+${e.plus}</em> ` : ''}${e.won ? '🏆 Treasure!' : esc(e.stage || '')}${B.unit && e.dist ? ' · ' + fmt(e.dist) + ' m' : ''}</span><b>${fmt(e.score)} ${B.unit || 'm'}</b></li>`).join('')}</ol>`
      : '<p class="small">No scores yet. Be the first!</p>';
  }).catch(err => { if (my === loading) $('lbList').innerHTML = /setup step|apiKey/.test(err.message) ? `<p class="small"><b class="lberr">${esc(err.message)}</b></p>` : `<p class="small">Couldn't reach the leaderboard (${esc(err.message)}). Check your connection and try again.</p>`; });
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
