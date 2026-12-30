// 🎪 Every mini game there is. Each one is a kind of game with its own place, rules and opponents
import { shuffle } from './stage.js';
import { fit3 } from './g-fit.js';
import { quiz, fly } from './g-run.js';
import { sumo, potato, herd, scoop, paint } from './g-pond.js';
import { maze } from './g-maze.js';
import { boxing } from './g-box.js';
import { clown } from './g-clown.js';
import { pinball } from './g-pin.js';
// [kind, id, name, how to play, icon, colors of its card, its own rules]
export const GAMES = [
  [fit3, 'fit', 'Fit the Hole!', 'Steer through the hole. Flick up to jump!', '🧱', '#ff8a3a,#b8402a', {}],
  [boxing, 'box', 'Boat Boxing', 'Dodge first. Punch when he sees stars!', '🥊', '#e8323c,#3a1a5a', { who: 'bear', boss: 'BRUISER BEAR', glove: '#2a6ae8', col: '#e8323c' }],
  [maze, 'corn', 'Corn Maze', 'Find the way out. Something is in here with you', '🌽', '#e8a03a,#5a6a2a', { kind: 'corn' }],
  [sumo, 'sumo', 'Sumo Splash', 'Push him off three times. He is BIG', '🐘', '#4ab8ff,#e8584a', { n: 1, who: 'champ', big: 1.75, lives: 3 }],
  [fly, 'fly', 'Boats Can Fly?', 'Fly through the rings', '🪽', '#5ac0ff,#ffffff', {}],
  [clown, 'clown', 'The Clown Barge', 'Find 4 balloons in the dark', '🤡', '#8a1a2a,#0a1418', {}],
  [quiz, 'qwild', 'Animal Gates', 'Steer into the right answer', '🦜', '#4fae48,#0c4a3a', { where: 'jungle', topic: 'animals' }],
  [potato, 'potato', 'Hot Potato', "Don't be holding the bomb when it blows!", '💣', '#ffb02a,#5fa03e', { where: 'lake' }],
  [herd, 'ducks', 'Duck Duck Boat', 'Herd every duck into the pen', '🦆', '#ffd23a,#5ab8a0', { where: 'farm', n: 10 }],
  [pinball, 'pin', 'River Pinball', 'Your boat is the ball. Tap to flip!', '🕹️', '#ff5a8a,#3a8ae8', {}],
  [maze, 'tomb', 'Pyramid Maze', 'Find 3 keys in the dark', '🗝️', '#ffd25a,#3a2a1a', { kind: 'tomb' }],
  [scoop, 'fish', 'Fish Frenzy', 'Catch the fish as they land. No boots!', '🐟', '#4ad8cc,#0a6a9a', { where: 'reef', need: 32 }],
  [fly, 'rocket', 'Rocket Boat', 'Rings, rocks and no brakes', '🚀', '#8a5af0,#0a0630', { space: 1 }],
  [paint, 'paint', 'Paint the River', 'Cover more than the pig does', '🎨', '#18a8ff,#ff4f9a', {}],
  [boxing, 'whale', 'Heavyweight Whale', 'Slow, but OUCH. Get out from under him!', '🐋', '#3a7ad8,#0a2a5a', { who: 'whale', boss: 'BIG BLUE', k: 1.16, sp: .82, tough: 1.15, slams: 1, glove: '#ffb02a', col: '#3a7ad8' }],
  [quiz, 'qspace', 'Space Gates', 'Steer into the right answer', '🪐', '#8a5af0,#160a4a', { where: 'space', topic: 'space' }],
  [sumo, 'cloud', 'Cloud Kings', 'Knock the birds off the cloud', '☁️', '#a8dcff,#ffffff', { n: 3, who: ['parrot', 'toucan', 'owl'], cloud: 1 }],
  [scoop, 'stars', 'Star Catcher', 'Catch falling stars. Not the mines!', '🌟', '#ffd23a,#2a1a6a', { where: 'space', stars: 1, need: 32 }],
  [maze, 'ice', 'Slippery Maze', 'The floor is ice', '🧊', '#b8ecff,#3a9ac8', { kind: 'ice' }],
  [quiz, 'qfood', 'Snack Gates', 'Steer into the right answer', '🍩', '#ff9ad0,#c83a8a', { where: 'snack', topic: 'food' }],
  [herd, 'cats', 'Cat Herding', 'They do NOT want to go in', '🐱', '#ffa8c8,#4a8ab0', { where: 'night', n: 7, cats: 1 }],
  [boxing, 'granny', 'Granny Knockout', 'Do not go easy on her', '👵', '#c84a8a,#7a4ab0', { who: 'granny', boss: 'IRON GRANNY', she: 1, sp: 1.35, tough: .9, glove: '#c84ad8', col: '#c84a8a', mat: '#d8b0cc' }],
  [potato, 'cake', 'Birthday Bomb', 'Nobody wants this cake', '🎂', '#ff8ac0,#ffd23a', { where: 'candy', cake: 1, pals: ['puppy', 'bunny', 'koala', 'hippo'] }],
  [quiz, 'qsilly', 'Too Silly Gates', 'They all sound made up. One is true!', '🤪', '#ffd070,#ff5a7a', { where: 'silly', topic: 'silly' }],
].map(([kind, id, name, how, icon, card, o]) => Object.assign(Object.create(kind), o, { id, name, how, icon, card }));
const KIND = g => Object.getPrototypeOf(g);
// n games for a run: the ones you've played least come first, and never two of a kind in a row
export function aRun(n, played = {}) { const L = shuffle(GAMES).sort((a, b) => (played[a.id] || 0) - (played[b.id] || 0)), R = []; while (R.length < n && L.length) { let i = L.findIndex(g => !R.some(q => KIND(q) === KIND(g))); if (i < 0) i = L.findIndex(g => KIND(g) !== KIND(R.at(-1))); R.push(L.splice(Math.max(0, i), 1)[0]); } return R; }
