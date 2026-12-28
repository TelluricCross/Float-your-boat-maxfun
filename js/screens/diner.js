// 🤿 The Fishing tab's first page: the Deep Sea Diner, over the whole screen. It's loaded the first time you open it.
import { $ } from '../util.js';
import { showScreen, groupOf, currentScreen, updateTopBar } from '../ui/shell.js';
import { dinerNews } from '../diner.js';

let game = null, home = 'build', loading = false;
export const dinerGame = () => game; // (for tests)
export async function renderDiner() {
  document.body.classList.add('dineropen');
  if (!game && !loading) { loading = true; try { const { makeDiner } = await import('../diner/game.js'); game = makeDiner($('v-diner'), () => showScreen(home), () => showScreen('fishing')); } finally { loading = false; } }
  if (game && currentScreen() === 'diner') game.open();
}
export function fishDot() { const d = $('fishDot'); if (d) d.hidden = !dinerNews(); }
export function initDiner() {
  addEventListener('screenshow', e => {
    if (e.detail !== 'diner' && document.body.classList.contains('dineropen')) { document.body.classList.remove('dineropen'); game?.close(); updateTopBar(); }
    if (groupOf(e.detail) && groupOf(e.detail) !== 'fishing') home = e.detail; fishDot();
  });
  fishDot(); setInterval(fishDot, 60000);
}
