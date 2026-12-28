// 🤿 Deep Sea Diner, the light part: what the rest of the game needs to know without loading the whole thing (js/diner/game.js).
export const KEY = 'fyb-max-fun-diner-v1';
export const TEST = false; // true shows buttons that skip the wait for the next order, fill the ice and hand out Sand Dollars (test copy only). Always false in a release.

const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && typeof s === 'object' ? s : null; } catch { return null; } };
// the dot on the Fishing tab: something new to try, an order you can fill, or a new one that has rowed in
export function dinerNews() {
  const s = read(); if (!s || !Array.isArray(s.orders)) return true; const room = 3 + Math.min(2, s.gear?.table || 0) + (s.filled >= 60 ? 1 : 0);
  return (s.orders.length < room && Date.now() >= (s.next || 0)) || s.orders.some(o => o?.need && Object.entries(o.need).every(([k, n]) => (s.hold?.[k] || 0) >= n));
}
// pearls from before 10.4 go straight into the diner's purse
export function addPearls(n) { const s = read() || {}; s.pearls = (Number(s.pearls) || 0) + n; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }
