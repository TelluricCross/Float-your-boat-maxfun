// 🐠 The aquarium and the fish races: what there is and what it's worth. tank.js runs them, tankart.js paints them.
// Only rare, legendary and mythic fish can move in. The tank, its fish and the races are the same in every water.
import { oddOne, ODD_SAY } from './gags.js';
import { babyName } from './babies.js';
import { SHOWS } from './shows.js';
export const RARITY = ['', 'Rare', 'Legendary', 'Mythic'], RAR_C = ['', '#2a8fd8', '#e08a10', '#b03ae0'];
// spots for fish: FREE to begin with, and each one after that costs pearls, up to ROOM. Every bigger tank brings one more
// spot (spotsOf), space for more decorations (decoRoom) and SIZE_HEARTS more hearts. SIZE_COST: the next size, in Sand Dollars
export const FREE = 3, SPOT_PEARLS = [20, 40, 75, 125, 200, 300, 450], ROOM = FREE + SPOT_PEARLS.length, SIZE_HEARTS = 3, SIZE_COST = [900, 5000, 24000, 80000, 220000, 500000], SIZE_NAME = ['Fish Bowl', 'Small Tank', 'Tank', 'Big Tank', 'Huge Tank', 'Sea Hall', 'Ocean Palace'], decoRoom = size => 3 + size, spotsOf = s => s.room + s.size, MOST = ROOM + SIZE_COST.length;
// hearts: what visitors come for. A fish gets more of them as it grows; two of the same kind count half
export const heartsOf = (q, lv) => Math.round(([0, 3, 9, 22][q.rare] + q.z) * (q.baby ? .6 : 1)) + Math.floor(lv / 2), SAVES_UP = 8, MAXLV = 20;
export const DECOR = {
  arch: { n: 'Rock Arch', cost: 300, h: 2, w: 1.5 }, chest: { n: 'Bubbling Chest', cost: 800, h: 2, w: 1 }, helm: { n: 'Old Diving Helmet', cost: 1500, h: 3, w: 1 }, wheel: { n: "Ship's Wheel", cost: 2500, h: 3, w: 1.1 },
  castle: { n: 'Sandcastle', cost: 4500, h: 4, w: 1.5 }, clam: { n: 'Pearl Clam', cost: 8000, h: 4, w: 1.2 }, sign: { n: 'Neon Sign', cost: 13000, h: 5, w: 1.3 }, mini: { n: 'Tiny Diner', cost: 22000, h: 6, w: 1.5 },
  toysub: { n: 'Toy Submarine', cost: 36000, h: 6, w: 1.4 }, mermaid: { n: 'Mermaid Statue', cost: 60000, h: 7, w: 1.1 }, volc: { n: 'Little Volcano', cost: 95000, h: 8, w: 1.6 }, ferris: { n: 'Shell Ferris Wheel', cost: 150000, h: 9, w: 1.6 },
  ufo: { n: 'Crashed UFO', cost: 240000, h: 10, w: 1.6 }, palace: { n: 'Crystal Palace', cost: 420000, h: 12, w: 1.8 },
  cup0: { n: 'Puddle Cup', win: 0, h: 3, w: .8 }, cup1: { n: 'Harbor Cup', win: 1, h: 4, w: .8 }, cup2: { n: 'Reef Cup', win: 2, h: 5, w: .8 }, cup3: { n: 'Deep Cup', win: 3, h: 6, w: .8 }, cup4: { n: 'Ocean Cup', win: 4, h: 8, w: .8 }, cup5: { n: 'Legend Cup', win: 5, h: 12, w: .9 },
};
import { THEMES } from './themes.js';
export const BACKS = { lagoon: { n: 'Blue Lagoon', cost: 0, h: 0 }, sunset: { n: 'Sunset', cost: 1200, h: 2 }, kelp: { n: 'Kelp Forest', cost: 6000, h: 3 }, candy: { n: 'Candy Land', cost: 18000, h: 4 }, city: { n: 'Sunken City', cost: 50000, h: 5 }, night: { n: 'Starry Night', cost: 120000, h: 7 }, cove: { n: 'Pirate Cove', tank: 1, h: 4 }, moon: { n: 'Moon Base', tank: 2, h: 6 }, ...THEMES };
/* ---------- racing ---------- */
// need: points to win the cup (3 for a win, 2 for second, 1 for third). power: how good the others are
export const LEAGUES = [{ n: 'Puddle League', need: 9, power: 0 }, { n: 'Harbor League', need: 14, power: 3 }, { n: 'Reef League', need: 18, power: 6 }, { n: 'Deep League', need: 24, power: 9 }, { n: 'Ocean League', need: 30, power: 12.5 }, { n: 'Legend League', need: 40, power: 16 }];
export const RACES_A_DAY = 6, FISH_RACES = 3, POINTS = [3, 2, 1, 0], RACE_PEARLS = [[2, 1], [3, 1], [3, 1], [4, 2], [4, 2], [5, 2]], CUP_PEARLS = [10, 20, 30, 40, 60, 100], RACE_XP = [4, 3, 2, 1], FEED_XP = 3, TREAT_XP = 5, TREAT = 3;
export const HATS = { band: 'Racing Bandana', gogg: 'Goggles', party: 'Party Hat', prop: 'Propeller Cap', top: 'Top Hat', crown: 'Crown' }, HAT_LIST = Object.keys(HATS); // one for each cup
export const xpFor = lv => 8 + lv * 4; // to the next level
export const SKILLS = { sp: ['Speed', 'Swims faster'], da: ['Dash', 'Longer dashes, and they fill up sooner'], gr: ['Grip', 'Turns quicker, and bumps hurt less'] }, SKILL_MAX = 10;
// what a kind of fish is good at to begin with: +3
export const TALENT = q => (q.r < .57 ? 'gr' : q.r < .72 || q.rare === 3 ? 'sp' : 'da');
// the aquariums: you start with the first, the others cost pearls. Each has its own fish, size, spots, decorations, visitors and egg (PER),
// and comes with a background (back). The one you're looking at is save.tank itself; the others you own wait in save.tank.more
export const TANKS = [{ n: 'First Tank', back: 'lagoon' }, { n: 'Pirate Cove', cost: 250, back: 'cove', about: 'A second aquarium, down where a pirate ship went to sleep. X marks your fish.' }, { n: 'Moon Pool', cost: 600, back: 'moon', about: 'A second home for your fish, a very long way up. Mind the craters.' }];
export const PER = ['size', 'room', 'fish', 'put', 'back', 'at', 'jar', 'full', 'egg'], newTank = i => ({ size: 0, room: FREE, fish: [], put: [], back: TANKS[i].back, at: 0, jar: 0, full: 0, egg: null });
export const TRACKS = [{ id: 'kelp', n: 'Kelp Bend' }, { id: 'coral', n: 'Coral Canyon' }, { id: 'wreck', n: 'Wreck Alley' }, { id: 'ice', n: 'Ice Tunnel' }, { id: 'lava', n: 'Lava Run' }];
export const NAMES = ['Gary', 'Mabel', 'Sir Swims', 'Pickles', 'Bubbles', 'Turbo', 'Agnes', 'Waffles', 'Captain Fin', 'Noodle', 'Biscuit', 'Doris', 'Zippy', 'Meatball', 'Princess', 'Gus', 'Olive', 'Rocket', 'Sushi', 'Tony', 'Pearl', 'Moby', 'Jellybean', 'Kevin', 'Duchess', 'Splash', 'Barnaby', 'Peaches', 'Nugget', 'Finn', 'Queenie', 'Thunder', 'Marvin', 'Coco', 'Steve', 'Lady Gills', 'Pudding', 'Dash', 'Ziggy', 'Mr. Wet', 'Tilly', 'Chomps', 'Bernard', 'Sparkle', 'Hank', 'Fishy Joe', 'Dumpling', 'Ace'];
export const GNOME = ['That fish has boots.', 'Totally normal fish, Harold.', 'It winked at me. Twice.', 'Do fish have beards now?', 'Is that a zipper?', 'Why does it have a price tag?', 'Shh. It knows we know.'], GNOME_READS = ['Is that fish reading?', 'It just turned the page.', 'Nobody move.', 'What page is he on?', 'Did he just hang up his fish?']; // said about one certain fish
export const TALK = ['Ooooh!', 'It looked at me!', 'Is that one real?', 'My grandma had a fish like that.', 'Do they bite?', 'I want one!', 'So shiny!', 'It is winking at you, Harold.', 'Best day ever.', 'Can we feed them?', 'That one looks like my boss.', 'I could stand here all day.', 'Where is the gift shop?', 'Shh, that one is sleeping.', 'He waved! With his face!', 'I named that one Linda.'];

