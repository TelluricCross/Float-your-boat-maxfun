// ⚗️ Block synthesizing: the rules (settings and pure functions only, no imports, so config.js can load it).
// A synthesized block is never stored as a definition: its id spells out its recipe, and config.js builds the block
// from the id whenever something asks for it. That's how thousands of blocks exist without a list of them.
//
// Id:  syn<gen>[s]_<base>-<trait>[-<trait>[-<trait>]]   using the 2-letter codes below
//      gen 1-3 (each re-synthesis adds a generation), s = shiny, base = the block it's built on, traits = what was added
//      e.g. syn1_st-bu = Bouncy Steel (steel + rubber)    syn1_ca-st = Steel-clad Cannon    syn2s_ti-sp-zo = a shiny Gen II
//
// Rules: slot 1 is the BASE (shape, look and main stats), slot 2 adds a TRAIT. Both blocks are used up.
//   - an active block (cannon, booster...) can only be the base, with a basic block as its trait (never two actives)
//   - the same basic block twice makes a Reinforced block (+15% health, no trait)
//   - a synthesized block can go back in as the base, up to Gen III, with at most 3 traits (a 4th means dropping one)
//   - RARE_THIRD: sometimes a random extra trait joins in for free (if there's room)
//   - the hybrid bonus (VIGOR) applies once, never stacks; shiny parents make a shiny result (+10% health and ram)

export const CODES = {
  wood: 'wd', hardwood: 'hw', ironwood: 'iw', yggdrasil: 'yg', iron: 'ir', steel: 'st', tungsten: 'tu', titanium: 'ti', alien: 'al',
  bumper: 'bu', firebumper: 'fb', spike: 'sp', keel: 'ke', ward: 'wa', ward2: 'w2', chill: 'ch', treasure: 'tr', regen: 'zo', magnet: 'mg',
  cannon: 'ca', booster: 'bo', bubble: 'bb', spring: 'tw', horn: 'gh', repair: 'rp', lumber: 'lu', revive: 'rv',
};
export const FROM_CODE = Object.fromEntries(Object.entries(CODES).map(([k, v]) => [v, k]));
export const SYN_ACTIVE = ['cannon', 'booster', 'bubble', 'spring', 'horn', 'repair', 'lumber', 'revive'];
export const SYN_BASIC = Object.keys(CODES).filter(k => !SYN_ACTIVE.includes(k));
export const SYN = { vigor: 0.08, reinforce: 0.15, strength: [0.6, 0.5, 0.4], maxGen: 3, maxTraits: 3, rareThird: 0.05, shiny: 0.1 };

// What each basic block adds as a TRAIT, at strength k (0.6 for the first trait, 0.5 the second, 0.4 the third).
// adj/noun build the name ("Bouncy Steel", "... of Thorns"); col and icon drive the look (art.js).
export const TRAITS = {
  wood:       { adj: 'Buoyant',     noun: 'Driftwood',     col: '#c8894f', icon: 'grain',  does: 'lighter',                   apply: (o, k) => { o.mass -= 0.9 * k; } },
  hardwood:   { adj: 'Sturdy',      noun: 'Oak',           col: '#8a5a2a', icon: 'grain',  does: 'more health',               apply: (o, k) => { o.hp *= 1 + 0.12 * k; } },
  ironwood:   { adj: 'Ironbark',    noun: 'Ironbark',      col: '#5a4a3a', icon: 'grain',  does: 'more health, burns less',   apply: (o, k) => { o.hp *= 1 + 0.14 * k; o.heat *= 1 - 0.2 * k; } },
  yggdrasil:  { adj: 'Ancient',     noun: 'the World Tree',col: '#5a8a3a', icon: 'leaf',   does: 'much more health, lighter', apply: (o, k) => { o.hp *= 1 + 0.18 * k; o.mass -= 0.3 * k; } },
  iron:       { adj: 'Iron-clad',   noun: 'Iron',          col: '#a3adb7', icon: 'rivet',  does: 'more health and ram',       apply: (o, k) => { o.hp *= 1 + 0.12 * k; o.ram += 1 * k; o.mass += 0.6 * k; } },
  steel:      { adj: 'Steel-clad',  noun: 'Steel',         col: '#7a8590', icon: 'rivet',  does: 'more health and ram, heavier', apply: (o, k) => { o.hp *= 1 + 0.18 * k; o.ram += 1.2 * k; o.mass += 1 * k; } },
  tungsten:   { adj: 'Dense',       noun: 'Tungsten',      col: '#4a5058', icon: 'rivet',  does: 'lots more health and ram, much heavier', apply: (o, k) => { o.hp *= 1 + 0.25 * k; o.ram += 1.5 * k; o.mass += 1.6 * k; } },
  titanium:   { adj: 'Fireproof',   noun: 'Titanium',      col: '#8fb3cc', icon: 'shield', does: 'burns far less, more health', apply: (o, k) => { o.heat *= 1 - k; o.hp *= 1 + 0.1 * k; } },
  alien:      { adj: 'Alien',       noun: 'the Stars',     col: '#7af0c8', icon: 'star',   does: 'burns far less, more health, lighter', apply: (o, k) => { o.heat *= 1 - k; o.hp *= 1 + 0.14 * k; o.mass -= 0.2 * k; } },
  bumper:     { adj: 'Bouncy',      noun: 'Rubber',        col: '#2b2b2f', icon: 'pad',    does: 'cushions crashes and its neighbours, lighter', apply: (o, k) => { o.cushion = Math.max(o.cushion || 0, 0.4 * k); o.impact *= 1 - 0.5 * k; o.splash = Math.min(o.splash ?? 1, 1 - 0.5 * k); o.mass -= 0.5 * k; } },
  firebumper: { adj: 'Padded',      noun: 'Embers',        col: '#e8742a', icon: 'flame',  does: 'cushions crashes, burns less', apply: (o, k) => { o.cushion = Math.max(o.cushion || 0, 0.35 * k); o.impact *= 1 - 0.4 * k; o.heat *= 1 - 0.3 * k; } },
  spike:      { adj: 'Thorned',     noun: 'Thorns',        col: '#c8d0d8', icon: 'spike',  does: 'hurts biters, rams much harder', apply: (o, k) => { o.thorns = (o.thorns || 0) + 45 * k; o.ram += 3 * k; } },
  keel:       { adj: 'Steady',      noun: 'the Keel',      col: '#3d6b8c', icon: 'fin',    does: 'grips the water, resists spinning', apply: (o, k) => { o.drag = { along: o.drag.along * (1 - 0.3 * k), side: o.drag.side * (1 + 7 * k) }; o.spinDamp = Math.max(o.spinDamp || 0, 0.25 * k); } },
  ward:       { adj: 'Warded',      noun: 'Wards',         col: '#6d4fb3', icon: 'rune',   does: 'protected from boulders, bites, boarders and blasts', apply: (o, k) => ward(o, k, { drop: 0.35, bite: 0.3, ship: 0.4, splash: 0.25 }) },
  ward2:      { adj: 'Rune-warded', noun: 'Runes',         col: '#8a64d8', icon: 'rune',   does: 'well protected from boulders, bites, boarders and blasts', apply: (o, k) => ward(o, k, { drop: 0.3, bite: 0.26, ship: 0.35, splash: 0.21 }) },
  chill:      { adj: 'Frosty',      noun: 'Frost',         col: '#6fd3c0', icon: 'snow',   does: 'counts as a Chill block (more chill stages)', apply: o => { o.stageLuck = o.stageLuck || 'chill'; } },
  treasure:   { adj: 'Lucky',       noun: 'Fortune',       col: '#e8b828', icon: 'coin',   does: 'counts as a Treasure block (more treasure stages)', apply: o => { o.stageLuck = o.stageLuck || 'treasure'; } },
  regen:      { adj: 'Undying',     noun: 'the Undead',    col: '#7ad85a', icon: 'stitch', does: 'comes back after breaking, like a Zombie block', apply: o => { o.regen = true; } },
  magnet:     { adj: 'Magnetic',    noun: 'Magnets',       col: '#d8343c', icon: 'magnet', does: 'pulls in nearby coins', apply: (o, k) => { o.magnet = Math.max(o.magnet || 0, Math.round(280 * k)); } },
};
function ward(o, k, v) { for (const [key, m] of Object.entries(v)) o[key] = Math.min(o[key] ?? 1, 1 - (1 - m) * k); }

