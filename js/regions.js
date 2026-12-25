// 🗺️ The World map's regions: every stage belongs to one, by its scenery and its name (or by its boss, for a boss lair).
// A region is finished stage by stage: beating a stage anywhere counts, and a voyage to a region sails the ones you're missing.
// (Treasure stages, Crazy Stages and Fishing River stages aren't on the map: you can't set out for those.)
import { THEMES, buildCourse } from './config.js';
import { save, persist } from './save.js';
import { meta, saveMeta } from './meta.js';

// boss: who rules it. x, y: where it is on the map (0 to 1). d: which scenery (a stage's decor), n: words in a stage's name or key
export const REGIONS = [
  { id: 'jungle', name: 'Wildwood Jungle', icon: '🌴', col: '#3f9a4a', edge: '#e2cf8e', boss: 'spider', x: 0.11, y: 0.74, say: 'Vines, beasts and very big flowers. The Silk Queen has webs over all of it.', d: 'fern cypress mangrove bamboo giantgrass beanstalk giantflower hedge', n: /honey|bison|gibbon|parrot|blossom|sloth|slow lane|stampede|squirrel|jungle|swamp|bog|marsh|forest|rainforest|safari|zoo|dino|prehist|monkey|tiki|totem|fossil|meadow|garden|grove|bee|bug|frog|bear|moose/i },
  { id: 'pirate', name: 'Buccaneer Bay', icon: '🏴‍☠️', col: '#b98a4a', edge: '#f0dca0', boss: 'flagship', x: 0.3, y: 0.86, say: 'Cannons, rum and bad manners. The Dread Flagship flies the biggest flag.', d: 'flag lighthouse marina beachbar', n: /pirate|viking|ship|fleet|navy|battle|armada|cannon|harbor|dock|longship|regatta|yacht/i },
  { id: 'coral', name: 'Coral Kingdom', icon: '🐠', col: '#e07a8a', edge: '#ffe0b0', boss: 'jelly', x: 0.27, y: 0.52, say: 'Warm shallows and cold tentacles. Bow to the Glass Empress.', d: 'coral ribs umbrella', n: /kraken deep|duck pond|storm surge|reef|coral|ocean|sea\b|shark|whale|kelp|tide|lagoon|dolphin|octo|crab|squid|aquarium|pearl|beach|surf|atlantis|leviathan|mermaid/i },
  { id: 'sands', name: 'Golden Sands', icon: '🏜️', col: '#e0ac4a', edge: '#ffeab0', boss: 'serpent', x: 0.1, y: 0.33, say: 'Pyramids, mesas and dry humour. The Storm Serpent brings the only rain.', d: 'cactus mesa pyramid acacia hay windmill balloon', n: /\bnile|desert|sand|dune|egypt|pyramid|canyon|cowboy|rodeo|western|savanna|camel|zebra|oasis|farm|barn|harvest|hay|gulch|prairie|maya|aztec|inca/i },
  { id: 'frozen', name: 'Frozen North', icon: '❄️', col: '#dff2fb', edge: '#a8d8ee', boss: 'admiral', x: 0.29, y: 0.15, say: 'Icebergs, sleigh bells and frostbite. The Phantom Admiral never left.', d: 'iceberg snowman icehut pine michigan', n: /\bice\b|iceberg|icebreak|icewall|icicle|cryo|bauble|snow|frost|arctic|polar|winter|christmas|xmas|elven|\belf|sleigh|glac|penguin|frozen|blizzard|nutcrack|nordic|yeti|whiteout/i },
  { id: 'fire', name: 'Ember Peaks', icon: '🌋', col: '#8a3a2a', edge: '#ff9a3a', boss: 'titan', x: 0.5, y: 0.29, say: 'Everything is lava. The Magma Titan would like you to stop standing in his bath.', d: 'ashtree', n: /lava|volcan|fire|flame|magma|cinder|ember|inferno|forge|dragon|phoenix|burn|hell|scorch|furnace/i },
  { id: 'haunted', name: 'Haunted Hollow', icon: '🎃', col: '#5a4a72', edge: '#a88ac8', boss: 'pumpkin', x: 0.49, y: 0.68, say: 'It is always October here. The Pumpkin King insists.', d: 'skull tomb pumpkin lair', n: /banshee|fog\b|misty|shade\b|\bowl|night owl|drowned|something in|doom|creeper|black smoker|haunt|ghost|grave|crypt|tomb|spook|vampire|witch|skelet|zombie|cursed|phantom|halloween|shadow|midnight|bone|necro|nightmare|dungeon/i },
  { id: 'toybox', name: 'Candy Carnival', icon: '🍭', col: '#ff9ac8', edge: '#fff0c0', boss: 'mimic', x: 0.7, y: 0.86, say: 'Sweets, prizes and rides. Do not open the big chest. It opens you.', d: 'cupcake gingerhouse tent cushion checkcloth stall boardpiece cone teacup', n: /cat chaos|gridiron|\bdice|candy|sugar|choc|cake|cookie|donut|sweet|toy|circus|carnival|fair\b|party|confetti|birthday|game|arcade|dice|chess|puzzle|kitchen|pizza|pasta|pancake|sushi|lollipop|jelly bean|dessert|picnic|breakfast/i },
  { id: 'story', name: 'Storybook Kingdom', icon: '🏰', col: '#8ac86a', edge: '#f2e2b0', boss: 'crab', x: 0.71, y: 0.56, say: 'Castles, wizards and one very large clockwork crab nobody ordered.', d: 'column fairycastle jewels toadstool shroom books crystal lantern pagoda flower mirror cloud gallery', n: /crystal cavern|castle|knight|king|queen|royal|wizard|magic|fairy|unicorn|princess|medieval|library|dream|ninja|samurai|dragonfly|opera|museum|greek|olymp|temple|sky|cloud/i },
  { id: 'scrap', name: 'The Scrapyards', icon: '⚙️', col: '#8a7a66', edge: '#c8a878', boss: 'junk', x: 0.9, y: 0.72, say: 'Rust, gears and whatever fell off the last boat. The Scrap Goliath is built from it.', d: 'printer junk gear pipe crate vat clock slime house bottle', n: /blade|iron-eater|tight squeeze|clockwork c|minefield|pedal|junk|scrap|rust|factory|mill|gear|sewer|toxic|mine\b|mines|quarry|train|subway|rail|traffic|construction|steam|pipe|oil|workshop|garage|crane|grind|saw|plumb|tire|warehouse/i },
  { id: 'neon', name: 'Neon City', icon: '🌃', col: '#4a4a8a', edge: '#5ae8ff', boss: 'robodam', x: 0.88, y: 0.38, say: 'Bright lights, loud robots. The Robo Dam controls the water and the parking.', d: 'neonsign building graffiti circuit pylonmast screen watchwall microbe', n: /digital|\brobo|neon|city|cyber|robot|tech|disco|laser|electric|data|computer|chip|lab\b|labs|modern|villain|heist|bank|security|spy|germ|virus|blood|night ?club|rooftop/i },
  { id: 'stars', name: 'Star Reach', icon: '🪐', col: '#4a3a7a', edge: '#b48aff', boss: 'kraken', x: 0.68, y: 0.15, say: 'The river just keeps going up. The Kraken Queen came down from here.', d: 'crater', n: /verdantis|glacia ix|zorblax|glimmeria|fungara|nebulon|mechanon|xylo|aquatoria|pyrros|starlight|wormhole|saucer|spore pod|cube fleet|space|star\b|stars|planet|moon|alien|ufo|galax|cosmic|comet|meteor|orbit|astro|\bmars\b|solar|nebula|rocket|black ?hole|mothership|gravity/i },
];
export const REGION = Object.fromEntries(REGIONS.map(r => [r.id, r]));

