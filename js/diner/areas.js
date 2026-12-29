// 🧭 The waters you can dive in. Each has its own fish, Big Ones, gear, diner, reef and Sand Dollars, so a new one starts from
// scratch; pearls, looks, pets and orders filled go with you (game.js AREA_FIELDS has the exact list). A new one opens once you've
// beaten its River+ level (plus: 3 means River+2 is won) and finished the water before it (after): see finished() below.
// Its diner is where the packs in crates are sold for pearls and fish.
// The five depths are the same size everywhere, so the cliffs, the reef and the ride down work the same in all of them.
import { FISH, BIGS, PAGES, BOOK_PRIZES } from './fishbook.js';

const DEEP = n => [18, 38, 60, 86, 120].map((to, i) => ({ n: n[i], to })), pct = v => Math.round((v - 1) * 100);
const lines = o => o; // (a gear list: n, cost[i] buys level i + 1, v: what each level is worth, does: what the next level gives)

const home = {
  n: 'Home Waters', about: 'Where it all began.', crates: [0, 1, 2], fish: FISH, bigs: BIGS, pages: PAGES, prizes: BOOK_PRIZES, special: 'nib',
  zones: DEEP(['The Shallows', 'The Drop', 'The Dark', 'The Trench', 'The Abyss']),
  chests: ['Driftwood Chest', 'Wreck Chest', 'Deep Chest', 'Trench Chest', 'Abyss Chest'],
  packFish: { 0: { nib: 6, puff: 3 }, 1: { zip: 6, taco: 4 }, 2: { glow: 6, tea: 4 } }, legend: { shiny: 1, king: 3, eel: 6 },
  say: { suit: 'suit', gate: 'Too deep for this suit!', sub: 'Only a submarine can go deeper.', subSign: 'Submarine', suitSign: 'New suit', open: 'The Abyss is open. Your submarine waits at the bottom of the Trench.', ride: 'All aboard!' },
  gear: lines({
    suit: { n: 'Diving Suit', cost: [120, 900, 5000], does: ['Opens The Drop, 18 to 38 m', 'Opens The Dark, 38 to 60 m. Has a headlamp', 'Opens The Trench, 60 to 86 m'], full: 'You can go anywhere' },
    sub: { n: 'Submarine', cost: [12000, 20000, 30000], does: ['Opens The Abyss, 86 to 120 m. Air lasts longer inside', 'Twice as much air inside', 'Catches fish from further away'], full: 'The finest teapot in the navy', needs: 'Buy the best Diving Suit first' },
    air: { n: 'Air Tank', cost: [30, 200, 900, 3600], v: [22, 30, 40, 53, 70], does: v => `${v} seconds of air`, full: 'The biggest tank there is' },
    rope: { n: 'Longer String', cost: [25, 160, 750, 3200], v: [4, 6, 8, 10, 13], does: v => `Holds ${v} fish`, full: 'Holds 13 fish' },
    fins: { n: 'Flippers', cost: [60, 420, 2400], v: [5.6, 6.5, 7.5, 8.6], does: ['Swim faster', 'Swim even faster', 'Swim like a fish'], full: 'You are basically a fish' },
    wire: { n: 'Steel String', cost: [200, 1200, 4500], v: [0, 1, 2, 4], does: ['First bite each dive breaks a tooth instead', 'Stops 2 bites each dive', 'Stops 4 bites each dive'], full: 'Stops 4 bites each dive' },
  }),
  diner: lines({
    stove: { n: 'Better Stove', cost: [80, 500, 2400, 8000], v: [1, 1.2, 1.4, 1.6, 1.8], does: v => `All fish sell for ${pct(v)}% more`, full: 'Fish sell for 80% more' },
    table: { n: 'More Moorings', cost: [60, 900], v: [3, 4, 5], does: v => `Room for ${v} orders at once`, full: 'Every rope is taken' },
    sign: { n: 'Neon Sign', cost: [200, 1500, 6500], v: [2, 2.5, 3, 3.5], does: v => `Today's special pays ${v} times as much`, full: 'You can see it from space' },
  }),
};

