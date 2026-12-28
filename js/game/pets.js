// Max Fun pets: a companion that swims (or floats, or paddles along in an inner tube or dinghy) just ahead of your boat.
// Every few seconds it zips off and bonks the nearest obstacle or attacker ahead: rocks, logs, ships, monsters, bank
// shooters, boss minions. Obstacles (rocks, walls, logs, barrels) break in one bonk. It never hurts friendly creatures, can't be hurt, and nothing collides with it.
// 104 pets, 4 rarities. Each comes from the Mystery Pet Box in the Shop (never the same pet twice); pick yours in the Pets tab.
import { boomFx } from './explosions.js';
import { targets, hitTarget } from './actives.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';
import { skin } from './mobshade.js';
import { trickOf, strength, recharge, updateTrick, chargeStep, drawTricks, MAX_LV } from './pet-powers.js';
import { setPets, drawKind, litPet, star4, eyePair, fluff, fur, dk, lt, blush, smile, ripples, onTop, circle, ell, curve } from './pet-art.js';

export const RARITY = [
  { name: 'Common',    col: '#9fd6a8', power: 0.35, cd: 2.4, weight: 60 },
  { name: 'Rare',      col: '#6fc3ff', power: 0.5,  cd: 2.0, weight: 28 },
  { name: 'Epic',      col: '#c88bff', power: 0.7,  cd: 1.7, weight: 10 },
  { name: 'Legendary', col: '#ffd23a', power: 1.0,  cd: 1.4, weight: 2 },
];
export const PET_BOX = { cost: 10000 };

