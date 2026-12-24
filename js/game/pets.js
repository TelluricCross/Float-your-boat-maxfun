// Max Fun pets: a companion that swims (or floats, or paddles along in an inner tube or dinghy) just ahead of your boat.
// Every few seconds it zips off and bonks the nearest obstacle or attacker ahead: rocks, logs, ships, monsters, bank
// shooters, boss minions. Obstacles (rocks, walls, logs, barrels) break in one bonk. It never hurts friendly creatures, can't be hurt, and nothing collides with it.
// 100 pets, 4 rarities. Each comes from the Mystery Pet Box in the Shop (never the same pet twice); pick yours in the Pets tab.
import { boomFx } from './explosions.js';
import { targets, hitTarget } from './actives.js';
import { sfx } from '../audio/sound.js';
import { rand } from '../util.js';

export const RARITY = [
  { name: 'Common',    col: '#9fd6a8', power: 0.35, cd: 2.4, weight: 60 },
  { name: 'Rare',      col: '#6fc3ff', power: 0.5,  cd: 2.0, weight: 28 },
  { name: 'Epic',      col: '#c88bff', power: 0.7,  cd: 1.7, weight: 10 },
  { name: 'Legendary', col: '#ffd23a', power: 1.0,  cd: 1.4, weight: 2 },
];
export const PET_BOX = { cost: 10000 };

// ride: swim (paddling, head above water), back (floating on its back), tube (in an inner tube), dinghy (in a little boat)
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
  P('penguin', 'Penguin', 0, 'swim', '#2a3240', '#ffffff', '#ff9a1e', 'none', 'beak', 'blaze'),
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
  P('pangolin', 'Pangolin', 1, 'tube', '#a8885a', '#e6d0a8', '#6a4a28', 'tiny', 'pig', 'none', ['spikes']),
  P('koi', 'Koi', 1, 'swim', '#ffffff', '#fff0e6', '#ff5a1a', 'none', 'fish', 'patches', ['finears']),
  P('frogprince', 'Frog Prince', 2, 'swim', '#4ac85a', '#c8f2a0', '#1a7a2a', 'none', 'none', 'none', ['frogeyes', 'crown']),
  P('vampbat', 'Vampire Bat', 2, 'dinghy', '#5a3a7a', '#8a6aaa', '#2a1a3a', 'pointy', 'none', 'none', ['wings', 'fangs']),
  P('angelcat', 'Angel Cat', 2, 'tube', '#ffffff', '#fff6fa', '#ffd6e8', 'pointy', 'cat', 'none', ['halo', 'wings']),
  P('devilpup', 'Devil Pup', 2, 'dinghy', '#e83a3a', '#ffb0a0', '#8a1a1a', 'floppy', 'dog', 'none', ['devilhorns']),
  P('cloudpuff', 'Cloud Puff', 2, 'swim', '#f2f8ff', '#ffffff', '#b8d0f0', 'none', 'none', 'none', ['wool', 'rainbowmane']),
  P('lavaslime', 'Lava Slime', 2, 'swim', '#ff6a1a', '#ffd04a', '#c82a0a', 'none', 'none', 'none', ['flames', 'glow']),
  P('crystalturtle', 'Crystal Turtle', 2, 'swim', '#8ae0ff', '#e6faff', '#3ab0e8', 'none', 'none', 'none', ['turtleshell', 'gem']),
  P('pixelcat', 'Pixel Cat', 2, 'tube', '#5ad8a0', '#c8ffe6', '#1a6a4a', 'pointy', 'cat', 'pixel', ['roboeyes']),
  P('tanuki', 'Tanuki', 2, 'dinghy', '#8a6a4a', '#e6d0b0', '#2a1e14', 'round', 'bear', 'mask', ['leaf']),
  P('rainbowdragon', 'Rainbow Dragon', 3, 'swim', '#ff8ad6', '#fff0fa', '#8a5aff', 'pointy', 'dog', 'none', ['horns', 'wings', 'rainbowmane', 'sparkle']),
  P('sunlion', 'Sun Lion', 3, 'dinghy', '#ffc83a', '#fff2c0', '#ff7a1a', 'round', 'cat', 'none', ['mane', 'flames', 'crown', 'sparkle']),
  P('moonbunny', 'Moon Bunny', 3, 'tube', '#eef0ff', '#ffffff', '#9a8aff', 'long', 'cat', 'stars', ['moon', 'sparkle']),
  P('goldenduck', 'Golden Duck', 3, 'swim', '#ffcc2a', '#fff2a0', '#ff8a1a', 'none', 'bill', 'none', ['crown', 'sparkle']),
];
// 🎣 Fish pets: from Tackle Boxes only, and they only come on the Fishing River (fishing.js FISH_PETS has their boosts).
// Not in PETS, so they're never in the Mystery Pet Box or the Pets tab.
export const FISH_PET_DEFS = [
  P('fp_puffer', 'Puffer', 1, 'swim', '#ffd25a', '#fff2c0', '#c8a020', 'none', 'fish', 'spots', ['spikes', 'finears']),
  P('fp_sword', 'Swordfish', 2, 'swim', '#4a6ad8', '#b8c8ff', '#2a3a8a', 'none', 'fish', 'stripes', ['fin', 'finears']),
  P('fp_koi', 'Golden Koi', 3, 'swim', '#ffd23a', '#fff6c0', '#ff8a1a', 'none', 'fish', 'patches', ['pondkoi', 'sparkle']), // drawn its own way: a pond koi seen from above (drawPondKoi)
];
export const PET_BY_ID = Object.fromEntries([...PETS, ...FISH_PET_DEFS].map(p => [p.id, p]));

/* ---------- drawing (front view, about otter-sized at k = 2.2) ---------- */
const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const has = (p, e) => p.extra.includes(e);