// a fish in the tank, as a kind of fish: EVERY[f.k], or for a baby (f.tail, see babies.js) something made of both its parents
const made = new Map(); export function kindOf(f, F) {
  if (!f.tail || !F[f.tail]) return F[f.k]; const id = f.k + '+' + f.tail; let q = made.get(id); if (!q) { const a = F[f.k], b = F[f.tail]; q = { ...a, n: babyName(f.k, f.tail, F), say: `Half ${a.n.replace(/^(The|A) /, '')}, half ${b.n.replace(/^(The|A) /, '')}.${oddOne(f) ? ' ' + ODD_SAY : ''}`, rare: Math.min(a.rare, b.rare), z: Math.min(a.z, b.z), pay: Math.max(1, Math.round(Math.min(a.pay, b.pay) * .2)), glow: b.glow || a.glow, baby: true }; made.set(id, q); } return q;
}
export const EGG_LV = 3; // how grown up both parents have to be
export const EGG_HOURS = [1, 1, 4, 8], EGG_RUSH = 5; // how long an egg takes, by how rare the baby is (1 rare, 2 legendary, 3 mythic), and what an hour less costs in pearls
export const eggMs = (e, F) => EGG_HOURS[kindOf(e, F).rare] * 3600e3, eggLeft = e => e ? Math.max(0, e.till - Date.now()) : 0, eggRush = e => Math.ceil(eggLeft(e) / 3600e3) * EGG_RUSH;
export const GROWN = 3, SHELL = 3; // a baby is as big as anybody at level GROWN, and keeps its eggshell on until SHELL

