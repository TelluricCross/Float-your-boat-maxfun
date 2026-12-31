// App entry point: wires the screens, the shell and the game together.
import { renderFishing, initFishing } from './screens/fishing.js';
import { moveIn, riverRefund } from './fishing.js';
import { closeHarbor, closeBoat, giftName } from './dock.js';
import { openNext, isOpen } from './unlocks.js';
import { comeBack } from './idle.js';
import { renderDiner, initDiner } from './screens/diner.js';
import { renderSynth, initSynth } from './screens/synth.js';
import { showPatchNotes } from './patchnotes.js';
import { showBackup } from './ui/backup.js';
import { showInstall, isIOS, installed } from './ui/install.js';
import { applyHudLayout } from './ui/hudlayout.js';
applyHudLayout('a'); // 🧭 the run screen keeps its right side clear (8.2)
import { initShell, registerScreen, showScreen, openModal, closeModal, currentScreen, updateTopBar, showTabs } from './ui/shell.js';
import { initBuild, renderBuild } from './screens/build.js';
import { initShop, renderShop } from './screens/shop.js';
import { renderParts } from './screens/parts.js';
import { renderAchievements } from './screens/achievements.js';
import { startRun, quitRun, halt, savedRun, resumeRun, leaveRun, clearRunSave } from './game/engine.js';
import { in3, photo3 } from './game/run3d.js';
import { initInput } from './game/input.js';
import { $ } from './util.js';
import { dockLine, setNarratorVisible } from './game/narrator.js';
import { save, resetProgress, persist } from './save.js';
import { unlock, setMusic, setSfx, musicOn, sfxOn, refreshButtons, setMusicVol, setSfxVol, sfx } from './audio/sound.js';
import { setMusicStyle } from './audio/music.js';
import './audio/real.js'; // (swaps the sound effects for real recordings)
import { renderFun, renderLaunch, initFun, showStreak, funDot } from './screens/fun.js';
import { renderPets, initPets } from './screens/pets.js';
import { renderMap, initMap } from './screens/map.js';
import { renderPhotos } from './screens/photos.js';
import { renderRanks } from './screens/ranks.js';
import { startTutorial, maybeStartTutorial, showHelp, helpDot, isNewPlayer } from './ui/tutorial.js';
import { lbReady, lbName, setLbName, cleanName, nameProblem } from './leaderboard.js';
import { flushPending } from './leaderboard.js';
import { startCounting } from './visits.js';
import { takeSnapshot } from './snapshots.js';
import { runInfo, runActive, runState } from './game/engine.js';
import { A } from './audio/sound.js';
import { checkStreak, meta } from './meta.js';
import { peakStat } from './game/narrator.js';
import { initRiverBg } from './ui/riverbg.js';

initShell();
initRiverBg(); // 🌊 the blurred river behind the Build screen
registerScreen('build', { show: () => { leaveFull(); renderBuild(); $('dockq').textContent = dockLine(); setMusicStyle('dock'); funDot(); } });
registerScreen('fun', { show: renderFun });
registerScreen('launch', { show: renderLaunch });
registerScreen('diner', { show: renderDiner });
registerScreen('fishing', { show: renderFishing });
registerScreen('synth', { show: renderSynth });
registerScreen('pets', { show: renderPets });
registerScreen('map', { show: renderMap });
registerScreen('shop', { show: renderShop });
registerScreen('parts', { show: renderParts });
registerScreen('ach', { show: renderAchievements });
registerScreen('photos', { show: renderPhotos });
registerScreen('ranks', { show: renderRanks });
flushPending(); // scores saved while offline go up now
$('helpBtn').onclick = showHelp; helpDot(); // (the dot: an update added something to read)
$('photosBtn').onclick = () => { $('sndpanel').hidden = true; showScreen('photos'); };
$('nameAgain').onclick = () => { $('sndpanel').hidden = true; showScreen('ranks'); setTimeout(() => document.getElementById('lbRename')?.click(), 50); };
$('tutAgain').onclick = () => { $('sndpanel').hidden = true; startTutorial(); };
$('patchBtn').onclick = () => { $('sndpanel').hidden = true; showPatchNotes(); };
$('installBtn').hidden = isIOS && installed; // (already running from the Home Screen icon)
$('installBtn').onclick = () => { $('sndpanel').hidden = true; showInstall(); };
$('backupBtn').onclick = () => { $('sndpanel').hidden = true; showBackup(); };
const newbie = isNewPlayer(); // a brand-new player goes straight into the tutorial; the daily reward and the name question wait until they're back from their first run
startCounting(newbie); // one more person played today (no names: js/visits.js)
if (!newbie && isOpen('log')) askName(); // no leaderboard name yet: ask for one (new games: once the Captain's Log opens)
maybeStartTutorial();
registerScreen('play', {});