export function drawPet(g, p, x, y, k, t, opts = {}) {
  const bob = opts.still ? 0 : Math.sin(t * 2.5 + p.id.length) * 1.2;
  g.save(); g.translate(x, y + bob); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round';
  if (opts.silhouette) g.filter = 'brightness(0) opacity(.35)';
  if (has(p, 'ghost')) g.globalAlpha *= 0.85;
  const water = !opts.noWater;
  if (p.ride === 'back') drawBack(g, p, t, water);
  else if (has(p, 'pondkoi')) drawPondKoi(g, t);
  else {
    if (water && p.ride !== 'dinghy') { g.fillStyle = 'rgba(0,30,60,.22)'; ell(g, 1, 11, 17, 6); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 10, 18 + Math.sin(t * 3) * 1.2, 6, 0, 0, 7); g.stroke(); }
    if (p.ride === 'tube') tubeBack(g, p, t);
    if (p.ride === 'dinghy') dinghyBack(g, p, water);
    drawBody(g, p, t);
    drawHead(g, p, t);
    if (p.ride === 'tube') tubeFront(g, p, t);
    if (has(p, 'goth')) slothClaws(g, p, t);
    if (p.ride === 'dinghy') dinghyFront(g, p);
  }
  if (has(p, 'sparkle')) for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.57, r = 20 + Math.sin(t * 3 + i) * 2; g.fillStyle = `rgba(255,240,150,${0.5 + 0.5 * Math.sin(t * 4 + i)})`; star4(g, Math.cos(a) * r, Math.sin(a) * r * 0.7 - 6, 2.2); }
  g.restore();
}
// 🐟 the Golden Koi: a pond koi seen from above, its body swaying in an S inside a ring of ripples
function drawPondKoi(g, t) {
  for (let i = 0; i < 2; i++) { const p = (t * 0.5 + i * 0.5) % 1; g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - p)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 3, 10 + p * 12, 6 + p * 7, 0, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = 'rgba(0,30,60,.25)'; ell(g, 1.5, 4.5, 15, 7);
  // the spine: head at the right, tail at the left, swaying more toward the tail
  const N = 10, sp = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1); sp.push({ x: 13 - u * 25, y: Math.sin(t * 5 - u * 3) * 3.2 * u, w: u < 0.25 ? 4.4 + u * 6 : 6 * (1 - (u - 0.25) / 0.75 * 0.82) }); }
  const T = sp[N - 1], T2 = sp[N - 2], ta = Math.atan2(T.y - T2.y, T.x - T2.x);
  // tail fan and side fins (see-through orange)
  g.save(); g.translate(T.x, T.y); g.rotate(ta + Math.sin(t * 5 - 3) * 0.35); // pointing out behind the body
  g.fillStyle = 'rgba(255,160,60,.85)'; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(6, -8, 11, -7); g.quadraticCurveTo(8, 0, 11, 7); g.quadraticCurveTo(6, 8, -1, 0); g.fill(); g.restore();
  for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,170,70,.85)'; g.beginPath(); g.moveTo(7, sp[2].y + s * 4); g.quadraticCurveTo(3.5, sp[2].y + s * (11 + Math.sin(t * 6 + s) * 1.5), -0.5, sp[3].y + s * 5.5); g.closePath(); g.fill(); }
  // one smooth outline around the spine
  const L = [], R = [];
  for (let i = 0; i < N; i++) { const a = sp[Math.min(N - 1, i + 1)], b = sp[Math.max(0, i - 1)], ang = Math.atan2(a.y - b.y, a.x - b.x) + Math.PI / 2; L.push([sp[i].x + Math.cos(ang) * sp[i].w, sp[i].y + Math.sin(ang) * sp[i].w]); R.push([sp[i].x - Math.cos(ang) * sp[i].w, sp[i].y - Math.sin(ang) * sp[i].w]); }
  const pts = [[sp[0].x + 3.2, sp[0].y], ...L, ...R.reverse()];
  const gr = g.createLinearGradient(0, -7, 0, 7); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(0.45, '#ffd23a'); gr.addColorStop(1, '#e8960e');
  g.fillStyle = gr; g.beginPath(); g.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2);
  for (let i = 1; i <= pts.length; i++) { const p0 = pts[i % pts.length], p1 = pts[(i + 1) % pts.length]; g.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); }
  g.closePath(); g.fill();
  // red-orange koi patches and a white saddle, following the sway
  g.fillStyle = '#ff5a1a'; ell(g, sp[1].x, sp[1].y - 0.8, 3.6, 2.8, 0.2); ell(g, sp[5].x, sp[5].y + 0.8, 3, 2.1, -0.2);
  g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, sp[3].x, sp[3].y, 2.3, 1.7);
  g.fillStyle = '#e8401a'; ell(g, sp[7].x, sp[7].y, 1.6, 1.1);
  // a shine down the back
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sp[1].x, sp[1].y - 2.4); for (let i = 2; i < 7; i++) g.lineTo(sp[i].x, sp[i].y - sp[i].w * 0.45); g.stroke();
  // ✨ sparkles: glints that twinkle on its golden back, and a few left twinkling in the water behind it
  for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i * 0.27) % 1, P = sp[1 + (i * 2) % 7], a = Math.sin(k * Math.PI);
    g.fillStyle = `rgba(255,255,255,${a})`; star4(g, P.x + (i % 2 ? 1 : -1), P.y + (i % 2 ? -1.5 : 1.5), 0.9 * a + 0.2); }
  for (let i = 0; i < 4; i++) { const k = (t * 0.7 + i / 4) % 1, a = 1 - k; g.fillStyle = `rgba(255,236,140,${a * 0.9})`;
    star4(g, -27 - k * 16, Math.sin(i * 2.1 + t) * 5 + (i - 1.5) * 3, 0.9 * a + 0.3); }
  // eyes and whiskers
  g.fillStyle = '#1a1a2a'; for (const s of [-1, 1]) ell(g, 13.2, sp[0].y + s * 2.6, 1.1, 1.2);
  g.strokeStyle = '#e8941a'; g.lineWidth = 0.8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(15.6, sp[0].y + s * 1.2); g.quadraticCurveTo(18.5, s * (3 + Math.sin(t * 4)), 19.5, s * 5); g.stroke(); }
}
function star4(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.5, y - r * 0.5); g.lineTo(x + r * 2, y); g.lineTo(x + r * 0.5, y + r * 0.5); g.lineTo(x, y + r * 2); g.lineTo(x - r * 0.5, y + r * 0.5); g.lineTo(x - r * 2, y); g.lineTo(x - r * 0.5, y - r * 0.5); g.closePath(); g.fill(); }

