// "How to play" tour: a spotlight walks through the screens, one card at a time.
// Runs by itself the first time the game is opened (after any pop-up like the daily streak closes),
// and any time from the ❓ Help button in the top bar or "How to play" in Settings.
import { showScreen } from './shell.js';
import { GOAL } from '../config.js';
import { LATEST, showPatchNotes } from '../patchnotes.js';

const KEY = 'fyb-max-fun-tutorial-v1';
const done = () => { try { return !!localStorage.getItem(KEY); } catch { return true; } };
const markDone = () => { try { localStorage.setItem(KEY, '1'); } catch {} };
// Pages added to the tour later carry `added`; players who finished the tour before get shown just the new pages once
const SEEN = 'fyb-max-fun-tutorial-seen-v1';
const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN) || '[]')); } catch { return new Set(); } };
const markSeen = ids => { try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...seen(), ...ids])])); } catch {} };

const CONTROLS = `<div class="tut-mock">
  <div class="tm-stick"><i></i><b>Steer</b></div>
  <div class="tm-boat">⛵</div>
  <div class="tm-acts"><i>💥</i><i>🚀</i><b>Active blocks</b></div>
  <div class="tm-btns"><i>❚❚</i><i>📷</i><b>Pause · Photo</b></div></div>`;

const STEPS = [
  { title: 'Welcome aboard! ⛵', text: `Build a boat, sail it down a dangerous river, and reach the <b>treasure</b> at the end of stage 10 (${GOAL.toLocaleString()} m).<br>This quick tour shows you everything. You can replay it any time from <b>❓ Help</b> at the top.` },
  { screen: 'build', target: '#bc', title: 'Your boat', text: 'This is your boat, seen from above (the front faces right). The glowing piece is the <b>ship core</b>: if it breaks, the run is over. Tap or drag to place blocks. Every block must connect to the core, or it falls off.' },
  { screen: 'build', target: '#pal', title: 'Your blocks', text: 'Pick a block here, then tap the grid. Blocks are <b>never used up</b>: the number is how many you can place. The <b>✨ Shiny</b> tab holds rare shiny blocks (10% tougher).<br>Put a <b>ship\'s wheel</b> on to steer, or leave it off for +25% coins.' },
  { screen: 'build', target: '#stats', title: 'Boat stats and Launch', text: 'Check your boat\'s health and weight here. Metal is tough but heavy (slower); wood is weak but floats. When you\'re ready, press <b>Launch!</b>' },
  { title: 'Sailing', html: CONTROLS, text: 'Your boat drifts down the river on its own. <b>Steer</b> with the stick (or the arrow keys) if you have a ship\'s wheel. <b>Active blocks</b> like cannons get round buttons. Left-handed? Put the stick on the right in <b>⚙ Settings</b>. <b>❚❚</b> pauses the run and <b>📷</b> saves a photo. Dodge rocks, grab coins, and keep your core safe!' },
  { title: 'The river', text: '10 stages, picked at random every run (over 100 kinds!).<br>⚠️ <b>Stages 4 and 7</b> are always <b>HARD</b> stages, built to wreck certain blocks.<br>👹 <b>Stages 5 and 10</b> have a <b>boss</b>.<br>🎲 <b>Stage 9</b> is the <b>Crazy Stage</b>, mixed from random bits of other stages.<br>As each stage starts you pick 1 of 3 <b>upgrades</b> that last for that stage (8 seconds to choose).' },
  { screen: 'shop', target: '.blockpack', title: 'Shop: block packs', text: 'Gold from your runs buys <b>block packs</b>, the <b>only</b> way to get new blocks. Better packs open when you first reach stages 3, 5, 7 and 10. Every block has a 3% chance to come out ✨ shiny. The Shop also sells extra active slots, bigger boats and the Mystery Pet Box.' },
  { screen: 'pets', target: '#petbox', title: 'Pets', text: 'Pets swim ahead of your boat and smash obstacles for you. Win them from the <b>Mystery Pet Box</b> in the Shop (no repeats), then pick which one comes along here.' },
  { screen: 'fun', target: '#funbox', title: 'Max Fun', text: 'Come back every day: <b>daily quests</b>, a <b>login streak</b> (day 7 gives a free block pack), the <b>Daily River</b> (the same course for everyone, with its own leaderboard), harder <b>River+</b> levels, boat cosmetics and a collection book.' },
  { screen: 'fun', target: '.endlessr', title: '♾ Endless River', text: 'Like a normal run, but it never stops at stage 10. Hard stages, bosses and Crazy Stages keep coming until your boat sinks. How far can you get? It has its own leaderboard.' },
  { screen: 'parts', target: '#plist', title: 'Parts', text: 'Every block in the game, with its stats, strengths and weaknesses, and which pack it comes from.' },
  { screen: 'build', target: '#tabs', title: 'And the rest', text: '<b>Achievements</b>: silly goals that pay gold. <b>Photos</b>: your snapshots, to save or share. <b>Ranks</b>: online leaderboards for the Daily River, this week, all time, most gold and the Endless River, each showing the River+ difficulty it was played on (pick a name and race your friends).' },
  { id: 'core470', added: '4.70', screen: 'build', target: '.gbox', title: '🛡️ Protect your core', text: 'An <b>exposed</b> block is one with at least one open side (no block touching it there). Obstacles and attacks hit exposed blocks; the blocks inside only feel 25% splash.<br><b>Your core is now armoured:</b> with a block on all <b>4 sides</b> (front, back, left, right) it takes <b>no damage at all</b>, not even splash, boss slams, explosions or lava. Lose one of those blocks and the core is exposed and can be hurt again, so build thick walls round it.',
    html: '<p class="tut-core"><span><span class="tgrid"><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc c">♥</i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i></span><b>Safe</b></span><span><span class="tgrid"><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i><i class="tc c">♥</i><i class="tc e"></i><i class="tc w"></i><i class="tc w"></i><i class="tc w"></i></span><b>Exposed</b></span></p>' },
  { id: 'actives466', added: '4.66', screen: 'build', target: '#pal', title: '🔧 Active blocks got better', text: 'The <b>Spring</b> is now a <b>Tow magnet</b>: it pulls every coin and sponsor box within two screens to your boat. The <b>Bubble shield</b> is solid (obstacles bounce off) and soaks up damage until it pops. The <b>Repair bench</b> fully fixes 10 damaged blocks anywhere, and the <b>Booster</b> is much stronger. <b>Keels</b> now swing your boat round so they sit at the back (more keels, faster).' },
  { id: 'autodrive466', added: '4.66', screen: 'shop', target: '.pack.special', title: '🤖 Auto Drive', text: 'Can\'t be bothered steering? The <b>Auto Drive</b> block (Shop, 250,000 gold) steers around rocks, logs, ships and hazards by itself. Put it anywhere on your boat. You can still steer whenever you want.' },
  { id: 'style466', added: '4.66', screen: 'fun', target: '.fcard.style', title: '🎨 Paint your own boat', text: 'New in <b>Boat style</b>: <b>Custom paint</b> opens a pixel editor where you colour every block of your boat yourself, plus new wake trails (bigger now), flags and paint jobs. Also: the <b>🔥 Streak</b> meter (it used to be Viewers) fills as you smash obstacles, and a full streak drops a sponsor box.' },
  { id: 'steerside', added: '4.64', screen: 'build', target: '[data-sndpanel]', title: '🎮 Stick on the left or right?', text: 'Pick the side you want the steering stick on. On the right, the run buttons (active blocks, End run, pause) move to the left. You can change it any time in <b>⚙ Settings</b>.',
    html: '<p class="tut-side"><button class="tb tut-steer" data-side="left">◀ Left</button> <button class="tb tut-steer" data-side="right">Right ▶</button></p>' },
  { id: 'patch', added: '4.58', screen: 'build', target: '[data-sndpanel]', title: '📜 Patch notes', text: () => `Every update comes with patch notes. Open <b>⚙ Settings</b> and tap <b>📜 Patch notes</b> to see what changed.<br>Latest (version ${LATEST.v}): ${LATEST.notes[0]}`,
    html: '<p><button class="tb tut-patch">📜 Read the patch notes</button></p>' },
  { screen: 'build', title: "You're ready! 🏆", text: 'Tip for your first boat: put <b>iron</b> on the front to smash rocks, wood to fill gaps, and keep the core in the middle. Then <b>Launch!</b><br>Good luck, Captain.' },
];

