// 🎉 Party gnome stages (8.1). Settings only, no imports (mega-themes.js merges these into the stage list).
//   2 chill stages (random pool, like Otter Lagoon): giant gnomes floating about. They never touch the boat.
//     gnomeTubeCount  gnomes lounging on inner tubes in swimsuits, sipping drinks
//     gnomeTanCount   gnomes tanning on little boats (rowboats, pedal boats, lilos, dinghies)
//     gnomeCyberCount cybergnomes on cyber inner tubes, beta testing gadgets (stage: Thanks Beta Testers!, double coins)
//     cyberBoatCount  cyber speedboats and jet skis with crews of their own: extras, not part of the 15 to 30
//   3 treasure stages (TREASURE_THEMES in config.js): party yachts cruise alongside and the gnomes throw gold at you.
//     yachtCount + yachtSkin   classic (yacht club), golden (bling mega-yacht), tiki (luau catamaran)
//   Every gnome stage has 15 to 30 gnomes in all: up to 6 of the tubes in the lagoon have a buddy tied alongside, and the
//   3 yachts carry 12 to 15 between them, with the rest floating around on tubes. (Gnome Glen, in mega-themes.js, too.)
// Drawings in gnome-art.js, behaviour in gnome-stages.js.
const T = (name, rockStyle, decor, decor2, colors, hz = {}) => ({ name, rockStyle, decor, decor2, ...colors, ...hz });
const C = (land, bank, water, deep, tree) => ({ land, bank, water, deep, tree });

export const GNOME_THEMES = {
  gnomefloat: T('Gnome Float Lagoon', 'reef', 'beachbar', '#ff5a8a', C('#f2dca0', '#fff2cc', '#3ac8e0', '#22b0cc', '#3aa85a'),
    { rocks: 0, chill: true, gnomeTubeCount: [15, 24], coins: 0.11, lilies: 0.03, lilySkin: 'bubble' }),
  gnometan: T('Gnome Tanning Cove', 'reef', 'beachbar', '#ffd23a', C('#f0d090', '#fff0c0', '#2ab8d8', '#1aa0c4', '#4ab04a'),
    { rocks: 0, chill: true, gnomeTanCount: [15, 30], coins: 0.11 }),
  gnomecyber: T('Thanks Beta Testers!', 'neon', 'neonsign', '#3df0ff', C('#100c1e', '#241c3a', '#1a3a6a', '#122c56', '#ff3df0'),
    { rocks: 0, chill: true, gnomeCyberCount: [15, 30], cyberBoatCount: [6, 10], coins: 0.22 } /* double coins */),
};

// treasure stages: never in the random pool (they're swapped in like the other treasure stages)
export const GNOME_TREASURE = {
  gnomeyachts: T('Gnome Yacht Club', 'reef', 'marina', '#1f3a8a', C('#e8e0c8', '#ffffff', '#2a9ad8', '#1a80c0', '#3a9a5a'),
    { treasure: true, rocks: 0, coins: 0.12, yachtCount: 3, yachtSkin: 'classic', gnomeTubeCount: [6, 14] }),
  gnomebling: T('Bling Gnome Regatta', 'reef', 'marina', '#ffd23a', C('#2a2a3a', '#ffe08a', '#1a7ab8', '#12609a', '#ffd23a'),
    { treasure: true, rocks: 0, coins: 0.12, yachtCount: 3, yachtSkin: 'golden', gnomeTubeCount: [6, 14] }),
  gnomeluau: T('Tiki Gnome Luau', 'reef', 'tikibeach', '#ff7a2a', C('#e8d090', '#fff0c8', '#28c0c8', '#18a4b0', '#2f9a3a'),
    { treasure: true, rocks: 0, coins: 0.12, yachtCount: 3, yachtSkin: 'tiki', gnomeTubeCount: [6, 14], lilies: 0.03, lilySkin: 'bubble' }),
};

// what the System AI says when you sail into each one (original lines)
export const GNOME_LINES = {
  gnomefloat: [
    'Gnome Float Lagoon. Population: sixteen garden gnomes who quit their gardens. Do not disturb them. They are on vacation.',
    'Those are giant gnomes on inner tubes. In swimsuits. Holding drinks with tiny umbrellas. I have no notes. Keep sailing.',
    'Nothing here wants to hurt you. It is deeply unsettling. Enjoy it while it lasts.',
  ],
  gnometan: [
    'Gnome Tanning Cove. Please keep your wake down. Someone is working on an even tan.',
    'Every one of these gnomes skipped the sunscreen. Look at those noses. Tragic. Anyway, free gold.',
    'A gnome in a pedal boat is the most relaxed thing I have ever seen. I resent it.',
  ],
  gnomecyber: [
    'Thanks Beta Testers! These cybergnomes tested every build of this river and found the bugs. This stage is their thank-you. They are very proud.',
    'Chrome hats, laser visors, and a deep love of patch notes. Do not tell them about the bugs you found. They will want to file a report.',
    'Every cybergnome here has a trophy for Best Beta Tester. Nobody knows who hands them out. Probably another gnome.',
  ],
  gnomeyachts: [
    'Welcome to the Gnome Yacht Club. Membership is gnomes only. But they love an audience, so they are throwing money at you.',
    'Rich gnomes on yachts, tossing gold overboard. This is not a metaphor. Catch it.',
  ],
  gnomebling: [
    'The Bling Gnome Regatta. Gold yachts, gold chains, gold everything. And a lot of it is about to land on your boat.',
    'These gnomes have more money than sense. Help them get rid of some of it.',
  ],
  gnomeluau: [
    'Tiki Gnome Luau! Party barges, leis, torches, and gnomes flinging gold at strangers. Aloha, payday.',
    'The gnomes are doing the hula and throwing coins. Steer under the gold. Do not question the gnomes.',
  ],
};
