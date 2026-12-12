// The supervillains of the lair stages (all original characters). No imports, so any module can load it.
//   shot     their signature attack: 'missile' (homing, like Doom Lagoon) or a lob kind that arcs onto your outer blocks
//            (follows the projectile rule: full damage to outer blocks in the blast, 25% splash, Warded plates stop splash)
//   dmg/rad  damage and blast radius of a lob;   every  seconds between shots
//   line     what they shout when they fire;      c1/c2/c3  their colours (cape, suit, trim)
export const SUPERVILLAINS = {
  magnet:  { name: 'Baron Von Magnet',   shot: 'magnet',   dmg: 34, rad: 34, every: 2.7, line: 'ATTRACTIVE!',     c1: '#c8242c', c2: '#5a6068', c3: '#e8eef4' },
  frost:   { name: 'Doctor Frostbyte',   shot: 'ice',      dmg: 32, rad: 36, every: 2.6, line: 'CHILL OUT!',      c1: '#2a6ab8', c2: '#bfe8ff', c3: '#ffffff' },
  venom:   { name: 'Madame Venom',       shot: 'acid',     dmg: 30, rad: 34, every: 2.6, line: 'SSSSPLASH!',      c1: '#5a2a7a', c2: '#3a8a2a', c3: '#aaff3a' },
  cinder:  { name: 'Captain Cinder',     shot: 'lava',     dmg: 34, rad: 36, every: 2.8, line: 'FEEL THE HEAT!',  c1: '#2a1a18', c2: '#4a2a22', c3: '#ff7a1a' },
  gearbolt:{ name: 'Professor Gearbolt', shot: 'bolt',     dmg: 34, rad: 34, every: 2.7, line: 'IT\'S ALIVE!',     c1: '#f2f2ea', c2: '#3a4a5a', c3: '#5affff' },
  confetti:{ name: 'Count Confetti',     shot: 'present',  dmg: 32, rad: 38, every: 2.6, line: 'SURPRISE!',       c1: '#ff3d8a', c2: '#ffd23a', c3: '#3ac8ff' },
  octavia: { name: 'Queen Octavia',      shot: 'tentacle', dmg: 34, rad: 36, every: 2.9, line: 'GRAB THEM!',      c1: '#7a2a8a', c2: '#c85ab8', c3: '#ffd23a' },
  bullion: { name: 'Baron Bullion',      shot: 'coin',     dmg: 32, rad: 34, every: 2.6, line: 'PAYDAY!',         c1: '#2a2a2e', c2: '#d4a52a', c3: '#fff2a0' },
  shade:   { name: 'The Shade',          shot: 'missile',  every: 2.6, line: 'IN THE DARK...',  c1: '#14101e', c2: '#2a2238', c3: '#b48cff' },
  sweet:   { name: 'Doctor Sweettooth',  shot: 'gumdrop',  dmg: 32, rad: 36, every: 2.6, line: 'SWEET DREAMS!',   c1: '#ff7ab8', c2: '#ffffff', c3: '#e8323c' },
};
export const SV_SHOTS = new Set(['magnet', 'ice', 'coin']); // lob kinds drawn by villain-art.js
