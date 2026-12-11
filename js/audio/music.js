// Meandering sea shanty, made up as it plays. A short tune (motif) is written for the current
// style, then repeated with small changes over a shanty chord loop, so it wanders but stays catchy.
// Each stage has its own style: scale, tempo, instruments and drum pattern.
import { A, osc, noise, onAudioReady, musicOn } from './sound.js';
import { MEGA_THEMES } from '../game/mega-themes.js';

const SCALES = {
  dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10], mixo: [0, 2, 4, 5, 7, 9, 10], whole: [0, 2, 4, 6, 8, 10], penta: [0, 3, 5, 7, 10], pentamaj: [0, 2, 4, 7, 9],
};

/*
  Styles. root = MIDI note of the key, steps = beats in a bar (6 = shanty 6/8 lilt, 8 = march/4-4),
  prog = chord loop as scale degrees, lead/bass/chord = instruments, drums = pattern per step:
  K kick/stomp, S snare/clap, T tambourine, M tom, . rest. drone = hold root+fifth. echo = send to echo.
*/
const STYLES = {
  dock:     { scale: 'dorian', root: 62, bpm: 92,  steps: 6, prog: [0, 6, 0, 4], lead: 'accordion', bass: 'pluck', chord: 'accordion', drums: 'K.....', busy: 0.55, vol: 0.8 },
  river:    { scale: 'dorian', root: 62, bpm: 104, steps: 6, prog: [0, 6, 0, 4], lead: 'accordion', bass: 'pluck', chord: 'accordion', drums: 'K..S..', busy: 0.65 },
  pirate:   { scale: 'minor',  root: 62, bpm: 116, steps: 6, prog: [0, 6, 5, 4], lead: 'fiddle',    bass: 'pluck', chord: 'accordion', drums: 'K.TS.T', busy: 0.75 },
  candy:    { scale: 'major',  root: 55, bpm: 116, steps: 6, prog: [0, 3, 4, 0], lead: 'musicbox',  bass: 'pluck', chord: 'lute',      drums: 'K..S..', busy: 0.6, vol: 0.55 },
  dragon:   { scale: 'phrygian', root: 50, bpm: 92, steps: 6, prog: [0, 1, 0, 6], lead: 'horn',     bass: 'pluck', chord: 'horn',      drums: 'M..M.S', busy: 0.5, drone: true, vol: 0.65 },
  space:    { scale: 'dorian', root: 62, bpm: 80,  steps: 6, prog: [0, 3, 6, 4], lead: 'glass',     bass: 'pad',   chord: 'pad',       drums: '......', busy: 0.4, echo: true, vol: 1.3 },
  alien:    { scale: 'whole',  root: 60, bpm: 90,  steps: 6, prog: [0, 2, 4, 1], lead: 'theremin',  bass: 'pluck', chord: 'pad',       drums: 'K..T..', busy: 0.5, echo: true },
  prehistoric: { scale: 'penta', root: 57, bpm: 100, steps: 6, prog: [0, 3, 0, 2], lead: 'marimba', bass: 'pluck', chord: 'marimba',   drums: 'M.MK.M', busy: 0.7, vol: 0.65 },
  viking:   { scale: 'minor',  root: 50, bpm: 96,  steps: 6, prog: [0, 5, 6, 0], lead: 'horn',      bass: 'pluck', chord: 'horn',      drums: 'K..K.S', busy: 0.55, drone: true, vol: 0.65 },
  medieval: { scale: 'mixo',   root: 62, bpm: 108, steps: 6, prog: [0, 6, 3, 0], lead: 'recorder',  bass: 'pluck', chord: 'lute',      drums: 'K.TST.', busy: 0.7 },
  football: { scale: 'major',  root: 55, bpm: 120, steps: 8, prog: [0, 3, 4, 3], lead: 'brass',     bass: 'pluck', chord: 'brass',     drums: 'KTSTKKST', busy: 0.6, vol: 0.75 },
  christmas:{ scale: 'major',  root: 55, bpm: 112, steps: 6, prog: [0, 3, 4, 0], lead: 'musicbox',  bass: 'pluck', chord: 'lute',      drums: 'KTTSTT', busy: 0.6, vol: 0.6 },
  villain:  { scale: 'phrygian', root: 50, bpm: 98, steps: 8, prog: [0, 1, 0, 5], lead: 'brass',    bass: 'pluck', chord: 'horn',      drums: 'M..SM.S.', busy: 0.45, drone: true, vol: 0.65 },
  cats:     { scale: 'major',  root: 57, bpm: 128, steps: 6, prog: [0, 4, 5, 3], lead: 'marimba',   bass: 'pluck', chord: 'musicbox',  drums: 'K.TS.T', busy: 0.75, vol: 0.7 },
  waterfall:{ scale: 'dorian', root: 57, bpm: 96,  steps: 6, prog: [0, 3, 0, 6], lead: 'lute',      bass: 'pad',   chord: 'lute',      drums: 'M....M', busy: 0.6, echo: true, vol: 0.8 },
  scifi:    { scale: 'minor',  root: 57, bpm: 124, steps: 8, prog: [0, 5, 3, 6], lead: 'synth',     bass: 'pluck', chord: 'pad',       drums: 'K.SKK.S.', busy: 0.7, echo: true, vol: 0.7 },
  castle:   { scale: 'minor',  root: 50, bpm: 104, steps: 6, prog: [0, 6, 5, 4], lead: 'horn',      bass: 'pluck', chord: 'lute',      drums: 'K.MK.S', busy: 0.6, drone: true, vol: 0.65 },
  otters:   { scale: 'pentamaj', root: 60, bpm: 90, steps: 6, prog: [0, 3, 2, 0], lead: 'marimba',  bass: 'pluck', chord: 'pad',       drums: 'K.....', busy: 0.5, echo: true, vol: 0.7 },
  flowers:  { scale: 'major',  root: 55, bpm: 84,  steps: 6, prog: [0, 3, 4, 3], lead: 'recorder',  bass: 'pad',   chord: 'lute',      drums: '......', busy: 0.45, echo: true, vol: 0.75 },
  pandas:   { scale: 'pentamaj', root: 57, bpm: 96, steps: 6, prog: [0, 2, 3, 0], lead: 'lute',     bass: 'pluck', chord: 'marimba',   drums: 'K..T..', busy: 0.55, vol: 0.7 },
  haunted:  { scale: 'phrygian', root: 50, bpm: 84, steps: 6, prog: [0, 1, 5, 0], lead: 'theremin', bass: 'pad',   chord: 'pad',       drums: 'M....T', busy: 0.4, echo: true, drone: true, vol: 0.75 },
  volcano:  { scale: 'phrygian', root: 48, bpm: 112, steps: 8, prog: [0, 1, 0, 6], lead: 'horn',    bass: 'pluck', chord: 'horn',      drums: 'M.MS.MS.', busy: 0.6, drone: true, vol: 0.65 },
  arctic:   { scale: 'major',  root: 60, bpm: 100, steps: 6, prog: [0, 4, 5, 3], lead: 'glass',     bass: 'pluck', chord: 'musicbox',  drums: 'K..T..', busy: 0.55, echo: true, vol: 0.6 },
  jungle:   { scale: 'penta',  root: 57, bpm: 124, steps: 8, prog: [0, 3, 0, 4], lead: 'marimba',   bass: 'pluck', chord: 'marimba',   drums: 'KTMTKTMT', busy: 0.75, vol: 0.65 },
  desert:   { scale: 'phrygian', root: 52, bpm: 100, steps: 6, prog: [0, 1, 3, 1], lead: 'recorder', bass: 'pluck', chord: 'lute',      drums: 'M.TM.T', busy: 0.6, drone: true, vol: 0.7 },
  sewer:    { scale: 'minor',  root: 48, bpm: 108, steps: 8, prog: [0, 5, 6, 4], lead: 'brass',     bass: 'pluck', chord: 'pad',       drums: 'K..SK.S.', busy: 0.5, echo: true, vol: 0.7 },
  neon:     { scale: 'minor',  root: 57, bpm: 132, steps: 8, prog: [0, 5, 3, 4], lead: 'synth',     bass: 'pluck', chord: 'pad',       drums: 'KSKSKSKS', busy: 0.75, echo: true, vol: 0.65 },
  reef:     { scale: 'mixo',   root: 55, bpm: 110, steps: 6, prog: [0, 6, 3, 0], lead: 'marimba',   bass: 'pluck', chord: 'lute',      drums: 'K.TS.T', busy: 0.65, vol: 0.7 },
  ducks:    { scale: 'pentamaj', root: 62, bpm: 104, steps: 6, prog: [0, 3, 4, 0], lead: 'musicbox', bass: 'pluck', chord: 'marimba',  drums: 'K..T..', busy: 0.55, vol: 0.6 },
  storm:    { scale: 'minor',  root: 50, bpm: 120, steps: 6, prog: [0, 6, 5, 4], lead: 'fiddle',    bass: 'pluck', chord: 'accordion', drums: 'K.TS.T', busy: 0.8, drone: true, vol: 0.7 },
  kraken:   { scale: 'minor',  root: 45, bpm: 96,  steps: 6, prog: [0, 5, 6, 4], lead: 'horn',      bass: 'pad',   chord: 'pad',       drums: 'M..T..', busy: 0.45, echo: true, drone: true, vol: 0.75 },
  ninja:    { scale: 'penta',  root: 57, bpm: 116, steps: 8, prog: [0, 3, 0, 4], lead: 'recorder',  bass: 'pluck', chord: 'lute',      drums: 'M..TM.T.', busy: 0.6, echo: true, vol: 0.65 },
  toybox:   { scale: 'major',  root: 64, bpm: 128, steps: 6, prog: [0, 4, 5, 3], lead: 'musicbox',  bass: 'pluck', chord: 'marimba',   drums: 'K.TS.T', busy: 0.75, vol: 0.55 },
  mushroom: { scale: 'dorian', root: 52, bpm: 100, steps: 6, prog: [0, 3, 1, 4], lead: 'theremin',  bass: 'pluck', chord: 'pad',       drums: 'K..T..', busy: 0.5, echo: true, vol: 0.7 },
  cave:     { scale: 'minor',  root: 50, bpm: 88,  steps: 6, prog: [0, 6, 3, 4], lead: 'glass',     bass: 'pad',   chord: 'pad',       drums: 'M.....', busy: 0.4, echo: true, drone: true, vol: 0.7 },
  honey:    { scale: 'major',  root: 60, bpm: 112, steps: 6, prog: [0, 3, 4, 0], lead: 'accordion', bass: 'pluck', chord: 'lute',      drums: 'K.TK.T', busy: 0.65, vol: 0.6 },
  clockwork:{ scale: 'minor',  root: 52, bpm: 120, steps: 8, prog: [0, 3, 4, 0], lead: 'musicbox',  bass: 'pluck', chord: 'marimba',   drums: 'TTTTTTTT', busy: 0.7, vol: 0.6 },
  goldrush: { scale: 'major',  root: 55, bpm: 132, steps: 6, prog: [0, 3, 4, 0], lead: 'fiddle',    bass: 'pluck', chord: 'lute',      drums: 'K.TK.T', busy: 0.8, vol: 0.65 },
  nile:     { scale: 'phrygian', root: 53, bpm: 108, steps: 8, prog: [0, 1, 0, 6], lead: 'recorder', bass: 'pluck', chord: 'lute',     drums: 'M.TM.TS.', busy: 0.65, drone: true, vol: 0.7 },
  digital:  { scale: 'minor',  root: 52, bpm: 140, steps: 8, prog: [0, 6, 5, 4], lead: 'synth',     bass: 'pluck', chord: 'pad',       drums: 'KSKSKSKS', busy: 0.8, echo: true, vol: 0.6 },
  // treasure stages share a bright, triumphant tune
  incagold: { scale: 'mixo',  root: 60, bpm: 120, steps: 6, prog: [0, 6, 3, 4], lead: 'horn',      bass: 'pluck', chord: 'lute',      drums: 'K.TS.T', busy: 0.75, echo: true, vol: 0.6 },
  modern:   { scale: 'minor',  root: 57, bpm: 118, steps: 8, prog: [0, 5, 3, 4], lead: 'brass',     bass: 'pluck', chord: 'brass',     drums: 'K.S.KSS.', busy: 0.6 },
};

const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- instruments ---------- */
function out(vol, echo) {
  const g = A.ctx.createGain(); g.gain.value = vol; g.connect(A.music);
  if (echo) { const e = A.ctx.createGain(); e.gain.value = 0.5; g.connect(e); e.connect(A.verb); }
  return g;
}
const INST = {
  accordion(f, t, d, v, e) { // reedy: two detuned saws + square below, through a soft filter with a little wobble
    const o = out(v * 0.16, e), lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; lp.connect(o);
    for (const [ty, m, dt] of [['sawtooth', 1, -7], ['sawtooth', 1, 7], ['square', 0.5, 0]]) osc(ty, f * m, t, d, lp, { vol: 0.6, a: 0.03, detune: dt });
  },
  fiddle(f, t, d, v, e) {
    const o = out(v * 0.15, e), bp = A.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.7; bp.connect(o);
    const s = osc('sawtooth', f, t, d, bp, { vol: 1, a: 0.04 });
    const l = A.ctx.createOscillator(), lg = A.ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d + 0.1);
  },
  musicbox(f, t, d, v, e) { const o = out(v * 0.2, true); osc('sine', f, t, 0.6, o, { vol: 0.8 }); osc('triangle', f * 2, t, 0.15, o, { vol: 0.12 }); },
  glass(f, t, d, v) { const o = out(v * 0.16, true); osc('sine', f * 2, t, 1.4, o, { vol: 0.7, a: 0.02 }); osc('sine', f * 3.01, t, 0.8, o, { vol: 0.2 }); },
  theremin(f, t, d, v) {
    const o = out(v * 0.18, true), s = osc('sine', f * 2, t, d * 1.3, o, { vol: 1, a: 0.08 });
    const l = A.ctx.createOscillator(), lg = A.ctx.createGain(); l.frequency.value = 6.5; lg.gain.value = f * 0.04; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d * 1.3 + 0.1);
  },
  marimba(f, t, d, v) { const o = out(v * 0.3); osc('sine', f, t, 0.5, o, { vol: 1 }); osc('sine', f * 4, t, 0.08, o, { vol: 0.3 }); },
  horn(f, t, d, v, e) {
    const o = out(v * 0.15, e), lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(o);
    osc('sawtooth', f, t, d * 1.1, lp, { vol: 1, a: 0.09 }); osc('sawtooth', f, t, d * 1.1, lp, { vol: 0.6, a: 0.09, detune: 9 });
  },
  recorder(f, t, d, v) { const o = out(v * 0.2); osc('triangle', f * 2, t, d, o, { vol: 1, a: 0.04 }); noise(t, 0.05, o, { freq: f * 4, q: 3, vol: 0.15 }); },
  lute(f, t, d, v) { const o = out(v * 0.2), lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.connect(o); osc('triangle', f, t, 0.5, lp, { vol: 1 }); osc('sawtooth', f, t, 0.15, lp, { vol: 0.25 }); },
  brass(f, t, d, v, e) {
    const o = out(v * 0.14, e), lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(600, t); lp.frequency.linearRampToValueAtTime(2200, t + 0.06); lp.connect(o);
    osc('sawtooth', f, t, d, lp, { vol: 1, a: 0.02 }); osc('square', f, t, d, lp, { vol: 0.35, a: 0.02 });
  },
  synth(f, t, d, v, e) { // bright square-wave lead for the robots
    const o = out(v * 0.1, e), lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(800, t + d); lp.connect(o);
    osc('square', f, t, d, lp, { vol: 1, a: 0.01 }); osc('square', f * 1.005, t, d, lp, { vol: 0.6, a: 0.01 });
  },
  pad(f, t, d, v) { const o = out(v * 0.1, true); osc('sine', f, t, d * 1.5, o, { vol: 1, a: 0.3 }); osc('sine', f * 1.003, t, d * 1.5, o, { vol: 0.8, a: 0.3 }); },
  pluck(f, t, d, v) { const o = out(v * 0.32), lp = A.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(o); osc('triangle', f, t, 0.4, lp, { vol: 1 }); osc('sawtooth', f, t, 0.12, lp, { vol: 0.3 }); },
};
const DRUM = {
  K(t, v) { const o = out(v * 0.6); osc('sine', 130, t, 0.22, o, { to: 45, vol: 1 }); noise(t, 0.06, o, { type: 'lowpass', freq: 400, vol: 0.5 }); },
  S(t, v) { const o = out(v * 0.25); noise(t, 0.12, o, { freq: 1700, q: 0.8, vol: 1 }); osc('triangle', 190, t, 0.06, o, { vol: 0.4 }); },
  T(t, v) { const o = out(v * 0.12); noise(t, 0.07, o, { type: 'highpass', freq: 6000, vol: 1 }); },
  M(t, v) { const o = out(v * 0.5); osc('sine', 110, t, 0.35, o, { to: 70, vol: 1 }); },
};

