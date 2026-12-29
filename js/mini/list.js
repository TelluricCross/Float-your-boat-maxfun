// 📜 The mini games: the 53 picked out of the first 200 (those are all in git under the tag mini-all-200). One line each: [kind, name, what to do, river, art style, options for the kind (kit-a, -b and -c say what they do)]
import { fit3 } from './g3-fit.js';
import * as A from './kit-a.js';
import * as B from './kit-b.js';
import * as C from './kit-c.js';
import { fitPro, whalePro } from './pro-a.js';
import { boxPro, clownPro } from './pro-b.js';
import { STYLES, WORLDS } from './worlds.js';
export const GENRE = { run: '🌊 Adventure', fit: '🕹️ Arcade', quiz: '❓ Trivia', maze: '🌀 Maze', light: '🤫 Sneaking', arrows: '🧠 Memory', cross: '🕹️ Arcade', flap: '🕹️ Arcade', fall: '🌊 Adventure', goalie: '🏆 Sports', sumo: '🥊 Fighting', bowl: '🏆 Sports', potato: '🎉 Party', scoop: '🕹️ Arcade', path: '🧠 Memory', pin: '🕹️ Arcade', fort: '💥 Smashing', duel: '🥊 Fighting', snake: '🕹️ Arcade', brick: '🕹️ Arcade', shoot: '🚀 Shooter', dog: '🚀 Shooter', boxing: '🥊 Fighting', ball: '🏆 Sports', golf: '🏆 Sports', jump: '🏆 Sports', beat: '🎵 Music', rpg: '🗡️ RPG', rogue: '🎲 Roguelike', horror: '👻 Horror', color: '🧠 Memory', deliver: '🎉 Party', hell: '🚀 Shooter', herd: '🎉 Party', paint: '🎉 Party', eat: '🕹️ Arcade', tug: '🏆 Sports', whack: '🎉 Party', race: '🏁 Racing', stack: '🎉 Party', cups: '🧠 Memory', fire: '🎉 Party', park: '🏁 Racing', guard: '💥 Smashing' };
const KIND = { ...A, ...B, ...C };
const L = [
  // sailing, with one thing changed
  ['run', 'Inside the Whale', 'Squeeze through its belly', 'candy', 'thermal', { cave: 150, v: 330, nobank: 1 }],
  // fit the hole
  ['fit', 'Fit the Hole!', 'Steer into the hole. Flick up to jump, down to duck', 'river', '', {}],
  // trivia
  ['quiz', 'Animal Quiz', 'Only the right answer is a real exit', 'jungle', '', { topic: 'animals' }],
  ['quiz', 'Under the Sea Quiz', 'Only the right answer is a real exit', 'river', 'stained', { topic: 'ocean' }],
  ['quiz', 'Space Quiz', 'Only the right answer is a real exit', 'space', '', { topic: 'space' }],
  ['quiz', 'Snack Quiz', 'Only the right answer is a real exit', 'kitchen', '', { topic: 'food' }],
  ['quiz', 'Around the World', 'Only the right answer is a real exit', 'autumn', 'watercolor', { topic: 'world' }],
  ['quiz', 'Dino Quiz', 'Only the right answer is a real exit', 'swamp', '', { topic: 'dino' }],
  ['quiz', 'Sports Quiz', 'Only the right answer is a real exit', 'grass', '', { topic: 'sport' }],
  ['quiz', 'Name That Noise', 'Only the right answer is a real exit', 'music', '', { topic: 'music' }],
  ['quiz', 'Sailor School', 'Only the right answer is a real exit', 'river', 'oil', { topic: 'boats' }],
  ['quiz', 'Too Silly to Be True', 'It sounds fake. Is it?', 'toy', 'crayon', { topic: 'silly' }],
  // mazes
  ['maze', 'Lost at Sea', 'Find the exit before the flood', 'river', '', { flood: 1 }],
  ['maze', 'Corn Maze', 'Something is in here with you', 'autumn', '', { hunt: 1 }],
  ['maze', 'Slippery Maze', 'The floor is ice', 'ice', 'xray', { slide: 1, flood: 1, cols: 10 }],
  ['maze', 'Pyramid Maze', 'Find 3 keys in the dark', 'desert', '', { dark: 260, keys: 3, cols: 9 }],
  ['maze', 'Dragon\'s Basement', 'It is awake', 'lava', 'handheld', { hunt: 1, cols: 11, hspeed: 116 }],
  // flying
  ['flap', 'Boats Can Fly?', 'Tap to flap', 'sky', '', {}],
  ['flap', 'Bubble Trouble', 'Tap to swim through the gaps', 'river', 'dream', { hole: 122, v: 280 }],
  ['flap', 'Hot Air Boat', 'Hold to rise, let go to sink', 'sky', 'silent', { float: 1, gap: 300, hole: 108 }],
  ['flap', 'Rocket Boat', 'Hold for thrust', 'space', 'pixel', { float: 1, gap: 280, hole: 104, v: 340 }],
  // bumper pond
  ['sumo', 'Sumo Splash', 'One big, big opponent', 'toy', 'woodcut', { foes: 1, big: 1.7, who: '🐘', smart: 600 }],
  ['sumo', 'Cloud Kings', 'Bump them off the cloud', 'sky', 'bulbs', { foes: 4, who: '🦅', R: 225 }],
  // hot potato
  ['potato', 'Hot Potato', 'Bump someone to pass the bomb', 'river', '', {}],
  ['potato', 'Birthday Surprise', 'The cake is ticking', 'candy', 'mosaic', { bomb: '🎂' }],
  // scooping
  ['scoop', 'Fish Frenzy', 'Scoop fish. Not boots!', 'river', '', { bad: ['🥾', '🛞'] }],
  ['scoop', 'Butterfly Net', 'They are fast', 'grass', 'watercolor', { good: ['🦋', '🐝', '🐞'], run: 1, need: 22, bad: ['🕷️'] }],
  ['scoop', 'Star Catcher', 'Catch stars. Dodge bombs', 'space', '', { good: ['⭐', '🌟', '💫'], bad: ['💣'], boom: 1, fast: 260 }],
  ['scoop', 'Ghost Catcher', 'Catch ghosts. Not skulls', 'graveyard', 'negative', { good: ['👻'], bad: ['💀'], run: 1, need: 22 }],
  // pinball
  ['pin', 'River Pinball', 'You are the ball. Tap the flippers!', 'neon', '', {}],
  // ship duels
  ['duel', 'The Kraken Wakes', 'Hit the glowing spot', 'river', 'oil', { who: '🐙', beast: 1, boss: 'THE KRAKEN' }],
  ['duel', 'Robot Boat 9000', 'Find its weak spot', 'neon', 'glitch', { who: '🤖', beast: 1, boss: 'ROBOT 9000', warn: .7 }],
  // the long train
  ['snake', 'The Longest Barge', 'Collect cargo. Do not hit yourself', 'river', '', {}],
  ['snake', 'Choo Choo Boat', 'All aboard', 'toy', '', { v: 250 }],
  // bricks
  ['brick', 'Bounce Back', 'Bounce the ball. Break the wall', 'river', '', {}],
  ['brick', 'Melon Smash', 'Fruit everywhere', 'candy', 'mosaic', { face: '🍉', ball: '⚾' }],
  // boxing
  ['boxing', 'Boat Boxing', 'Dodge, then punch!', 'river', '', {}],
  ['boxing', 'Heavyweight Whale', 'Slow. But OUCH', 'ice', 'clay', { who: '🐋', boss: 'BIG BLUE', sp: .8, size: 1.35, soft: .85, col: 1 }],
  ['boxing', 'Granny Knockout', 'Do not go easy on her', 'kitchen', 'newspaper', { who: '👵', boss: 'IRON GRANNY', sp: 1.45, col: 5 }],
  // RPG
  ['rpg', 'Slime King', 'He is mostly jelly', 'swamp', 'pixel', { who: '🟢', boss: 'SLIME KING', shot: '🫧', fx: '#8dff6a', moves: ['GOO SPRAY!', 'BOUNCE!', 'STICKY HUG!'] }],
  ['rpg', 'The Tax Collector', 'He wants 40 percent of your boat', 'city', 'newspaper', { who: '🧛', boss: 'COUNT TAXULA', shot: '🧾', fx: '#ffffff', moves: ['PAPERWORK!', 'LATE FEE!', 'AUDIT!'] }],
  ['rpg', 'Final Boss: Your Alarm Clock', 'It must be stopped', 'candy', 'glitch', { who: '⏰', boss: 'THE ALARM', shot: '🔔', fx: '#ffe27a', moves: ['BEEP BEEP!', 'SNOOZE!', 'MONDAY!'], hp: 205, quick: .2 }],
  // roguelike
  ['rogue', 'Candy Dungeon', 'Sweet, sweet danger', 'candy', 'pixel', { foes: ['🍬', '🍩', '🧁'], boss: '🎂', blade: '🍭' }],
  ['rogue', 'Space Dungeon', 'Clear the room, pick a door', 'space', 'hologram', { foes: ['👾', '🛸', '🤖'], boss: '👽', blade: '⚡' }],
  // horror
  ['horror', 'The Clown Barge', 'Find 4 balloons. He freezes in your light', 'autumn', 'silent', { who: '🤡', item: '🎈', v: 128 }],
  ['horror', 'Night of the Doll', 'Find 4 keys. The lights are broken', 'toy', 'noir', { who: '🪆', item: '🗝️', blink: 1 }],
  ['horror', 'Abandoned Kitchen', 'It is still hungry', 'kitchen', 'negative', { who: '🐁', item: '🧀', v: 135 }],
  // the odd ones
  ['deliver', 'Space Mail', 'The asteroids keep moving', 'space', '', { goods: ['📦', '🛰️', '🧪'], drift: 1 }],
  ['herd', 'Duck Duck Boat', 'Push the ducks into the pen', 'river', '', {}],
  ['herd', 'Cat Herding', 'Nobody has ever done this', 'toy', 'flipbook', { who: '🐈', n: 7 }],
  ['paint', 'Paint the River', 'Paint more than the pig', 'river', '', {}],
  ['eat', 'Food Chain', 'Start as a snack', 'swamp', 'mosaic', { ladder: ['🪰', '🐸', '🐍', '🦅', '🐊', '🐲'] }],
  ['eat', 'Planet Eater', 'Still hungry', 'space', '', { ladder: ['🪨', '🌑', '🌕', '🌍', '🪐', '☀️'] }],
];
// the remade ones, with their own art and rules
const FLAT = { 'fit-fitthehole': fitPro }; // for phones that can't do 3D
const PRO = { 'fit-fitthehole': fit3, 'run-insidethewhale': whalePro, 'boxing-boatboxing': boxPro, 'horror-theclownbarge': clownPro };
export const GAMES = L.map(([kind, name, how, world, style, o], i) => ({ ...KIND[kind], ...o, id: kind + '-' + name.toLowerCase().replace(/[^a-z0-9]+/g, ''), n: undefined, ...(o.n !== undefined && { n: o.n }), no: i + 1, kind, name, how, world, style, genre: GENRE[kind] })).map(g => (PRO[g.id] ? { ...g, ...PRO[g.id], pro: 1, ...(FLAT[g.id] && { flat: { ...g, how: 'Be in the hole when the wall lands', ...FLAT[g.id], pro: 1 } }) } : g));
export const bad = () => GAMES.filter(g => !g.make || !WORLDS[g.world] || (g.style && !STYLES[g.style])).map(g => [g.name, g.kind, g.world, g.style]);
// a run: different kinds of game, different rivers, new ones first
export function aRun(n = 8, played = {}) { const pool = [...GAMES].sort(() => Math.random() - .5).sort((a, b) => (played[a.id] || 0) - (played[b.id] || 0)), out = [], K = new Set(), W = {}; for (const pass of [0, 1]) for (const g of pool) { if (out.length >= n) break; if (K.has(g.kind) || (!pass && (W[g.world] || 0) >= 2) || (!pass && out.filter(q => q.genre === g.genre).length >= 2)) continue; K.add(g.kind); W[g.world] = (W[g.world] || 0) + 1; out.push(g); } return out.sort(() => Math.random() - .5); }