let i = 0, el = null, onKey = null, list = STEPS;
export function startTutorial(steps = STEPS) {
  stop();
  i = 0; list = steps;
  el = document.createElement('div'); el.className = 'tut'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'How to play');
  el.innerHTML = '<div class="tut-hole"></div><div class="tut-card"></div>';
  document.body.appendChild(el);
  onKey = e => { if (e.key === 'Escape') finish(); else if (e.key === 'ArrowRight' || e.key === 'Enter') go(1); else if (e.key === 'ArrowLeft') go(-1); };
  addEventListener('keydown', onKey, true);
  addEventListener('resize', place);
  show();
}
function stop() { if (el) el.remove(); el = null; if (onKey) removeEventListener('keydown', onKey, true); removeEventListener('resize', place); onKey = null; }
function finish() { markDone(); markSeen(list.filter(s => s.id).map(s => s.id)); stop(); showScreen('build'); }
function go(d) { const n = i + d; if (n < 0) return; if (n >= list.length) return finish(); i = n; show(); }

function show() {
  const s = list[i], card = el.querySelector('.tut-card');
  if (s.screen) showScreen(s.screen);
  card.innerHTML = `<div class="tut-top"><span class="tut-n">${list === STEPS ? `${i + 1} / ${list.length}` : 'New in the tour'}</span><button class="tut-skip">${list === STEPS ? 'Skip tour' : 'Close'}</button></div>
    <h3>${s.title}</h3><p>${typeof s.text === 'function' ? s.text() : s.text}</p>${s.html || ''}
    <div class="tut-dots">${list.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="tut-nav">${i ? '<button class="tb tut-back">&larr; Back</button>' : '<span></span>'}<button class="tb tut-next">${i === list.length - 1 ? "Let's go!" : 'Next &rarr;'}</button></div>`;
  card.querySelector('.tut-skip').onclick = finish;
  card.querySelector('.tut-next').onclick = () => go(1);
  const b = card.querySelector('.tut-back'); if (b) b.onclick = () => go(-1);
  for (const sb of card.querySelectorAll('.tut-steer')) {
    const cur = () => { try { return localStorage.getItem('fyb-max-fun-steer-v1') === 'right' ? 'right' : 'left'; } catch { return 'left'; } };
    sb.classList.toggle('on', sb.dataset.side === cur());
    sb.onclick = () => { try { localStorage.setItem('fyb-max-fun-steer-v1', sb.dataset.side); } catch {} dispatchEvent(new Event('steerchange')); for (const o of card.querySelectorAll('.tut-steer')) o.classList.toggle('on', o === sb); };
  }
  const pn = card.querySelector('.tut-patch'); if (pn) pn.onclick = () => { finish(); showPatchNotes(); };
  el.querySelector('.tut-hole').style.opacity = 0;
  setTimeout(place, 140); // let the screen draw first
}

