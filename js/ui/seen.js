// Which tutorial pages and tips this player has already seen (kept on this device).
const SEEN = 'fyb-max-fun-tutorial-seen-v1';
export const seen = () => { try { return new Set(JSON.parse(localStorage.getItem(SEEN) || '[]')); } catch { return new Set(); } };
export const markSeen = ids => { try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...seen(), ...ids])])); } catch {} };
export const FIRST = 'sail103'; // finished (or skipped) the first-sail tutorial