const TUBE_COLS = [['#ff6fae', '#fff'], ['#5fe0a0', '#fff'], ['#7fd3ff', '#fff'], ['#ffd23f', '#ff4f8b'], ['#ff8a2a', '#fff']];
function tubeCol(p) { if (has(p, 'goth')) return ['#241a28', '#9a5ad8']; return TUBE_COLS[(p.id.charCodeAt(0) + p.id.length) % TUBE_COLS.length]; }
function tubeBack(g, p) { const [a] = tubeCol(p); g.strokeStyle = a; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 7, 15, 6, 0, Math.PI, Math.PI * 2); g.stroke(); }
function tubeFront(g, p) {
  const [a, b] = tubeCol(p);
  g.lineWidth = 6; g.strokeStyle = a; g.beginPath(); g.ellipse(0, 7, 15, 6, 0, 0, Math.PI); g.stroke();
  g.strokeStyle = b; g.setLineDash([3, 5]); g.beginPath(); g.ellipse(0, 7, 15, 6, 0, 0, Math.PI); g.stroke(); g.setLineDash([]);
}
const BOAT_COLS = ['#e8423c', '#3a8ae8', '#ffb31a', '#3ac87a', '#9a5ae8'];
function dinghyBack(g, p, water) {
  if (water) { g.fillStyle = 'rgba(0,30,60,.25)'; ell(g, 2, 13, 19, 6); }
  g.fillStyle = '#5a3a1e'; ell(g, 0, 8, 17, 7);
}
function dinghyFront(g, p) {
  const c = BOAT_COLS[(p.id.charCodeAt(1) || 0) % BOAT_COLS.length];
  g.fillStyle = c; g.beginPath(); g.moveTo(-18, 6); g.quadraticCurveTo(0, 20, 18, 6); g.lineTo(18, 9); g.quadraticCurveTo(0, 22, -18, 9); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-18, 6); g.quadraticCurveTo(0, 16, 18, 6); g.quadraticCurveTo(0, 11, -18, 6); g.fill();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-2, 10, 4, 3);
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(14, 4); g.lineTo(22, -4); g.stroke(); // an oar
}

function drawBody(g, p, t) {
  if (has(p, 'tentacles')) {
    g.strokeStyle = p.body; g.lineWidth = 3.4;
    for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36, w = Math.sin(t * 3 + i) * 2; g.beginPath(); g.moveTo(Math.sin(a) * 8, 2); g.quadraticCurveTo(Math.sin(a) * 14 + w, 8, Math.sin(a) * 18 + w, 12); g.stroke(); }
  }
  if (has(p, 'jelly')) { g.strokeStyle = p.accent; g.lineWidth = 1.4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 3, 0); g.quadraticCurveTo(i * 3 + Math.sin(t * 4 + i) * 2, 7, i * 3.4, 13); g.stroke(); } return; }
  if (has(p, 'shellback')) { g.fillStyle = p.accent; circle(g, 6, -10, 11); g.strokeStyle = '#ffe6b0'; g.lineWidth = 1.6; g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(6 + Math.cos(a) * a * 0.8, -10 + Math.sin(a) * a * 0.8); g.stroke(); }
  if (has(p, 'turtleshell')) { g.fillStyle = p.accent; ell(g, 0, 2, 15, 9); g.fillStyle = '#5aa84a'; for (const [x, y] of [[-6, 1], [0, -1], [6, 1], [-3, 5], [3, 5]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }
  if (has(p, 'wings')) { const f = Math.sin(t * 8) * 0.25; g.fillStyle = has(p, 'clearwings') ? 'rgba(230,245,255,.8)' : p.accent; for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.rotate(f); g.beginPath(); g.moveTo(7, -2); g.quadraticCurveTo(20, -14, 22, -2); g.quadraticCurveTo(16, -4, 15, 2); g.quadraticCurveTo(12, 0, 7, 3); g.fill(); g.restore(); } }
  if (has(p, 'claws')) { g.fillStyle = p.body; for (const s of [-1, 1]) { circle(g, s * 15, -2, 4.5); g.fillStyle = p.belly; g.beginPath(); g.moveTo(s * 15, -2); g.lineTo(s * 20, -6); g.lineTo(s * 19, 0); g.fill(); g.fillStyle = p.body; } }
  if (p.ride === 'swim' && has(p, 'fin') && !has(p, 'finears')) {} // the fin goes on the head
  // shoulders / chest just above the waterline
  g.fillStyle = has(p, 'wool') ? '#ffffff' : p.body; ell(g, 0, 3, 10, 6.5);
  g.fillStyle = p.belly; ell(g, 0, 4, 6, 4.2);
  if (p.ride !== 'swim') { g.fillStyle = p.body; circle(g, -9, 3, 2.8); circle(g, 9, 3, 2.8); } // paws on the tube / boat rim
}

// The Goth Sloth: pale face, smudged black eyeliner that drips, glowing purple eyes that blink very slowly,
// black lipstick with one little fang and a studded collar
// sloth arms draped over the front of the tube, each with three long curved claws that tap slowly
function slothClaws(g, p, t) {
  for (const s of [-1, 1]) {
    g.strokeStyle = p.body; g.lineWidth = 4.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(s * 8, 3); g.quadraticCurveTo(s * 13, 4, s * 13, 10); g.stroke();      // long arm over the rim
    g.fillStyle = p.body; circle(g, s * 13, 10.5, 2.8);                                             // paw
    g.strokeStyle = '#e8e2d2'; g.lineWidth = 1.3;
    for (let i = -1; i <= 1; i++) {
      const tap = Math.max(0, Math.sin(t * 1.4 + s + i * 0.7)) * 1.2, x = s * 13 + i * 1.8;
      g.beginPath(); g.moveTo(x, 12); g.quadraticCurveTo(x + s * 0.8, 16 + tap, x - s * 2.2, 18.5 + tap); g.stroke();
    }
  }
}
function gothFace(g, p, hy, t) {
  g.fillStyle = p.belly; g.beginPath(); g.ellipse(0, hy + 1, 8, 7, 0, 0, 7); g.fill();                  // pale face
  g.fillStyle = '#3e3640'; ell(g, 0, hy - 8, 6, 3);                                                      // messy dark fringe
  g.fillStyle = '#120a14'; for (const s of [-1, 1]) {                                                    // thin sloth stripes running back from each eye (no rings)
    g.beginPath(); g.moveTo(s * 2.6, hy - 1.2); g.quadraticCurveTo(s * 6.5, hy - 1.6, s * 9.4, hy + 1.6); g.quadraticCurveTo(s * 6.5, hy + 1.4, s * 2.6, hy + 1.2); g.closePath(); g.fill();
    const drip = 1.5 + (Math.sin(t * 0.7 + s) * 0.5 + 0.5) * 2; g.fillRect(s * 4 - 0.45, hy + 1, 0.9, drip); circle(g, s * 4, hy + 1 + drip, 0.7); // a dripping eyeliner tear
  }
  const open = Math.sin(t * 0.6) > -0.96 ? 1 : 0.15;                                                       // a very slow blink
  g.fillStyle = `rgba(190,110,255,${0.8 + 0.2 * Math.sin(t * 2)})`; for (const s of [-1, 1]) ell(g, s * 4, hy, 1.6, 1.6 * open);
  g.fillStyle = '#ffffff'; for (const s of [-1, 1]) if (open > 0.5) circle(g, s * 4 + 0.5, hy - 0.6, 0.45);
  g.fillStyle = '#2a1a2e'; ell(g, 0, hy + 3.6, 1.6, 1.1);                                                  // nose
  g.strokeStyle = '#120a14'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-3, hy + 6); g.quadraticCurveTo(0, hy + 7.2, 3, hy + 6); g.stroke(); // black lips, a tiny smirk
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(1.4, hy + 6.4); g.lineTo(2.2, hy + 8.4); g.lineTo(2.8, hy + 6.2); g.fill(); // one fang
  g.strokeStyle = '#120a14'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, hy + 3, 10, 0.55, Math.PI - 0.55); g.stroke(); // studded collar round the neck
  g.fillStyle = '#d8dce6'; for (let i = -2; i <= 2; i++) { const an = Math.PI / 2 + i * 0.28; circle(g, Math.cos(an) * 10, hy + 3 + Math.sin(an) * 10, 0.75); }
}
function drawHead(g, p, t) {
  const hy = -7, R = 10;
  // behind the head
  if (has(p, 'mane')) { g.fillStyle = p.accent; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; circle(g, Math.cos(a) * 11, hy + Math.sin(a) * 11, 4.4); } }
  if (has(p, 'rainbowmane')) { const cs = ['#ff5a7a', '#ffb31a', '#ffe25a', '#5ad87a', '#5ab0ff', '#b07aff']; cs.forEach((c, i) => { g.fillStyle = c; circle(g, -9 + i * 0.6, hy - 6 + i * 3, 3.4); }); }
  if (has(p, 'wool')) { g.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; circle(g, Math.cos(a) * 9, hy + Math.sin(a) * 9, 4); } }
  if (has(p, 'spikes')) { g.fillStyle = p.accent; for (let i = 0; i < 11; i++) { const a = Math.PI + i / 10 * Math.PI; g.beginPath(); g.moveTo(Math.cos(a - 0.15) * 9, hy + Math.sin(a - 0.15) * 9); g.lineTo(Math.cos(a) * 16, hy + Math.sin(a) * 16); g.lineTo(Math.cos(a + 0.15) * 9, hy + Math.sin(a + 0.15) * 9); g.fill(); } }
  if (has(p, 'gills')) { g.fillStyle = p.accent; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ell(g, s * (11 + i * 1.2), hy - 4 + i * 4, 4.5, 1.6, s * (-0.5 + i * 0.5)); }
  if (has(p, 'flames')) { for (let i = 0; i < 5; i++) { const h = 6 + Math.sin(t * 10 + i) * 2; g.fillStyle = i % 2 ? '#ffd04a' : '#ff6a2a'; g.beginPath(); g.moveTo(-6 + i * 3, hy - 7); g.quadraticCurveTo(-7 + i * 3, hy - 9 - h, -4.5 + i * 3, hy - 10 - h); g.quadraticCurveTo(-3 + i * 3, hy - 9, -3 + i * 3, hy - 7); g.fill(); } }
  if (has(p, 'jelly')) { // a jellyfish is all bell
    g.fillStyle = p.body; g.beginPath(); g.arc(0, hy + 3, 12, Math.PI, 0); g.quadraticCurveTo(6, hy + 7, 0, hy + 5); g.quadraticCurveTo(-6, hy + 7, -12, hy + 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; ell(g, -4, hy - 3, 4, 2.5, -0.4);
    eyes(g, p, hy + 1, t); smile(g, hy + 4); return;
  }
  // ears
  g.fillStyle = p.body;
  if (p.ears === 'round') { for (const s of [-1, 1]) { circle(g, s * 7.5, hy - 7.5, 4); g.fillStyle = p.accent; circle(g, s * 7.5, hy - 7.5, 2.2); g.fillStyle = p.body; } }
  else if (p.ears === 'pointy') { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, hy - 8); g.lineTo(s * 9, hy - 15); g.lineTo(s * 10, hy - 4); g.fill(); g.fillStyle = p.belly === p.body ? p.accent : p.belly; g.beginPath(); g.moveTo(s * 5, hy - 8); g.lineTo(s * 8.6, hy - 12.4); g.lineTo(s * 9, hy - 6); g.fill(); g.fillStyle = p.body; } }
  else if (p.ears === 'long') { for (const s of [-1, 1]) { ell(g, s * 5, hy - 15, 3.4, 9, s * 0.15); g.fillStyle = p.accent; ell(g, s * 5, hy - 15, 1.6, 6.5, s * 0.15); g.fillStyle = p.body; } }
  else if (p.ears === 'floppy') { g.fillStyle = has(p, 'wool') ? p.accent : p.accent; for (const s of [-1, 1]) ell(g, s * 10, hy - 1, 3.4, 7, s * 0.4); }
  else if (p.ears === 'tiny') { for (const s of [-1, 1]) circle(g, s * 8, hy - 6.5, 2.4); }
  if (has(p, 'bigears')) { for (const s of [-1, 1]) { g.fillStyle = p.body; circle(g, s * 10, hy - 7, 6.5); g.fillStyle = p.accent; circle(g, s * 10, hy - 7, 4); } }
  if (has(p, 'fluffyears')) { for (const s of [-1, 1]) { g.fillStyle = p.body; circle(g, s * 10, hy - 5, 6); g.fillStyle = p.belly; circle(g, s * 10, hy - 5, 3.6); } }
  if (has(p, 'finears')) { g.fillStyle = p.accent; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 8, hy); g.lineTo(s * 16, hy - 5); g.lineTo(s * 15, hy + 4); g.fill(); } }
  // head
  g.fillStyle = has(p, 'darkface') ? '#2a2a2a' : p.body; circle(g, 0, hy, R);
  if (has(p, 'ghost')) { g.fillStyle = p.body; g.beginPath(); g.arc(0, hy, R, Math.PI, 0); g.lineTo(R, hy + 10); for (let i = 0; i < 4; i++) g.quadraticCurveTo(R - 2.5 - i * 5, hy + 14 + Math.sin(t * 5 + i) * 1.5, R - 5 - i * 5, hy + 10); g.closePath(); g.fill(); }
  // pattern
  if (p.pattern === 'blaze') { g.fillStyle = p.belly; g.beginPath(); g.ellipse(0, hy + 3, 6.5, 6.5, 0, 0, 7); g.fill(); }
  if (p.pattern === 'mask') { g.fillStyle = p.accent; ell(g, -4.5, hy - 0.5, 4.2, 3.2, 0.3); ell(g, 4.5, hy - 0.5, 4.2, 3.2, -0.3); }
  if (p.pattern === 'patches') { g.fillStyle = p.accent; ell(g, -4.2, hy - 0.5, 3.4, 4, 0.5); ell(g, 4.2, hy - 0.5, 3.4, 4, -0.5); }
  if (p.pattern === 'stripes') { g.strokeStyle = p.accent; g.lineWidth = 1.4; for (const x of [-3, 0, 3]) { g.beginPath(); g.moveTo(x, hy - 9.6); g.lineTo(x * 0.8, hy - 6); g.stroke(); } for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9.6, hy + 1); g.lineTo(s * 7, hy + 1.6); g.stroke(); } }
  if (p.pattern === 'spots') { g.fillStyle = p.accent; for (const [x, y, r] of [[-5, -6, 1.6], [6, -5, 1.3], [7, 2, 1.1], [-7, 1, 1.2], [2, -8, 1]]) circle(g, x, hy + y, r); }
  if (p.pattern === 'stars') { g.fillStyle = '#ffffff'; for (const [x, y] of [[-5, -5], [5, -6], [6, 2], [-6, 2], [0, -8]]) { g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 3 + x); star4(g, x, hy + y, 0.7); } g.globalAlpha = 1; }
  if (p.pattern === 'sprinkles') { const cs = ['#ffffff', '#ffe25a', '#5ad8ff', '#7aff8a']; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 4]; g.save(); g.translate(-6 + (i * 5) % 12, hy - 7 + (i * 3) % 6); g.rotate(i); g.fillRect(-1.2, -0.4, 2.4, 0.8); g.restore(); } }
  if (has(p, 'whitecheeks')) { g.fillStyle = '#fff2e6'; ell(g, -6, hy + 3, 3.2, 2.4); ell(g, 6, hy + 3, 3.2, 2.4); g.fillStyle = '#ffffff'; ell(g, -6.5, hy - 7, 2, 1.2); ell(g, 6.5, hy - 7, 2, 1.2); }
  if (has(p, 'frost')) { g.fillStyle = 'rgba(255,255,255,.7)'; for (const [x, y] of [[-6, -6], [6, -4], [0, -8]]) star4(g, x, hy + y, 0.6); }
  if (p.pattern === 'pixel') { const cs = [p.accent, p.belly]; for (let i = 0; i < 9; i++) { g.fillStyle = cs[i % 2]; g.fillRect(-7 + (i * 7) % 13, hy - 9 + Math.floor(i / 3) * 3, 2.4, 2.4); } }
  if (has(p, 'moon')) { g.fillStyle = '#ffe25a'; g.beginPath(); g.arc(0, hy - 6, 3.2, 0, 7); g.fill(); g.fillStyle = p.body; g.beginPath(); g.arc(1.4, hy - 7, 2.8, 0, 7); g.fill(); }
  if (has(p, 'goth')) return gothFace(g, p, hy, t);
  // eyes and face
  eyes(g, p, hy, t);
  face(g, p, hy, t);
  // on top
  if (has(p, 'horn')) { g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-2, hy - 9); g.lineTo(0, hy - 20); g.lineTo(2, hy - 9); g.fill(); g.strokeStyle = '#e8a01a'; g.lineWidth = 0.8; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-1.6 + i * 0.4, hy - 11 - i * 3); g.lineTo(1.6 - i * 0.4, hy - 12.5 - i * 3); g.stroke(); } }
  if (has(p, 'horns')) { g.fillStyle = has(p, 'gem') ? '#ffffff' : '#fff2c8'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, hy - 8); g.quadraticCurveTo(s * 6, hy - 16, s * 9, hy - 17); g.quadraticCurveTo(s * 8, hy - 12, s * 7.5, hy - 7); g.fill(); } }
  if (has(p, 'littlehorns')) { g.fillStyle = '#f2e6c8'; for (const s of [-1, 1]) ell(g, s * 5, hy - 10, 1.6, 2.6); }
  if (has(p, 'antlers')) { g.strokeStyle = '#c8a070'; g.lineWidth = 1.8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, hy - 8); g.lineTo(s * 12, hy - 16); g.moveTo(s * 8.4, hy - 12); g.lineTo(s * 7, hy - 19); g.moveTo(s * 10.4, hy - 14.4); g.lineTo(s * 15, hy - 18); g.stroke(); } }
  if (has(p, 'halo')) { g.strokeStyle = '#ffe25a'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, hy - 15 + Math.sin(t * 3) * 0.8, 7, 2.2, 0, 0, 7); g.stroke(); }
  if (has(p, 'devilhorns')) { g.fillStyle = '#ffd04a'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, hy - 8); g.quadraticCurveTo(s * 7, hy - 12, s * 7, hy - 16); g.quadraticCurveTo(s * 5, hy - 11, s * 7, hy - 7); g.fill(); } }
  if (has(p, 'leaf')) { g.fillStyle = '#5ac85a'; g.save(); g.translate(0, hy - 11); g.rotate(-0.4); g.beginPath(); g.ellipse(0, -3, 3, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#2a7a2a'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -7); g.stroke(); g.restore(); }
  if (has(p, 'tusk')) { g.fillStyle = '#fff6e0'; g.beginPath(); g.moveTo(-1.4, hy - 8); g.lineTo(1, hy - 24); g.lineTo(1.6, hy - 8); g.fill(); }
  if (has(p, 'fin')) { g.fillStyle = p.accent; g.beginPath(); g.moveTo(-4, hy - 8); g.quadraticCurveTo(2, hy - 20, 6, hy - 18); g.quadraticCurveTo(3, hy - 12, 5, hy - 8); g.fill(); }
  if (has(p, 'tuft')) { g.strokeStyle = p.body; g.lineWidth = 1.6; for (const a of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(0, hy - 9); g.quadraticCurveTo(Math.sin(a) * 4, hy - 13, Math.sin(a) * 6, hy - 14); g.stroke(); } }
  if (has(p, 'antenna')) { g.strokeStyle = p.accent; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, hy - 10); g.lineTo(0, hy - 17); g.stroke(); g.fillStyle = `rgba(255,${80 + Math.sin(t * 6) * 60},80,1)`; circle(g, 0, hy - 18, 2); }
  if (has(p, 'crown')) { g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-6, hy - 8); g.lineTo(-6, hy - 14); g.lineTo(-3, hy - 11); g.lineTo(0, hy - 16); g.lineTo(3, hy - 11); g.lineTo(6, hy - 14); g.lineTo(6, hy - 8); g.closePath(); g.fill(); g.fillStyle = '#ff3a6a'; circle(g, 0, hy - 10.5, 1.3); }
  if (has(p, 'gem')) { g.fillStyle = '#5ac8ff'; g.beginPath(); g.moveTo(0, hy - 11); g.lineTo(2.4, hy - 8.6); g.lineTo(0, hy - 6); g.lineTo(-2.4, hy - 8.6); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(0, hy - 11); g.lineTo(1, hy - 9); g.lineTo(-1, hy - 9); g.fill(); }
  if (has(p, 'spout')) { g.fillStyle = 'rgba(200,235,255,.8)'; for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; circle(g, (i - 1) * 2 + Math.sin(k * 6) * 1, hy - 11 - k * 10, 1.6 + k * 1.6); } }
  if (has(p, 'glow')) { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, hy, 4, 0, hy, 18); gr.addColorStop(0, 'rgba(160,120,255,.25)'); gr.addColorStop(1, 'rgba(160,120,255,0)'); g.fillStyle = gr; circle(g, 0, hy, 18); g.globalCompositeOperation = 'source-over'; }
  if (has(p, 'stalkeyes')) {} // drawn by eyes()
}

function eyes(g, p, hy, t) {
  const blink = (t * 0.9 + p.id.length * 0.37) % 4 < 0.12;
  if (has(p, 'sleepy')) { g.strokeStyle = '#2a1a10'; g.lineWidth = 1.2; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 4, hy - 0.5, 1.8, 0.2, Math.PI - 0.2); g.stroke(); } return; }
  if (has(p, 'roboeyes')) { g.fillStyle = '#2a3440'; g.beginPath(); g.roundRect(-7.5, hy - 3.5, 15, 6, 3); g.fill(); g.fillStyle = `rgba(90,255,230,${0.7 + 0.3 * Math.sin(t * 5)})`; circle(g, -3.5, hy - 0.5, 1.6); circle(g, 3.5, hy - 0.5, 1.6); return; }
  if (has(p, 'stalkeyes')) { g.strokeStyle = p.body; g.lineWidth = 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, hy - 6); g.lineTo(s * 5, hy - 13); g.stroke(); g.fillStyle = '#fff'; circle(g, s * 5, hy - 14, 2.4); g.fillStyle = '#1a1a1a'; circle(g, s * 5, hy - 14, 1.2); } return; }
  if (has(p, 'frogeyes')) { for (const s of [-1, 1]) { g.fillStyle = p.body; circle(g, s * 5.5, hy - 8, 4); g.fillStyle = '#fff'; circle(g, s * 5.5, hy - 8.5, 2.8); g.fillStyle = '#1a1a1a'; circle(g, s * 5.5, hy - 8.2, blink ? 0.4 : 1.6); } return; }
  if (has(p, 'owleyes')) { for (const s of [-1, 1]) { g.fillStyle = p.belly; circle(g, s * 4.5, hy - 1, 4.4); g.fillStyle = '#ffc61a'; circle(g, s * 4.5, hy - 1, 3); g.fillStyle = '#1a1a1a'; circle(g, s * 4.5, hy - 1, blink ? 0.4 : 1.8); } return; }
  const dark = p.pattern === 'mask' || p.pattern === 'patches';
  if (has(p, 'blueeyes')) { for (const s of [-1, 1]) { g.fillStyle = '#5ab8ff'; circle(g, s * 4, hy - 0.5, 2.2); g.fillStyle = '#1a1a1a'; circle(g, s * 4, hy - 0.5, 1.1); g.fillStyle = '#fff'; circle(g, s * 4 + 0.6, hy - 1.2, 0.6); } return; }
  for (const s of [-1, 1]) {
    if (blink) { g.strokeStyle = dark ? '#fff' : '#1a1a1a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(s * 4 - 1.6, hy - 0.5); g.lineTo(s * 4 + 1.6, hy - 0.5); g.stroke(); continue; }
    g.fillStyle = '#1a1a1a'; circle(g, s * 4, hy - 0.5, 1.9);
    g.fillStyle = '#ffffff'; circle(g, s * 4 + 0.6, hy - 1.2, 0.7);
  }
}
function smile(g, y) { g.strokeStyle = '#2a1a10'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, y, 1.8, 0.3, Math.PI - 0.3); g.stroke(); }
function face(g, p, hy, t) {
  const cheek = has(p, 'cheeks') ? 3.4 : 1.6;
  if (!has(p, 'ghost')) { g.fillStyle = 'rgba(255,120,150,.4)'; circle(g, -6.5, hy + 3, cheek); circle(g, 6.5, hy + 3, cheek); }
  g.fillStyle = '#2a1a10'; g.strokeStyle = '#2a1a10'; g.lineWidth = 0.9;
  switch (p.face) {
    case 'cat': g.fillStyle = '#ff8aa8'; g.beginPath(); g.moveTo(-1.3, hy + 2); g.lineTo(1.3, hy + 2); g.lineTo(0, hy + 3.2); g.fill();
      g.beginPath(); g.arc(-1.1, hy + 3.4, 1.1, 0, Math.PI); g.arc(1.1, hy + 3.4, 1.1, 0, Math.PI); g.stroke();
      g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 0.5; for (const s of [-1, 1]) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, hy + 3); g.lineTo(s * 9, hy + 2.4 + d * 1.2); g.stroke(); } break;
    case 'dog': g.fillStyle = p.belly; ell(g, 0, hy + 3.4, 4.2, 3); g.fillStyle = '#2a1a10'; ell(g, 0, hy + 2.2, 1.6, 1.1); g.beginPath(); g.moveTo(0, hy + 3.2); g.lineTo(0, hy + 4.4); g.stroke(); smile(g, hy + 3.6); break;
    case 'bear': g.fillStyle = p.belly; ell(g, 0, hy + 3.2, 3.8, 2.8); g.fillStyle = '#2a1a10'; ell(g, 0, hy + 2.2, 1.5, 1); smile(g, hy + 3.4); break;
    case 'pig': g.fillStyle = p.accent; ell(g, 0, hy + 3, 3.2, 2.3); g.fillStyle = '#7a2a3a'; ell(g, -1.1, hy + 3, 0.6, 0.9); ell(g, 1.1, hy + 3, 0.6, 0.9); break;
    case 'beak': if (has(p, 'puffbeak')) { g.fillStyle = '#ff6a2a'; g.beginPath(); g.moveTo(-3, hy + 1); g.lineTo(3, hy + 1); g.lineTo(0, hy + 7); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(-3, hy + 1, 6, 1.4); break; }
      g.fillStyle = p.accent; g.beginPath(); g.moveTo(-2.4, hy + 1.4); g.lineTo(2.4, hy + 1.4); g.lineTo(0, hy + 5); g.fill(); break;
    case 'bill': g.fillStyle = p.accent; ell(g, 0, hy + 3, 5, 2.4); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-4, hy + 3, 8, 0.6); break;
    case 'fish': g.fillStyle = '#ff6a8a'; ell(g, 0, hy + 3.6, 1.8, 1.4); break;
    default: smile(g, hy + 3);
  }
  if (has(p, 'trunk')) { g.beginPath(); g.moveTo(0, hy + 1); g.quadraticCurveTo(-1, hy + 10, 4 + Math.sin(t * 2) * 1.2, hy + 13); g.strokeStyle = '#7a828e'; g.lineWidth = 5; g.stroke(); g.strokeStyle = p.body; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 0.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-1.6, hy + 3 + i * 2); g.lineTo(1.6, hy + 3 + i * 2); g.stroke(); } smile(g, hy + 4.4); }
  if (has(p, 'tusks2')) { g.fillStyle = '#fff6e0'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2.4, hy + 4); g.lineTo(s * 2.8, hy + 11); g.lineTo(s * 1.2, hy + 4); g.fill(); } }
  if (has(p, 'fangs')) { g.strokeStyle = '#2a1a10'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, hy + 2.6, 2.4, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 1.8, hy + 4.4); g.lineTo(s * 1.2, hy + 6.4); g.lineTo(s * 0.6, hy + 4.6); g.fill(); } }
  if (has(p, 'teeth')) { g.fillStyle = '#ffffff'; g.fillRect(-1.4, hy + 4.4, 1.3, 2); g.fillRect(0.1, hy + 4.4, 1.3, 2); }
  if (has(p, 'sharkgrin')) { g.strokeStyle = '#2a1a10'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, hy + 2, 4, 0.3, Math.PI - 0.3); g.stroke(); g.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 1.4 - 0.6, hy + 4.6); g.lineTo(i * 1.4 + 0.6, hy + 4.6); g.lineTo(i * 1.4, hy + 5.6); g.fill(); } }
  if (has(p, 'whiskers')) { g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 0.5; for (const s of [-1, 1]) for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 3.4, hy + 3); g.lineTo(s * 10, hy + 3 + d * 1.4); g.stroke(); } }
  if (has(p, 'bignose')) { g.fillStyle = '#2a2a32'; ell(g, 0, hy + 2.4, 2.4, 3); }
}