// Phones go fullscreen (no browser address bar) where the browser allows it: Android Chrome, after your first tap
// anywhere in the game, and again whenever you launch a run if you'd left fullscreen. iPhones only get fullscreen when
// the game is opened from the home screen. The game stays fullscreen in the menus too; the phone's back gesture exits.
let wentFull = false;
const touchPhone = matchMedia('(pointer: coarse)').matches;
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
function goFull() {
  const el = document.documentElement;
  if (!touchPhone || standalone || document.fullscreenElement || document.webkitFullscreenElement) return;
  const done = () => { wentFull = true; screen.orientation?.lock?.('landscape').catch(() => {}); };
  if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(done).catch(() => {});
  else if (el.webkitRequestFullscreen) { try { el.webkitRequestFullscreen(); done(); } catch {} } // iPad Safari (iPhone Safari has no fullscreen for pages)
}
function leaveFull() { /* (fullscreen now stays on in the menus too) */ }
// iPhone: Safari can't go fullscreen (Apple only allows it for videos), so show how to add the game to the Home Screen,
// which opens it fullscreen with no browser bars. Shown in iPhone Safari until the player taps "Got it".
const canFull = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen); // iPads can, iPhones can't
document.addEventListener('gesturestart', e => e.preventDefault()); // no pinch zoom on iPhone (it ignores user-scalable)
if (isIOS && !standalone && !canFull) {
  let seen = false; try { seen = localStorage.getItem('fyb-max-fun-iostip-v1') === '1'; } catch {}
  if (!seen) setTimeout(() => {
    const tip = document.createElement('div'); tip.className = 'iostip';
    tip.innerHTML = '<span>📱 <b>Want it full screen?</b> Install the game on your Home Screen. It\'s in Settings any time.</span><button data-how>Show me how</button><button data-ok>Got it</button>';
    const done = () => { try { localStorage.setItem('fyb-max-fun-iostip-v1', '1'); } catch {} tip.remove(); };
    tip.querySelector('[data-ok]').onclick = done; tip.querySelector('[data-how]').onclick = showInstall;
    document.body.appendChild(tip);
  }, 1500);
}
// Fullscreen on the first tap, and again on the next tap whenever the phone drops out of it (a back swipe always
// ends fullscreen: browsers don't let pages block that, but the very next tap anywhere brings it straight back)
addEventListener('pointerup', () => { if (!document.fullscreenElement && !document.webkitFullscreenElement) goFull(); }, { passive: true });
const launchRun = opts => { goFull(); return startRun(opts); };
initBuild(launchRun);
initShop();
initFun(launchRun);
initFishing(launchRun); initDiner();
initSynth();
const idleBack = comeBack(); // ⛵ the idle boat is on the Build tab again
initPets(); initMap(launchRun);
initInput(() => askQuit());
$('kQuit').onclick = e => { e.preventDefault(); e.stopPropagation(); askQuit(); };
// ⏸ Pause: freezes the run (and the music) behind a Paused screen. Also pauses by itself if you switch away from the game.
function setPause(on) {
  if (on && !runActive()) return;
  halt.user = !!on; $('pausebox').hidden = !on; if (!on) { $('pMain').hidden = false; $('pSure').hidden = true; $('pLaterSure').hidden = true; }
  try { if (on) A.ctx?.suspend(); else if (!document.hidden) A.ctx?.resume(); } catch {}
}
$('kPause').onclick = e => { e.preventDefault(); e.stopPropagation(); setPause(true); };
$('pResume').onclick = $('pX').onclick = () => setPause(false);
// End run asks "Are you sure?" first (the game is paused while it asks)
function askQuit() { if (!runActive()) return quitRun(); setPause(true); $('pMain').hidden = true; $('pSure').hidden = false; }
$('pQuit').onclick = askQuit;
$('pNo').onclick = () => setPause(false);
$('pYes').onclick = () => { setPause(false); quitRun(); };
// ⏯ Quit and finish later: the run is saved where it is and the game closes (or goes back to the menus where it can't)
$('pLater').onclick = () => { $('pMain').hidden = true; $('pLaterSure').hidden = false; };
$('pLaterNo').onclick = () => setPause(false);
$('pLaterYes').onclick = () => {
  setPause(false); leaveRun();
  try { window.close(); } catch {}
  // still open (a browser tab can't always close itself): back to the menus
  setTimeout(() => { showScreen('launch'); openModal(`<h2>⏯ Run saved</h2><p>Your run is waiting right where you left it. Next time you open the game it'll ask if you want to jump back in, or tap <b>Resume run</b> on the Launch tab.</p><button class="big" id="mOk">OK</button>`); $('mOk').onclick = closeModal; }, 150);
};
// ⏯ a saved run: ask straight away whether to go back to it ("no" ends it, paying out for how far it got)
export function offerResume(onDone) {
  const d = savedRun(); if (!d) return false;
  const I = d.info || {}, mins = Math.max(1, Math.round((Date.now() - (d.at || Date.now())) / 60000));
  const when = mins < 60 ? `${mins} min ago` : mins < 1440 ? `${Math.round(mins / 60)} h ago` : `${Math.round(mins / 1440)} days ago`;
  openModal(`<h2>⏯ Return to your run?</h2><p>You left a <b>${I.mode || 'run'}</b> going ${when}: stage ${(I.si ?? 0) + 1} (${I.stage || ''}), ${(I.dist || 0).toLocaleString()} m, ${I.mode === 'Fishing River' ? `🐟 ${I.fishN || 0} fish` : `🪙 ${(I.gold || 0).toLocaleString()} picked up`}.</p>
    <p class="small">If you don't go back, the run ends and you get paid for how far you got.</p>
    <button class="big" id="rYes">▶ Return to my run</button><button class="tb danger" id="rNo" style="margin-top:8px;width:100%">End the run</button><button data-close id="rLater"></button>`);
  $('rYes').onclick = () => { closeModal(); goFull(); if (!resumeRun(d)) { clearRunSave(); onDone?.(); } };
  $('rLater').onclick = () => { closeModal(); onDone?.(); }; // ✕ decides nothing: the run stays saved (Resume run on the Launch tab)
  $('rNo').onclick = () => { closeModal(); if (!resumeRun(d, true)) clearRunSave(); onDone?.(); };
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && document.body.classList.contains('playing')) setPause(true); });
addEventListener('keydown', e => { if ((e.key === 'p' || e.key === 'P') && document.body.classList.contains('playing')) setPause(!halt.user); });
// 📷 snapshot during a run: a white camera flash, then it's saved in the Photos tab
let snapping = false;
$('kSnap').onclick = async e => {
  e.preventDefault(); e.stopPropagation();
  if (snapping) return; snapping = true;
  const f = $('snapflash'); f.hidden = false; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); setTimeout(() => { f.hidden = true; }, 450);
  const btn = $('kSnap');
  try { const r = runState(); await takeSnapshot(r && in3(r) && r.three.st === 'on' ? photo3(r, $('gc')) : $('gc'), runInfo()); btn.textContent = '✓'; btn.classList.add('snapok'); } // (no toast: it would show up in the next photo)
  catch { btn.textContent = '✕'; }
  setTimeout(() => { btn.innerHTML = '&#128247;'; btn.classList.remove('snapok'); snapping = false; }, 700);
};
// 📷 a photo from the pause menu: the menus and buttons step aside, the river is drawn with just the stage name and
// distance, a camera flash, and it's saved in the Photos tab; then you're back at the pause menu
$('pPhoto').onclick = async e => {
  e.preventDefault(); e.stopPropagation();
  const r = runState(); if (snapping || !r) return; snapping = true;
  $('pausebox').hidden = true; document.body.classList.add('snapshot'); r.cleanShot = true;
  await new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res))); // (the paused game redraws itself without its HUD)
  const job = takeSnapshot($('gc'), runInfo(), { plain: true }); // (the picture is copied right away; saving it can take a moment)
  const f = $('snapflash'); f.hidden = false; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  setTimeout(() => { f.hidden = true; r.cleanShot = false; document.body.classList.remove('snapshot'); $('pausebox').hidden = false; $('pPhoto').innerHTML = '&#8987; Saving...'; }, 450);
  let ok = true; try { await job; } catch { ok = false; }
  setTimeout(() => {
    snapping = false; $('pPhoto').innerHTML = ok ? '&#10003; Saved to Photos' : '&#10005; Couldn\'t save'; setTimeout(() => { $('pPhoto').innerHTML = '&#128247; Take a photo'; }, 1600);
  }, 460);
};
$('kAI').onclick = () => setNarratorVisible(!!save.narratorOff, true); // flip on/off

