// 🧭 Run screen layouts (8.2): keep the right side of the screen, where the river comes from, clear.
//   classic  the old layout
//   a        "Bottom dock": Pause / Auto / End run bottom centre, active blocks in the bottom-right corner (the game's layout from 8.2)
//   b        "Bottom middle": bigger active block buttons in a row centred along the bottom
//   c        "Top row": active blocks in a row under the top bar
// In a, b and c the core panel joins the top-left card, the progress bar stops at 60% of the width, and
// Pause, the Auto Clicker switch and End run sit together bottom left (camera, music, sound and settings are in the pause menu).
export const HUD_LAYOUTS = ['classic', 'a', 'b', 'c'];
export const hudLayout = () => document.body.dataset.hud || 'classic';

export function applyHudLayout(name) {
  const play = document.querySelector('#v-play .play'); if (!play) return;
  if (name === 'classic') delete document.body.dataset.hud; else document.body.dataset.hud = name;
  let bar = document.getElementById('runbar');
  const pause = document.getElementById('kPause'), quit = document.getElementById('kQuit'), snd = play.querySelector('.sndplay');
  if (name === 'classic') {
    if (bar) { snd.prepend(pause); play.appendChild(quit); const t = bar.querySelector('.autotog'); if (t) document.getElementById('acts').appendChild(t); bar.remove(); }
    return;
  }
  if (!bar) { bar = document.createElement('div'); bar.id = 'runbar'; bar.className = 'runbar'; play.appendChild(bar); }
  bar.prepend(pause); bar.appendChild(quit);
  const t = document.querySelector('#acts .autotog'); if (t) bar.insertBefore(t, quit);
}
// where the Auto Clicker switch goes (actives.js)
export const autoSwitchHome = () => document.getElementById('runbar') || document.getElementById('acts');
