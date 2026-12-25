// The supervillains of the lair stages (all original characters). No imports, so any module can load it.
//   shot     their signature attack: 'missile' (homing, like Doom Lagoon) or a lob kind that arcs onto your outer blocks
//            (follows the projectile rule: full damage to outer blocks in the blast, 25% splash, Warded plates stop splash)
//   dmg/rad  damage and blast radius of a lob;   every  seconds between shots
//   c1/c2/c3 their colours (cape, suit, trim); say = the edge of their speech bubble.    What they look like: villain34.js. What they say: villain-lines.js
export const SUPERVILLAINS = {
  magnet:  { name: 'Baron Von Magnet',   shot: 'magnet',   dmg: 34, rad: 34, every: 2.7, c1: '#c8242c', c2: '#5a6068', c3: '#e8eef4', say: '#d02a32' },
  frost:   { name: 'Doctor Frostbyte',   shot: 'ice',      dmg: 32, rad: 36, every: 2.6, c1: '#2a6ab8', c2: '#bfe8ff', c3: '#ffffff', say: '#3aa0e8' },
  venom:   { name: 'Madame Venom',       shot: 'acid',     dmg: 30, rad: 34, every: 2.6, c1: '#5a2a7a', c2: '#3a8a2a', c3: '#aaff3a', say: '#6ac81a' },
  cinder:  { name: 'Captain Cinder',     shot: 'lava',     dmg: 34, rad: 36, every: 2.8, c1: '#2a1a18', c2: '#4a2a22', c3: '#ff7a1a', say: '#ff7a1a' },
  gearbolt:{ name: 'Professor Gearbolt', shot: 'bolt',     dmg: 34, rad: 34, every: 2.7, c1: '#f2f2ea', c2: '#3a4a5a', c3: '#5affff', say: '#18b0c0' },
  confetti:{ name: 'Count Confetti',     shot: 'present',  dmg: 32, rad: 38, every: 2.6, c1: '#ff3d8a', c2: '#ffd23a', c3: '#3ac8ff', say: '#ff3d8a' },
  octavia: { name: 'Queen Octavia',      shot: 'tentacle', dmg: 34, rad: 36, every: 2.9, c1: '#7a2a8a', c2: '#c85ab8', c3: '#ffd23a', say: '#c84a9a' },
  bullion: { name: 'Baron Bullion',      shot: 'coin',     dmg: 32, rad: 34, every: 2.6, c1: '#2a2a2e', c2: '#d4a52a', c3: '#fff2a0', say: '#e0a01a' },
  shade:   { name: 'The Shade',          shot: 'missile',  every: 2.6, c1: '#14101e', c2: '#2a2238', c3: '#b48cff', say: '#8a5af0' },
  filament:{ name: 'Maestro Filament',   shot: 'print',    dmg: 34, rad: 38, every: 2.7, c1: '#7a4ab0', c2: '#f4efe6', c3: '#ff8a2a', say: '#ff7a1a' },
  sweet:   { name: 'Doctor Sweettooth',  shot: 'gumdrop',  dmg: 32, rad: 36, every: 2.6, c1: '#ff7ab8', c2: '#ffffff', c3: '#e8323c', say: '#ff5a9a' },
};
export const SV_SHOTS = new Set(['magnet', 'ice', 'coin', 'print']); // lob kinds drawn by villain-art.js
