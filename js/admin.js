// admin.html: the game owner's moderation page. Shows your player id and lets you delete leaderboard entries
// (rude names, impossible scores). The database rules only allow deleting for the id listed in isAdmin().
import { lbReady, adminId, deleteEntry, topOf, lvBoard, dayBoard, weekBoard } from './leaderboard.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const BOARDS = [['alltime', 'All time'], [weekBoard(), 'This week'], [dayBoard(), 'Today (Daily River)'], ['gold', 'Most gold'],
  ['endless', 'Endless'], ['build', 'Build-as-You-Go'], ['fish', 'Fishing']];
$('board').innerHTML = BOARDS.map(([id, label]) => `<option value="${id}">${label}</option>`).join('');

if (!lbReady()) $('uid').textContent = 'The Firebase settings are missing (js/leaderboard-config.js).';
else adminId().then(id => { $('uid').textContent = id || 'No ID yet: open the game and play one run first, then reload this page.'; }).catch(e => { $('uid').textContent = 'Sign-in failed: ' + e.message; });

$('copy').onclick = () => navigator.clipboard?.writeText($('uid').textContent).then(() => { $('msg').textContent = 'Copied.'; });

async function load() {
  const board = lvBoard($('board').value, +$('level').value);
  $('msg').textContent = 'Loading…'; $('rows').innerHTML = '';
  try {
    const list = await topOf(board.replace(/_p[1-5]$/, ''), 50, +$('level').value);
    $('msg').textContent = list.length ? '' : 'No entries on this board.';
    $('rows').innerHTML = list.map((e, i) => `<tr><td>${i + 1}</td><td>${esc(e.name)}</td><td>${e.score}</td>
      <td><button class="del" data-id="${esc(e.id)}" data-name="${esc(e.name)}">Delete</button></td></tr>`).join('');
    $('rows').querySelectorAll('.del').forEach(b => b.onclick = async () => {
      if (!confirm(`Delete ${b.dataset.name}'s entry from this board?`)) return;
      try { await deleteEntry(board, b.dataset.id); b.closest('tr').remove(); $('msg').textContent = 'Deleted.'; }
      catch (err) { $('msg').textContent = err.message + ' (Is your player ID in isAdmin() in the rules?)'; }
    });
  } catch (err) { $('msg').textContent = err.message; }
}
$('load').onclick = load;
