// 🧭 The waters you can dive in. Each has its own fish, Big Ones, gear, diner, reef and Sand Dollars, so a new one starts from
// scratch; pearls, looks, pets and orders filled go with you (game.js AREA_FIELDS has the exact list). A new one opens once you've
// beaten its River+ level (plus: 3 means River+2 is won. River+ stops at 5, so 5 is the most this can ask for) or sailed that many
// metres in one Build-as-You-Go run (build), and finished the water before it (after): see beaten() and finished() below.
// Its diner is where the packs in crates are sold for pearls and fish.
// The five depths are the same size everywhere, so the cliffs, the reef and the ride down work the same in all of them.
import { FISH, BIGS, PAGES, BOOK_PRIZES } from './fishbook.js';
import { LEGENDS } from './legends.js';
import { MORE } from './legendary/index.js';

const DEEP = n => [18, 38, 60, 86, 120].map((to, i) => ({ n: n[i], to })), pct = v => Math.round((v - 1) * 100);
const lines = o => o; // (a gear list: n, cost[i] buys level i + 1, v: what each level is worth, does: what the next level gives)

const home = {
  n: 'Home Waters', about: 'Where it all began.', crates: [0, 1, 2], fish: { ...FISH, ...MORE.home }, bigs: BIGS, pages: PAGES + 38, prizes: [...BOOK_PRIZES, [PAGES + 12, 200], [PAGES + 25, 500], [PAGES + 38, 800]], special: 'nib',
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
  n: 'Frozen Fjord', about: 'Break the ice. Find what sleeps in it.', plus: 3, after: 'home', crates: [3, 4], special: 'mitt', sea: 'fjord', wear: 'parka', ice: true, eats: 120, ride: 'narwhal',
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
    ...LEGENDS.fjord, ...MORE.fjord,
  },
  bigs: [
    { id: 'seal', trick: 'snow', n: 'Sergeant Seal', z: 0, x: 10, y: 14, r: 1.8, hp: 3, hurt: 3, pay: 400, pearls: 15, kg: 260, c: '#8e9ab2', tip: 'Snowball fight! Slip between them.', say: 'Runs a very strict snowball camp. Drop and give him twenty.' },
    { id: 'walrus', trick: 'tusk', n: 'Lord Tusk', z: 1, x: 23, y: 31, r: 2, hp: 3, hurt: 4, pay: 1500, pearls: 30, kg: 1300, c: '#c4846a', tip: 'He charges, bounces off the wall and comes back once more!', say: 'Lost a duel to a door in 1904. Is still not over it.' },
    { id: 'puffin', trick: 'falls', n: 'Auntie Avalanche', z: 2, x: 9, y: 52, r: 1.9, hp: 4, hurt: 5, pay: 5000, pearls: 45, kg: 540, c: '#3a4258', tip: 'Her voice brings the ice down! Stay out from under the marks.', say: 'Uses her inside voice outside. There is no outside left.' },
    { id: 'zero', trick: 'beam', n: 'Doctor Zero', z: 3, x: 22, y: 76, r: 2, hp: 4, hurt: 5, pay: 14000, pearls: 60, kg: 730, c: '#7ac8f0', tip: 'A freeze ray! Swim ahead of the beam, or dash right through it.', say: 'Has a doctorate in cold. His mother says it is not a real one.' },
    { id: 'glacier', trick: 'glacier', n: 'Grandpa Glacier', z: 4, x: 11, y: 108, r: 2.6, hp: 4, hurt: 6, pay: 40000, pearls: 90, kg: 98000, c: '#a8dcf4', tip: 'He charges, and the roof comes down with him!', say: 'Moves one inch a year. Got here just in time to meet you.' },
  ],
  pages: 61, prizes: [[7, 10], [14, 25], [20, 75], [24, 100], [36, 250], [49, 600], [61, 900]],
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