/* ---------- the composer ---------- */
const M = { style: null, want: 'dock', step: 0, bar: 0, next: 0, motif: null, timer: null, deg: 0 };

// A two-bar tune: per step, either a rest or a scale-step offset from the chord root
function writeMotif(st) {
  const n = st.steps * 2, out = [];
  let d = 0;
  for (let i = 0; i < n; i++) {
    const strong = i % (st.steps / 2) === 0;
    if (!strong && Math.random() > st.busy) { out.push(null); continue; }
    d += pick(strong ? [0, 2, -2, 4] : [1, -1, 1, -1, 2, -2, 0]);
    d = Math.max(-2, Math.min(7, d));
    out.push(strong && Math.random() < 0.5 ? Math.round(d / 2) * 2 : d);
  }
  out[0] = out[0] ?? 0;
  return out;
}
// Small changes each time it repeats (meandering)
const vary = m => m.map(x => (x !== null && Math.random() < 0.25 ? x + pick([-1, 1, 2, -2]) : x));

function noteOf(st, deg, octave = 0) {
  const sc = SCALES[st.scale], n = sc.length, k = ((deg % n) + n) % n;
  return st.root + (st.up || 0) + sc[k] + 12 * (Math.floor(deg / n) + octave);
}

function playStep(t) {
  const st = M.style, beat = 60 / st.bpm / (st.steps === 6 ? 3 : 2); // seconds per step (6/8: eighth notes)
  const sIn = M.step % st.steps, barIn = M.bar % 4, chord = st.prog[barIn];
  const v = st.vol || 1, e = st.echo;
  // a new phrase every 4 bars: maybe a fresh tune, otherwise a variation
  if (sIn === 0 && barIn === 0) { M.phrase = (M.phrase || 0) + 1; M.motif = !M.motif || M.phrase % 4 === 0 ? writeMotif(st) : vary(M.motif); }
  // melody
  const mi = (M.bar % 2) * st.steps + sIn, md = M.motif[mi];
  if (md !== null && md !== undefined) {
    let len = 1; while (mi + len < M.motif.length && M.motif[mi + len] === null && len < 3) len++;
    const endOfPhrase = barIn === 3 && sIn >= st.steps - 2;
    INST[st.lead](midi(noteOf(st, chord + (endOfPhrase ? 0 : md), 1)), t, beat * len * 0.95, v, e);
  }
  // bass: root on the downbeat, fifth half way (oom-pah)
  if (sIn === 0) INST[st.bass](midi(noteOf(st, chord, -1)), t, beat * 2.5, v, e);
  if (sIn === st.steps / 2) INST[st.bass](midi(noteOf(st, chord + (SCALES[st.scale].length > 5 ? 4 : 3), -1)), t, beat * 2, v * 0.8, e);
  // chord stabs on the off-beats (accordion "pah")
  if (sIn === st.steps / 2 - 1 || sIn === st.steps - 1) for (const k of [0, 2, 4]) INST[st.chord](midi(noteOf(st, chord + k)), t, beat * 0.8, v * 0.45, e);
  // drone
  if (st.drone && sIn === 0 && barIn % 2 === 0) { INST.pad(midi(noteOf(st, 0, -1)), t, beat * st.steps * 2, v * 1.4); INST.pad(midi(noteOf(st, 4, -1)), t, beat * st.steps * 2, v); }
  // drums
  const dk = st.drums[sIn];
  if (DRUM[dk]) DRUM[dk](t, v);
  // advance
  M.next += beat; M.step++;
  if (M.step % st.steps === 0) {
    M.bar++;
    // switch style at the end of a bar
    if (M.want !== M.cur) { M.cur = M.want; M.style = STYLES[M.cur] || STYLES.river; M.bar = 0; M.step = 0; M.motif = writeMotif(M.style); M.phrase = 0; }
  }
}