const plain = v => v !== null && typeof v === 'object' && !Array.isArray(v), int = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo), isDay = v => /^\d{4}-\d{1,2}-\d{1,2}$/.test(v), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const freshTank = () => ({ size: 0, room: FREE, fish: [], own: ['lagoon'], put: [], back: 'lagoon', at: 0, jar: 0, full: 0, n: 0, wish: { day: '', k: '', got: 0 }, gift: 0, egg: null, hatched: 0, shows: [], cur: 0, more: {}, race: { day: '', n: 0, league: 0, pts: 0, wins: 0, runs: 0, cups: 0, pick: 0 } });
// what's read back from a save, checked. F: every fish there is
export function cleanTank(s, F) {
  const q = freshTank(); if (!plain(s)) return q; q.size = int(s.size, 0, SIZE_COST.length); q.room = Number.isFinite(s.room) ? int(s.room, FREE, ROOM) : Math.min(ROOM, [3, 4, 5, 6, 8, 10, 12][q.size]); /* (in 15.0 a bigger tank brought the spots) */ q.n = int(s.n, 0, 1e6); q.at = int(s.at, 0, 1e14); q.jar = Number.isFinite(s.jar) ? Math.max(0, Math.min(1e12, s.jar)) : 0; q.full = int(s.full, 0, 1e14); q.gift = int(s.gift, 0, 1);
  if (Array.isArray(s.own)) q.own = [...new Set(['lagoon', ...s.own.filter(i => typeof i === 'string' && (has(DECOR, i) || has(BACKS, i)))])]; TANKS.forEach((t, i) => { if (i && (s.cur === i || (plain(s.more) && has(s.more, i))) && !q.own.includes(t.back)) q.own.push(t.back); }); if (has(BACKS, s.back) && q.own.includes(s.back)) q.back = s.back;
  if (Array.isArray(s.put)) q.put = s.put.filter(p => plain(p) && has(DECOR, p.id) && q.own.includes(p.id)).slice(0, decoRoom(q.size)).map(p => ({ id: p.id, x: Number.isFinite(p.x) ? Math.max(0, Math.min(1, p.x)) : .5, ...(Number.isFinite(p.z) ? { z: Math.max(-5, Math.min(2.4, p.z)) } : {}) })); q.d3 = int(s.d3, 0, 1);
  if (Array.isArray(s.fish)) q.fish = s.fish.filter(f => plain(f) && has(F, f.k) && F[f.k].rare).slice(0, MOST).map(f => { const lv = int(f.lv, 1, MAXLV), o = { id: int(f.id, 1, 1e6), k: f.k, nm: int(f.nm, 0, NAMES.length - 1), kg: int(f.kg, 1, 1e7), lv, xp: int(f.xp, 0, 999), sp: 0, da: 0, gr: 0, hat: has(HATS, f.hat) ? f.hat : '', fed: isDay(f.fed) ? f.fed : '', treat: isDay(f.treat) ? f.treat : '', wins: int(f.wins, 0, 1e6), rd: isDay(f.rd) ? f.rd : '', rn: int(f.rn, 0, FISH_RACES), ld: isDay(f.ld) ? f.ld : '', shiny: f.shiny ? 1 : 0 }; if (has(F, f.tail) && F[f.tail].rare) o.tail = f.tail; let left = lv - 1; for (const k in SKILLS) { o[k] = int(f[k], 0, Math.min(SKILL_MAX, left)); left -= o[k]; } return o; });
  if (plain(s.egg) && [s.egg.k, s.egg.tail].every(k => has(F, k) && F[k].rare)) { const e = s.egg, d = new Date(), full = Date.now() + eggMs({ k: e.k, tail: e.tail }, F), mid = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); q.egg = { k: e.k, tail: e.tail, till: Number.isFinite(e.till) ? Math.min(Math.max(1, e.till), full) : isDay(e.day) && e.day !== [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-') ? 1 : Math.min(mid, full), // (an egg from before the timers hatches at midnight, or sooner)
    kg: int(s.egg.kg, 1, 1e7), of: [0, 1].map(i => int(s.egg.of?.[i], 0, NAMES.length - 1)) }; } q.hatched = int(s.hatched, 0, 1e6); if (Array.isArray(s.shows)) q.shows = [...new Set(s.shows.filter(i => SHOWS.some(d => d.id === i)))];
  if (plain(s.wish)) q.wish = { day: isDay(s.wish.day) ? s.wish.day : '', k: has(F, s.wish.k) ? s.wish.k : '', got: int(s.wish.got, 0, 1) };
  // the other aquariums
  q.cur = int(s.cur, 0, TANKS.length - 1); if (plain(s.more)) for (let i = 0; i < TANKS.length; i++) if (i !== q.cur && has(s.more, i) && plain(s.more[i])) { const m = cleanTank({ ...s.more[i], own: q.own, more: null }, F); q.more[i] = Object.fromEntries(PER.map(k => [k, m[k]])); } if (q.cur && !q.more[0]) q.more[0] = newTank(0);
  const ids = new Set(); q.n = Math.max(q.n, 0, ...[q, ...Object.values(q.more)].flatMap(t => t.fish.map(f => f.id))); for (const t of [q, ...Object.values(q.more)]) for (const f of t.fish) { if (ids.has(f.id)) f.id = ++q.n; ids.add(f.id); }
  if (plain(s.race)) { const r = s.race; q.race = { day: isDay(r.day) ? r.day : '', n: int(r.n, 0, 9), league: int(r.league, 0, LEAGUES.length - 1), pts: int(r.pts, 0, 9999), wins: int(r.wins, 0, 1e6), runs: int(r.runs, 0, 1e6), cups: int(r.cups, 0, LEAGUES.length), pick: int(r.pick, 0, 1e6) }; }
  return q;
}
// the tank's sums. s: save.tank, F: every fish
export const hearts = (s, F) => { const seen = {}; let n = BACKS[s.back].h + s.size * SIZE_HEARTS; for (const f of [...s.fish].sort((a, b) => b.lv - a.lv)) { const h = heartsOf(kindOf(f, F), f.lv), id = f.k + (f.tail || ''); n += seen[id] ? Math.ceil(h / 2) : h; seen[id] = 1; } for (const p of s.put) n += DECOR[p.id].h; return n; };
export const perHour = (s, F, pay) => (s.fish.length ? Math.max(1, Math.round((hearts(s, F) + 10) * .05 * pay)) : 0);
// what visitors have left and nobody has collected yet, to the crumb: s.jar was there at s.at, and more came since. It holds
// SAVES_UP hours of visitors, but never shrinks. waiting: the same in whole dollars
export const inJar = (s, F, pay, now = Date.now()) => { const r = perHour(s, F, pay), h = s.fish.length && s.at ? Math.max(0, (now - s.at) / 3600e3) : 0; return Math.max(s.jar, Math.min(SAVES_UP * r, s.jar + h * r)); };
export const waiting = (s, F, pay, now) => Math.floor(inJar(s, F, pay, now) + 1e-6);
export const fullAt = (s, F, pay, now = Date.now()) => { const r = perHour(s, F, pay); return r ? Math.round(now + Math.max(0, SAVES_UP - inJar(s, F, pay, now) / r) * 3600e3) : 0; };