// ride: swim (paddling, head above water), back (floating on its back), tube (in an inner tube), dinghy (in a little boat), ice (on an ice floe), hover (on a hoverboard)
// ears: round, pointy, long, floppy, tiny, none     face: cat, dog, bear, pig, beak, bill, fish, none
// pattern: mask, patches, stripes, spots, stars, sprinkles, blaze, none     extra: things added on top
const P = (id, name, r, ride, body, belly, accent, ears, face, pattern = 'none', extra = []) => ({ id, name, r, ride, body, belly, accent, ears, face, pattern, extra });
export const PETS = [
  // ---- common ----
  P('otter', 'Otter', 0, 'back', '#8a5a34', '#d9b48a', '#5a3a1e', 'tiny', 'bear', 'none', ['shell']),
  P('kitty', 'Kitty', 0, 'tube', '#f2a04a', '#ffe2bd', '#c86a1e', 'pointy', 'cat', 'stripes'),
  P('duck', 'Duck', 0, 'swim', '#ffd84a', '#fff1a8', '#ff9a1e', 'none', 'bill'),
  P('panda', 'Panda', 0, 'tube', '#ffffff', '#ffffff', '#222222', 'round', 'bear', 'patches'),
  P('puppy', 'Puppy', 0, 'dinghy', '#b47a44', '#f2d7b0', '#6a4422', 'floppy', 'dog'),
  P('bunny', 'Bunny', 0, 'tube', '#f4f0ea', '#ffd6e6', '#ff9ab8', 'long', 'cat'),
  P('frog', 'Froggy', 0, 'swim', '#5fc85a', '#d6f2a0', '#2f8a2a', 'none', 'none', 'spots', ['frogeyes']),
  P('penguin', 'Penguin', 0, 'floe', '#2a3240', '#ffffff', '#ff9a1e', 'none', 'beak', 'blaze'),
  P('piglet', 'Piglet', 0, 'tube', '#ffb6c8', '#ffd6e0', '#e87a98', 'floppy', 'pig'),
  P('hamster', 'Hamster', 0, 'dinghy', '#e8b070', '#fff2dc', '#b07a3a', 'tiny', 'cat', 'blaze', ['cheeks']),
  P('chick', 'Chick', 0, 'tube', '#ffe25a', '#fff6b0', '#ff9a1e', 'none', 'beak', 'none', ['tuft']),
  P('mouse', 'Mouse', 0, 'dinghy', '#b8b8c4', '#f2e6ea', '#ff9ab8', 'round', 'cat', 'none', ['bigears']),
  P('seal', 'Seal Pup', 0, 'swim', '#c4ccd6', '#eef2f6', '#5a6470', 'none', 'dog', 'spots', ['whiskers']),
  P('raccoon', 'Raccoon', 0, 'dinghy', '#8a8c94', '#e6e6ea', '#2a2c32', 'pointy', 'dog', 'mask'),
  P('koala', 'Koala', 0, 'tube', '#9aa2ac', '#e6eaee', '#3a3e46', 'round', 'bear', 'none', ['fluffyears', 'bignose']),
  P('beaver', 'Beaver', 0, 'swim', '#9a6234', '#d6a87a', '#5a3418', 'tiny', 'bear', 'none', ['teeth']),
  P('hedgehog', 'Hedgehog', 0, 'tube', '#e8c89a', '#fff0d8', '#6a4a2a', 'tiny', 'pig', 'none', ['spikes']),
  P('lamb', 'Lamb', 0, 'dinghy', '#f8f4ee', '#ffe6ea', '#3a3a3a', 'floppy', 'none', 'none', ['wool', 'darkface']),
  P('calf', 'Calf', 0, 'tube', '#ffffff', '#ffd6e0', '#2a2a2a', 'floppy', 'pig', 'spots', ['littlehorns']),
  P('goldfish', 'Goldfish', 0, 'swim', '#ff8a2a', '#ffd08a', '#ff5a1a', 'none', 'fish', 'none', ['finears', 'fin']),
  P('crab', 'Crab', 0, 'swim', '#ff5a3a', '#ffb08a', '#c82a1a', 'none', 'none', 'none', ['claws', 'stalkeyes']),
  P('turtle', 'Turtle', 0, 'swim', '#7ac86a', '#d6f2b0', '#3a7a3a', 'none', 'none', 'none', ['turtleshell']),
  P('owl', 'Owl', 0, 'dinghy', '#a07850', '#f2dcb8', '#5a3a1e', 'pointy', 'beak', 'none', ['owleyes']),
  P('bearcub', 'Bear Cub', 0, 'tube', '#8a5a34', '#d9b48a', '#4a2e16', 'round', 'bear'),
  // ---- rare ----
  P('fox', 'Fox', 1, 'dinghy', '#ff8a2a', '#ffffff', '#3a2a1e', 'pointy', 'dog', 'blaze'),
  P('redpanda', 'Red Panda', 1, 'tube', '#d8562a', '#fff2e6', '#5a1e0e', 'pointy', 'bear', 'mask', ['whitecheeks']),
  P('tiger', 'Tiger Cub', 1, 'tube', '#ff9a2a', '#fff2dc', '#2a1a10', 'round', 'cat', 'stripes'),
  P('lion', 'Lion Cub', 1, 'dinghy', '#f2b84a', '#fff0c8', '#b8701e', 'round', 'cat', 'none', ['mane']),
  P('axolotl', 'Axolotl', 1, 'swim', '#ffb0d0', '#ffe0ec', '#ff5a9a', 'none', 'none', 'none', ['gills']),
  P('octopus', 'Octopus', 1, 'swim', '#c85ab8', '#f2a8e6', '#7a2a6a', 'none', 'none', 'spots', ['tentacles']),
  P('jelly', 'Jellyfish', 1, 'swim', '#9ad8ff', '#e6f6ff', '#5ab0e8', 'none', 'none', 'none', ['jelly']),
  P('shark', 'Shark Pup', 1, 'swim', '#7a94aa', '#eef2f6', '#4a5e70', 'none', 'none', 'blaze', ['fin', 'sharkgrin']),
  P('puffin', 'Puffin', 1, 'swim', '#2a2c32', '#ffffff', '#ff6a2a', 'none', 'beak', 'blaze', ['puffbeak']),
  P('sloth', 'Sloth', 1, 'tube', '#a8906a', '#e6d6b8', '#4a3a28', 'none', 'none', 'mask', ['sleepy']),
  P('dalmatian', 'Dalmatian', 1, 'dinghy', '#ffffff', '#ffffff', '#222222', 'floppy', 'dog', 'spots'),
  P('snowleopard', 'Snow Leopard', 1, 'tube', '#e6e8ee', '#ffffff', '#5a5e6a', 'round', 'cat', 'spots'),
  P('polarbear', 'Polar Bear', 1, 'swim', '#f6f8fa', '#ffffff', '#2a2a2a', 'round', 'bear'),
  P('narwhal', 'Narwhal', 1, 'swim', '#8ab0d6', '#e6f0fa', '#4a6a8a', 'none', 'none', 'spots', ['tusk']),
  // ---- epic ----
  P('unicorn', 'Unicorn', 2, 'dinghy', '#ffffff', '#ffe6f6', '#ff8ad6', 'pointy', 'dog', 'none', ['horn', 'rainbowmane']),
  P('dragon', 'Baby Dragon', 2, 'swim', '#5ac85a', '#e6f2a0', '#2a7a2a', 'pointy', 'dog', 'none', ['horns', 'wings']),
  P('icedragon', 'Ice Dragon', 2, 'swim', '#8ad6ff', '#e6faff', '#3a8ac8', 'pointy', 'dog', 'none', ['horns', 'wings', 'frost']),
  P('phoenix', 'Phoenix Chick', 2, 'tube', '#ff6a2a', '#ffd04a', '#c82a1a', 'none', 'beak', 'none', ['flames', 'wings']),
  P('galaxycat', 'Galaxy Cat', 2, 'tube', '#4a2a8a', '#8a6ad6', '#ffffff', 'pointy', 'cat', 'stars', ['glow']),
  P('robopup', 'Robo Pup', 2, 'dinghy', '#aab4c0', '#dfe6ee', '#4a5462', 'pointy', 'dog', 'none', ['antenna', 'roboeyes']),
  P('ghost', 'Ghostie', 2, 'swim', '#f4f6ff', '#ffffff', '#8a90b8', 'none', 'none', 'none', ['ghost']),
  P('gothsloth', 'Goth Sloth', 2, 'tube', '#6e6470', '#d6d0d8', '#1a1018', 'none', 'none', 'none', ['goth']),
  P('candybear', 'Candy Bear', 2, 'tube', '#ff8ac8', '#ffd6ec', '#c84a8a', 'round', 'bear', 'sprinkles'),
  // ---- legendary ----
  P('goldotter', 'Golden Otter', 3, 'back', '#ffc63a', '#fff0a8', '#c88a1a', 'tiny', 'bear', 'none', ['shell', 'crown', 'sparkle']),
  P('kraken', 'Kraken Prince', 3, 'swim', '#7a3ab8', '#c89aff', '#3a1a6a', 'none', 'none', 'spots', ['tentacles', 'crown', 'sparkle']),
  P('starwhale', 'Star Whale', 3, 'swim', '#2a4a8a', '#8ab0e6', '#ffe25a', 'none', 'fish', 'stars', ['spout', 'sparkle']),
  P('diamonddragon', 'Diamond Dragon', 3, 'swim', '#bfefff', '#ffffff', '#5ac8ff', 'pointy', 'dog', 'none', ['horns', 'wings', 'gem', 'sparkle']),
  // ---- 50 more ----
  P('capybara', 'Capybara', 0, 'swim', '#a8784a', '#c89a6a', '#5a3a1e', 'tiny', 'bear', 'none', ['bignose']),
  P('hippo', 'Hippo', 0, 'swim', '#9a8ab8', '#d8c8e6', '#6a5a8a', 'tiny', 'pig'),
  P('elephant', 'Elephant', 0, 'dinghy', '#a8b0bc', '#d6dce4', '#ff9ab8', 'none', 'none', 'none', ['bigears', 'trunk']),
  P('giraffe', 'Giraffe', 0, 'tube', '#ffc85a', '#fff0c8', '#b8701e', 'pointy', 'dog', 'spots', ['littlehorns']),
  P('zebra', 'Zebra', 0, 'tube', '#ffffff', '#e6e6e6', '#222222', 'pointy', 'dog', 'stripes'),
  P('fawn', 'Fawn', 0, 'dinghy', '#c8844a', '#fff0dc', '#ffffff', 'pointy', 'dog', 'spots'),
  P('moose', 'Moose', 0, 'swim', '#6a4428', '#a8784a', '#3a2412', 'tiny', 'bear', 'none', ['antlers']),
  P('squirrel', 'Squirrel', 0, 'dinghy', '#d8782a', '#ffe6c8', '#8a4414', 'pointy', 'cat', 'blaze', ['cheeks']),
  P('chipmunk', 'Chipmunk', 0, 'tube', '#b8844a', '#fff0d8', '#4a2a12', 'round', 'cat', 'stripes', ['cheeks']),
  P('goat', 'Goat', 0, 'dinghy', '#f2eee6', '#ffe6ea', '#8a7a6a', 'floppy', 'dog', 'none', ['littlehorns']),
  P('donkey', 'Donkey', 0, 'tube', '#9aa0a8', '#e6e6ea', '#4a4e56', 'long', 'dog'),
  P('llama', 'Llama', 0, 'dinghy', '#f2e2c8', '#ffffff', '#c8a87a', 'long', 'none', 'none', ['wool']),
  P('parrot', 'Parrot', 0, 'dinghy', '#3ac85a', '#ffe25a', '#ff5a2a', 'none', 'beak', 'none', ['tuft']),
  P('flamingo', 'Flamingo', 0, 'swim', '#ff8ab8', '#ffd0e4', '#2a2a2a', 'none', 'beak'),
  P('swan', 'Swan', 0, 'swim', '#ffffff', '#f2f2f2', '#ff8a2a', 'none', 'beak', 'none', ['tuft']),
  P('pelican', 'Pelican', 0, 'swim', '#f2f2f6', '#ffffff', '#ffb82a', 'none', 'bill'),
  P('toucan', 'Toucan', 0, 'dinghy', '#2a2a32', '#ffffff', '#ff8a2a', 'none', 'beak', 'blaze', ['puffbeak']),
  P('snail', 'Snail', 0, 'swim', '#c8d68a', '#e6f2b8', '#8a6a3a', 'none', 'none', 'none', ['shellback', 'stalkeyes']),
  P('bee', 'Bumblebee', 0, 'tube', '#ffd23a', '#fff0a8', '#2a2a2a', 'none', 'none', 'stripes', ['antenna', 'wings', 'clearwings']),
  P('ladybug', 'Ladybug', 0, 'tube', '#e8323c', '#ffb0b0', '#1a1a1a', 'none', 'none', 'spots', ['antenna']),
  P('walrus', 'Walrus', 0, 'swim', '#a8744a', '#d8a87a', '#5a3a1e', 'none', 'bear', 'none', ['tusks2', 'whiskers']),
  P('manatee', 'Manatee', 0, 'swim', '#9aa8b0', '#c8d2d8', '#5a6870', 'none', 'bear', 'none', ['whiskers']),
  P('wolf', 'Wolf', 1, 'dinghy', '#7a8290', '#e6e8ee', '#3a3e48', 'pointy', 'dog', 'blaze'),
  P('husky', 'Husky', 1, 'tube', '#6a7484', '#ffffff', '#2a2e38', 'pointy', 'dog', 'blaze', ['blueeyes']),
  P('corgi', 'Corgi', 1, 'dinghy', '#f2a04a', '#ffffff', '#c86a1e', 'pointy', 'dog', 'blaze'),
  P('shiba', 'Shiba', 1, 'tube', '#e8a050', '#fff2e0', '#b06a20', 'pointy', 'dog', 'blaze'),
  P('arcticfox', 'Arctic Fox', 1, 'tube', '#f6f8fc', '#ffffff', '#9ab0c8', 'pointy', 'dog'),
  P('lemur', 'Lemur', 1, 'tube', '#a8acb4', '#ffffff', '#2a2a2e', 'pointy', 'cat', 'mask', ['owleyes']),
  P('meerkat', 'Meerkat', 1, 'dinghy', '#d8b07a', '#f2e0c0', '#5a3a1e', 'tiny', 'dog', 'mask'),
  P('platypus', 'Platypus', 1, 'swim', '#8a5a34', '#c89a6a', '#3a3a3a', 'none', 'bill'),
  P('puffer', 'Pufferfish', 1, 'swim', '#ffd25a', '#fff2c0', '#c8a020', 'none', 'fish', 'spots', ['spikes', 'finears']),
  P('seahorse', 'Seahorse', 1, 'swim', '#ff9a4a', '#ffd8b0', '#c85a1a', 'none', 'fish', 'none', ['fin', 'tuft']),
  P('clownfish', 'Clownfish', 1, 'swim', '#ff7a1a', '#ffb070', '#ffffff', 'none', 'fish', 'stripes', ['finears']),
  P('stingray', 'Stingray', 1, 'swim', '#5a8ab0', '#d0e6f2', '#2a4a6a', 'none', 'none', 'spots', ['wings']),
  P('seaotter', 'Sea Otter', 1, 'back', '#6a5a4a', '#c8b8a0', '#3a2e22', 'tiny', 'bear', 'none', ['shell']),
  P('pangolin', 'Pangolin', 1, 'log', '#a8885a', '#e6d0a8', '#6a4a28', 'tiny', 'none'),
  P('koi', 'Koi', 1, 'swim', '#ffffff', '#fff0e6', '#ff5a1a', 'none', 'fish', 'patches', ['pondkoi']),
  P('frogprince', 'Frog Prince', 2, 'swim', '#4ac85a', '#c8f2a0', '#1a7a2a', 'none', 'none', 'none', ['frogeyes', 'crown']),
  P('vampbat', 'Vampire Bat', 2, 'dinghy', '#5a3a7a', '#8a6aaa', '#2a1a3a', 'pointy', 'none', 'none', ['wings', 'fangs']),
  P('angelcat', 'Angel Cat', 2, 'tube', '#ffffff', '#fff6fa', '#ffd6e8', 'pointy', 'cat', 'none', ['halo', 'wings']),
  P('devilpup', 'Devil Pup', 2, 'dinghy', '#e83a3a', '#ffb0a0', '#8a1a1a', 'floppy', 'dog', 'none', ['devilhorns']),
  P('cloudpuff', 'Cloud Puff', 2, 'swim', '#f2f8ff', '#ffffff', '#b8d0f0', 'none', 'none', 'none', ['wool', 'rainbowmane']),
  P('lavaslime', 'Lava Slime', 2, 'swim', '#ff6a1a', '#ffd04a', '#c82a0a', 'none', 'none', 'none', ['flames', 'glow']),
  P('crystalturtle', 'Crystal Turtle', 2, 'swim', '#8ae0ff', '#e6faff', '#3ab0e8', 'none', 'none', 'none', ['turtleshell', 'gem']),
  P('pixelcat', 'Pixel Cat', 2, 'tube', '#5ad8a0', '#c8ffe6', '#1a6a4a', 'pointy', 'cat', 'pixel', ['roboeyes']),
  P('tanuki', 'Tanuki', 2, 'dinghy', '#8a6a4a', '#e6d0b0', '#2a1e14', 'round', 'bear', 'mask', ['leaf']),
  P('peacock', 'Peacock', 2, 'ice', '#1f5ad8', '#5ad0ff', '#1f9a6a', 'none', 'none'), // (these two are drawn in royal-art.js, and live in the stage Mackinac Menagerie too)
  P('whitetiger', 'White Tiger', 3, 'ice', '#fbfcff', '#ffffff', '#2c2f3c', 'round', 'cat'),
  P('cybergnome', 'Cyber Gnome', 3, 'hover', '#eef2fa', '#ffffff', '#3df0ff', 'none', 'none'), // (drawn in gnome34.js: hoverGnome)
  P('rainbowdragon', 'Rainbow Dragon', 3, 'swim', '#ff8ad6', '#fff0fa', '#8a5aff', 'pointy', 'dog', 'none', ['horns', 'wings', 'rainbowmane', 'sparkle']),
  P('sunlion', 'Sun Lion', 3, 'dinghy', '#ffc83a', '#fff2c0', '#ff7a1a', 'round', 'cat', 'none', ['mane', 'flames', 'crown', 'sparkle']),
  P('moonbunny', 'Moon Bunny', 3, 'tube', '#eef0ff', '#ffffff', '#9a8aff', 'long', 'cat', 'stars', ['moon', 'sparkle']),
  P('goldenduck', 'Golden Duck', 3, 'swim', '#ffcc2a', '#fff2a0', '#ff8a1a', 'none', 'bill', 'none', ['crown', 'sparkle']),
];
// 🎣 Fish pets: from the Deep Sea Diner's prize boxes, and they only come on the Fishing River (fishing.js FISH_PETS has their boosts).
// Not in PETS, so they're never in the Mystery Pet Box or the Pets tab.
export const FISH_PET_DEFS = [
  P('fp_puffer', 'Puffer', 1, 'swim', '#ffd25a', '#fff2c0', '#c8a020', 'none', 'fish', 'spots', ['spikes', 'finears']),
  P('fp_sword', 'Swordfish', 2, 'swim', '#4a6ad8', '#b8c8ff', '#2a3a8a', 'none', 'fish', 'stripes', ['fin', 'finears']),
  P('fp_koi', 'Golden Koi', 3, 'swim', '#ffd23a', '#fff6c0', '#ff8a1a', 'none', 'fish', 'patches', ['pondkoi', 'sparkle']), // drawn its own way: a pond koi seen from above (drawPondKoi)
];
export const PET_BY_ID = Object.fromEntries([...PETS, ...FISH_PET_DEFS].map(p => [p.id, p])); setPets(PET_BY_ID);