// Floating on its back like an otter: belly up, holding a shell, little feet poking out
function drawBack(g, p, t, water) {
  const roll = Math.sin(t * 1.6) * 0.06;
  g.rotate(roll);
  if (water) { g.fillStyle = 'rgba(0,30,60,.22)'; ell(g, 2, 6, 22, 9); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 4, 23 + Math.sin(t * 3) * 1.2, 9.5, 0, 0, 7); g.stroke(); }
  g.fillStyle = p.body; ell(g, 3, 0, 15, 8);        // body lying flat
  g.fillStyle = p.belly; ell(g, 4, -1, 10, 5.4);    // belly up
  g.fillStyle = p.body; circle(g, 18, -2, 2.6); circle(g, 17, 3, 2.6); // feet
  g.strokeStyle = p.body; g.lineWidth = 3; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(24, 2, 26, -2); g.stroke(); // tail
  if (has(p, 'shell')) { g.fillStyle = '#ffd6e0'; g.beginPath(); g.arc(5, -3, 3.6, Math.PI, 0); g.fill(); g.strokeStyle = '#e8a0b0'; g.lineWidth = 0.6; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(5, -3); g.lineTo(5 + i * 2.6, -5.6); g.stroke(); } }
  g.fillStyle = p.body; circle(g, 1, -1.5, 2.2); circle(g, 8, -1.5, 2.2); // paws on the shell
  // head at the left, face up
  g.save(); g.translate(-12, -1); g.rotate(-0.25);
  g.fillStyle = p.body; for (const s of [-1, 1]) circle(g, s * 6.5, -6.5, 2.2);
  circle(g, 0, 0, 8.5);
  g.fillStyle = p.belly; ell(g, 0, 2.6, 5.2, 3.6);
  const blink = (t * 0.9) % 4 < 0.12;
  g.fillStyle = '#1a1a1a'; if (!blink) { circle(g, -3.4, -1.4, 1.5); circle(g, 3.4, -1.4, 1.5); g.fillStyle = '#fff'; circle(g, -2.9, -2, 0.5); circle(g, 3.9, -2, 0.5); }
  g.fillStyle = '#2a1a10'; ell(g, 0, 1.4, 1.4, 1); g.strokeStyle = '#2a1a10'; g.lineWidth = 0.8; g.beginPath(); g.arc(0, 2.4, 1.6, 0.3, Math.PI - 0.3); g.stroke();
  g.fillStyle = 'rgba(255,120,150,.4)'; circle(g, -5.4, 2, 1.4); circle(g, 5.4, 2, 1.4);
  g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 0.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2.4, 2.2); g.lineTo(s * 8, 1.4); g.stroke(); }
  if (has(p, 'crown')) { g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(-5, -7); g.lineTo(-5, -12); g.lineTo(-2.5, -9.5); g.lineTo(0, -13.5); g.lineTo(2.5, -9.5); g.lineTo(5, -12); g.lineTo(5, -7); g.closePath(); g.fill(); g.fillStyle = '#ff3a6a'; circle(g, 0, -9, 1.1); }
  g.restore();
}