// 👑 Legendary recipes: a base plus exactly these traits (in any order, any generation) makes a named legendary block:
// every trait at full strength, 25% more health, a crown border. The codex shows them as ??? until found.
export const LEGENDS = {
  'ironwood:regen,treasure':   { name: 'Golden Undying Oak',  says: 'An oak that won\'t stay down, and somehow smells of gold.' },
  'steel:bumper,spike':        { name: 'Porcupine Plate',     says: 'Soft on the inside, prickly on the outside.' },
  'titanium:alien':            { name: 'Starforged Titanium', says: 'Titanium hammered in the heart of a star.' },
  'wood:bumper':               { name: 'Bath Toy Raft',       says: 'Squeaks when it hits rocks. Floats like a dream.' },
  'tungsten:magnet':           { name: 'Gravity Well',        says: 'So heavy that coins can\'t help falling towards it.' },
  'alien:regen,ward2':         { name: 'Phoenix Plate',       says: 'Burns, breaks, and rises again. Every time.' },
  'yggdrasil:regen':           { name: 'Evergreen Heart',     says: 'A cutting from the World Tree. It just keeps growing.' },
  'keel:spike':                { name: 'Shark Fin',           says: 'Grips the water like a shark, bites like one too.' },
  'ward:ward2':                { name: 'Archmage Bulwark',    says: 'Wards upon wards upon wards.' },
  'bumper:firebumper':         { name: 'Lava Lamp Bumper',    says: 'Bouncy, groovy and completely fireproof-ish.' },
  'chill:treasure':            { name: 'Frozen Fortune',      says: 'Treasure frozen in a block of ice. Chill AND lucky.' },
  'iron:magnet,treasure':      { name: 'Pirate\'s Lodestone', says: 'Every pirate captain wants one. Now you have one.' },
  'spike:tungsten':            { name: 'Battering Ram',       says: 'For when a door, a wall or a boss is in your way.' },
  'hardwood:keel':             { name: 'Viking Keelson',      says: 'The backbone of a longship. Steady as the North Sea.' },
  'magnet:chill':              { name: 'Polar Magnet',        says: 'North pole, south pole, every coin in between.' },
  'regen:spike,ward':          { name: 'Thornwraith',         says: 'A cursed, thorny, warded block that refuses to die.' },
  'titanium:keel,spike':       { name: 'Narwhal Plate',       says: 'The unicorn of the sea, in block form.' },
  'steel:alien,titanium':      { name: 'Mythril Steel',       says: 'Lighter than steel, tougher than legend.' },
  'cannon:tungsten':           { name: 'Siege Cannon',        says: 'A cannon built like a castle wall.' },
  'cannon:magnet,spike':       { name: 'Scrap Cannon',        says: 'Made of spare parts and pure attitude.' },
  'booster:alien':             { name: 'Warp Drive',          says: 'Alien tech bolted to a booster. Hold on tight.' },
  'bubble:ward2':              { name: 'Aegis Bubble',        says: 'A shield of legend, in bubble form.' },
  'horn:regen':                { name: 'Lich Horn',           says: 'The ghost fleet answers to a horn that can\'t die.' },
  'spring:magnet':             { name: 'Super Tow Magnet',    says: 'Magnet, meet magnet. Coins never stood a chance.' },
  'repair:yggdrasil':          { name: 'Druid\'s Blessing',   says: 'Repairs with a little help from the World Tree.' },
  'lumber:hardwood':           { name: 'Lumberjack Legend',   says: 'Chops faster than any lumberjack alive.' },
  'revive:regen,treasure':     { name: 'Second Chance Chest', says: 'A treasure chest that brings things back.' },
  'wood:treasure,yggdrasil':   { name: 'Treasure Tree',       says: 'Money does grow on trees. This one.' },
  'firebumper:titanium':       { name: 'Volcano Bumper',      says: 'Swim through lava. Bounce off the volcano.' },
  'alien:chill,magnet,treasure': { name: 'UFO Hull',          says: 'Cold, lucky, magnetic and definitely not from here.' },
};
export const legendKey = R => R.base + ':' + [...R.traits].sort().join(',');
export const legendOf = R => (!R.reinforced && LEGENDS[legendKey(R)]) || null;

/* ---------- ids ---------- */
export function synthId({ gen, shiny, base, traits }) { return `syn${gen}${shiny ? 's' : ''}_${[base, ...traits].map(t => CODES[t]).join('-')}`; }
// -> { gen, shiny, base, traits } or null if it isn't a valid recipe
export function parseSynth(id) {
  const m = /^syn([1-3])(s?)_([a-z0-9]{2}(?:-[a-z0-9]{2}){1,3})$/.exec(id); if (!m) return null;
  const [base, ...traits] = m[3].split('-').map(c => FROM_CODE[c]);
  if (!base || traits.some(t => !t || !SYN_BASIC.includes(t))) return null;
  if (traits.length > SYN.maxTraits || new Set(traits).size !== traits.length) return null; // (no trait twice)
  if (traits.length === 1 && traits[0] === base) return +m[1] === 1 ? { gen: 1, shiny: !!m[2], base, traits: [], reinforced: true } : null;
  if (traits.includes(base) && !SYN_ACTIVE.includes(base)) return null;
  return { gen: +m[1], shiny: !!m[2], base, traits };
}
export const isSynth = t => typeof t === 'string' && t.charCodeAt(0) === 115 && t.startsWith('syn') && /^syn[1-3]/.test(t);