// Sound: browsers only allow audio after the first tap or key press
for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, unlock, { passive: true });
document.addEventListener('click', e => {
  if (e.target.closest('[data-sndpanel]')) { unlock(); refreshButtons(); $('sndpanel').hidden = !$('sndpanel').hidden; return; }
  const b = e.target.closest('[data-snd]');
  if (!b) return;
  unlock();
  if (b.dataset.snd === 'music') setMusic(!musicOn()); else setSfx(!sfxOn());
});
// volume sliders (the sound slider plays a sample so you can hear the level)
$('volMusic').addEventListener('input', e => setMusicVol(+e.target.value));
$('volSfx').addEventListener('input', e => { setSfxVol(+e.target.value); sfx.hit('metal', 40); });
// 💬 how fast the one-line System AI caption scrolls: letters a second (20 is about an average reader, 240 words a minute)
const capWords = v => Math.round(v * 60 / 5); // (about 5 letters and a space per word)
const showCap = () => { $('capSpeed').value = save.captionSpeed || 20; $('capSpeedN').textContent = capWords(save.captionSpeed || 20) + ' wpm'; };
$('capSpeed').addEventListener('input', e => { save.captionSpeed = +e.target.value; persist(); showCap(); });
showCap();
$('sndClose').onclick = () => { $('sndpanel').hidden = true; $('resetQ').hidden = true; };
// Battery saver (see power.js)
const showSaver = () => { $('saverBtn').textContent = save.saver ? 'On' : 'Off'; $('saverBtn').classList.toggle('off', !save.saver); };
$('saverBtn').onclick = () => { save.saver = !save.saver; persist(); showSaver(); };
// 🚩 Hide the flag cosmetic during runs (it can cover part of the boat)
const showFlag = () => { $('flagBtn').textContent = save.flagOff ? 'Off' : 'On'; $('flagBtn').classList.toggle('off', !!save.flagOff); };
$('flagBtn').onclick = () => { save.flagOff = !save.flagOff; persist(); showFlag(); };
showFlag();
// Steering stick on the left (default) or right. Right mirrors the run screen: active buttons, End run,
// the commentator button and pause/photo/sound move to the left so the stick has room. Kept per device.
const STEER_KEY = 'fyb-max-fun-steer-v1';
const steerSide = () => { try { return localStorage.getItem(STEER_KEY) === 'right' ? 'right' : 'left'; } catch { return 'left'; } };
function applySteer() {
  const s = steerSide(); document.body.classList.toggle('steer-right', s === 'right');
  for (const b of document.querySelectorAll('.sidepick .sideb')) { const on = b.dataset.side === s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
}
for (const b of document.querySelectorAll('.sidepick .sideb')) b.onclick = () => { try { localStorage.setItem(STEER_KEY, b.dataset.side); } catch {} applySteer(); };
applySteer();
addEventListener('steerchange', applySteer); // the tour page can set it too
showSaver();
// Reset game (asks first; hidden during a run)
$('resetAsk').onclick = () => { $('resetQ').hidden = false; };
$('resetNo').onclick = () => { $('resetQ').hidden = true; };
$('resetYes').onclick = () => resetProgress();
refreshButtons();
// Phones held upright: a run pauses behind a 'turn your phone sideways' screen; the menus show a small reminder bar
const upright = matchMedia('(orientation: portrait) and (pointer: coarse)');
function checkTurn() {
  const playing = document.body.classList.contains('playing'), up = upright.matches;
  halt.rotate = up && playing;
  $('rotate').hidden = !halt.rotate;
  $('rotbar').hidden = !(up && !playing);
}
upright.addEventListener?.('change', checkTurn);
addEventListener('resize', checkTurn);
new MutationObserver(checkTurn).observe(document.body, { attributes: true, attributeFilter: ['class'] });
checkTurn();
try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch (e) { /* only works when installed full screen */ }

// Phones: while a run is on, a finger on the game never scrolls the page (that brings up the browser's bars)
document.addEventListener('touchmove', e => {
  if (!document.body.classList.contains('playing')) return;
  if (e.target.closest('.perks, .mc, .sndpanel')) return; // pop-ups can still scroll
  e.preventDefault();
}, { passive: false });

showScreen('build');
// Max Fun: the daily login streak (gold every day you play in a row)
const streak = checkStreak();
if (streak) peakStat('streakPeak', meta.streakPeak);
// a run left unfinished comes first; the streak reward pops up after that choice
// Pop-ups in the menus wait their turn: one at a time, never during a run, the tutorial or another pop-up
const queue = []; let pumping = false;
function later(f) { queue.push(f); if (pumping) return; pumping = true; const pump = () => { if (document.body.classList.contains('playing') || document.querySelector('.tut') || !$('modal').hidden) return setTimeout(pump, 350); const q = queue.shift(); if (q) q(); if (queue.length) setTimeout(pump, 500); else pumping = false; }; setTimeout(pump, 350); }
const note = (title, text) => () => { openModal(`<h2>${title}</h2><p>${text}</p><button class="big" id="mOk">OK</button>`); $('mOk').onclick = closeModal; updateTopBar(); };
const pearls = moveIn(), river = riverRefund(), harbor = closeHarbor(), boat = closeBoat(), refund = (harbor?.gold || 0) + (boat?.gold || 0); // old fishing: Pearls go to the diner, the harbor and the fishing boat turn into gold (dock.js)
function greet() {
  if (streak) later(() => showStreak(streak));
  if (river) later(note('🎣 The Fishing River is taking a break', `Fishing is all in the <b>🤿 Deep Sea Diner</b> now, and your fish pets dive with you there. In return for what you had saved for the river, you get ${[river.pearls && `<b>${river.pearls.toLocaleString()} pearls</b> for the diner`, river.gold && `<b>${river.gold.toLocaleString()} gold</b>`].filter(Boolean).join(' and ')}.`));
  if (harbor?.used || boat?.used || pearls) later(note('🤿 Meet the Deep Sea Diner', `The new game in the <b>🎣 Fishing</b> tab: dive under your own boat, catch weird fish and fill orders for pearls.${refund ? ` Your old ${boat?.used ? 'fishing boat' : 'harbor'} is now <b>${refund.toLocaleString()} gold</b>, the full price of everything you bought for it.` : ''}${pearls?.pearls ? ` Your <b>${pearls.pearls.toLocaleString()} Pearls</b> are waiting for you there.` : ''}${pearls?.gold ? ` The fish in your Fish Hold sold for <b>${pearls.gold.toLocaleString()} gold</b>.` : ''}${harbor?.gifts.length ? ` You also get: ${harbor.gifts.slice(0, 2).map(giftName).join(', ')}${harbor.gifts.length > 2 ? ` and ${harbor.gifts.length - 2} more` : ''}.` : ''}${idleBack ? ' And your <b>⛵ idle boat</b> is back on the Build tab, earning gold while you\'re away.' : ''}`));
  else if (idleBack && !save.slow) later(note('⛵ Your idle boat is back', 'It\'s on the Build tab, earning gold while you\'re away. Collect it whenever you like.'));
}
if (!offerResume(() => setTimeout(greet, 400)) && !newbie) greet();
// 🔓 back from a run: a new game opens its next thing (unlocks.js). The first time, that's the Daily tab, together with the login streak
let sailed = false, first = newbie;
addEventListener('screenshow', e => {
  if (e.detail === 'play') { sailed = true; return; } if (!sailed) return; sailed = false; const s = openNext(), hello = first; first = false; showTabs(); if (hello) greet();
  if (s && !(hello && streak)) later(() => { openModal(`<h2>${s.icon} New!</h2><p class="opened">You've opened <b>${s.name}</b>.</p><p>${s.what}</p><button class="big" id="mGo">Show me</button><button class="tb" id="mOk" style="width:100%">Later</button>`); $('mGo').onclick = () => { closeModal(); showScreen(s.go); }; $('mOk').onclick = closeModal; });
  if (s?.id === 'log') askName();
});
funDot();
document.fonts?.ready.then(() => { if (!$('v-build').hidden) renderBuild(); });

// Install support: lets phones save the game to the home screen and play offline.
// (Quietly does nothing where service workers aren't allowed, such as inside claude.ai.)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const hadOld = !!navigator.serviceWorker.controller; // false on the very first visit: nothing to update from
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(reg => {
    // look for a new version when the game comes back on screen, and every 20 minutes while it's open
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
    setInterval(check, 20 * 60 * 1000);
  }).catch(() => {}));
  // a new version has finished downloading and taken over: offer to reload into it (never in the middle of a run)
  let ready = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadOld) { ready = true; offerUpdate(); } });
  function offerUpdate() {
    if (!ready || $('updbar')) return;
    if (document.body.classList.contains('playing')) { setTimeout(offerUpdate, 2000); return; }
    const bar = document.createElement('button'); bar.id = 'updbar'; bar.className = 'updbar';
    bar.innerHTML = '✨ New version ready: <b>tap to update</b>';
    bar.onclick = () => { bar.disabled = true; bar.textContent = 'Updating…'; location.reload(); };
    document.body.appendChild(bar);
  }
}
// Settings: which version is running (the name of the saved copy on this phone)
async function showVersion() {
  const el = $('verLine'); if (!el) return;
  try { const k = (await caches.keys()).find(n => n.startsWith('float-your-boat-max-fun-')); const v = k ? k.replace('float-your-boat-max-fun-', '').split('-r')[0] : ''; el.textContent = k ? 'Version ' + (v.includes('.') ? v : '4.' + v) : 'Version: not installed (playing online)'; }
  catch { el.textContent = ''; }
}
showVersion(); navigator.serviceWorker?.addEventListener('controllerchange', showVersion);