/* ---------- drawing (pet-art.js draws each kind; here: who rides how) ---------- */
const has = (p, e) => p.extra.includes(e);
const TALL = { cybergnome: 0.9, peacock: 0.9, whitetiger: 0.95, pangolin: 0.88, giraffe: 0.82, llama: 0.83, moose: 0.84, bunny: 0.86, moonbunny: 0.86, unicorn: 0.86, donkey: 0.87, dragon: 0.88, icedragon: 0.88, diamonddragon: 0.88, rainbowdragon: 0.88 }; // on cards, long necks and ears shrink to fit (opts.card)
export function drawPet(g, p, x, y, k, t, opts = {}) {
  t = Math.max(0, t); // (a screen's first picture can come a hair before its clock starts)
  if (opts.card && TALL[p.id]) { y += (1 - TALL[p.id]) * k * 19; k *= TALL[p.id]; }
  const bob = opts.still ? 0 : Math.sin(t * 2.5 + p.id.length) * 1.2;
  g.save(); g.translate(x, y + bob); g.scale(k, k);
  if (opts.silhouette) g.filter = 'brightness(0) opacity(.35)';
  const draw = q => { q.lineCap = 'round'; q.lineJoin = 'round'; q.save(); if (p.ride === 'back') drawBack(q, p, t, !opts.noWater); else if (has(p, 'pondkoi')) { if (p.id === 'koi') q.scale(1.22, 1.22); drawPondKoi(q, t, KOI[p.id]); skin(q, 'scales', 0, 0, 16, 9, 15, 0.9); } else drawKind(q, p, t, !opts.noWater); q.restore();
    if (has(p, 'sparkle')) for (let i = 0; i < 5; i++) { const a = t * 1.2 + i * 1.257, r = 21 + Math.sin(t * 3 + i) * 3, b = 0.5 + 0.5 * Math.sin(t * 4 + i * 2); q.fillStyle = `rgba(255,240,150,${b})`; star4(q, Math.cos(a) * r, Math.sin(a) * r * 0.75 - 4, 0.8 + b * 0.8); } };
  if (opts.silhouette) draw(g); else litPet(g, draw);
  g.restore();
}
// 🐟 the Golden Koi: a pond koi seen from above, its body swaying in an S inside a ring of ripples
// back (light, middle, shade), fins, four patches, black marks, whiskers, sparkles
const KOI = { fp_koi: { b: ['#fff6c8', '#ffd23a', '#e8960e'], f: ['rgba(255,160,60,.85)', 'rgba(255,170,70,.85)'], p: ['#ff5a1a', '#e8401a'], w: '#e8941a', gold: true }, koi: { b: ['#ffffff', '#fffaf4', '#c8d4e0'], f: ['rgba(255,250,244,.88)', 'rgba(255,238,228,.9)'], p: ['#f2401a', '#e8340e'], k: '#1c1c26', w: '#e8b8a0' } };
function drawPondKoi(g, t, C) {
  for (let i = 0; i < 2; i++) { const p = (t * 0.5 + i * 0.5) % 1; g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - p)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 3, 10 + p * 12, 6 + p * 7, 0, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = 'rgba(0,30,60,.25)'; ell(g, 1.5, 4.5, 15, 7);
  // the spine: head at the right, tail at the left, swaying more toward the tail
  const N = 10, sp = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1); sp.push({ x: 13 - u * 25, y: Math.sin(t * 5 - u * 3) * 3.2 * u, w: u < 0.25 ? 4.4 + u * 6 : 6 * (1 - (u - 0.25) / 0.75 * 0.82) }); }
  const T = sp[N - 1], T2 = sp[N - 2], ta = Math.atan2(T.y - T2.y, T.x - T2.x);
  // tail fan and side fins (see-through orange)
  g.save(); g.translate(T.x, T.y); g.rotate(ta + Math.sin(t * 5 - 3) * 0.35); // pointing out behind the body
  g.fillStyle = C.f[0]; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(6, -8, 11, -7); g.quadraticCurveTo(8, 0, 11, 7); g.quadraticCurveTo(6, 8, -1, 0); g.fill(); if (!C.gold) { g.strokeStyle = 'rgba(200,90,50,.4)'; g.lineWidth = 0.5; for (const q of [-5, -2.4, 0, 2.4, 5]) { g.beginPath(); g.moveTo(1, q * 0.2); g.quadraticCurveTo(5, q * 0.8, 9.4, q); g.stroke(); } } g.restore();
  for (const s of [-1, 1]) { g.fillStyle = C.f[1]; g.beginPath(); g.moveTo(7, sp[2].y + s * 4); g.quadraticCurveTo(3.5, sp[2].y + s * (11 + Math.sin(t * 6 + s) * 1.5), -0.5, sp[3].y + s * 5.5); g.closePath(); g.fill(); }
  // one smooth outline around the spine
  const L = [], R = [];
  for (let i = 0; i < N; i++) { const a = sp[Math.min(N - 1, i + 1)], b = sp[Math.max(0, i - 1)], ang = Math.atan2(a.y - b.y, a.x - b.x) + Math.PI / 2; L.push([sp[i].x + Math.cos(ang) * sp[i].w, sp[i].y + Math.sin(ang) * sp[i].w]); R.push([sp[i].x - Math.cos(ang) * sp[i].w, sp[i].y - Math.sin(ang) * sp[i].w]); }
  const pts = [[sp[0].x + 3.2, sp[0].y], ...L, ...R.reverse()];
  const gr = g.createLinearGradient(0, -7, 0, 7); gr.addColorStop(0, C.b[0]); gr.addColorStop(0.45, C.b[1]); gr.addColorStop(1, C.b[2]);
  g.fillStyle = gr; g.beginPath(); g.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  for (let i = 1; i <= pts.length; i++) { const p0 = pts[i % pts.length], p1 = pts[(i + 1) % pts.length]; g.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); }
  g.closePath(); g.fill();
  // red-orange koi patches and a white saddle, following the sway
  if (C.gold) {
    g.fillStyle = C.p[0]; ell(g, sp[1].x, sp[1].y - 0.8, 3.6, 2.8, 0.2); ell(g, sp[5].x, sp[5].y + 0.8, 3, 2.1, -0.2);
    g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, sp[3].x, sp[3].y, 2.3, 1.7);
    g.fillStyle = C.p[1]; ell(g, sp[7].x, sp[7].y, 1.6, 1.1);
  } else { // white with bold red-orange patches and a few black marks
    g.fillStyle = C.p[0]; ell(g, sp[0].x + 0.4, sp[0].y, 2.7, 3, 0); ell(g, sp[2].x - 0.4, sp[2].y - 1.4, 3.7, 3.1, 0.3); ell(g, sp[3].x + 1, sp[3].y + 1.8, 2, 1.8); ell(g, sp[5].x - 0.6, sp[5].y + 0.4, 3.3, 2.5, -0.3); g.fillStyle = C.p[1]; ell(g, sp[8].x + 0.4, sp[8].y, 1.9, 1.2);
    g.fillStyle = C.k; ell(g, sp[1].x - 0.6, sp[1].y + 3.2, 1.7, 1, 0.3); ell(g, sp[4].x + 0.4, sp[4].y - 2.6, 1.6, 0.9, -0.3); ell(g, sp[6].x - 0.6, sp[6].y + 1.7, 1.2, 0.7, 0.3);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(sp[2].x, sp[2].y); g.lineTo(sp[4].x, sp[4].y); g.lineTo(sp[6].x, sp[6].y); g.stroke();
  }
  // a shine down the back
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sp[1].x, sp[1].y - 2.4); for (let i = 2; i < 7; i++) g.lineTo(sp[i].x, sp[i].y - sp[i].w * 0.45); g.stroke();
  // ✨ sparkles: glints that twinkle on its golden back, and a few left twinkling in the water behind it
  if (C.gold) for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i * 0.27) % 1, P = sp[1 + (i * 2) % 7], a = Math.sin(k * Math.PI);
    g.fillStyle = `rgba(255,255,255,${a})`; star4(g, P.x + (i % 2 ? 1 : -1), P.y + (i % 2 ? -1.5 : 1.5), 0.9 * a + 0.2); }
  if (C.gold) for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1, a = 1 - k; g.fillStyle = `rgba(255,236,140,${a * 0.9})`;
    star4(g, -27 - k * 16, Math.sin(i * 2.1 + t) * 5 + (i - 1.5) * 3, 0.9 * a + 0.3); }
  // eyes and whiskers
  g.fillStyle = '#1a1a2a'; for (const s of [-1, 1]) ell(g, 13.2, sp[0].y + s * 2.6, 1.1, 1.2);
  g.strokeStyle = C.w; g.lineWidth = 0.8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(15.6, sp[0].y + s * 1.2); g.quadraticCurveTo(18.5, s * (3 + Math.sin(t * 4)), 19.5, s * 5); g.stroke(); }
}
// Floating on its back like an otter: belly up, holding a shell, little feet paddling
function drawBack(g, p, t, water) {
  g.rotate(Math.sin(t * 1.6) * 0.06); if (water) ripples(g, t, 25, 5); const c = p.body, k = Math.sin(t * 3) * 0.8;
  for (const [q, w] of [[dk(c, 0.3), 5.6], [c, 4.4]]) curve(g, q, w, 16, 0, 24, 4 + k, 28, -2 + k); // tail
  g.fillStyle = dk(c, 0.28); fluff(g, 4, 0.8, 17, 9.4, 1.2, t, 30); g.fillStyle = c; fluff(g, 4, 0, 16.4, 8.8, 1.2, t, 30); g.fillStyle = p.belly; fluff(g, 5, -1, 11.4, 6, 0.9, t, 22);
  for (const [x, y, s] of [[18.6, -4, 1], [18, 4.6, -1]]) { g.fillStyle = dk(c, 0.35); ell(g, x, y + k * s * 0.6, 3.8, 3, 0.4); g.fillStyle = '#c8907a'; for (let i = 0; i < 3; i++) circle(g, x + 1 + i * 0.5, y - 1.6 + i * 1.5 + k * s * 0.6, 0.8); } // webbed feet
  if (has(p, 'shell')) { g.fillStyle = '#c87a92'; g.beginPath(); g.arc(6, -2, 5.2, Math.PI, 0); g.quadraticCurveTo(6, 1.4, 0.8, -2); g.fill(); g.fillStyle = '#ffd6e2'; g.beginPath(); g.arc(6, -2.4, 4.6, Math.PI, 0); g.quadraticCurveTo(6, 0.4, 1.4, -2.4); g.fill(); for (let i = -2; i <= 2; i++) curve(g, '#e08aa4', 0.6, 6, -1.6, 6 + i * 1.2, -4, 6 + i * 1.9, -6 + Math.abs(i) * 0.5); }
  const hug = Math.sin(t * 2.2) * 0.5; // two arms from the shoulders, both paws round the shell
  for (const [s, y0, mx, my] of [[-1, -6.6, 3, -9.4], [1, 6, 4, 8.4]]) { const px = s < 0 ? 4.4 : 7.4, py = s < 0 ? -6.6 + hug : 1.8 + hug; for (const [q, w] of [[dk(c, 0.42), 5], [dk(c, 0.06), 3.8]]) curve(g, q, w, -4, y0, mx, my, px, py);
    g.fillStyle = dk(c, 0.42); ell(g, px + 0.4, py, 2.9, 2.6); g.fillStyle = dk(c, 0.06); ell(g, px + 0.4, py, 2.3, 2); g.strokeStyle = 'rgba(30,14,6,.65)'; g.lineWidth = 0.5; for (const d of [-0.8, 0, 0.8]) { g.beginPath(); g.moveTo(px + 0.4 + d, py - s * 0.6); g.lineTo(px + 0.4 + d * 1.3, py - s * 1.9); g.stroke(); } }
  fur(g, 5, 0, 18, 10, 26, 0.85); g.save(); g.translate(-13, -2); g.rotate(-0.22 + Math.sin(t * 0.9) * 0.06);
  for (const s of [-1, 1]) { g.fillStyle = dk(c, 0.3); circle(g, s * 8, -6.4, 2.9); g.fillStyle = p.accent; circle(g, s * 8, -6.6, 1.7); }
  g.fillStyle = dk(c, 0.26); fluff(g, 0, 0.6, 10.4, 9.4, 1.2, t, 24); g.fillStyle = c; fluff(g, 0, 0, 9.8, 8.8, 1.2, t, 24); g.fillStyle = lt(p.belly, 0.1); fluff(g, 0, 3.6, 7, 4.8, 0.7, t, 16); fur(g, 0, 0, 14, 12, 25, 0.8);
  blush(g, 3.4, 7, 2.4); eyePair(g, p, -1, t, { x: 4.2, r: 2.5 }); g.fillStyle = '#2a1614'; ell(g, 0, 1.9, 2, 1.4); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -0.6, 1.4, 0.6, 0.35); smile(g, 3.6, 2.2);
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.45; for (const s of [-1, 1]) for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 3, 3.4 + d * 0.5); g.lineTo(s * 11.4, 3.4 + d * 2.2); g.stroke(); }
  onTop(g, p, 0.6, t); g.restore();
}