// 👻 a lantern that burns down, ghosts that only show in its light, and locked cabins (lantern.js)
const ghost = {
  n: 'Ghost Ship Graveyard', about: 'Bring a light. They are shy.', plus: 5, after: 'fjord', crates: [5], price: { 5: 500 }, special: 'polly', sea: 'ghost', wear: 'coat', lantern: true, eats: 120, ride: 'whale',
  zones: DEEP(['The Moonlit Wrecks', 'The Fog Bank', "Dead Man's Drop", "The Crew's Quarters", 'The Last Port']),
  chests: ['Cabin Chest', 'Smuggler Chest', 'Cursed Chest', "Captain's Chest", "Admiral's Chest"],
  packFish: { 5: { canno: 8, barr: 6, polly: 8 } }, legend: { shiny: 1, pegl: 4, barr: 6 },
  say: { suit: 'coat', gate: 'Too spooky down there for this coat!', sub: 'Only the dead know the way down.', subSign: 'Skeleton whale', suitSign: 'Braver coat', open: 'The Last Port is open. Moby Bones waits at the bottom of the Crew\'s Quarters.', ride: 'Rattle on!' },
  fish: {
    boo: { n: 'Boo Bass', pay: 16, z: 0, top: 4, low: 16, r: .5, c: '#e8fff8', many: 12, ghost: true, kg: .1, say: 'Practices in the mirror. Cannot see itself. Keeps trying.' },
    polly: { n: 'Parrot Fish', pay: 12, z: 0, top: 5, low: 17, r: .5, c: '#f0584a', many: 13, as: 'zip', kg: .8, say: 'Repeats everything you say, but wetter.' },
    bottl: { n: 'Bottlenose', pay: 180, z: 0, top: 6, low: 16, r: .58, c: '#7ae0b0', rare: 1, kg: 1.2, say: 'The message says "Please stop reading my fish."' },
    patch: { n: 'Eyepatch Perch', pay: 34, z: 1, top: 20, low: 36, r: .54, c: '#88a8d8', many: 12, kg: 1.9, say: 'Nothing wrong with the eye. It is a fashion choice.' },
    canno: { n: 'Cannon Cod', pay: 42, z: 1, top: 21, low: 36, r: .54, c: '#6a7488', many: 9, as: 'king', kg: 22, say: 'Do not shake. Do not even laugh near it.' },
    trunk: { n: 'Treasure Trout', pay: 480, z: 1, top: 22, low: 36, r: .64, c: '#ffd23f', rare: 1, kg: 14, say: 'Rich. Bites anyone who mentions it.' },
    flound: { n: 'Phantom Flounder', pay: 110, z: 2, top: 40, low: 57, r: .62, c: '#a8ffd8', many: 10, ghost: true, as: 'ray', kg: .1, say: 'Rattles its chains politely, between nine and five.' },
    barr: { n: 'Barrel Fish', pay: 90, z: 2, top: 41, low: 57, r: .58, c: '#c8844a', many: 10, as: 'blob', kg: 9, say: 'Full of pickles. Please do not ask how.' },
    dutch: { n: 'Tiny Dutchman', pay: 1200, z: 2, top: 42, low: 56, r: .72, c: '#8affd0', rare: 1, glow: '#8affd0', kg: 40, say: 'Doomed to sail forever. Gets very seasick.' },
    pegl: { n: 'Swashbuckler Pike', pay: 230, z: 3, top: 62, low: 83, r: .66, c: '#a8bc72', many: 9, as: 'zip', kg: 6, say: 'Has a belt and a buckle. Has never had trousers.' },
    wail: { n: 'Wailing Eel', pay: 290, z: 3, top: 63, low: 82, r: .6, c: '#cfe4ff', many: 9, ghost: true, as: 'eel', kg: .1, say: 'It is not sad. It is just really into opera.' },
    coin: { n: 'Cursed Coin Fish', pay: 3200, z: 3, top: 64, low: 82, r: .66, c: '#ffc82a', rare: 1, glow: '#ffd84a', kg: 3, say: 'Heads you win. Tails it follows you home.' },
    skull: { n: 'Skull Snapper', pay: 560, z: 4, top: 89, low: 115, r: .64, c: '#efe8cc', many: 8, as: 'king', glow: '#7affb0', kg: 4, say: 'Lost weight. Lost all of it, actually.' },
    soul: { n: 'Lantern Soul', pay: 680, z: 4, top: 90, low: 116, r: .62, c: '#7ae8ff', many: 8, ghost: true, as: 'blob', kg: .1, say: 'Has been looking for the light switch since 1702.' },
    davy: { n: 'Davy Koi', pay: 8000, z: 4, top: 95, low: 116, r: .76, c: '#6affc0', rare: 1, glow: '#6affc0', kg: 66, say: 'Keeps his heart in a chest, and the chest in a pond.' },
    ...LEGENDS.ghost, ...MORE.ghost,
  },
  bigs: [
    { id: 'roger', trick: 'cannon', n: 'Polly Roger', z: 0, x: 22, y: 13.5, r: 1.7, hp: 3, hurt: 4, pay: 600, pearls: 20, kg: 90, c: '#efe8cc', tip: 'Cannonballs! They bounce off the rock, so watch your back.', say: 'Wants a cracker. Has wanted one for three hundred years.' },
    { id: 'nobody', trick: 'vanish', n: 'Captain Nobody', z: 1, x: 9, y: 30, r: 1.8, hp: 3, hurt: 5, pay: 2200, pearls: 40, kg: 1, c: '#3a4e8a', tip: 'He vanishes, then lunges from right beside you. Swim out of the way!', say: 'Nobody steered this ship. Nobody is to blame. Ask him.' },
    { id: 'exwife', trick: 'grab', n: "The Kraken's Ex-Wife", z: 2, x: 23, y: 50, r: 1.9, hp: 4, hurt: 4, pay: 7500, pearls: 60, kg: 2400, c: '#e07ab0', tip: 'Her arms come from the sides! Get off the yellow lines.', say: 'Got the house, the boats, and all eight of the good chairs.' },
    { id: 'bosun', trick: 'anchor', n: 'Bosun Bones', z: 3, x: 10, y: 75, r: 1.9, hp: 4, hurt: 6, pay: 20000, pearls: 80, kg: 310, c: '#efe8cc', tip: 'Keep away from the swinging anchor, or dash through it!', say: 'Still scrubs the deck every morning. There is no deck.' },
    { id: 'admiral', trick: 'admiral', n: 'The Drowned Admiral', z: 4, x: 21, y: 107, r: 2.4, hp: 4, hurt: 7, pay: 60000, pearls: 120, kg: 310000, c: '#5ab8a4', tip: 'He vanishes, lunges, and fires a broadside when he misses!', say: 'Went down with his ship. Liked it so much he became one.' },
  ],
  pages: 61, prizes: [[7, 15], [14, 40], [20, 120], [24, 150], [36, 300], [49, 700], [61, 1000]],
  gear: lines({
    suit: { n: 'Spooky Coat', cost: [2500, 18000, 80000], does: ['Brave enough for The Fog Bank, 18 to 38 m', "Brave enough for Dead Man's Drop, 38 to 60 m. Has a headlamp", "Brave enough for The Crew's Quarters, 60 to 86 m"], full: 'Now THEY are scared of YOU' },
    sub: { n: 'Moby Bones', cost: [200000, 440000, 700000], does: ['Carries you to The Last Port, 86 to 120 m. His eyes light the way', 'You need half as much air on his back', 'He helps you catch fish from further away'], full: 'All of him loves you. What is left of him', needs: 'Buy the best Spooky Coat first' },
    lamp: { n: 'Lantern', cost: [400, 6000, 40000, 180000], v: [[26, 4.4], [34, 5], [44, 5.8], [58, 6.6], [80, 7.6]], does: v => `Burns for ${v[0]} seconds, and shines further`, full: 'Brighter than most ghosts' },
    air: { n: 'Barrel of Air', cost: [150, 2200, 15000, 85000], v: [22, 30, 40, 53, 70], does: v => `${v} seconds of air`, full: 'The biggest barrel on the ship' },
    rope: { n: 'Rigging', cost: [120, 1800, 13000, 75000], v: [4, 6, 8, 10, 13], does: v => `Holds ${v} fish`, full: 'Holds 13 fish' },
    fins: { n: 'Pirate Boots', cost: [400, 7500, 60000], v: [5.6, 6.5, 7.5, 8.6], does: ['Swim faster', 'Swim even faster', 'Swim like you owe someone money'], full: 'Full of water. Somehow faster' },
    wire: { n: 'Cursed String', cost: [1200, 15000, 110000], v: [0, 1, 2, 4], does: ['First bite each dive breaks a tooth instead', 'Stops 2 bites each dive', 'Stops 4 bites each dive'], full: 'Stops 4 bites each dive' },
  }),
  diner: lines({
    stove: { n: 'Cauldron', cost: [700, 9000, 50000, 200000], v: [1, 1.2, 1.4, 1.6, 1.8], does: v => `All fish sell for ${pct(v)}% more`, full: 'Fish sell for 80% more' },
    table: { n: 'More Moorings', cost: [500, 15000], v: [3, 4, 5], does: v => `Room for ${v} orders at once`, full: 'Every rope is taken' },
    sign: { n: 'Haunted Sign', cost: [1600, 21000, 150000], v: [2, 2.5, 3, 3.5], does: v => `Today's special pays ${v} times as much`, full: 'It switches itself on' },
  }),
};

