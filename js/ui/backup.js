// 💾 Back up / move your save (Settings): everything the game keeps on this phone (progress, boat, blocks, gold, pets,
// stats, settings, leaderboard name and sign-in) packed into one save code. Share it to yourself (or copy it), then on the
// new phone: Settings → Back up / move save → Restore, and paste it in. Photos stay on the old phone.
// The code: "FYB1:" + base64 of the gzipped JSON of every fyb-max-fun-* key ("FYB0:" if the phone can't gzip).
import { openModal, closeModal } from './shell.js';

const PREFIX = 'fyb-max-fun-';
const allKeys = () => { const out = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX)) out[k] = localStorage.getItem(k); } return out; };
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }

export async function makeCode() {
  const json = JSON.stringify({ v: 1, at: Date.now(), keys: allKeys() }), raw = new TextEncoder().encode(json);
  try { if (typeof CompressionStream === 'function') return 'FYB1:' + b64(await pipe(raw, new CompressionStream('gzip'))); } catch {}
  return 'FYB0:' + b64(raw);
}
export async function readCode(code) {
  const c = String(code || '').replace(/\s+/g, ''), m = c.match(/^FYB([01]):(.+)$/);
  if (!m) throw new Error("That doesn't look like a save code. It should start with FYB1:");
  let bytes = unb64(m[2]);
  if (m[1] === '1') bytes = await pipe(bytes, new DecompressionStream('gzip'));
  const d = JSON.parse(new TextDecoder().decode(bytes));
  if (!d || !d.keys || typeof d.keys !== 'object' || !Object.keys(d.keys).some(k => k.startsWith(PREFIX))) throw new Error('That save code is empty or broken.');
  return d;
}
// put the backup in place and restart; nothing in memory gets to save over it on the way out
function restore(d) {
  for (const k of Object.keys(allKeys())) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(d.keys)) if (k.startsWith(PREFIX) && typeof v === 'string') localStorage.setItem(k, v);
  const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (String(k).startsWith(PREFIX)) return; return set.call(this, k, v); };
  location.reload();
}

const when = t => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
export function showBackup() {
  openModal(`<div class="bk"><h2>💾 Back up / move save</h2>
    <p>Moving to a new phone? Make a save code here, send it to yourself, then paste it in on the new phone.</p>
    <h3>1. On this phone (the old one)</h3>
    <div class="bkrow"><button class="vdone" id="bkShare">📤 Share save code</button><button class="vdone" id="bkCopy">📋 Copy save code</button><button class="vdone" id="bkFile">💾 Save as a file</button></div>
    <p class="bknote" id="bkOut">Send it to yourself by text, email or Google Drive. It holds all your progress, so keep it private.</p>
    <h3>2. On the new phone</h3>
    <textarea id="bkIn" rows="3" placeholder="Paste your save code here (it starts with FYB1:)"></textarea>
    <div class="bkrow"><button class="vdone" id="bkPaste">📥 Paste</button><button class="vdone" id="bkPick">📂 Open a save file</button><input type="file" id="bkFileIn" accept=".txt,text/plain" hidden></div>
    <div id="bkCheck"></div>
    <p class="bknote">Restoring replaces everything on the phone you restore on. Photos stay on the old phone.</p>
    <button class="vdone" id="bkClose">Done</button></div>`);
  const $ = id => document.getElementById(id), out = msg => { $('bkOut').textContent = msg; };
  let code = null; const get = async () => code || (code = await makeCode());
  $('bkClose').onclick = closeModal;
  $('bkShare').onclick = async () => {
    const c = await get();
    try { if (navigator.share) { await navigator.share({ title: 'Float Your Boat save code', text: c }); out('✅ Shared! On the new phone, paste it in below.'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(c); out('✅ Copied (sharing isn\'t available here). Paste it into a message to yourself.'); } catch { out('Sharing isn\'t available here: try Save as a file.'); }
  };
  $('bkCopy').onclick = async () => { const c = await get(); try { await navigator.clipboard.writeText(c); out('✅ Copied! Paste it into a message or email to yourself.'); } catch { $('bkIn').value = c; $('bkIn').select(); out('Your phone blocked copying: the code is in the box below. Press and hold it to copy.'); } };
  $('bkFile').onclick = async () => { const c = await get(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([c], { type: 'text/plain' })); a.download = `float-your-boat-save-${new Date().toISOString().slice(0, 10)}.txt`; document.body.appendChild(a); a.click(); a.remove(); out('✅ Saved to your Downloads. Send that file to the new phone.'); };
  // checking a pasted code: show what's in it, then ask before replacing anything
  const check = async text => {
    const box = $('bkCheck'); box.innerHTML = '';
    if (!String(text || '').trim()) return;
    try {
      const d = await readCode(text); let gold = '?', best = '?';
      try { const s = JSON.parse(d.keys[PREFIX + 'v1'] || '{}'); gold = Math.round(s.coins || 0).toLocaleString(); best = ((s.best || 0) / 1000).toFixed(1) + ' km'; } catch {}
      box.innerHTML = `<div class="bkok">✅ Save code from ${when(d.at)}: 🪙 ${gold} gold, best ${best}.<br><button class="vdone bkgo" id="bkGo">Restore this save</button><div id="bkSure"></div></div>`;
      $('bkGo').onclick = () => {
        $('bkSure').innerHTML = `<p><b>Replace everything on this phone with that save?</b> This can't be undone.</p><button class="vdone bkgo" id="bkYes">Yes, restore it</button> <button class="vdone" id="bkNo">Cancel</button>`;
        $('bkYes').onclick = () => restore(d); $('bkNo').onclick = () => { $('bkSure').innerHTML = ''; };
      };
    } catch (e) { box.innerHTML = `<div class="bkbad">⚠️ ${e.message || 'That save code didn\'t work.'}</div>`; }
  };
  $('bkIn').oninput = () => check($('bkIn').value);
  $('bkPaste').onclick = async () => { try { const t = await navigator.clipboard.readText(); $('bkIn').value = t; check(t); } catch { $('bkIn').focus(); out('Press and hold in the box to paste.'); } };
  $('bkPick').onclick = () => $('bkFileIn').click();
  $('bkFileIn').onchange = async () => { const f = $('bkFileIn').files[0]; if (!f) return; const t = await f.text(); $('bkIn').value = t; check(t); };
}