function tick() {
  if (!A.ctx || A.ctx.state !== 'running' || !musicOn()) return; // music off: nothing to generate
  if (!M.style) { M.cur = M.want; M.style = STYLES[M.cur] || STYLES.river; M.next = A.ctx.currentTime + 0.1; }
  if (M.next < A.ctx.currentTime - 0.5) M.next = A.ctx.currentTime + 0.05; // after a pause, don't rush to catch up
  while (M.next < A.ctx.currentTime + 0.2) playStep(M.next);
}

// Pick the style for a stage theme ('dock' on the build screen)
for (const t of ['treasury', 'goldotters', 'goldcats', 'diamonds']) STYLES[t] = STYLES.incagold;
export function setMusicStyle(theme) { const alt = MEGA_THEMES[theme]?.rockStyle; M.want = STYLES[theme] ? theme : STYLES[alt] ? alt : alt === 'castlewall' ? 'castle' : 'river'; }

onAudioReady(() => { if (!M.timer) M.timer = setInterval(tick, 40); });

// For testing: write `sec` seconds of a style ahead of time (used with an offline audio context)
export function __renderAhead(theme, sec) {
  M.want = M.cur = theme; M.style = STYLES[theme]; M.next = 0.05; M.step = 0; M.bar = 0; M.motif = null; M.phrase = 0;
  while (M.next < sec) playStep(M.next);
}
