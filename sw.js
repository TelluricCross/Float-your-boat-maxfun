// Service worker: stores the game on the phone so it opens instantly and plays offline.
// Bump VERSION whenever you change any game file, so phones fetch the new version.
const VERSION = 'float-your-boat-max-fun-16.5-r2'; // '-rN' = a hidden update (same version shown, phones still fetch it)
const FILES = [
  './',
  'css/styles.css',
  'icon.svg',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'index.html',
  'privacy.html',
  'admin.html',
  'js/admin.js',
  'fonts/LilitaOne-Regular.woff',
  'fonts/Nunito-VariableFont_wght.woff',
  'js/art.js',
  'js/blockfx.js',
  'js/audio/music.js',
  'js/audio/samples.js',
  'js/audio/real.js',
  'js/audio/songs.js',
  'js/audio/sound-index.js',
  'audio/music.mp3',
  'audio/sfx.mp3',
  'js/audio/sound.js',
  'js/boat.js',
  'js/config.js',
  'js/game/abilities.js',
  'js/game/autosteer.js',
  'js/game/achievements-more.js',
  'js/game/actives.js',
  'js/game/candy.js',
  'js/game/pets.js',
  'js/game/mega-themes.js',
  'js/game/mega-art.js',
  'js/game/mega-hazards.js',
  'js/game/procedural.js',
  'js/screens/pets.js', 'js/screens/map.js', 'js/regions.js', 'js/events.js', 'js/rivals.js',
  'js/screens/photos.js',
  'js/screens/ranks.js',
  'js/diner.js', 'js/off.js', 'js/screens/diner.js', 'js/diner/game.js', 'js/diner/art.js', 'js/diner/boat.js', 'js/diner/looks.js', 'js/diner/fishbook.js', 'js/diner/creatures.js', 'js/diner/big.js', 'js/diner/areas.js', 'js/diner/ice.js', 'js/diner/fjord.js', 'js/diner/ghost.js', 'js/diner/lantern.js', 'js/diner/legends.js', 'js/diner/legendshapes.js', 'js/diner/kit.js', 'js/diner/legendary/index.js', 'js/diner/legendary/home.js', 'js/diner/legendary/fjord.js', 'js/diner/legendary/ghost.js', 'js/diner/legendary/volcano.js', 'js/diner/legendary/home2.js', 'js/diner/legendary/fjord2.js', 'js/diner/legendary/ghost2.js', 'js/diner/legendary/volcano2.js', 'js/diner/tank.js', 'js/diner/tank3d.js', 'js/diner/shows.js', 'js/diner/babies.js', 'js/diner/tankart.js', 'js/diner/tankbook.js', 'js/diner/gags.js', 'js/diner/themes.js', 'js/diner/themeart.js', 'js/diner/tankgrow.js', 'js/diner/volcano.js', 'js/diner/heat.js', 'js/diner/reef.js', 'js/diner/view.js', 'js/ui/idlebar.js', 'js/unlocks.js', 'js/goal.js', 'js/autobuild.js', 'js/dock.js', 'js/ui/tutorial.js', 'js/ui/seen.js', 'js/game/coach.js',
  'js/ui/hudlayout.js',
  'js/fishing.js',
  'js/leaderboard.js',
  'js/patchnotes.js',
  'js/leaderboard-config.js',
  'js/visits.js',
  'js/snapshots.js',
  'js/game/maxfun.js',
  'js/game/bosses.js',
  'js/meta.js',
  'js/screens/fishing.js',
  'js/screens/synth.js',
  'js/synth.js',
  'js/consumables.js',
  'js/synth-data.js',
  'js/screens/fun.js',
  'js/game/lines-x.js',
  'js/game/stages-x.js',
  'js/game/theme-art-x.js',
  'js/game/theme-art-y.js',
  'js/game/theme-art-z.js',
  'js/game/lines-y.js',
  'js/game/buildrun.js',
  'js/game/fishrun.js',
  'js/game/fish-stages.js',
  'js/game/fish-stage-art.js',
  'js/game/engine.js',
  'js/game/fence.js',
  'js/game/hazards.js',
  'js/game/monsters.js',
  'js/game/stages-new.js',
  'js/game/theme-art-new.js',
  'js/game/input.js',
  'js/game/lines-more.js',
  'js/game/lines-new.js',
  'js/game/lines-stages.js',
  'js/game/lines.js',
  'js/game/narrator.js',
  'js/game/render.js',
  'js/game/theme-art.js',
  'js/game/vessel.js',
  'js/game/villain-data.js', 'js/game/villain34.js', 'js/game/villain-lines.js',
  'js/game/villain-art.js',
  'js/game/new-themes.js',
  'js/game/new-stages.js',
  'js/game/new-stages-art.js',
  'js/main.js',
  'js/physics/body.js',
  'js/physics/contact.js',
  'js/save.js',
  'js/power.js',
  'js/screens/achievements.js',
  'js/screens/build.js',
  'js/screens/parts.js',
  'js/screens/shop.js',
  'js/ui/cospreview.js',
  'js/ui/riverbg.js', 'js/ui/ships.js', 'js/ui/crew.js', 'js/ui/wakeart.js', 'js/ui/scenes.js', 'js/ui/scene-river.js', 'js/ui/scenes-chill.js', 'js/ui/cardinal.js', 'js/ui/mackinac-art.js', 'js/ui/windowgnome.js', 'js/ui/scene-props.js', 'js/game/creature-art.js', 'js/game/royal-art.js', 'js/game/print-art.js', 'js/ui/scene-print.js', 'js/game/michigan-art.js', 'js/game/ship-art.js', 'js/game/pet-art.js', 'js/game/pet-heads.js', 'js/game/pet-powers.js', 'js/game/stages-300.js', 'js/game/bosses-new-art.js', 'js/ui/plate.js', 'img/brass.webp', 'img/canvas.webp', 'img/corner-bl.webp', 'img/corner-br.webp', 'img/corner-tl.webp', 'img/corner-tr.webp', 'img/grain.webp', 'img/planks.webp', 'img/rope.webp',
  'js/ui/shell.js',
  'js/ui/bag.js',
  'js/idle.js',
  'js/ui/backup.js',
  'js/game/gnome-themes.js',
  'js/game/gnome-stages.js',
  'js/game/gnome-art.js',
  'js/game/gnome34.js',
  'js/game/water.js',
  'js/game/wake.js',
  'js/game/mobshade.js',
  'js/game/explosions.js', 'js/game/more-themes.js', 'js/game/tricks.js', 'js/game/tricks-art.js', 'js/game/trophies.js', 'js/game/bosses-art.js',
  'js/util.js',
  'js/ui/install.js',
  'js/world/river.js',
  'js/world/spawner.js',
  // the 3D run
  'js/vendor/three.js', 'js/game/actors3d.js', 'js/game/foes3d.js', 'js/game/gl3d.js', 'js/game/harbor3d.js', 'js/game/kit3d.js', 'js/game/maps3d.js', 'js/game/props3d.js', 'js/game/river3d.js', 'js/game/run3d.js', 'js/game/ship3d.js', 'js/game/tricks3d.js', 'js/game/works3d.js', 'js/game/cast3d.js', 'js/game/bosses3d.js', 'js/game/worlds-auto.js', 'js/game/worlds3d.js',
  'art3d/CREDITS.txt', 'art3d/banner_patternA_red.glb', 'art3d/banner_patternB_yellow.glb', 'art3d/barrel.glb', 'art3d/captain.glb', 'art3d/captain.webp', 'art3d/cover.webp', 'art3d/dungeon.webp',
  'art3d/h_bone_A.glb', 'art3d/h_crypt.glb', 'art3d/h_fence.glb', 'art3d/h_fence_broken.glb', 'art3d/h_grave_A.glb', 'art3d/h_grave_B.glb', 'art3d/h_gravemarker_A.glb', 'art3d/h_gravestone.glb',
  'art3d/h_post_lantern.glb', 'art3d/h_post_skull.glb', 'art3d/h_pumpkin_orange_jackolantern.glb', 'art3d/h_pumpkin_yellow_jackolantern.glb', 'art3d/h_ribcage.glb', 'art3d/h_skull.glb', 'art3d/h_tree_dead_large.glb', 'art3d/h_tree_dead_medium.glb',
  'art3d/halloween.webp', 'art3d/k_boat-small.glb', 'art3d/k_cake-birthday.glb', 'art3d/k_candy-bar.glb', 'art3d/k_cannon.glb', 'art3d/k_chest.glb', 'art3d/k_cookie-chocolate.glb', 'art3d/k_cupcake.glb',
  'art3d/k_donut-chocolate.glb', 'art3d/k_donut-sprinkles.glb', 'art3d/k_ginger-bread.glb', 'art3d/k_ice-cream.glb', 'art3d/k_lollypop.glb', 'art3d/k_popsicle.glb', 'art3d/k_ship-dark.glb', 'art3d/k_ship-wreck.glb',
  'art3d/k_tower.glb', 'art3d/k_whipped-cream.glb', 'art3d/knight.glb', 'art3d/knight.webp', 'art3d/mage.glb', 'art3d/mage.webp', 'art3d/metal_n.webp', 'art3d/palm-detailed-long.glb',
  'art3d/palm-detailed-short.glb', 'art3d/rock.webp', 'art3d/rock_n.webp', 'art3d/rogue.glb', 'art3d/rogue.webp', 'art3d/skeleton.glb', 'art3d/skeleton.webp', 'art3d/sunset.exr',
  'art3d/torch_lit.glb', 'art3d/viking.glb', 'art3d/wood.webp',
  'manifest.webmanifest',
];

self.addEventListener('install', e => {
  // cache: 'reload' = always download fresh copies from the website, never the browser's own older saved copies
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Game files: from the phone first. Fonts: fetched once, then kept.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // only this game's own files are ever cached (good responses only)
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