/* ---------- in the run ---------- */
const PET_K = 2.2; // drawing scale: about as big as the otters on the river
export function startPet(run, id) {
  const def = PET_BY_ID[id];
  if (!def) { run.pet = null; return; }
  const b = run.boat;
  run.pet = { def, x: b.x + 260, y: b.y, t: 0, cd: 1.5, dash: null, hits: 0, face: 1 };
}
export function updatePet(run, dt, api) {
  const P = run.pet, boat = run.boat;
  if (!P) return;
  P.t += dt;
  const R0 = RARITY[P.def.r], R = run.fun?.perks?.petpow ? { ...R0, power: R0.power * 2, cd: R0.cd / 2 } : R0; // (Pet Power upgrade)
  const sp = Math.hypot(boat.vx, boat.vy), fx = sp > 30 ? boat.vx / sp : 1, fy = sp > 30 ? boat.vy / sp : 0;
  const live = !run.over && boat.blocks.length;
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
  if (P.dash) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(P.x - (P.dash.o.x - P.x) * 0.15, P.y - (P.dash.o.y - P.y) * 0.15); g.stroke(); }
  const squash = P.bounce > 0 ? 1 + Math.sin(P.bounce * 20) * 0.08 : 1;
  g.save(); g.translate(P.x, P.y); g.scale(P.face * squash, 1 / squash);
  drawPet(g, P.def, 0, 0, PET_K, P.t);
  g.restore();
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