/* ---------- in the run ---------- */
const PET_K = 2.2; // drawing scale: about as big as the otters on the river
export function startPet(run, id, lv = 1) { // lv: its level (meta.js petLv)
  const def = PET_BY_ID[id];
  if (!def) { run.pet = null; return; }
  const b = run.boat;
  run.pet = { def, x: b.x + 260, y: b.y, t: 0, cd: 1.5, dash: null, hits: 0, face: 1, lv, trick: trickOf(def), tricks: 0 };
  if (run.pet.trick) { run.pet.k = strength(def, lv); run.pet.pwMax = recharge(def, lv); run.pet.pw = run.pet.pwMax * 0.45; }
}
export function updatePet(run, dt, api, H = {}) { // H: what its trick may do (pet-powers.js updateTrick)
  const P = run.pet, boat = run.boat;
  if (!P) return;
  P.t += dt;
  const R0 = RARITY[P.def.r], R = run.fun?.perks?.petpow ? { ...R0, power: R0.power * 2, cd: R0.cd / 2 } : R0; // (Pet Power upgrade)
  const sp = Math.hypot(boat.vx, boat.vy), fx = sp > 30 ? boat.vx / sp : 1, fy = sp > 30 ? boat.vy / sp : 0;
  const live = !run.over && boat.blocks.length;
  updateTrick(run, P, dt, api, H); if (live && chargeStep(run, P, dt, api)) return;
  if (P.dash) { // zipping to a target
    const d = P.dash, o = d.o, dx = o.x - P.x, dy = o.y - P.y, dist = Math.hypot(dx, dy);
    d.t += dt;
    const gone = (o.rock && o.rock.dead) || (o.log && o.log.dead) || (o.bank && o.bank.dead) || (o.flyer && (o.flyer.state === 'leave' || o.flyer.gone)) || (o.minion && o.minion.dead) || (o.boss && o.boss.dead) || (o.ship && !o.ship.blocks.length);
    if (gone || d.t > 1.2 || !live) { P.dash = null; P.cd = 0.4; }
    else if (dist < (o.r || 20) + 14) {
      // obstacles (rocks, walls, waterfall rocks, logs, barrels) break in one bonk; ships, monsters and bosses take R.power
      if (o.rock && !o.rock.giant) api.damageRock(o.rock, o.rock.hp + 1);
      else if (o.rock) hitTarget(run, o, api, R.power, P.x, P.y); // (the giant walls of The Great Walls take a normal bonk)
      else if (o.log) hitTarget(run, o, api, (o.log.hp + 1) / 200, P.x, P.y);
      else hitTarget(run, o, api, R.power, P.x, P.y);
      api.burst(P.x, P.y, R.col, 8, true); boomFx(run, P.x, P.y, 40, 'gold');
      sfx.squeak?.(P.x, P.y); sfx.boom?.(P.x, P.y);
      P.hits++; P.dash = null; P.cd = R.cd; P.bounce = 0.35;
    } else { const v = 1500 * dt; P.x += dx / dist * Math.min(v, dist); P.y += dy / dist * Math.min(v, dist); P.face = dx < 0 ? -1 : 1; }
    return;
  }
  // paddle along just ahead of the boat, weaving a little
  const side = Math.sin(P.t * 0.8) * 70;
  const ax = boat.x + fx * 250 - fy * side, ay = boat.y + fy * 250 + fx * side;
  const k = Math.min(1, dt * 3);
  P.x += (ax - P.x) * k; P.y += (ay - P.y) * k;
  if (P.bounce > 0) P.bounce -= dt;
  if (!live) return;
  if ((P.cd -= dt) > 0) return;
  // the nearest thing worth bonking, ahead of the boat
  let best = null, bd = 680;
  const pref = P.def.id === 'fp_puffer' ? o => !!o.rock : P.def.id === 'fp_sword' ? o => !o.rock && !o.log : null; // fish pets' favourite targets
  for (const o of targets(run, api)) {
    const d = Math.hypot(o.x - P.x, o.y - P.y) * (pref && !pref(o) ? 1.6 : 1);
    if (d > bd) continue;
    if ((o.x - boat.x) * fx + (o.y - boat.y) * fy < -60) continue; // not behind the boat
    bd = d; best = o;
  }
  if (best) P.dash = { o: best, t: 0 }; else P.cd = 0.3;
}
export function drawPetInRun(g, run) {
  const P = run.pet;
  if (!P) return;
  drawTricks(g, run);
  if (P.dash) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(P.x - (P.dash.o.x - P.x) * 0.15, P.y - (P.dash.o.y - P.y) * 0.15); g.stroke(); }
  const squash = P.bounce > 0 ? 1 + Math.sin(P.bounce * 20) * 0.08 : 1;
  g.save(); g.translate(P.x, P.y); g.scale(P.face * squash, 1 / squash);
  if (P.lv >= MAX_LV) { const a = 0.3 + 0.12 * Math.sin(P.t * 3), gr = g.createRadialGradient(0, 4, 10, 0, 4, 78); gr.addColorStop(0, `rgba(255,220,90,${a})`); gr.addColorStop(1, 'rgba(255,190,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 4, 78, 0, 7); g.fill(); } // (a level 10 pet glows)
  drawPet(g, P.def, 0, 0, PET_K, P.t);
  g.restore();
  if (P.trick) { // how charged its trick is, and the trick's picture when it goes off
    const u = 1 - Math.max(0, P.pw) / P.pwMax; g.save(); g.translate(P.x, P.y + 58); g.fillStyle = 'rgba(6,24,38,.55)'; g.beginPath(); g.roundRect(-24, -4, 48, 8, 4); g.fill(); g.fillStyle = u >= 1 ? '#8affa0' : '#ffd23a'; g.beginPath(); g.roundRect(-22.5, -2.5, Math.max(3, 45 * Math.min(1, u)), 5, 2.5); g.fill();
    if (P.pop > 0) { const k = 1.5 - P.pop, s = Math.min(1, k * 6) * (P.pop < 0.3 ? P.pop / 0.3 : 1); g.globalAlpha = Math.min(1, P.pop * 3); g.font = `${Math.round(34 * s) + 2}px sans-serif`; g.textAlign = 'center'; g.fillText(P.trick.icon, 0, -118 - k * 16); } g.restore();
  }
}

// Rolling the Mystery Pet Box: a pet you don't have yet, rarer ones less often
export function rollPet(owned) {
  const left = PETS.filter(p => !owned.includes(p.id));
  if (!left.length) return null;
  const total = left.reduce((s, p) => s + RARITY[p.r].weight, 0);
  let x = Math.random() * total;
  for (const p of left) { x -= RARITY[p.r].weight; if (x <= 0) return p; }
  return left[left.length - 1];
}