// Builds the block definition from a recipe (p = the base block's definition). Pure: same id, same block, every time.
export function buildSynth(R, p) {
  const o = { ...p, drag: { ...p.drag }, abilities: p.abilities, synth: R };
  delete o.shiny; delete o.unlock; delete o.hidden;
  const L = legendOf(R);
  if (R.reinforced) { o.hp *= 1 + SYN.reinforce; o.ram *= 1.05; }
  else if (L) { o.hp *= 1.25; R.traits.forEach(t => TRAITS[t].apply(o, 1)); o.legend = true; } // 👑 every trait at full strength
  else { o.hp *= 1 + SYN.vigor; R.traits.forEach((t, i) => TRAITS[t].apply(o, SYN.strength[i])); }
  if (R.shiny) { o.hp *= 1 + SYN.shiny; o.ram *= 1 + SYN.shiny; }
  o.hp = Math.round(o.hp * 10) / 10; o.ram = Math.round(o.ram * 100) / 100; o.mass = Math.round(o.mass * 100) / 100;
  o.heat = Math.max(0, Math.round(o.heat * 100) / 100); o.impact = Math.round(o.impact * 100) / 100;
  o.name = L ? (R.shiny ? 'Shiny ' : '') + L.name : synthName(R, p.name);
  o.base = R.base; // (caps, packs and the build screen treat it as its base block: a Steel Cannon is still a cannon)
  const G = ['', 'I', 'II', 'III'][R.gen];
  o.tag = L ? `👑 ${R.shiny ? '✨ ' : ''}Legendary synth · Gen ${G}` : `⚗️ ${R.shiny ? '✨ ' : ''}Synthesized${(R.gen === 1 && R.traits.length === 2) || R.traits.length === 3 ? ' (rare)' : ''} · Gen ${G}`;
  o.d = L ? `${L.says} A legendary synthesized ${p.name.toLowerCase()}: every trait at full strength (${R.traits.map(t => TRAITS[t].does).join('; ')}), and 25% more health.` + (p.active ? ' ' + p.d : '')
    : R.reinforced ? `A reinforced ${p.name.toLowerCase()}: 15% more health and a little more ram than usual. ` + (p.active ? p.d : '')
    : `Synthesized from a ${p.name.toLowerCase()} (its base) with ${R.traits.map(t => 'a ' + TRAITS[t].noun.replace(/^the /, '').toLowerCase()).join(' and ')} trait${R.traits.length > 1 ? 's' : ''}: ` +
      R.traits.map(t => TRAITS[t].does).join('; ') + `. Plus 8% more health (the hybrid bonus)${R.shiny ? ', and it\'s shiny: 10% more health and ram' : ''}.` + (p.active ? ' ' + p.d : '');
  return o;
}
export function synthName(R, baseName) {
  const bn = baseName.replace(/ block$/, '').replace(/^Shiny /, '').replace(/\b[a-z]/g, c => c.toUpperCase());
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  if (R.reinforced) return (R.shiny ? 'Shiny ' : '') + 'Reinforced ' + bn;
  const [a, b, c] = R.traits.map(t => TRAITS[t]);
  let n = a.adj + ' ' + cap(bn);
  if (c) n = `${a.adj} ${b.adj} ${cap(bn)} of ${c.noun}`;
  else if (b) n = `${n} of ${b.noun}`;
  return (R.shiny ? 'Shiny ' : '') + n;
}
// how many different Gen I results exist (the codex's goal): base x trait pairs, plus rare 3-block ones
export const LEGEND_TOTAL = Object.keys(LEGENDS).length;
export const CODEX_TOTAL = (() => {
  const B = SYN_BASIC.length, A = SYN_ACTIVE.length;
  const pairs = B * B + A * B; // (includes Reinforced: the same basic block twice)
  const triples = B * (B - 1) * (B - 2) + A * B * (B - 1); // base + 2 different traits (the rare 3rd), never repeating the base
  return pairs + triples;
})();
