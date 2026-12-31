// 🤿 Deep Sea Diner, the light part: what the rest of the game needs to know without loading the whole thing (js/diner/game.js).
export const KEY = 'fyb-max-fun-diner-v1';
export const TEST = false; // true shows buttons that skip the wait for the next order, fill the ice and hand out Sand Dollars (test copy only). Always false in a release.

const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && typeof s === 'object' ? s : null; } catch { return null; } };
// the dot on the Fishing tab: something new to try, an order you can fill, or a new one that has rowed in
export function dinerNews() {
  const s = read(); if (!s || !Array.isArray(s.orders)) return true; const room = 3 + Math.min(2, s.gear?.table || 0) + (s.filled >= 60 ? 1 : 0);
  const R = s.reef; if (Array.isArray(R?.spots) && (Object.values(R.bag || {}).some(n => n > 0) || R.spots.some(c => c && Date.now() - Math.max(c.got || 0, (c.at || 0) + 24 * 3600e3) > 8 * 3600e3))) return true; // coral to plant, or one that has saved up all it can hold
  const n = new Date(); const tanks = s.tank && typeof s.tank === 'object' ? [s.tank, ...Object.values(s.tank.more || {})] : []; if (tanks.some(t => t?.egg?.day && t.egg.day !== n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate())) return true; // an egg that's ready to hatch
  for (const t of tanks) if (Array.isArray(t?.fish) && t.fish.length && (t.full ? Date.now() > t.full : Date.now() - (t.at || Date.now()) > 7.6 * 3600e3)) return true; // the aquarium's visitors have filled the jar
  return (s.orders.length < room && Date.now() >= (s.next || 0)) || s.orders.some(o => o?.need && Object.entries(o.need).every(([k, n]) => (s.hold?.[k] || 0) >= n));
}
// a water you can sail to (areas.js) and haven't been to yet
export const newWaters = (areas, finished, beaten) => { const s = read(), of = id => ((s.area || 'home') === id ? s : s.away?.[id]); return !!s && Object.entries(areas).some(([id, a]) => a.after && !of(id) && beaten(a) && finished(areas[a.after], of(a.after))); };
// pearls from before 10.4 go straight into the diner's purse
export function addPearls(n) { const s = read() || {}; s.pearls = (Number(s.pearls) || 0) + n; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }
