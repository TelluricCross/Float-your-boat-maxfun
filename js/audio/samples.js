// 🎻 Real recordings: instruments, drums and sound effects (all public domain, see audio/CREDITS.txt).
// They come in two files (audio/music.mp3, audio/sfx.mp3); sound-index.js says where each recording sits inside them.
// Until they have loaded, or if they can't, the made-up sounds in sound.js and music.js play instead.
import { A, onAudioReady } from './sound.js';
import { INSTR, DRUMS, CLIPS } from './sound-index.js';
import { saver } from '../power.js';

const bank = {}; // 'c:splash' -> [AudioBuffer, ...]; 'i:violin' -> [[note, AudioBuffer], ...]
const lastPick = {};
export const loaded = { music: false, sfx: false };
export const REV = { bus: null };

async function loadPack(url, jobs) { // jobs: [key, index, start byte, length, note]
  const data = await (await fetch(new URL('../../' + url, import.meta.url))).arrayBuffer();
  if (data.byteLength < 1e5) throw new Error(url + ' is not a sound file');
  let i = 0; // a few at a time, so the game never stutters while they are being unpacked
  const worker = async () => {
    while (i < jobs.length) {
      const [key, n, at, len, note] = jobs[i++];
      const buf = await A.ctx.decodeAudioData(data.slice(at, at + len));
      (bank[key] ||= [])[n] = note === undefined ? buf : [note, buf];
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}
const listJobs = (p, src, notes) => Object.entries(src).flatMap(([k, v]) => v.map((e, n) => (notes ? [p + k, n, e[1], e[2], e[0]] : [p + k, n, e[0], e[1]])));

export async function loadSounds() {
  if (loaded.busy) return; loaded.busy = true;
  try { await loadPack('audio/sfx.mp3', listJobs('c:', CLIPS)); loaded.sfx = true; } catch (e) { console.warn('sound effects:', e); }
  try { await loadPack('audio/music.mp3', [...listJobs('i:', INSTR, true), ...listJobs('d:', DRUMS)]); loaded.music = true; } catch (e) { console.warn('music:', e); }
}

// A hall for everything to ring in: 2 seconds of fading echoes, darker as they fade
function makeReverb() {
  const c = A.ctx, len = Math.floor(c.sampleRate * 2), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch); let lp = 0;
    for (let i = 0; i < len; i++) { const k = i / len, w = Math.random() * 2 - 1, a = 0.55 * (1 - k) + 0.05; lp += (w - lp) * a; d[i] = i < 400 ? 0 : lp * Math.pow(1 - k, 3.2) * 0.5; }
  }
  const conv = c.createConvolver(); conv.buffer = ir; const g = c.createGain(); g.gain.value = 0.9;
  conv.connect(g); return [conv, g];
}

function voice(buf, { t, rate = 1, vol = 1, pan = 0, dest, dur, attack = 0, release = 0.12, wet = 0, wetBus, lp, skip = 0 }) {
  const c = A.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = rate; t = Math.max(t, c.currentTime);
  if (attack) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); } else g.gain.setValueAtTime(vol, t);
  if (dur) { g.gain.setValueAtTime(vol, t + Math.max(attack, dur)); g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(attack, dur) + release); }
  let head = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; s.connect(f); head = f; }
  head.connect(g); let end = g;
  if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); end = p; }
  end.connect(dest); if (wet && wetBus) { const w = c.createGain(); w.gain.value = wet; end.connect(w); w.connect(wetBus); }
  s.start(t, skip); if (dur) s.stop(t + Math.max(attack, dur) + release + 0.02); return s;
}
function choose(key) { // never the same recording twice in a row
  const L = bank[key]; if (!L) return null; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === lastPick[key]) i = (i + 1) % L.length; lastPick[key] = i; return L[i];
}

// Overall loudness of the recordings next to the music, and a few that needed evening out
const LEVEL = 0.62, SOFT = { wood: 1.7, metal: 1.7, stone: 1.35, soft: 1.5, glass: 1.5, bone: 1.6, ding: 1.7, splash: 1.7, laugh: 0.7, grunt: 0.8, roar: 0.8, fire: 0.8, whoosh: 0.85, wind: 1.8, anvil: 1.5, eat: 1.5, coins: 1.2 };
// Play a sound effect. rate 1 = as recorded, lower = deeper and bigger. at = seconds from now. Returns false if it isn't loaded.
export function clip(name, { vol = 1, rate = 1, vary = 0.06, pan = 0, at = 0, dur, lp, wet = 0.12, attack } = {}) {
  const b = loaded.sfx && choose('c:' + name); if (!b) return false;
  voice(b, { t: A.ctx.currentTime + at, vol: vol * LEVEL * (SOFT[name] || 1), rate: rate * (1 + (Math.random() * 2 - 1) * vary), pan, dest: A.sfx, dur, lp, attack, wet: saver() ? 0 : wet, wetBus: REV.sfx, release: 0.15 }); return true;
}
// Play a note on a real instrument. m = MIDI number. Notes far above what was recorded drop an octave.
export function note(inst, m, t, dur, vol, { dest = A.music, pan = 0, wet = 0.2, attack = 0, release = 0.18, lp, bus = REV.music, skip } = {}) {
  const L = loaded.music && bank['i:' + inst]; if (!L) return false;
  const top = L[L.length - 1][0], low = L[0][0]; while (m > top + 6) m -= 12; while (m < low - 9) m += 12;
  let best = L[0]; for (const e of L) if (Math.abs(e[0] - m) < Math.abs(best[0] - m)) best = e;
  voice(best[1], { t, rate: Math.pow(2, (m - best[0]) / 12), vol: vol * 0.8, pan, dest, dur, attack, release, lp, skip, wet: saver() ? wet * 0.3 : wet, wetBus: bus }); return true;
}
export function drum(name, t, vol, { pan = 0, rate = 1, wet = 0.1 } = {}) {
  const b = loaded.music && choose('d:' + name); if (!b) return false;
  voice(b, { t, vol: vol * 0.8, rate: rate * (0.99 + Math.random() * 0.02), pan, dest: A.music, wet: saver() ? 0 : wet, wetBus: REV.music }); return true;
}

// 🌊 The river itself: a quiet loop of running water while you sail. amount 0..1
let river = null;
export function setRiver(amount) {
  if (!loaded.sfx || !A.ctx) return;
  if (!river) {
    if (!amount) return; const b = bank['c:river']?.[0]; if (!b) return;
    const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.1; s.loopEnd = 5.1; g.gain.value = 0; s.connect(g); g.connect(A.sfx); s.start(); river = { s, g, v: 0 };
  }
  if (Math.abs(amount - river.v) < 0.03 && (amount || !river.v)) return;
  river.v = amount; river.g.gain.setTargetAtTime(amount * 0.55, A.ctx.currentTime, 0.5);
  if (!amount) { const r = river; river = null; r.s.stop(A.ctx.currentTime + 2.5); }
}

// The run calls this every frame; when the calls stop (paused, ended, another tab) the water fades out by itself
let heard = 0, level = 0;
export function riverSound(amount) { heard = performance.now(); level = amount; }
setInterval(() => { if (A.ctx) setRiver(performance.now() - heard < 600 ? level : 0); }, 300);

onAudioReady(() => {
  const [m, mo] = makeReverb(), [s, so] = makeReverb(); mo.connect(A.music); so.connect(A.sfx); REV.music = m; REV.sfx = s;
  loadSounds();
});