// ❄️ ice to break (ice.js), and a diner with a small stomach: `eats` fish a day at the full price
const fjord = {
  n: 'Frozen Fjord', about: 'Break the ice. Find what sleeps in it.', plus: 3, after: 'home', crates: [3, 4], special: 'mitt', sea: 'fjord', parka: true, ice: true, eats: 120, narwhal: true,
  zones: DEEP(['Under the Ice', 'The Blue', 'The Long Night', 'The Old Ice', 'The Frozen Deep']),
  chests: ['Snowy Chest', 'Sled Chest', 'Viking Chest', 'Glacier Chest', 'Frozen Chest'],
  packFish: { 3: { mitt: 6, snowm: 5 }, 4: { cocoa: 6, skate: 5 } }, legend: { shiny: 1, yeti: 4, cube: 5 },
  say: { suit: 'parka', gate: 'Too cold down there for this parka!', sub: 'Only a narwhal knows the way down.', subSign: 'Narwhal', suitSign: 'Warmer parka', open: 'The Frozen Deep is open. Your narwhal waits at the bottom of The Old Ice.', ride: 'Giddy up!' },
  fish: {
    mitt: { n: 'Mitten Fish', pay: 10, z: 0, top: 4, low: 16, r: .5, c: '#ee4e58', many: 16, kg: .4, say: 'There were two. Nobody talks about the other one.' },
    snowm: { n: 'Snowman Fish', pay: 14, z: 0, top: 6, low: 17, r: .52, c: '#f4f8ff', many: 10, as: 'gold', kg: 1.6, say: 'Terrified of soup.' },
    ski: { n: 'Ski Mackerel', pay: 150, z: 0, top: 6, low: 16, r: .55, c: '#5ac0e8', rare: 1, kg: 2.4, say: 'Has never once found a hill. Stays ready.' },
    cocoa: { n: 'Cocoa Cod', pay: 28, z: 1, top: 20, low: 36, r: .52, c: '#e0424c', many: 12, as: 'tea', kg: 1.2, say: 'Comes with three marshmallows. Count them.' },
    skate: { n: 'Ice Skate', pay: 36, z: 1, top: 20, low: 35, r: .55, c: '#dfe8f4', many: 9, as: 'ray', kg: 2.8, say: 'Technically correct is the best kind of skate.' },
    vikin: { n: 'Viking Herring', pay: 400, z: 1, top: 22, low: 36, r: .6, c: '#aebccc', rare: 1, kg: 4.5, say: 'Raids one village a week. Always says thank you.' },
    cand: { n: 'Candle Fish', pay: 75, z: 2, top: 40, low: 57, r: .54, c: '#ffd870', many: 11, glow: '#ffc85a', kg: 1.1, say: 'Burns underwater. Scientists have asked it to stop.' },
    scarf: { n: 'Scarf Eel', pay: 95, z: 2, top: 41, low: 56, r: .6, c: '#e0463e', many: 9, as: 'eel', kg: 5, say: 'Knitted by a grandma. She is still going.' },
    auro: { n: 'Aurora Ray', pay: 1000, z: 2, top: 42, low: 57, r: .68, c: '#5affc0', rare: 1, glow: '#5affc0', kg: 7, say: 'The northern lights are just this one, showing off.' },
    yeti: { n: 'Yeti Fish', pay: 200, z: 3, top: 62, low: 82, r: .68, c: '#f0f6ff', many: 9, as: 'king', kg: 31, say: 'All the photos of it are blurry. So is it.' },
    cube: { n: 'Ice Cube Fish', pay: 240, z: 3, top: 63, low: 83, r: .62, c: '#a8e4ff', many: 8, kg: 3, say: 'Got in. Cannot get out. Has made it nice in there.' },
    mamm: { n: 'Mammoth Minnow', pay: 2600, z: 3, top: 64, low: 82, r: .78, c: '#a87044', rare: 1, kg: 410, say: 'Went extinct. Came back for its hat.' },
    bite: { n: 'Frostbite', pay: 480, z: 4, top: 89, low: 114, r: .66, c: '#7ad8f8', many: 9, as: 'zip', glow: '#8ae0ff', kg: 9, say: 'It is not angry. That is just how its face froze.' },
    flake: { n: 'Snowflake Jelly', pay: 560, z: 4, top: 91, low: 116, r: .62, c: '#d8f4ff', many: 7, as: 'blob', glow: '#d8f4ff', kg: .3, say: 'No two are alike. We checked both.' },
    queen: { n: 'Snow Queen', pay: 6500, z: 4, top: 95, low: 116, r: .74, c: '#d8d0ff', rare: 1, glow: '#d8d0ff', kg: 18, say: 'The cold never bothered her. You do, though.' },
  },
  bigs: [
    { id: 'seal', trick: 'snow', n: 'Sergeant Seal', z: 0, x: 10, y: 14, r: 1.8, hp: 3, hurt: 3, pay: 400, pearls: 15, kg: 260, c: '#8e9ab2', tip: 'Snowball fight! Slip between them.', say: 'Runs a very strict snowball camp. Drop and give him twenty.' },
    { id: 'walrus', trick: 'tusk', n: 'Lord Tusk', z: 1, x: 23, y: 31, r: 2, hp: 3, hurt: 4, pay: 1500, pearls: 30, kg: 1300, c: '#c4846a', tip: 'He charges, bounces off the wall and comes back once more!', say: 'Lost a duel to a door in 1904. Is still not over it.' },
    { id: 'puffin', trick: 'falls', n: 'Auntie Avalanche', z: 2, x: 9, y: 52, r: 1.9, hp: 4, hurt: 5, pay: 5000, pearls: 45, kg: 540, c: '#3a4258', tip: 'Her voice brings the ice down! Stay out from under the marks.', say: 'Uses her inside voice outside. There is no outside left.' },
    { id: 'zero', trick: 'beam', n: 'Doctor Zero', z: 3, x: 22, y: 76, r: 2, hp: 4, hurt: 5, pay: 14000, pearls: 60, kg: 730, c: '#7ac8f0', tip: 'A freeze ray! Swim ahead of the beam, or dash right through it.', say: 'Has a doctorate in cold. His mother says it is not a real one.' },
    { id: 'glacier', trick: 'glacier', n: 'Grandpa Glacier', z: 4, x: 11, y: 108, r: 2.6, hp: 4, hurt: 6, pay: 40000, pearls: 90, kg: 98000, c: '#a8dcf4', tip: 'He charges, and the roof comes down with him!', say: 'Moves one inch a year. Got here just in time to meet you.' },
  ],
  pages: 20, prizes: [[7, 10], [14, 25], [20, 75]],
  gear: lines({
    suit: { n: 'Parka', cost: [900, 6000, 26000], does: ['Warm enough for The Blue, 18 to 38 m', 'Warm enough for The Long Night, 38 to 60 m. Has a headlamp', 'Warm enough for The Old Ice, 60 to 86 m'], full: 'Warmer than your bed' },
    sub: { n: 'Narwhal Friend', cost: [80000, 130000, 200000], does: ['Carries you to The Frozen Deep, 86 to 120 m. Her horn breaks any ice', 'You need half as much air on her back', 'She helps you catch fish from further away'], full: 'Best friends forever', needs: 'Buy the best Parka first' },
    pick: { n: 'Ice Pick', cost: [350, 4000, 30000], v: [0, 1, 2, 3], does: ['Breaks blue ice too', 'Breaks dark ice too', 'Breaks purple ice too. It is older than fish'], full: 'Breaks any ice there is' },
    air: { n: 'Heated Tank', cost: [60, 700, 4500, 25000], v: [22, 30, 40, 53, 70], does: v => `${v} seconds of air`, full: 'The coziest tank there is' },
    rope: { n: 'Woolly String', cost: [50, 600, 4000, 22000], v: [4, 6, 8, 10, 13], does: v => `Holds ${v} fish`, full: 'Holds 13 fish' },
    fins: { n: 'Snowshoes', cost: [150, 2500, 18000], v: [5.6, 6.5, 7.5, 8.6], does: ['Swim faster', 'Swim even faster', 'Swim like a seal'], full: 'Nobody has ever swum faster in shoes' },
    wire: { n: 'Frozen String', cost: [500, 5000, 32000], v: [0, 1, 2, 4], does: ['First bite each dive breaks a tooth instead', 'Stops 2 bites each dive', 'Stops 4 bites each dive'], full: 'Stops 4 bites each dive' },
  }),
  diner: lines({
    stove: { n: 'Campfire Stove', cost: [250, 3000, 15000, 60000], v: [1, 1.2, 1.4, 1.6, 1.8], does: v => `All fish sell for ${pct(v)}% more`, full: 'Fish sell for 80% more' },
    table: { n: 'More Moorings', cost: [200, 5000], v: [3, 4, 5], does: v => `Room for ${v} orders at once`, full: 'Every rope is taken' },
    sign: { n: 'Aurora Sign', cost: [600, 7000, 45000], v: [2, 2.5, 3, 3.5], does: v => `Today's special pays ${v} times as much`, full: 'Ships steer by it now' },
  }),
};

export const AREAS = { home, fjord };
// on the map, but not built yet
export const SOON = [{ n: 'Ghost Ship Graveyard', plus: 5, after: 'fjord' }];
// how much of a water is done: every level of its gear and diner, and each Big One landed once. s: what the save has for it
export const progress = (a, s) => { const L = { ...a.gear, ...a.diner }, got = Object.keys(L).reduce((n, k) => n + Math.min(L[k].cost.length, s?.gear?.[k] || 0), 0); return { gear: got, all: Object.values(L).reduce((n, q) => n + q.cost.length, 0), bigs: a.bigs.filter(b => s?.bigs?.[b.id]?.n > 0).length }; };
export const finished = (a, s) => { const p = progress(a, s); return p.gear >= p.all && p.bigs >= a.bigs.length; };
export const EVERY = { ...home.fish, ...fjord.fish }; // every fish there is, for drawing them anywhere
