// 📖 Every fish in the Deep Sea Diner, and the Big Ones: what they are, where they live and what the book says about them.
// The drawings are in art.js (the first 8 fish) and creatures.js (everything since).
// z: the depth it lives at (game.js ZONES). top, low: metres. r: size. many: how many swim around. kg: a usual weight
// rare: only one, and only now and then (1 rare, 2 legendary, 3 mythic: legends.js). sea: only there with that background on (looks.js SEAS). Neither is ever asked for in an order
import { LEGENDS } from './legends.js';
export const FISH = {
  nib: { n: 'Nibbler', pay: 4, z: 0, top: 4, low: 16, r: .42, c: '#ffd23f', c2: '#f08a24', many: 18, kg: .4, say: 'Eats anything. Including the menu.' },
  puff: { n: 'Puffer', pay: 7, z: 0, top: 9, low: 17, r: .5, c: '#ff8f4a', c2: '#fff0d0', many: 8, kg: .9, say: 'Full of hot air. And spikes.' },
  sock: { n: 'Sockfish', pay: 6, z: 0, top: 3, low: 15, r: .5, c: '#e8483a', many: 6, kg: .3, say: 'So this is where they all go. Always the left one.' },
  hat: { n: 'Top Hat Trout', pay: 60, z: 0, top: 6, low: 16, r: .55, c: '#7a8cf0', rare: 1, kg: 2.2, say: 'Would like to speak to the owner of the ocean.' },
  zip: { n: 'Zipper', pay: 14, z: 1, top: 20, low: 36, r: .42, c: '#ff6fae', c2: '#ffffff', many: 12, kg: .7, say: 'Gone before you finish this sentence.' },
  ray: { n: 'Pancake Ray', pay: 22, z: 1, top: 26, low: 36, r: .7, c: '#d99a52', c2: '#a8682c', many: 8, kg: 6, say: 'Comes with its own butter.' },
  taco: { n: 'Taco Fish', pay: 18, z: 1, top: 20, low: 34, r: .52, c: '#ffc24a', many: 7, kg: 1.1, say: 'It cooked itself. The chef is worried.' },
  disco: { n: 'Disco Perch', pay: 170, z: 1, top: 22, low: 36, r: .55, c: '#d8e4ff', rare: 1, kg: 3.3, say: 'Has been dancing since 1977. Cannot stop.' },
  glow: { n: 'Glow Squid', pay: 38, z: 2, top: 40, low: 56, r: .48, c: '#6ff5e0', c2: '#1d9c96', many: 12, kg: 1.4, say: 'Never needs a night light. IS the night light.' },
  gold: { n: 'Grumpy Grouper', pay: 60, z: 2, top: 49, low: 58, r: .85, c: '#ffa63a', c2: '#a8541c', many: 7, kg: 24, say: 'Has written several bad reviews of this place.' },
  tea: { n: 'Teapot Fish', pay: 48, z: 2, top: 40, low: 54, r: .56, c: '#5ac0e8', many: 7, kg: 2.6, say: 'Short and stout. Hot inside. Pour carefully.' },
  ghost: { n: 'Ghost Carp', pay: 420, z: 2, top: 42, low: 57, r: .65, c: '#e0f4ff', rare: 1, kg: .1, say: 'Weighs almost nothing. Says "boo" very quietly.' },
  eel: { n: 'Noodle Eel', pay: 100, z: 3, top: 62, low: 80, r: .62, c: '#b7f06a', c2: '#4f9a2e', many: 11, kg: 8, say: 'Best with soy sauce. Do not tell it that.' },
  king: { n: 'Shrimp King', pay: 180, z: 3, top: 74, low: 84, r: .72, c: '#ff7f6a', c2: '#ffd0c0', many: 5, kg: 4, say: 'His kingdom is one rock. He is very proud of the rock.' },
  cact: { n: 'Cactus Cod', pay: 140, z: 3, top: 61, low: 78, r: .62, c: '#5cc06a', many: 6, kg: 7, say: 'Lives in water. Still thirsty.' },
  clock: { n: 'Clockwork Tuna', pay: 1100, z: 3, top: 63, low: 82, r: .8, c: '#e8b04a', rare: 1, kg: 61, say: 'Nobody knows who winds it up. It is always four minutes late.' },
  blob: { n: 'Grumpy Blob', pay: 260, z: 4, top: 89, low: 112, r: .7, c: '#ffb0b8', many: 8, kg: 12, say: 'Looks better under pressure. Do not we all.' },
  bone: { n: 'Bonefish', pay: 340, z: 4, top: 94, low: 117, r: .68, c: '#f0ead0', many: 6, kg: 3, say: 'Already eaten. Somehow still swimming.' },
  star: { n: 'Star Eater', pay: 2600, z: 4, top: 98, low: 117, r: .8, c: '#8a7aff', rare: 1, kg: 99, say: 'There used to be more stars. We do not talk about it.' },
  flam: { n: 'Flamingo Fish', pay: 45, z: 0, top: 4, low: 16, r: .56, c: '#ff8ab0', sea: 'sunset', many: 2, kg: 2, say: 'Stands on one fin when it is tired.' },
  gum: { n: 'Gummy Guppy', pay: 70, z: 0, top: 5, low: 17, r: .5, c: '#7ae08a', sea: 'candy', many: 2, kg: .5, say: 'Three flavors. All of them are "fish".' },
  moon: { n: 'Moonfish', pay: 130, z: 1, top: 20, low: 35, r: .62, c: '#fff0b0', sea: 'moon', many: 2, kg: 14, say: 'Only comes out at night. Here it is always night.' },
  peng: { n: 'Penguin Fish', pay: 160, z: 1, top: 20, low: 35, r: .56, c: '#2a3450', sea: 'ice', many: 2, kg: 5, say: 'Dressed for dinner. Did not expect to BE dinner.' },
  magma: { n: 'Magma Molly', pay: 320, z: 2, top: 41, low: 57, r: .6, c: '#ff6a2a', sea: 'lava', many: 2, kg: 9, say: 'Arrives pre-cooked.' },
  ...LEGENDS.home,
  pixel: { n: 'Pixel Piranha', pay: 420, z: 2, top: 41, low: 57, r: .56, c: '#3affe8', sea: 'neon', many: 2, kg: .8, say: 'Runs at 8 bits. Bites at 16.' },
};
// The Big Ones: one asleep at every depth, back again the day after you catch it. hp: dashes it takes. hurt: air it costs you
// pay, pearls: for the first catch (after that a smaller pay and no pearls). big.js has the fights
// (other waters have theirs in areas.js)
export const BIGS = [
  { id: 'bertha', n: 'Big Bertha', z: 0, x: 23, y: 14, r: 1.9, hp: 3, hurt: 3, pay: 250, pearls: 10, kg: 180, c: '#ff9a3a', tip: 'She breathes in! Swim away from her mouth.', say: 'Swallowed three anchors and a piano. Still peckish.' },
  { id: 'stabs', n: 'Sir Stabs-a-Lot', z: 1, x: 9, y: 32, r: 2, hp: 3, hurt: 4, pay: 900, pearls: 20, kg: 420, c: '#7aa0f0', tip: 'He charges! Get out of the way and he sticks in the rock.', say: 'Challenged a lighthouse to a duel. Is waiting for its answer.' },
  { id: 'ink', n: 'Professor Ink', z: 2, x: 22, y: 53, r: 2.1, hp: 4, hurt: 5, pay: 2500, pearls: 30, kg: 650, c: '#c07af0', tip: 'Dodge the ink until he runs out!', say: 'Eight arms, eight pens, and terrible handwriting.' },
  { id: 'volta', n: 'Madame Volta', z: 3, x: 10, y: 77, r: 2.2, hp: 4, hurt: 5, pay: 6500, pearls: 45, kg: 880, c: '#6ad8ff', tip: 'Go through the gap in the rings, or dash across them!', say: 'Her high C cracked the Titanic. She says it was the iceberg.' },
  { id: 'old', n: 'Old Midnight', z: 4, x: 21, y: 110, r: 2.6, hp: 4, hurt: 9, pay: 16000, pearls: 75, kg: 4200, c: '#8a9aff', tip: 'Three charges in the dark. Watch his eyes!', say: 'Older than the sea. Remembers when it was all fields down here.' },
];
// ⭐ stars: how many to catch for each (rare and background fish need fewer), and how heavy the one for the third star must be
export const STARS = ['Bronze', 'Silver', 'Gold'], STAR_PEARLS = [1, 3, 6], WHOPPER = 1.8, starNeeds = f => (f.rare > 2 ? [1, 2, 4] : f.rare > 1 ? [1, 3, 6] : f.rare ? [2, 6, 15] : f.sea ? [3, 12, 40] : [10, 50, 150]);
// 🏆 the Big Ones come back tougher, five times. What each catch pays, next to the first one
export const TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'], RANK_PAY = [1, 1.2, 1.4, 1.7, 2.2], RANK_PEARLS = [1, .2, .3, .4, .8];
export const PAGES = Object.keys(FISH).length + BIGS.length; // pages in the book
export const BOOK_PRIZES = [[10, 10], [20, 25], [30, 75], [PAGES, 100]]; // [pages found, pearls]
