// Sound: one shared Web Audio graph, the music/sound on-off settings, and every sound effect.
// The effects here are made up on the fly; real.js swaps them for real recordings once those have loaded.
// Browsers only allow audio after the player taps or presses a key, so unlock() is called on the first one.
import { parseSynth } from '../synth-data.js';
import { save, persist } from '../save.js';

export const A = { ctx: null, master: null, music: null, sfx: null, verb: null, noise: null, lx: 0, ly: 0 };
const MUSIC_VOL = 0.28, SFX_VOL = 0.7;
const listeners = [];
export const onAudioReady = fn => listeners.push(fn);

export function unlock() {
  if (A.ctx) { if (A.ctx.state === 'suspended' && !silent()) A.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = A.ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
  A.master = ctx.createGain(); A.master.gain.value = 0.9; A.master.connect(comp);
  A.music = ctx.createGain(); A.music.connect(A.master);
  A.sfx = ctx.createGain(); A.sfx.connect(A.master);
  // a simple echo used for reverb-ish tails (space, aliens, music pads)
  const d = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter(), wet = ctx.createGain();
  d.delayTime.value = 0.31; fb.gain.value = 0.38; lp.type = 'lowpass'; lp.frequency.value = 2400; wet.gain.value = 0.5;
  d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(wet); wet.connect(A.master);
  A.verb = d;
  // 2 seconds of white noise to reuse
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  A.noise = buf;
  applySettings();
  document.addEventListener('visibilitychange', () => { if (document.hidden || silent()) ctx.suspend(); else ctx.resume(); });
  listeners.forEach(fn => fn());
}

/* ---------- settings ---------- */
export const musicOn = () => !save.musicOff;
export const sfxOn = () => !save.sfxOff;
// Volume sliders: 0-100 (100 = full). Squared so the slider feels even to the ear.
export const musicVol = () => save.musicVol ?? 100;
export const sfxVol = () => save.sfxVol ?? 100;
const curve = v => (v / 100) ** 2;
// Battery: with music and sound both off (or at zero), the audio engine is put to sleep
const silent = () => (save.musicOff || musicVol() === 0) && (save.sfxOff || sfxVol() === 0);
function applySettings() {
  if (!A.ctx) return;
  if (silent()) A.ctx.suspend(); else if (!document.hidden && A.ctx.state === 'suspended') A.ctx.resume();
  const t = A.ctx.currentTime;
  A.music.gain.setTargetAtTime(save.musicOff ? 0 : MUSIC_VOL * curve(musicVol()), t, 0.1);
  A.sfx.gain.setTargetAtTime(save.sfxOff ? 0 : SFX_VOL * curve(sfxVol()), t, 0.05);
}
// Moving a slider up from zero also switches that sound back on
export function setMusicVol(v) { save.musicVol = v; if (v > 0) save.musicOff = false; persist(); applySettings(); refreshButtons(); }
export function setSfxVol(v) { save.sfxVol = v; if (v > 0) save.sfxOff = false; persist(); applySettings(); refreshButtons(); }
export function setMusic(on) { save.musicOff = !on; persist(); applySettings(); refreshButtons(); }
export function setSfx(on) { save.sfxOff = !on; persist(); applySettings(); refreshButtons(); }
export function refreshButtons() {
  document.querySelectorAll('[data-snd=music]').forEach(b => { b.classList.toggle('off', !musicOn()); b.setAttribute('aria-pressed', String(musicOn())); b.title = 'Music: ' + (musicOn() ? 'on' : 'off'); });
  document.querySelectorAll('[data-snd=sfx]').forEach(b => { b.classList.toggle('off', !sfxOn()); b.setAttribute('aria-pressed', String(sfxOn())); b.title = 'Sound effects: ' + (sfxOn() ? 'on' : 'off'); });
  document.querySelectorAll('.sndt[data-snd]').forEach(b => { b.textContent = (b.dataset.snd === 'music' ? musicOn() : sfxOn()) ? 'On' : 'Off'; });
  const mv = document.getElementById('volMusic'), sv = document.getElementById('volSfx');
  if (mv) { mv.value = musicVol(); document.getElementById('volMusicN').textContent = musicVol() + '%'; }
  if (sv) { sv.value = sfxVol(); document.getElementById('volSfxN').textContent = sfxVol() + '%'; }
}

/* ---------- building blocks ---------- */
const now = () => (A.ctx ? A.ctx.currentTime : 0);
export const ready = () => A.ctx && A.ctx.state === 'running';

// Where the player is, so far-off sounds are quieter and panned left/right
export function setListener(x, y) { A.lx = x; A.ly = y; }
export function place(x, y) {
  if (x === undefined) return { vol: 1, pan: 0 };
  const dx = x - A.lx, dy = y - A.ly, d = Math.hypot(dx, dy);
  return { vol: Math.max(0, 1 - d / 1600), pan: Math.max(-0.8, Math.min(0.8, dx / 900)) };
}
// output chain for one sound: gain (+ pan) into the sfx bus (or music bus)
export function out(vol = 1, pan = 0, bus) {
  const g = A.ctx.createGain(); g.gain.value = vol;
  if (pan && A.ctx.createStereoPanner) { const p = A.ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus || A.sfx); }
  else g.connect(bus || A.sfx);
  return g;
}
export function osc(type, freq, t, dur, dest, { to, vol = 1, a = 0.005, detune = 0, curve } = {}) {
  const o = A.ctx.createOscillator(), g = A.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
  if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur * (curve || 1));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  return o;
}
export function noise(t, dur, dest, { type = 'bandpass', freq = 1000, q = 1, to, vol = 1, a = 0.003 } = {}) {
  const s = A.ctx.createBufferSource(), f = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
  s.buffer = A.noise; s.loop = true;
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}