// When the game opens without a leaderboard name: ask for one, and put it on the Ranks boards
function askName() {
  if (!lbReady() || lbName()) return;
  const tryIt = () => {
    const m = document.getElementById('modal'); if (m && !m.hidden) return setTimeout(tryIt, 600); // after the daily streak pop-up
    openModal(`<h2>🏆 What's your name, Captain?</h2><p>It goes on the online leaderboards in <b>Ranks</b>. You can change it any time.</p>
      <form id="nameAsk"><input id="nameAskIn" maxlength="16" placeholder="Your name" autocomplete="off" style="font-size:20px;padding:8px;width:100%;box-sizing:border-box"><p class="msg" id="nameAskMsg"></p>
      <button class="big">Save</button> <button type="button" class="big" id="nameLater" data-x>Not now</button></form>`);
    setTimeout(() => document.getElementById('nameAskIn')?.focus(), 50);
    document.getElementById('nameLater').onclick = closeModal;
    document.getElementById('nameAsk').onsubmit = e => {
      e.preventDefault();
      const n = cleanName(document.getElementById('nameAskIn').value);
      const bad = nameProblem(n); if (bad) { document.getElementById('nameAskMsg').textContent = bad; return; }
      setLbName(n); closeModal();
    };
  };
  setTimeout(tryIt, 700);
}

// long-press menus (Copy / Share / Save image) stay off everywhere except text fields
document.addEventListener('contextmenu', e => { if (!e.target.closest('input, textarea, [contenteditable="true"]')) e.preventDefault(); });
