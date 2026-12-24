// The music: ten shanties (songs.js) played by a band of recorded instruments (samples.js). Every stage has the songs that
// suit it (songsFor), and they take turns. Each time round a tune, more of the crew joins in.
import { A, osc, onAudioReady, musicOn } from './sound.js';
import { note, drum, loaded } from './samples.js';
import { SONGS, GROOVES, chordOf, songsFor } from './songs.js';
import { THEMES } from '../config.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const M = { want: null, theme: '', song: '', step: 0, bar: 0, next: 0, timer: null };
const fit = (pc, low) => low + ((pc - low) % 12 + 12) % 12; // the note of this name at or just above `low`
// If the recordings can't be loaded (first visit, no connection), a plain squeezebox plays the tune instead
function plain(m, t, d, v) {
  const o = A.ctx.createGain(), lp = A.ctx.createBiquadFilter(); o.gain.value = v * 0.13; lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(o); o.connect(A.music);
  for (const dt of [-7, 7]) osc('sawtooth', 440 * Math.pow(2, (m - 69) / 12), t, d * 0.9, lp, { vol: 0.6, a: 0.03, detune: dt });
}
// One melody note on one instrument. Fast fiddle notes are short bow strokes; long ones get a stroke, then a held note.
function lead(who, m, t, d, v) {
  if (!loaded.music) return plain(m, t, d, v);
  if (who === 'fiddle' || who === 'fiddle8') {
    if (who === 'fiddle8') m += 12;
    note('fiddle', m, t, Math.max(d, 0.16), v * 1.6, { pan: 0.18, wet: 0.16, release: 0.1 });
    if (d > 0.2) note('violin', m, t + 0.015, d * 0.92, v * 0.95, { pan: 0.18, wet: 0.22, skip: 0.09, attack: 0.03, release: 0.1 });
  } else if (who === 'harmonica') { note('harmonica', m, t, d * 0.9, v * 0.8, { pan: -0.15, wet: 0.15, skip: 0.05, attack: 0.01, release: 0.07 }); note('harmonica', m - 12, t, d * 0.9, v * 0.4, { pan: -0.2, wet: 0.1, skip: 0.05, attack: 0.01, release: 0.07 }); }
  else if (who === 'horn') { note('horn', m - 12, t, d * 0.95, v * 1, { pan: -0.1, wet: 0.35, skip: 0.05, attack: 0.015 }); if (d > 0.25) note('trumpet', m, t, d * 0.9, v * 0.25, { pan: 0.05, wet: 0.3 }); }
  else if (who === 'warhorn') { for (const [o, k] of [[-12, 1], [-24, 0.7]]) note('horn', m + o, t, d * 0.97, v * k, { pan: o < -12 ? 0.15 : -0.15, wet: 0.45, skip: 0.04, attack: 0.012, release: 0.3 }); note('trumpet', m, t, d * 0.9, v * 0.32, { wet: 0.35 }); }
  else if (who === 'cello') note('cello', m - 12, t, d * 0.95, v * 0.7, { pan: 0.15, wet: 0.3, skip: 0.08, attack: 0.02, release: 0.2 });
  else if (who === 'ocarina') note('ocarina', m, t, d * 0.95, v * 0.62, { pan: -0.1, wet: 0.6, skip: 0.04, attack: 0.03, release: 0.3 });
  else if (who === 'harp') note('harp', m, t, Math.max(d, 0.5) * 1.8, v * 0.9, { pan: 0.25, wet: 0.35, release: 0.6 });
  else if (who === 'glock') note('glock', m + 12, t, 0.9, v * 0.2, { pan: 0.3, wet: 0.3, release: 0.5 });
  else if (who === 'chime') { if (d > 0.3) note('chime', m + 12, t, 1.4, v * 0.32, { pan: -0.3, wet: 0.6, release: 0.8 }); }
  else if (who === 'recorder') note('recorder', m, t, d * 0.85, v * 0.5, { pan: -0.2, wet: 0.25, skip: 0.04, attack: 0.01, release: 0.08 });
}
const lvl = c => (c >= '1' && c <= '9' ? +c / 9 : 0);
function playSong(t, song, v) {
  const n = song.steps, sIn = M.step % n, step = 60 / song.bpm / (n === 6 ? 3 : GROOVES[song.band.groove].sub || 2), G = GROOVES[song.band.groove];
  const len = song.parts[0].notes.length, reps = 2, whole = len * reps * song.parts.length, bar = M.bar % whole, time = Math.floor(M.bar / whole); // each part twice, then round again
  const part = song.parts[Math.floor(bar / (len * reps))], pBar = bar % len, half = Math.floor(bar / len); // half: how far through (0-3)
  const pass = time % 3, who = pass === 2 && half === 0 ? 'drums' : song.band.order[Math.min(3, half + (pass ? 1 : 0))], full = who === 'all'; // the third time round starts with just drums and fiddle
  const C = chordOf(part.chords[pBar]), hum = () => t + Math.random() * 0.008, big = full ? 1.12 : who === 'drums' ? 1.05 : 1;
  for (const [at, L, m] of part.notes[pBar]) if (at === sIn) {
    const acc = sIn === 0 ? 1.12 : sIn === n / 2 ? 1.02 : 0.88, d = L * step, players = who === 'drums' ? [song.band.solo || 'fiddle'] : full ? song.band.all || ['fiddle', 'harmonica', ...(song.band.order.join().includes('horn') ? ['horn'] : ['recorder'])] : who.split('+');
    for (const p of players) lead(p, m, hum(), d, v * acc * (players.length > 1 ? 0.85 : 1));
    if (full && L > 1) { const h = [C.root, C.third, C.fifth].map(p => fit(p, m - 9)).filter(x => x < m - 2).pop(); if (h && song.band.groove !== 'lilt') lead('fiddle', h, hum() + 0.006, d, v * 0.5); } // a second fiddle in harmony
  }
  if (who !== 'drums') {
    const b = G.bass[sIn]; if (b !== '.' && b) note('bass', fit(b === '1' ? C.root : C.fifth - 12, b === '1' ? 33 : 31), hum(), step * 2.2, v * 0.85, { wet: 0.05, release: 0.12 });
    const s = lvl(G.strum?.[sIn] || '.'); if (s) [C.root, C.third, C.fifth, C.root + 12].forEach((p, i) => note('strum', fit(p, 55) + (i === 3 ? 12 : 0), hum() + i * 0.009, step * 2, v * s * 0.62, { pan: -0.3, wet: 0.1, release: 0.12 }));
    if (s && half > 0) [C.root, C.fifth].forEach(p => note('harmonica', fit(p, 64), hum(), step * 0.7, v * s * 0.16, { pan: 0.35, wet: 0.1, skip: 0.05, release: 0.05 })); // squeezebox chords on the off-beat
    const c = lvl(G.chug?.[sIn] || '.'); if (c) for (const p of [C.root, C.fifth]) note('chug', fit(p, 38), hum(), step, v * c * 0.6, { pan: 0.12, wet: 0.2, release: 0.08 });
  }
  if (song.band.drone && sIn === 0 && pBar % 2 === 0) { const r = chordOf(song.band.drone).root; for (const [p, k] of [[r, 1], [r + 7, 0.6]]) note('strings', fit(p, 50), hum(), step * n * 2, v * 0.3 * k, { attack: 0.15, release: 0.5, wet: 0.4, pan: p === r ? -0.25 : 0.25 }); note('cello', fit(r, 36), hum(), step * n * 2, v * 0.42, { attack: 0.1, release: 0.4, wet: 0.3 }); } // one long note underneath
  const ar = G.arp?.[sIn]; if (ar && ar !== '.') note('harp', fit(ar === '3' ? C.third : ar === '5' ? C.fifth : C.root, ar === '1' ? 43 : ar === '8' ? 60 : 50), hum(), step * 3, v * (who === 'drums' ? 0.3 : 0.5), { pan: 0.2, wet: 0.35, release: 0.7 }); // rippling harp chords
  if (lvl(G.bell?.[sIn] || '.') && pBar % 4 === 0) note('chime', fit(C.root, 72), hum(), 1.8, v * 0.35, { pan: -0.35, wet: 0.7, release: 1 });
  if (G.timp && lvl(G.timp[sIn]) && pBar % 2 === 0) drum('tom', hum(), v * 0.75, { rate: 0.8, wet: 0.35, pan: -0.15 }); // war drum
  if (G.big && (sIn === 0 || sIn === 4)) drum('frame', hum(), v * 0.8, { rate: 0.7, wet: 0.35, pan: 0.15 });
  for (const [k, vol, pan] of [['stomp', 0.55, 0], ['claps', 0.5, 0.1], ['bodh', 0.6, -0.12], ['bodhm', 0.42, -0.12], ['tamb', 0.3, 0.3], ['spoon', 0.22, 0.35], ['darb', 0.55, -0.1], ['conga', 0.35, 0.2], ['shaker', 0.18, 0.3]]) { const x = lvl(G[k]?.[sIn] || '.'); if (x && (k !== 'claps' || half > 0 || pass)) drum(k, hum(), v * vol * x * big, { pan, wet: k === 'stomp' ? 0.15 : 0.12 }); }
  if (pBar === len - 1 && sIn >= n / 2 && !G.arp) drum(G.darb ? 'darb' : sIn % 2 ? 'bodhm' : 'bodh', hum(), v * 0.5, { pan: -0.1 }); // a roll into the next part
  return step;
}
// The next song for where you are: one that suits the stage, and not the one you just heard (unless it's the only one)
function nextSong() { const L = songsFor(M.want, THEMES[M.want]).filter(k => SONGS[k]), other = L.filter(k => k !== M.song); M.song = pick(other.length ? other : L); M.cur = M.want; M.bar = 0; M.step = 0; }
function playStep(t) {
  const song = SONGS[M.song], b = playSong(t, song, song.band.vol || 1); M.next += b; M.step++;
  if (M.step % song.steps === 0) { M.bar++; if (M.want !== M.cur) nextSong(); } // a new stage's song comes in at the end of a bar
}
const START = { wait: 0 };
function tick() {
  if (!A.ctx || A.ctx.state !== 'running' || !musicOn() || !M.want) return; // music off: nothing to generate
  if (!loaded.music) { START.wait += 0.04; if (START.wait < 6) return; } // give the band a moment to arrive
  if (!M.song) { nextSong(); M.next = A.ctx.currentTime + 0.1; }
  if (M.next < A.ctx.currentTime - 0.5) M.next = A.ctx.currentTime + 0.05; // after a pause, don't rush to catch up
  while (M.next < A.ctx.currentTime + 0.2) playStep(M.next);
}

// Where the boat is now: a stage's name, or 'dock' on the build screen
export function setMusicStyle(theme) { M.want = theme; }

onAudioReady(() => { if (!M.timer) M.timer = setInterval(tick, 40); });

// For testing: write `sec` seconds of one song ahead of time (used with an offline audio context)
export function __renderAhead(song, sec) { M.song = song; M.want = M.cur = 'river'; M.bar = 0; M.step = 0; M.next = 0.05; while (M.next < sec) playStep(M.next); M.song = ''; }
