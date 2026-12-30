// 📱 Install on iPhone (Settings): Apple gives web games no install button of their own, so this shows the player how to add
// the game to the Home Screen, where it opens full screen with no browser bars and plays offline.
// Home Screen games on iPhone keep their own separate save, so progress made in Safari has to be carried over by save code.
import { openModal, closeModal } from './shell.js';
import { makeCode } from './backup.js';

export const GAME_URL = 'https://telluriccross.github.io/Float-your-boat-maxfun/'; // the address to send to other phones
export const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || !!navigator.standalone;
// a real browser on the game's own page (not a preview inside another page, and not the little browser inside Facebook, Instagram, etc.)
let framed = true; try { framed = window.top !== window.self; } catch {}
const inApp = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Messenger|Line\//i.test(navigator.userAgent) || !/Safari\//.test(navigator.userAgent);
const canHere = isIOS && !framed && !inApp;

const SHARE = '<svg class="insshare" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 2.5l4 4M8 10H6v11h12V10h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function showInstall() {
  document.querySelector('.iostip [data-ok]')?.click(); // (the tip bar would sit on top of these steps, and has done its job)
  const steps = [
    canHere ? 'The installed game starts with a new save. To keep your progress, copy your save code first.<button class="vdone" id="insSave" disabled>📋 Copy my save code</button>' : `Open this address in <b>Safari</b> on the iPhone:<span class="insurl">${GAME_URL.replace('https://', '')}</span>`,
    `Tap <b>•••</b> by the address bar, then <b>Share ${SHARE}</b>. (No •••? Tap <b>Share ${SHARE}</b> on its own.)`,
    'Scroll down and tap <b>Add to Home Screen</b>. If you don\'t see it, tap <b>More</b> first.',
    'Leave <b>Open as Web App</b> on if it\'s there, then tap <b>Add</b>.',
    'Open the game from its new <b>Max Fun</b> icon while you\'re online the first time. After that it works offline too.',
    canHere ? 'To bring your progress in, go to <b>Settings → Back up / move save</b> there and tap <b>Paste</b>.' : '',
  ].filter(Boolean);
  openModal(`<div class="bk ins"><h2>📱 Install on iPhone</h2>
    <p>Put the game on your Home Screen. It opens full screen, like any other app. Works on iPad too.</p>
    ${canHere ? '' : '<div class="bkrow"><button class="vdone" id="insShare">📤 Send the link</button><button class="vdone" id="insCopy">📋 Copy the link</button></div>'}
    <p class="insout" id="insOut" role="status"></p>
    <ol class="inssteps">${steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    <button data-close id="insClose">Done</button></div>`);
  const $ = id => document.getElementById(id), out = t => { if ($('insOut')) $('insOut').textContent = t; };
  $('insClose').onclick = closeModal;
  const copy = async (text, ok, no) => { try { await navigator.clipboard.writeText(text); out(ok); } catch { out(no); } };
  if (canHere) {
    // the code is made before the tap: Safari only allows copying straight from a tap, with no waiting in between
    makeCode().then(code => {
      const b = $('insSave'); if (!b) return; b.disabled = false;
      b.onclick = () => copy(code, '✅ Save code copied. Now follow the next steps.', 'Your phone blocked copying. Use Settings → Back up / move save instead.');
    });
    return;
  }
  const copyLink = () => copy(GAME_URL, '✅ Link copied.', 'Copying is blocked here. Type the address from step 1 instead.');
  $('insCopy').onclick = copyLink;
  $('insShare').onclick = async () => {
    try { if (navigator.share) { await navigator.share({ title: 'Float Your Boat: Max Fun', url: GAME_URL }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    copyLink();
  };
}