// Rate limit: a kind of sound can only start `per` times a second (so 30 blocks breaking isn't deafening)
const last = {};
export function allow(kind, per) {
  const t = now(), gap = 1 / per;
  if (last[kind] && t - last[kind] < gap) return false;
  last[kind] = t; return true;
}
const r = (a, b) => a + Math.random() * (b - a);

/* ---------- materials ---------- */
// What each block sounds like when hit or broken
const MATERIAL = {
  wood: 'wood', hardwood: 'wood', ironwood: 'wood', steel: 'metal', tungsten: 'metal', plank: 'wood', longship: 'wood', keel: 'wood', core: 'wood', helm: 'wood', repair: 'wood', lumber: 'wood', magnet: 'metal',
  iron: 'metal', titanium: 'metal', hull: 'metal', spike: 'metal', cannon: 'metal', booster: 'metal', horn: 'metal', spring: 'metal',
  bumper: 'rubber', ward: 'crystal', bubble: 'crystal',
  // (old names, still used for sound previews)
  stone: 'stone', metal: 'metal',
};
export const materialOf = t => MATERIAL[t] || MATERIAL[String(t).replace(/^shiny_/, '')] || MATERIAL[parseSynth(String(t))?.base] || 'wood'; // (synthesized blocks sound like their base)

function hitMat(mat, k, t, o) {
  switch (mat) {
    case 'metal': // clang: inharmonic ringing partials
      for (const [f, v] of [[r(380, 460), 0.5], [r(1010, 1100), 0.3], [r(1720, 1900), 0.2], [r(2650, 2900), 0.12]])
        osc('sine', f, t, 0.35 + k * 0.5, o, { vol: v * k });
      noise(t, 0.04, o, { freq: 4000, q: 0.8, vol: 0.4 * k });
      break;
    case 'stone': // dull crunch
      noise(t, 0.18 + k * 0.1, o, { type: 'lowpass', freq: 900, to: 200, vol: 1.8 * k });
      osc('sine', 110, t, 0.15, o, { to: 55, vol: 1.1 * k });
      break;
    case 'rubber': // bouncy thump
      osc('sine', 160, t, 0.22, o, { to: 70, vol: 0.8 * k });
      osc('triangle', 240, t, 0.12, o, { to: 120, vol: 0.25 * k });
      break;
    case 'wax':
      noise(t, 0.12, o, { type: 'lowpass', freq: 900, vol: 0.5 * k });
      osc('sine', 300, t, 0.1, o, { to: 200, vol: 0.3 * k });
      break;
    case 'crystal': // glassy ping
      osc('sine', r(1500, 1800), t, 0.6, o, { vol: 0.35 * k }); osc('sine', r(2300, 2600), t, 0.4, o, { vol: 0.2 * k });
      break;
    case 'bone': // hollow clack
      osc('square', r(900, 1100), t, 0.06, o, { to: 500, vol: 0.7 * k });
      noise(t, 0.08, o, { freq: 1800, q: 3, vol: 1.4 * k });
      break;
    default: // wood: knock
      osc('sine', r(170, 210), t, 0.16, o, { to: 110, vol: 0.9 * k });
      osc('triangle', r(420, 500), t, 0.06, o, { vol: 0.35 * k });
      noise(t, 0.07, o, { freq: 1200, q: 2, vol: 0.45 * k });
  }
}

