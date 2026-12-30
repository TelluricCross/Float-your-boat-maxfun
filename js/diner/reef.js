// 🪸 The coral reef in the Shallows: 10 spots on two ledges. One loose piece turns up a day, somewhere you can dive to. Plant
// it, and it grows on its own, also with the game closed. Full grown, it never dies: it saves up Sand Dollars for you and
// brings in the rare fish of its depth. Only the sums are here; game.js has the diving and the shop, art.js the painting.
// art: how it's painted (art.js PROP). z: the depth its loose pieces are found at. h: hours to grow. pay: Sand Dollars an hour
// eats: the fish it likes. Feeding it FEED of them saves a quarter of the wait, twice at most
const H = 3600e3;
export const CORALS = {
  antler: { n: 'Antler Coral', art: 'branch', c: '#ff6f8e', z: 0, h: 4, pay: 3, eats: 'nib' },
  tickle: { n: 'Tickle Coral', art: 'anem', c: '#ff9a4a', z: 0, h: 4, pay: 3, eats: 'sock' },
  brain: { n: 'Brain Coral', art: 'brain', c: '#c45ae8', z: 1, h: 8, pay: 6, eats: 'zip' },
  fan: { n: 'Fan Coral', art: 'fan', c: '#ffd04a', z: 1, h: 8, pay: 6, eats: 'taco' },
  organ: { n: 'Organ Coral', art: 'tube', c: '#4ad0b8', z: 2, h: 12, pay: 15, eats: 'tea' },
  lamp: { n: 'Lantern Coral', art: 'shroom', c: '#58b8ff', z: 3, h: 18, pay: 30, eats: 'cact' },
  crystal: { n: 'Crystal Coral', art: 'crystal', c: '#ff5ab0', z: 3, h: 24, pay: 34, eats: 'eel' },
  night: { n: 'Midnight Coral', art: 'crystal', c: '#7a6aff', z: 4, h: 24, pay: 50, eats: 'blob' },
  // the Frozen Fjord's
  frost: { n: 'Frost Coral', art: 'branch', c: '#a8e4ff', z: 0, h: 4, pay: 5, eats: 'mitt', area: 'fjord' },
  mint: { n: 'Peppermint Coral', art: 'tube', c: '#ff8aa0', z: 1, h: 8, pay: 12, eats: 'cocoa', area: 'fjord' },
  lace: { n: 'Lace Coral', art: 'fan', c: '#ffffff', z: 2, h: 12, pay: 30, eats: 'scarf', area: 'fjord' },
  aurora: { n: 'Aurora Coral', art: 'shroom', c: '#6affc8', z: 3, h: 18, pay: 65, eats: 'cube', area: 'fjord' },
  // the Ghost Ship Graveyard's
  tomb: { n: 'Tombstone Coral', art: 'brain', c: '#a8b0b8', z: 0, h: 4, pay: 8, eats: 'polly', area: 'ghost' },
  finger: { n: 'Dead Man\'s Fingers', art: 'tube', c: '#b8d890', z: 1, h: 8, pay: 20, eats: 'patch', area: 'ghost' },
  veil: { n: 'Ghost Veil Coral', art: 'fan', c: '#c8ffe4', z: 2, h: 12, pay: 50, eats: 'barr', area: 'ghost' },
  wisp: { n: 'Will-o\'-Wisp Coral', art: 'shroom', c: '#7affb0', z: 3, h: 18, pay: 110, eats: 'pegl', area: 'ghost' },
  soulc: { n: 'Soul Crystal', art: 'crystal', c: '#b08aff', z: 4, h: 24, pay: 200, eats: 'skull', area: 'ghost' },
  // the Volcano Vents'
  chili: { n: 'Chili Coral', art: 'branch', c: '#ff5a3a', z: 0, h: 4, pay: 18, eats: 'nacho', area: 'volcano' },
  match: { n: 'Match Coral', art: 'tube', c: '#ffb03a', z: 1, h: 8, pay: 45, eats: 'grill', area: 'volcano' },
  flamec: { n: 'Flame Fan', art: 'fan', c: '#ff8ac0', z: 2, h: 12, pay: 115, eats: 'pepp', area: 'volcano' },
  toad: { n: 'Hot Tub Toadstool', art: 'shroom', c: '#ffd23a', z: 3, h: 18, pay: 250, eats: 'kett', area: 'volcano' },
  fireop: { n: 'Fire Opal Coral', art: 'crystal', c: '#ff7a2a', z: 4, h: 24, pay: 460, eats: 'coal', area: 'volcano' },
  icicle: { n: 'Icicle Coral', art: 'crystal', c: '#9ad8ff', z: 4, h: 24, pay: 120, eats: 'flake', area: 'fjord' },
};
export const coralsOf = area => Object.keys(CORALS).filter(k => (CORALS[k].area || 'home') === area);
export const SPOTS = 10, OPEN = 3, SPOT_COST = [500, 1500, 4000, 9000, 18000, 30000, 45000], FEED = 3, FEEDS = 2, SAVES_UP = 8; // SAVES_UP: hours of pay it holds
export const spotAt = i => { const k = i % 5, y = 10.35 + [0, .25, .05, .3, .1][k]; return i < 5 ? { x: 1.7 + k * 1.4, y } : { x: 32 - 1.7 - k * 1.4, y }; };
const last = (c, now) => Math.min(now, fullAt(c)); // (a clock set back never grows anything)
export const fullAt = c => c.at + CORALS[c.k].h * H * (1 - c.fed * .25), grown = (c, now = Date.now()) => Math.max(0, Math.min(1, 1 - (fullAt(c) - now) / (CORALS[c.k].h * H * (1 - c.fed * .25)))), isFull = (c, now = Date.now()) => now >= fullAt(c);
// what a full coral has saved up
export const saved = (c, now = Date.now()) => (isFull(c, now) ? Math.floor(Math.max(0, Math.min(SAVES_UP, (now - Math.max(c.got, last(c, now))) / H)) * CORALS[c.k].pay) : 0);
// how much more often a rare fish of depth z turns up: two full corals of that depth count
export const lure = (spots, z, now = Date.now()) => Math.min(2, spots.filter(c => c && CORALS[c.k].z === z && isFull(c, now)).length) * .12;
// what's read back from a save, checked
export function cleanReef(s, area = 'home') {
  const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), int = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo), mine = coralsOf(area), q = { open: OPEN, spots: Array(SPOTS).fill(null), bag: {}, piece: null, day: '' }; if (!plain(s)) return q;
  q.open = int(s.open, OPEN, SPOTS); if (Array.isArray(s.spots)) q.spots = q.spots.map((_, i) => { const c = s.spots[i]; return i < q.open && plain(c) && mine.includes(c.k) ? { k: c.k, at: int(c.at, 0, Date.now()), fed: int(c.fed, 0, FEEDS), got: int(c.got, 0, Date.now()) } : null; });
  if (plain(s.bag)) for (const k of mine) if (has(s.bag, k)) q.bag[k] = int(s.bag[k], 0, 99); if (plain(s.piece) && mine.includes(s.piece.k) && Number.isFinite(s.piece.x) && Number.isFinite(s.piece.y)) q.piece = { k: s.piece.k, x: Math.max(1, Math.min(31, s.piece.x)), y: Math.max(3, Math.min(118, s.piece.y)) }; if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(s.day)) q.day = s.day; return q;
}
