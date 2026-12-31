// 🌟 25 more legendary and mythic fish for every water. One file for each water has both what they are (def: name, depth, what it says)
// and how they're painted, with the short hand of ../kit.js. creatures.js paints them, areas.js puts them in the sea
import { makeKit } from '../kit.js';
import home from './home.js';
import fjord from './fjord.js';
import ghost from './ghost.js';
import volcano from './volcano.js';

const DEPTH = [[6, 16], [21, 36], [42, 57], [64, 82], [92, 116]], PAY = { home: [260, 720, 1700, 4200, 9500], fjord: [600, 1700, 4200, 10500, 25000], ghost: [800, 2400, 6500, 16000, 38000], volcano: [2100, 6500, 17000, 42000, 98000] };
const makeAll = (...a) => { const k = makeKit(...a); for (const f of [home, fjord, ghost, volcano]) f(k); return k.S; };
export const makeMore = (H, K, L) => makeAll(H, K, L).F;
// the same list without any paint, for areas.js: { home: { codal: { n, pay, z, ... } }, ... }
const ALL = makeAll({}, {}, {}).FISH;
export const MORE = Object.fromEntries(Object.keys(PAY).map(w => [w, Object.fromEntries(Object.entries(ALL).filter(([, f]) => f.water === w).map(([id, f]) => { const [top, low] = DEPTH[f.z]; return [id, { n: f.n, pay: PAY[w][f.z] * (f.rare > 2 ? 4 : 1), z: f.z, top, low, r: f.r || .85, c: f.c, rare: f.rare, glow: f.glow || f.c, kg: f.kg || 20, say: f.say, ...(f.as && { as: f.as }) }]; }))]));