/* ---------- sound effects ---------- */
export const sfx = {
  // A block takes a hit. dmg sets how loud. x, y = where (for distance and panning).
  hit(type, dmg, x, y) {
    if (!ready() || !sfxOn() || !allow('hit', 14)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const k = Math.min(1, 0.25 + dmg / 60) * p.vol;
    hitMat(materialOf(type), k, now(), out(1, p.pan));
  },
  // A block shatters: a crumble with the material's character
  crumble(type, x, y) {
    if (!ready() || !sfxOn() || !allow('crumble', 10)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol, p.pan), mat = materialOf(type);
    if (mat === 'metal') { // screech and clatter
      osc('sawtooth', r(900, 1300), t, 0.35, o, { to: 300, vol: 0.18 });
      for (let i = 0; i < 4; i++) hitMat('metal', 0.35, t + i * 0.05 + r(0, 0.03), o);
    } else if (mat === 'stone') {
      noise(t, 0.45, o, { type: 'lowpass', freq: 1400, to: 150, vol: 2 });
      for (let i = 0; i < 5; i++) noise(t + r(0, 0.3), 0.05, o, { freq: r(600, 1600), q: 4, vol: 0.9 });
    } else if (mat === 'crystal') {
      for (let i = 0; i < 6; i++) osc('sine', r(1800, 4200), t + i * 0.03, 0.3, o, { vol: 0.15 });
    } else { // wood: splintering crackle
      noise(t, 0.3, o, { freq: 1600, q: 0.7, to: 500, vol: 0.6 });
      for (let i = 0; i < 6; i++) noise(t + r(0, 0.25), 0.03, o, { freq: r(1500, 3500), q: 5, vol: 0.5 });
      osc('sine', 140, t, 0.2, o, { to: 70, vol: 0.5 });
    }
  },
  // A rock (or ice, crystal, pier) breaks apart
  rockBreak(x, y, big) {
    if (!ready() || !sfxOn() || !allow('rock', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol, p.pan);
    noise(t, big ? 1 : 0.6, o, { type: 'lowpass', freq: 1500, to: 120, vol: 1 });
    osc('sine', 80, t, 0.5, o, { to: 35, vol: 0.8 });
    for (let i = 0; i < 8; i++) noise(t + r(0, 0.5), 0.05, o, { freq: r(400, 1400), q: 5, vol: 0.4 });
  },
  coin(v = 1) {
    if (!ready() || !sfxOn() || !allow('coin', 12)) return;
    const t = now(), o = out(0.45), base = 900 + Math.min(7, v) * 90;
    osc('sine', base, t, 0.12, o, { vol: 0.7 }); osc('sine', base * 1.5, t + 0.07, 0.25, o, { vol: 0.6 });
  },
  splash(x, y) {
    if (!ready() || !sfxOn() || !allow('splash', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    noise(now(), 0.5, out(p.vol * 0.7, p.pan), { type: 'highpass', freq: 900, to: 3000, vol: 0.8 });
  },
  // Big boom: battleship shells, sinking battleships
  explosion(x, y, big = false) {
    if (!ready() || !sfxOn() || !allow('boom', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol, p.pan);
    noise(t, big ? 1.6 : 0.9, o, { type: 'lowpass', freq: 3000, to: 80, vol: 1.2, a: 0.002 });
    osc('sine', 70, t, big ? 1.2 : 0.7, o, { to: 28, vol: 1.1 });
    osc('triangle', 140, t, 0.3, o, { to: 40, vol: 0.5 });
  },
  gun(x, y) { // battleship fires
    if (!ready() || !sfxOn() || !allow('gun', 4)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol * 0.8, p.pan);
    noise(t, 0.35, o, { type: 'lowpass', freq: 2500, to: 200, vol: 1, a: 0.001 });
    osc('sine', 110, t, 0.3, o, { to: 40, vol: 0.9 });
  },
  catapult(x, y) { // creak, thwump and whoosh
    if (!ready() || !sfxOn() || !allow('cat', 4)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol, p.pan);
    osc('sawtooth', 90, t, 0.18, o, { to: 140, vol: 0.12 });            // creak
    hitMat('wood', 0.9, t + 0.12, o);                                    // arm hits the stop
    noise(t + 0.12, 0.5, o, { freq: 600, q: 1.5, to: 2200, vol: 0.4 });  // whoosh
  },
  boulderLand(x, y, hit) {
    if (!ready() || !sfxOn() || !allow('bland', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol, p.pan);
    if (hit) { noise(t, 0.5, o, { type: 'lowpass', freq: 900, to: 100, vol: 1.1 }); osc('sine', 60, t, 0.4, o, { to: 30, vol: 1 }); }
    else sfx.splash(x, y);
  },
  fireball(x, y) {
    if (!ready() || !sfxOn() || !allow('fire', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    noise(now(), 0.45, out(p.vol, p.pan), { type: 'lowpass', freq: 1800, to: 300, vol: 2 });
  },
  // Mosasaur: a low growl, then a big snapping CHOMP
  chomp(x, y) {
    if (!ready() || !sfxOn() || !allow('chomp', 3)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol * 0.8, p.pan);
    const g = osc('sawtooth', 70, t, 0.45, o, { to: 45, vol: 0.35, a: 0.05 });
    const lfo = A.ctx.createOscillator(), lg = A.ctx.createGain(); lfo.frequency.value = 23; lg.gain.value = 18;
    lfo.connect(lg); lg.connect(g.frequency); lfo.start(t); lfo.stop(t + 0.5);
    for (const dt of [0.28, 0.33]) { noise(t + dt, 0.08, o, { freq: 1400, q: 1, vol: 1 }); osc('sine', 180, t + dt, 0.12, o, { to: 60, vol: 0.9 }); }
  },
  roar(x, y) { // mosasaur defeated
    if (!ready() || !sfxOn()) return;
    const p = place(x, y), t = now(), o = out(p.vol, p.pan);
    const g = osc('sawtooth', 120, t, 1.1, o, { to: 40, vol: 0.4, a: 0.08 });
    const lfo = A.ctx.createOscillator(), lg = A.ctx.createGain(); lfo.frequency.value = 17; lg.gain.value = 25;
    lfo.connect(lg); lg.connect(g.frequency); lfo.start(t); lfo.stop(t + 1.2);
    noise(t, 1, o, { freq: 500, q: 2, to: 200, vol: 0.4 });
  },
  // A voice, made from a buzzy tone shaped by two vowel filters (formants).
  // vowels: list of [F1, F2, seconds]; pitch: [start Hz, end Hz]; growl = rolled R
  voice(vowels, pitch, x, y, { growl = 0, vol = 1, rasp = 0.15 } = {}) {
    if (!ready() || !sfxOn()) return;
    const p = place(x, y); if (p.vol <= 0.05) return;
    const t = now(), o = out(p.vol * vol, p.pan), total = vowels.reduce((s, v) => s + v[2], 0);
    const src = A.ctx.createOscillator(); src.type = 'sawtooth';
    src.frequency.setValueAtTime(pitch[0], t); src.frequency.linearRampToValueAtTime(pitch[1], t + total);
    if (growl) { const l = A.ctx.createOscillator(), lg = A.ctx.createGain(); l.frequency.value = 28; lg.gain.value = growl; l.connect(lg); lg.connect(src.frequency); l.start(t); l.stop(t + total + 0.1); }
    const env = A.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(0.5, t + 0.03);
    env.gain.setValueAtTime(0.5, t + total - 0.08); env.gain.exponentialRampToValueAtTime(0.0001, t + total + 0.05);
    const f1 = A.ctx.createBiquadFilter(), f2 = A.ctx.createBiquadFilter();
    f1.type = f2.type = 'bandpass'; f1.Q.value = 6; f2.Q.value = 9;
    let tt = t;
    for (const [a, b, d] of vowels) { f1.frequency.linearRampToValueAtTime(a, tt + 0.04); f2.frequency.linearRampToValueAtTime(b, tt + 0.04); tt += d; }
    src.connect(f1); src.connect(f2); f1.connect(env); f2.connect(env); env.connect(o);
    src.start(t); src.stop(t + total + 0.1);
    if (rasp) noise(t, total, o, { freq: 1500, q: 1, vol: rasp });
  },
  yargh(x, y) { // pirate: "Yarrrgh!"
    if (!allow('yargh', 0.5)) return;
    const k = r(0.9, 1.15);
    sfx.voice([[300, 2200, 0.08], [750, 1250, 0.25], [520, 1350, 0.3], [480, 1300, 0.12]], [130 * k, 95 * k], x, y, { growl: 22, vol: 1.2 });
  },
  vikingCry(x, y) { // viking boarding: "Hah!" / "Ho!"
    if (!allow('viking', 2)) return;
    const k = r(0.85, 1.2);
    if (Math.random() < 0.5) sfx.voice([[700, 1200, 0.18], [650, 1100, 0.1]], [170 * k, 130 * k], x, y, { vol: 1.5, rasp: 0.3 });
    else sfx.voice([[450, 800, 0.22], [420, 750, 0.1]], [150 * k, 110 * k], x, y, { vol: 1.5, rasp: 0.25 });
  },
  // Aliens chattering: warbly gliding beeps through a ring modulator
  alien(x, y, n = 6) {
    if (!ready() || !sfxOn() || !allow('alien', 0.6)) return;
    const p = place(x, y); if (p.vol <= 0.05) return;
    const t = now(), o = out(p.vol * 0.38, p.pan), ring = A.ctx.createGain(), mod = A.ctx.createOscillator();
    ring.gain.value = 0; mod.frequency.value = r(30, 70); mod.connect(ring.gain); mod.start(t); mod.stop(t + n * 0.14 + 0.3);
    ring.connect(o); ring.connect(A.verb);
    for (let i = 0; i < n; i++) {
      const tt = t + i * r(0.09, 0.15), f = r(500, 1600);
      osc(Math.random() < 0.5 ? 'sine' : 'triangle', f, tt, r(0.07, 0.16), ring, { to: f * r(0.6, 1.8), vol: 0.9 });
    }
  },
  beam(x, y) { // tractor beam starts / lifts
    if (!ready() || !sfxOn() || !allow('beam', 0.8)) return;
    const p = place(x, y), t = now(), o = out(p.vol * 0.5, p.pan);
    osc('sine', 220, t, 1.4, o, { to: 880, vol: 0.5, a: 0.1 });
    osc('sine', 223, t, 1.4, o, { to: 890, vol: 0.4, a: 0.1 });
    noise(t, 1.2, o, { freq: 3000, q: 4, vol: 0.12 });
  },
  // ---- newer stages ----
  hut(x, y) { // quarterback: "Hut!" and the whoosh of a spiral
    if (!allow('hut', 1.5)) return;
    sfx.voice([[400, 1700, 0.07], [650, 1150, 0.12]], [150, 130], x, y, { vol: 1.1, rasp: 0.3 });
    if (ready() && sfxOn()) { const p = place(x, y); noise(now() + 0.1, 0.35, out(p.vol * 0.6, p.pan), { freq: 900, q: 2, to: 2500, vol: 0.5 }); }
  },
  footballHit(x, y) { // thump, and the crowd goes wild
    if (!ready() || !sfxOn() || !allow('fhit', 4)) return;
    const p = place(x, y), t = now(), o = out(p.vol, p.pan);
    osc('sine', 150, t, 0.18, o, { to: 60, vol: 1 }); noise(t, 0.08, o, { type: 'lowpass', freq: 800, vol: 0.7 });
    if (allow('crowd', 0.4)) { noise(t + 0.05, 1.6, o, { freq: 1100, q: 0.6, vol: 0.35, a: 0.3 }); }
  },
  present(x, y, hit) { // presents: a festive pop and jingle (a miss sounds like coins tumbling out)
    if (!ready() || !sfxOn() || !allow('present', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol, p.pan);
    if (hit) { noise(t, 0.3, o, { type: 'lowpass', freq: 2000, to: 300, vol: 1 }); osc('sine', 120, t, 0.25, o, { to: 50, vol: 0.8 }); }
    for (let i = 0; i < 5; i++) osc('triangle', r(1800, 3200), t + 0.05 + i * 0.04, 0.2, o, { vol: hit ? 0.15 : 0.3 });
  },
  elf(x, y) { // elf: a squeaky "hee hee!"
    if (!allow('elf', 1.2)) return;
    const k = r(0.95, 1.15);
    sfx.voice([[300, 2300, 0.09], [300, 2300, 0.05], [320, 2350, 0.1]], [420 * k, 520 * k], x, y, { vol: 0.8, rasp: 0.05 });
  },
  sleigh(x, y) { // sleigh bells and a jolly "ho ho ho"
    if (!ready() || !sfxOn() || !allow('sleigh', 0.5)) return;
    const p = place(x, y), t = now(), o = out(p.vol * 0.7, p.pan);
    for (let i = 0; i < 14; i++) for (const f of [2600, 3900, 5200]) osc('sine', f * r(0.98, 1.02), t + i * 0.09, 0.12, o, { vol: 0.1 });
    for (let i = 0; i < 3; i++) setTimeout(() => sfx.voice([[500, 900, 0.16]], [110, 95], x, y, { vol: 1, rasp: 0.2 }), 400 + i * 260);
  },
  laugh(x, y) { // villain: "Mwa-ha-ha-ha!"
    if (!allow('laugh', 0.25)) return;
    sfx.voice([[300, 800, 0.12], [750, 1200, 0.18]], [120, 110], x, y, { vol: 1.1, rasp: 0.15 });
    [0, 1, 2].forEach(i => setTimeout(() => sfx.voice([[300, 1700, 0.05], [750, 1200, 0.14]], [125 - i * 8, 115 - i * 8], x, y, { vol: 1, rasp: 0.2 }), 330 + i * 200));
  },
  missile(x, y) { // launch: a rising rocket roar
    if (!ready() || !sfxOn() || !allow('missile', 3)) return;
    const p = place(x, y), t = now(), o = out(p.vol * 0.8, p.pan);
    noise(t, 0.9, o, { freq: 500, q: 1, to: 2500, vol: 0.7, a: 0.05 });
    osc('sawtooth', 120, t, 0.5, o, { to: 380, vol: 0.12 });
  },
  laserCharge(x, y) {
    if (!ready() || !sfxOn() || !allow('lcharge', 3)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    osc('sine', 300, now(), 1.1, out(p.vol * 0.5, p.pan), { to: 2400, vol: 0.4, a: 0.3, curve: 1 });
  },
  laserZap(x, y) { // pew!
    if (!ready() || !sfxOn() || !allow('lzap', 4)) return;
    const p = place(x, y), t = now(), o = out(p.vol * 0.8, p.pan);
    osc('sawtooth', 1800, t, 0.35, o, { to: 200, vol: 0.35 }); osc('square', 900, t, 0.3, o, { to: 120, vol: 0.12 });
  },
  meow(x, y) { // a cat: "mee-OW"
    if (!allow('meow', 1)) return;
    const k = r(0.9, 1.2);
    sfx.voice([[350, 2000, 0.12], [800, 1600, 0.18], [500, 900, 0.12]], [480 * k, 380 * k], x, y, { vol: 0.9, rasp: 0.03 });
  },
  purr() { // cuteness overload
    if (!ready() || !sfxOn() || !allow('purr', 0.6)) return;
    const t = now(), o = out(0.5), g2 = osc('sawtooth', 26, t, 1.2, o, { vol: 0.25, a: 0.2 });
    noise(t, 1.2, o, { type: 'lowpass', freq: 300, vol: 0.5, a: 0.2 });
  },
  waterfall(x, y) { // roaring water, then the drop
    if (!ready() || !sfxOn() || !allow('wfall', 0.5)) return;
    const t = now(), o = out(0.9);
    noise(t, 1.4, o, { type: 'lowpass', freq: 2500, to: 600, vol: 1, a: 0.1 });
    osc('sine', 300, t, 0.7, o, { to: 90, vol: 0.4 });
  },
  robot(x, y) { // giant robot powers up: servo whine and a heavy clank
    if (!ready() || !sfxOn() || !allow('robot', 0.3)) return;
    const p = place(x, y), t = now(), o = out(Math.max(0.4, p.vol), p.pan);
    osc('sawtooth', 80, t, 1.2, o, { to: 420, vol: 0.18, a: 0.2 }); osc('square', 160, t + 0.2, 0.9, o, { to: 600, vol: 0.06 });
    hitMat('metal', 0.9, t + 1.1, o); osc('sine', 60, t + 1.1, 0.6, o, { to: 30, vol: 0.9 });
  },
  stomp(x, y) { // giant foot hits the riverbed
    if (!ready() || !sfxOn() || !allow('stomp', 2)) return;
    const p = place(x, y), t = now(), o = out(Math.max(0.3, p.vol), p.pan);
    osc('sine', 70, t, 0.6, o, { to: 28, vol: 1.1 }); noise(t, 0.4, o, { type: 'lowpass', freq: 600, to: 120, vol: 0.9 });
    hitMat('metal', 0.4, t, o);
  },
  otter(x, y) { // a happy little squeak
    if (!allow('otter', 1)) return;
    const k = r(0.95, 1.2);
    sfx.voice([[400, 2400, 0.06], [350, 2600, 0.08], [380, 2500, 0.06]], [700 * k, 900 * k], x, y, { vol: 0.6, rasp: 0.02 });
  },
  panda(x, y) { // munch munch (bamboo)
    if (!ready() || !sfxOn() || !allow('panda', 1)) return;
    const p = place(x, y), t = now(), o = out(p.vol * 0.6, p.pan);
    for (let i = 0; i < 4; i++) { noise(t + i * 0.16, 0.06, o, { freq: 1300, q: 3, vol: 0.6 }); osc('sine', 260, t + i * 0.16, 0.05, o, { vol: 0.25 }); }
  },
  glass() { // a beak on a window: one small bright tap
    if (!ready() || !sfxOn()) return; const t = now(), o = out(0.3), k = r(0.96, 1.05);
    noise(t, 0.02, o, { freq: 5200, q: 1.2, vol: 0.9, a: 0.001 }); osc('sine', 2350 * k, t, 0.07, o, { to: 2100 * k, vol: 0.5, a: 0.001 }); osc('triangle', 940 * k, t, 0.05, o, { vol: 0.4, a: 0.001 });
  },
  spray() { // one squirt from a spray bottle
    if (!ready() || !sfxOn()) return; const t = now(), o = out(0.24); noise(t, 0.16, o, { type: 'highpass', freq: 3600, to: 6500, vol: 0.9, a: 0.012 }); osc('triangle', 520, t, 0.04, o, { to: 300, vol: 0.3 });
  },
  wipe(n = 0) { // a cloth squeaking over wet glass
    if (!ready() || !sfxOn()) return; const t = now(), o = out(0.13), k = r(0.94, 1.06) * (n % 2 ? 1.16 : 1); osc('sine', 880 * k, t, 0.2, o, { to: 1500 * k, vol: 0.7, a: 0.03 }); noise(t, 0.22, o, { freq: 2600, q: 0.8, vol: 0.35, a: 0.04 });
  },
  shine() { // spotless: ting!
    if (!ready() || !sfxOn()) return; const t = now(), o = out(0.2); for (const [f, at] of [[1568, 0], [2093, 0.08], [3136, 0.16]]) osc('sine', f, t + at, 0.6, o, { vol: 0.5, a: 0.004 });
  },
  cardinal() { // cheer, cheer, birdy-birdy: slow falling whistles, then quick ones
    if (!ready() || !sfxOn() || !allow('cardinal', 1)) return; const t = now() + 0.1, o = out(0.16);
    for (const [at, len, hi, lo] of [[0, 0.34, 4300, 2000], [0.42, 0.34, 4300, 2000], [0.86, 0.13, 2300, 3300], [1.03, 0.13, 2300, 3300], [1.2, 0.13, 2300, 3300], [1.37, 0.13, 2300, 3300]]) osc('sine', hi, t + at, len, o, { to: lo, vol: 0.55, a: 0.03 });
  },
  // ---- stages added in 3.0 ----
  zap(x, y) { // lightning charging up: a rising crackle
    if (!ready() || !sfxOn() || !allow('zap', 2)) return;
    const t = now(), o = out(0.45);
    noise(t, 0.9, o, { freq: 3000, q: 2, to: 6000, vol: 0.5, a: 0.3 }); osc('sawtooth', 200, t, 0.9, o, { to: 900, vol: 0.06, a: 0.3 });
  },
  thunder(x, y) { // CRACK, then a long rumble
    if (!ready() || !sfxOn() || !allow('thunder', 2)) return;
    const t = now(), o = out(1);
    noise(t, 0.15, o, { type: 'highpass', freq: 2000, vol: 1.4, a: 0.001 });
    noise(t + 0.05, 2.2, o, { type: 'lowpass', freq: 600, to: 60, vol: 1.3, a: 0.01 }); osc('sine', 50, t, 1.8, o, { to: 28, vol: 0.9 });
  },
  wind() { // a sandstorm gust howling in
    if (!ready() || !sfxOn() || !allow('wind', 0.2)) return;
    noise(now(), 4, out(0.6), { freq: 500, q: 1.5, to: 1400, vol: 0.9, a: 1 });
  },
  squawk(x, y) { // penguin throws a snowball
    if (!allow('squawk', 3)) return;
    sfx.voice([[600, 1200, 0.07], [500, 1000, 0.09]], [500, 380], x, y, { vol: 0.7, rasp: 0.5 });
  },
  ook(x, y) { // monkey throws a coconut: "ook ook!"
    if (!allow('ook', 3)) return;
    sfx.voice([[350, 800, 0.08], [0, 0, 0.05], [350, 800, 0.1]], [420, 520], x, y, { vol: 0.7, rasp: 0.2 });
  },
  squeak(x, y) { // rubber duck
    if (!ready() || !sfxOn() || !allow('squeak', 1.5)) return;
    const p = place(x, y), t = now(), o = out(Math.max(0.3, p.vol) * 0.6, p.pan);
    osc('square', 1400, t, 0.18, o, { to: 1900, vol: 0.25 }); osc('sine', 2800, t, 0.12, o, { to: 3400, vol: 0.15 });
  },
  hiyah(x, y) { // ninja throws a shuriken
    if (!allow('hiyah', 3)) return;
    sfx.voice([[300, 2200, 0.05], [800, 1300, 0.14]], [520, 380], x, y, { vol: 0.75, rasp: 0.25 });
  },
  yeehaw(x, y) { // cowboy lights and throws dynamite
    if (!allow('yeehaw', 2)) return;
    sfx.voice([[300, 2300, 0.12], [800, 1200, 0.08], [600, 1000, 0.16]], [260, 420, 360], x, y, { vol: 0.75, rasp: 0.2 });
  },
  buzz(x, y) { // a giant bee flies in
    if (!ready() || !sfxOn() || !allow('buzz', 1)) return;
    const t = now(), o = out(0.4);
    osc('sawtooth', 160, t, 1.6, o, { to: 190, vol: 0.18, a: 0.2 }); osc('sawtooth', 163, t, 1.6, o, { to: 186, vol: 0.12, a: 0.2 });
  },
  whistle(x, y) { // something heavy falling: a descending whistle
    if (!ready() || !sfxOn() || !allow('whistle', 2)) return;
    osc('sine', 1800, now(), 1.1, out(0.35), { to: 500, vol: 0.4, a: 0.05 });
  },
  clang(x, y) { // anvil lands
    if (!ready() || !sfxOn() || !allow('clang', 4)) return;
    const p = place(x, y), t = now(), o = out(Math.max(0.4, p.vol), p.pan);
    for (const f of [520, 1310, 2090]) osc('triangle', f, t, 0.9, o, { vol: 0.35 });
    noise(t, 0.08, o, { type: 'highpass', freq: 3000, vol: 0.8, a: 0.001 });
  },
  splat(x, y) { // honey bomb lands
    if (!ready() || !sfxOn() || !allow('splat', 4)) return;
    const p = place(x, y), t = now(), o = out(Math.max(0.3, p.vol), p.pan);
    noise(t, 0.25, o, { type: 'lowpass', freq: 900, to: 200, vol: 0.9 }); osc('sine', 220, t, 0.2, o, { to: 90, vol: 0.4 });
  },
  firework() { // a firework bursting: a bang and a crackle
    if (!ready() || !sfxOn() || !allow('firework', 4)) return;
    const t = now(), o = out(0.55, (Math.random() - 0.5) * 0.8);
    noise(t, 0.35, o, { type: 'lowpass', freq: 1800, to: 200, vol: 1, a: 0.002 }); osc('sine', 90, t, 0.3, o, { to: 40, vol: 0.6 });
    for (let i = 0; i < 6; i++) noise(t + 0.15 + Math.random() * 0.5, 0.04, o, { type: 'highpass', freq: 4000, vol: 0.35, a: 0.001 });
  },
  // ---- active blocks ----
  lumber(x, y) { // a big wooden THWUMP, then a clatter of planks
    if (!ready() || !sfxOn() || !allow('lumber', 3)) return;
    const t = now(), o = out(0.85);
    osc('sine', 140, t, 0.3, o, { to: 50, vol: 1 }); noise(t, 0.25, o, { type: 'lowpass', freq: 900, to: 200, vol: 0.9, a: 0.002 });
    for (let i = 0; i < 8; i++) noise(t + 0.08 + i * 0.045 + Math.random() * 0.03, 0.05, o, { freq: 1200 + Math.random() * 900, q: 3, vol: 0.35, a: 0.002 });
  },
  cannon(x, y) { // BOOM
    if (!ready() || !sfxOn() || !allow('cannon', 4)) return;
    const p = place(x, y), t = now(), o = out(Math.max(0.5, p.vol), p.pan);
    noise(t, 0.5, o, { type: 'lowpass', freq: 3000, to: 150, vol: 1.3, a: 0.001 });
    osc('sine', 120, t, 0.45, o, { to: 35, vol: 1.1 });
  },
  boom(x, y) { // cannonball lands
    if (!ready() || !sfxOn() || !allow('cboom', 6)) return;
    const p = place(x, y); if (p.vol <= 0.02) return;
    const t = now(), o = out(p.vol * 0.8, p.pan);
    noise(t, 0.5, o, { type: 'lowpass', freq: 2000, to: 100, vol: 1 }); osc('sine', 80, t, 0.4, o, { to: 30, vol: 0.8 });
  },
  boost(x, y) { // whoosh with a roaring flame
    if (!ready() || !sfxOn() || !allow('boost', 3)) return;
    const t = now(), o = out(0.8);
    noise(t, 0.9, o, { freq: 400, q: 0.8, to: 2400, vol: 1.1, a: 0.05 }); osc('sawtooth', 90, t, 0.7, o, { to: 220, vol: 0.15 });
  },
  bubble(x, y) { // shimmering shield up
    if (!ready() || !sfxOn() || !allow('bubble', 2)) return;
    const t = now(), o = out(0.5);
    [660, 880, 1100, 1320].forEach((f, i) => osc('sine', f, t + i * 0.04, 0.9, o, { vol: 0.25, to: f * 1.5 }));
  },
  spring(x, y) { // boing
    if (!ready() || !sfxOn() || !allow('spring', 3)) return;
    const t = now(), o = out(0.7);
    osc('triangle', 180, t, 0.5, o, { to: 720, vol: 0.6 }); osc('sine', 360, t + 0.05, 0.4, o, { to: 900, vol: 0.25 });
  },
  horn(x, y) { // HOOONK
    if (!ready() || !sfxOn() || !allow('horn', 1)) return;
    const t = now(), o = out(0.9);
    for (const [f, v] of [[110, 0.35], [138, 0.25], [220, 0.12]]) osc('sawtooth', f, t, 1.3, o, { vol: v, a: 0.06 });
    noise(t, 1.2, o, { type: 'lowpass', freq: 500, vol: 0.3, a: 0.06 });
  },
  repair(x, y) { // hammer taps and a happy chime
    if (!ready() || !sfxOn() || !allow('repair', 2)) return;
    const t = now(), o = out(0.6);
    for (let i = 0; i < 3; i++) hitMat('metal', 0.35, t + i * 0.12, o);
    osc('triangle', 784, t + 0.4, 0.3, o, { vol: 0.4 }); osc('triangle', 1047, t + 0.5, 0.4, o, { vol: 0.4 });
  },
  achievement() {
    if (!ready() || !sfxOn()) return;
    const t = now(), o = out(0.3);
    [523, 659, 784, 1047].forEach((f, i) => osc('triangle', f, t + i * 0.08, 0.35, o, { vol: 0.6 }));
  },
  shinyFanfare() { // ✨ a trumpet fanfare for a shiny block: ta-ta-ta-TAAA, then a bright chord
    if (!ready() || !sfxOn()) return;
    const t = now(), o = out(0.5);
    const horn = (f, d, len, v = 0.32) => { // a brassy note: two slightly detuned saws plus a soft octave below
      osc('sawtooth', f, t + d, len, o, { vol: v, a: 0.025, detune: -6 }); osc('sawtooth', f, t + d, len, o, { vol: v * 0.8, a: 0.025, detune: 7 });
      osc('square', f / 2, t + d, len, o, { vol: v * 0.25, a: 0.03 });
    };
    horn(392, 0, 0.13); horn(392, 0.15, 0.13); horn(392, 0.3, 0.13); horn(523, 0.45, 0.9, 0.38);
    horn(659, 0.45, 0.9, 0.2); horn(784, 0.45, 0.9, 0.18);
    [1568, 2093, 2637, 3136].forEach((f, i) => osc('sine', f, t + 0.5 + i * 0.07, 0.4, o, { vol: 0.12 })); // sparkle on top
  },
  stage() { // fanfare when a new stage starts
    if (!ready() || !sfxOn()) return;
    const t = now(), o = out(0.45);
    [[392, 0], [523, 0.12], [659, 0.24], [784, 0.36]].forEach(([f, d]) => { osc('sawtooth', f, t + d, 0.3, o, { vol: 0.4 }); osc('square', f / 2, t + d, 0.3, o, { vol: 0.15 }); });
  },
};
