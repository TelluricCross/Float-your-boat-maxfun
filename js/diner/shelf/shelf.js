// 🗄️ The shelf: 100 finished legendary and mythic fish that are NOT in the game. No file of the game loads this folder.
// To take some down: in creatures.js add `Object.assign(F, makeShelf(H, { tailOf, flap }, legends).F)` (that call also gives FISH, called SHELVED below), in areas.js add
// `...unshelve(SHELVED, 'home', ['codal', ...])` to that water's `fish` (shelf.js knows depth and price), set `pages`, and add the files to sw.js
import { makeKit } from '../kit.js';
import home from './home.js';
import fjord from './fjord.js';
import ghost from './ghost.js';
import volcano from './volcano.js';

const DEPTH = [[6, 16], [21, 36], [42, 57], [64, 82], [92, 116]], PAY = { home: [260, 720, 1700, 4200, 9500], fjord: [600, 1700, 4200, 10500, 25000], ghost: [800, 2400, 6500, 16000, 38000], volcano: [2100, 6500, 17000, 42000, 98000] };
export function makeShelf(H, K, L) { const k = makeKit(H, K, L); for (const f of [home, fjord, ghost, volcano]) f(k); return { F: k.S.F, FISH: k.S.FISH }; }
// what areas.js needs to know about them. FISH: from makeShelf
export const unshelve = (FISH, water, ids) => Object.fromEntries(ids.filter(id => FISH[id]?.water === water).map(id => { const f = FISH[id], [top, low] = DEPTH[f.z]; return [id, { n: f.n, pay: PAY[water][f.z] * (f.rare > 2 ? 4 : 1), z: f.z, top, low, r: f.r || .85, c: f.c, rare: f.rare, glow: f.glow || f.c, kg: f.kg || 20, say: f.say, ...(f.as && { as: f.as }) }]; }));