function place() {
  if (!el) return;
  const s = STEPS[i], card = el.querySelector('.tut-card'), hole = el.querySelector('.tut-hole');
  const W = innerWidth, H = innerHeight, t = s.target && document.querySelector(s.target);
  card.style.left = card.style.top = ''; card.classList.remove('side');
  if (!t || !t.offsetParent) { hole.style.opacity = 0; el.classList.add('dim'); center(card); return; }
  el.classList.remove('dim');
  t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const r = t.getBoundingClientRect(), pad = 6;
  const x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad), w = Math.min(W - x - 4, r.width + pad * 2), h = Math.min(H - y - 4, r.height + pad * 2);
  Object.assign(hole.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', opacity: 1 });
  const cw = Math.min(380, W - 24); card.style.width = cw + 'px';
  const ch = card.offsetHeight;
  // below, above, then whichever side has more room, else centred
  let cx = Math.min(Math.max(12, x + w / 2 - cw / 2), W - cw - 12), cy;
  if (y + h + 12 + ch < H) cy = y + h + 12;
  else if (y - 12 - ch > 0) cy = y - 12 - ch;
  else {
    // no room above or below: sit beside it, shrinking the card to fit the wider side (it may cover a little)
    const left = x, right = W - (x + w), room = Math.max(left, right) - 20;
    if (room >= 230) {
      const sw = Math.min(380, room); card.style.width = sw + 'px';
      cx = right >= left ? Math.min(x + w + 10, W - sw - 6) : Math.max(6, x - sw - 10);
      cy = Math.min(Math.max(8, y), H - card.offsetHeight - 8); card.classList.add('side');
    } else { // last resort: the bottom corner, leaving the middle of the target visible
      cx = W - cw - 8; cy = H - ch - 8;
    }
  }
  card.style.left = cx + 'px'; card.style.top = Math.max(8, cy) + 'px';
}
function center(card) {
  const cw = Math.min(420, innerWidth - 24); card.style.width = cw + 'px';
  card.style.left = (innerWidth - cw) / 2 + 'px'; card.style.top = Math.max(8, (innerHeight - card.offsetHeight) / 2) + 'px';
}

// first time ever: wait until no pop-up (like the daily streak) is open, then start
export function maybeStartTutorial() {
  // never seen the tour: the whole thing. Seen it before: only pages added since (once).
  const fresh = list => list.filter(s => s.added && !seen().has(s.id));
  if (done() && !fresh(STEPS).length) return;
  const tryIt = () => { if (document.body.classList.contains('playing')) return; const m = document.getElementById('modal'); if (m && !m.hidden) return setTimeout(tryIt, 700); startTutorial(done() ? fresh(STEPS) : STEPS); };
  setTimeout(tryIt, 900);
}