// 🌋 a sea that cooks you: heat that builds up, cold springs, hot bubbles to ride and lava rushes (heat.js). Longer still
const volcano = {
  n: 'Volcano Vents', about: 'You heat up down there. Bring snacks.', build: 100000, after: 'ghost', crates: [5], price: { 5: 500 }, special: 'nacho', sea: 'volcano', wear: 'lava', hot: true, eats: 120, ride: 'blaze',
  zones: DEEP(['The Hot Tub', 'Steamy Slope', 'Pepper Reef', 'The Forge', 'Heart of the Volcano']),
  chests: ['Toasted Chest', 'Smoking Chest', 'Pepper Chest', "Blacksmith's Chest", 'Obsidian Chest'],
  packFish: { 5: { popc: 10, grill: 8, pepp: 6 } }, legend: { shiny: 1, kett: 4, embr: 6 },
  say: { suit: 'suit', gate: 'Way too hot down there for this suit!', sub: 'Your fins would melt down there.', subSign: 'Sea horse', suitSign: 'Fireproof suit', open: 'The Heart of the Volcano is open. Blaze waits at the bottom of the Forge.', ride: 'Giddy up!' },
  fish: {
    nacho: { n: 'Nacho Average Fish', pay: 42, z: 0, top: 4, low: 16, r: .5, c: '#ffc04a', many: 12, as: 'zip', kg: .7, say: 'Best served in groups. Gets jealous of dip.' },
    popc: { n: 'Popcorn Shrimp', pay: 32, z: 0, top: 5, low: 17, r: .48, c: '#fff2c8', many: 14, kg: .2, say: 'Pops when startled. Sits in the back at the movies.' },
    mstick: { n: 'Firecracker Eel', pay: 480, z: 0, top: 6, low: 16, r: .58, c: '#ff6a5a', rare: 1, glow: '#ffa03a', kg: 1.1, say: 'Works once. Has been saving it for a special day.' },
    grill: { n: 'Grilled Grouper', pay: 92, z: 1, top: 20, low: 36, r: .56, c: '#e8a05a', many: 12, kg: 5, say: 'Already cooked. Fine about it. Prefers lemon.' },
    smack: { n: "S'mackerel", pay: 110, z: 1, top: 21, low: 36, r: .52, c: '#fff6ea', many: 10, as: 'gold', kg: 1, say: 'Lost without two crackers and some chocolate.' },
    salmo: { n: 'Salmonder', pay: 1250, z: 1, top: 22, low: 36, r: .64, c: '#ff7a3a', rare: 1, glow: '#ff9a4a', kg: 12, say: 'Swims up the lava every year to visit its mother.' },
    lavaj: { n: 'Lava Lamp Jelly', pay: 240, z: 2, top: 40, low: 57, r: .58, c: '#ff6a5a', many: 11, as: 'blob', glow: '#ff9a5a', kg: .8, say: 'Went out of style in 1974. Came back twice.' },
    pepp: { n: 'Hot Pepper Puffer', pay: 290, z: 2, top: 41, low: 57, r: .58, c: '#ff5a3a', many: 9, as: 'king', kg: 2, say: 'Do not touch your eyes after meeting this one.' },
    dragf: { n: 'Dragon Fruit Fish', pay: 3100, z: 2, top: 42, low: 56, r: .7, c: '#ff5ab0', rare: 1, glow: '#ff8ad0', kg: 4, say: 'Half dragon, half fruit. The fruit half does the talking.' },
    kett: { n: 'Kettle of Fish', pay: 600, z: 3, top: 62, low: 83, r: .62, c: '#ffb87a', many: 9, as: 'tea', kg: 7, say: 'A fine one. Or a different one. Hard to say.' },
    embr: { n: 'Ember Ray', pay: 750, z: 3, top: 63, low: 82, r: .64, c: '#ff9a3a', many: 9, as: 'ray', glow: '#ff8a3a', kg: 15, say: 'Do not use as a blanket. We have all tried it.' },
    smith: { n: 'Blacksmith Hammerhead', pay: 8300, z: 3, top: 64, low: 82, r: .8, c: '#98a2b4', rare: 1, kg: 480, say: 'Makes horseshoes. Nobody down here has asked for one.' },
    coal: { n: 'Coal-acanth', pay: 1450, z: 4, top: 89, low: 115, r: .68, c: '#ff8a3a', many: 8, as: 'king', glow: '#ff7a2a', kg: 90, say: 'Four hundred million years old. Still on the naughty list.' },
    geode: { n: 'Geode Fish', pay: 1760, z: 4, top: 90, low: 116, r: .62, c: '#d88aff', many: 8, glow: '#c87aff', kg: 33, say: 'Rough on the outside. Cries at weddings.' },
    meteo: { n: 'Meteor Minnow', pay: 20500, z: 4, top: 95, low: 116, r: .76, c: '#ffb04a', rare: 1, glow: '#ffa03a', kg: 700, say: 'Fell from space sixty million years ago. Says sorry a lot.' },
    salsa: { n: 'Salsa Dancer', pay: 2100, z: 0, top: 6, low: 16, r: .78, c: '#ff5a4a', rare: 2, glow: '#ff8a6a', kg: 9, say: 'Medium spicy. Steps on your fins, but beautifully.' },
    ...MORE.volcano,
    phoen: { n: 'Phoenix Perch', pay: 17000, z: 2, top: 42, low: 57, r: .92, c: '#ff8a2a', rare: 2, glow: '#ffb03a', kg: 24, say: 'Has died nine times. Keeps the receipts.' },
    obsid: { n: 'The Obsidian Knight', pay: 98000, z: 4, top: 92, low: 116, r: .95, c: '#8a6ac8', rare: 2, glow: '#b88aff', kg: 660, say: 'Guards the volcano. The volcano has never thanked him.' },
    sunfi: { n: 'The Sunfish', pay: 170000, z: 3, top: 64, low: 82, r: 1.05, c: '#ffd23a', rare: 3, glow: '#ffe06a', kg: 9900, say: 'The real one. The one in the sky is a copy.' },
  },
  bigs: [
    { id: 'tiki', trick: 'geyser', n: 'Driftwood Tom', z: 0, x: 11, y: 13.5, r: 1.8, hp: 3, hurt: 4, pay: 1600, pearls: 25, kg: 340, c: '#d8904e', tip: 'Geysers from below! Get off the yellow lines.', say: 'Will be your host this evening, whether you like it or not.' },
    { id: 'salam', trick: 'fire', n: 'Salamandy', z: 1, x: 22, y: 30, r: 1.8, hp: 3, hurt: 5, pay: 5700, pearls: 45, kg: 280, c: '#ff8a3a', tip: 'Her fireballs follow you! Lead them away, or dash through them.', say: 'Came in like a fireball. Stayed for the snacks.' },
    { id: 'baron', trick: 'boil', n: 'Baron von Boil', z: 2, x: 10, y: 51, r: 1.9, hp: 4, hurt: 5, pay: 19500, pearls: 70, kg: 2100, c: '#d8743a', tip: 'Steam bombs! Get out of the circles before they pop.', say: 'Under a lot of pressure at work.' },
    { id: 'magma', trick: 'lava', n: 'Madame Magma', z: 3, x: 22, y: 75, r: 1.9, hp: 4, hurt: 6, pay: 52000, pearls: 95, kg: 900, c: '#ff6a2a', tip: 'Two lava beams! Swim along between them, or dash through.', say: 'Hits a note so high that mountains open.' },
    { id: 'krak', trick: 'krak', n: 'Old Mount Grumble', z: 4, x: 12, y: 106, r: 2.5, hp: 4, hurt: 6, pay: 156000, pearls: 150, kg: 2000000, c: '#8a6a64', tip: 'He charges, and it rains lava! Keep moving.', say: 'People built a village on him once. He did not like to mention it.' },
  ],
  pages: 62, prizes: [[7, 20], [14, 50], [20, 150], [24, 200], [36, 400], [49, 900], [62, 1200]],
  gear: lines({
    suit: { n: 'Fireproof Suit', cost: [9000, 68000, 310000], does: ['Cool enough for Steamy Slope, 18 to 38 m', 'Cool enough for Pepper Reef, 38 to 60 m. Has a headlamp', 'Cool enough for The Forge, 60 to 86 m'], full: 'You could nap in a toaster' },
    sub: { n: 'Blaze', cost: [780000, 1700000, 2700000], does: ['Carries you to the Heart of the Volcano, 86 to 120 m. You never get hot on his back', 'You need half as much air on his back', 'He helps you catch fish from further away'], full: 'Best horse in the sea', needs: 'Buy the best Fireproof Suit first' },
    cool: { n: 'Ice Vest', cost: [1500, 23000, 155000, 700000], v: [24, 31, 41, 55, 76], does: v => `It takes ${v} seconds to overheat`, full: 'Cooler than you have ever been' },
    air: { n: 'Thermos Tank', cost: [560, 8300, 58000, 330000], v: [22, 30, 40, 53, 70], does: v => `${v} seconds of air`, full: 'Keeps air cold for twelve hours' },
    rope: { n: 'Kebab Skewer', cost: [450, 6900, 50000, 290000], v: [4, 6, 8, 10, 13], does: v => `Holds ${v} fish`, full: 'Holds 13 fish' },
    fins: { n: 'Hot Sauce Fins', cost: [1500, 29000, 230000], v: [5.6, 6.5, 7.5, 8.6], does: ['Swim faster', 'Swim even faster', 'Swim like your feet are on fire'], full: 'Your feet are on fire' },
    wire: { n: 'Forged String', cost: [4600, 58000, 430000], v: [0, 1, 2, 4], does: ['First bite each dive breaks a tooth instead', 'Stops 2 bites each dive', 'Stops 4 bites each dive'], full: 'Stops 4 bites each dive' },
  }),
  diner: lines({
    stove: { n: 'Lava Grill', cost: [2700, 35000, 195000, 780000], v: [1, 1.2, 1.4, 1.6, 1.8], does: v => `All fish sell for ${pct(v)}% more`, full: 'Fish sell for 80% more' },
    table: { n: 'More Moorings', cost: [1900, 58000], v: [3, 4, 5], does: v => `Room for ${v} orders at once`, full: 'Every rope is taken' },
    sign: { n: 'Flaming Sign', cost: [6000, 82000, 580000], v: [2, 2.5, 3, 3.5], does: v => `Today's special pays ${v} times as much`, full: 'The fire department has questions' },
  }),
};

export const AREAS = { home, fjord, ghost, volcano };
// on the map, but not built yet
export const SOON = [];
// how much of a water is done: every level of its gear and diner, and each Big One landed once. s: what the save has for it
export const progress = (a, s) => { const L = { ...a.gear, ...a.diner }, got = Object.keys(L).reduce((n, k) => n + Math.min(L[k].cost.length, s?.gear?.[k] || 0), 0); return { gear: got, all: Object.values(L).reduce((n, q) => n + q.cost.length, 0), bigs: a.bigs.filter(b => s?.bigs?.[b.id]?.n > 0).length }; };
// the sailing half of opening a water. plus: River+ level unlocked, build: best Build-as-You-Go distance
export const beaten = (a, plus, build) => plus >= (a.plus || 0) && build >= (a.build || 0);
export const finished = (a, s) => { const p = progress(a, s); return p.gear >= p.all && p.bigs >= a.bigs.length; };
export const EVERY = { ...home.fish, ...fjord.fish, ...ghost.fish, ...volcano.fish }; // every fish there is, for drawing them anywhere