// (a name can fit two regions: these get first pick)
const FIRST = ['stars', 'frozen', 'haunted', 'fire', 'toybox', 'neon', 'pirate', 'jungle', 'coral', 'sands', 'story', 'scrap'];
let sorted = null;
// { region id: [stage keys] }, worked out once
export function regionStages() {
  if (sorted) return sorted; sorted = Object.fromEntries(REGIONS.map(r => [r.id, []])); const byDecor = {}; for (const r of REGIONS) for (const d of r.d.split(' ')) byDecor[d] = r.id; const rest = [];
  for (const [k, t] of Object.entries(THEMES)) {
    if (k === 'river' || t.treasure || t.procedural || t.fishing) continue; const words = (t.name || '') + ' ' + k.replace(/^(hx_|c_|lair_)/, '');
    const id = t.boss ? REGIONS.find(r => r.boss === t.boss)?.id : (FIRST.find(r => REGION[r].n.test(words)) || byDecor[t.decor]); if (id) sorted[id].push(k); else rest.push(k);
  }
  for (const k of rest) { const id = Object.keys(sorted).reduce((a, b) => (sorted[b].length < sorted[a].length ? b : a)); sorted[id].push(k); } // (nothing to go on: to wherever has the fewest)
  return sorted;
}
const done = k => !!save.beaten?.[k];
export function regionCount(id) { const L = regionStages()[id], have = L.filter(done).length; return { have, total: L.length, f: L.length ? have / L.length : 0 }; }
export function worldCount() { let have = 0, total = 0; for (const r of REGIONS) { const c = regionCount(r.id); have += c.have; total += c.total; } return { have, total }; }

// prizes for how much of a region is done
export const PRIZES = [{ f: 0.25, gold: 2000 }, { f: 0.5, gold: 5000 }, { f: 0.75, gold: 10000 }, { f: 1, gold: 25000, spin: 1 }];
export const claimed = id => meta.map[id] || 0;
export const canClaim = id => { const n = claimed(id); return n < PRIZES.length && regionCount(id).f >= PRIZES[n].f; };
export function claim(id) { if (!canClaim(id)) return null; const p = PRIZES[claimed(id)]; meta.map[id] = claimed(id) + 1; save.coins += p.gold; if (p.spin) meta.wheel.spins += p.spin; persist(); saveMeta(); return p; }

// a voyage: River Run, then 9 stages of this region, the ones you haven't beaten first. Stages 4 and 7 are its hard
// ones and 5 and 10 its boss's (with one of its lairs, if it has any), like every river. n: how many stages in all
export function voyage(id, n = 10, rng = Math.random) {
  const L = regionStages()[id].slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } L.sort((a, b) => done(a) - done(b));
  const hard = L.filter(k => THEMES[k].hard), lair = L.filter(k => THEMES[k].boss), calm = L.filter(k => THEMES[k].chill), plain = L.filter(k => !THEMES[k].hard && !THEMES[k].boss && !THEMES[k].chill), out = ['river']; let chill = 0;
  for (let i = 1; i < n; i++) { const slot = i === 3 || i === 6 ? hard : i === 4 || i === 9 ? (lair.length && (!done(lair[0]) || rng() < 0.4) ? lair : plain) : chill < 2 && calm.length && (!plain.length || (!done(calm[0]) && rng() < 0.3)) ? calm : plain; if (slot === calm) chill++; out.push((slot.length ? slot : plain.length ? plain : L.filter(k => !out.includes(k)).length ? L.filter(k => !out.includes(k)) : ['river']).shift()); }
  return buildCourse(out, n > 10);
}
