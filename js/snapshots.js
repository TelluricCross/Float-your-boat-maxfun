// Snapshots: photos taken during a run, kept on this phone (IndexedDB, so they don't fill up the normal save).
// Each photo: { id, time, stage, dist, w, h, blob, thumb (small data URL for the grid) }
const DB = 'fyb-max-fun-photos', STORE = 'photos';
export const PHOTO_MAX = 100;      // the oldest are removed past this
const FULL_W = 1600, THUMB_W = 360;

let dbP = null;
function db() {
  if (dbP) return dbP;
  dbP = new Promise((ok, bad) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result); r.onerror = () => bad(r.error);
  });
  return dbP;
}
const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, bad) => { const t = d.transaction(STORE, mode), s = t.objectStore(STORE); const out = fn(s); t.oncomplete = () => ok(out?.result ?? out); t.onerror = () => bad(t.error); }); };

export async function listPhotos() { const all = await tx('readonly', s => s.getAll()); return (all || []).sort((a, b) => b.time - a.time); }
export const getPhoto = id => tx('readonly', s => s.get(id));
export const deletePhoto = id => tx('readwrite', s => { s.delete(id); });
export async function photoCount() { return (await listPhotos()).length; }

function scaled(src, w) {
  const k = Math.min(1, w / src.width), c = document.createElement('canvas');
  c.width = Math.round(src.width * k); c.height = Math.round(src.height * k);
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  return c;
}

// Copies the river canvas, adds a little caption strip, and saves it. Resolves with the saved photo.
export async function takeSnapshot(canvas, info, opts = {}) {
  const img = scaled(canvas, FULL_W), g = img.getContext('2d');
  const when = new Date(), H = opts.plain ? 0 : Math.max(26, Math.round(img.height * 0.05)); // (plain: the photo already shows the stage and distance)
  const text = ['Float Your Boat: Max Fun', info?.stage, info ? info.dist.toLocaleString() + ' m' : '', when.toLocaleDateString()].filter(Boolean).join('  ·  ');
  if (H) { g.fillStyle = 'rgba(10,31,46,.65)'; g.fillRect(0, img.height - H, img.width, H);
  g.fillStyle = '#ffe9b0'; g.font = `800 ${Math.round(H * 0.5)}px system-ui, sans-serif`; g.textBaseline = 'middle';
  g.fillText(text, Math.round(H * 0.4), img.height - H / 2); }
  const blob = await new Promise(r => img.toBlob(r, 'image/jpeg', 0.88));
  const photo = { id: when.getTime() + '-' + Math.floor(Math.random() * 1e6), time: when.getTime(), stage: info?.stage || '', dist: info?.dist || 0,
    w: img.width, h: img.height, blob, thumb: scaled(img, THUMB_W).toDataURL('image/jpeg', 0.8) };
  await tx('readwrite', s => { s.put(photo); });
  const all = await listPhotos();
  for (const old of all.slice(PHOTO_MAX)) await deletePhoto(old.id);
  return photo;
}

export const photoName = p => `float-your-boat-${new Date(p.time).toISOString().slice(0, 19).replace(/[T:]/g, '-')}.jpg`;

// Save to the phone: downloads the JPEG (on Android it goes to Downloads, and shows up in Photos/Gallery)
export function downloadPhoto(p) {
  const url = URL.createObjectURL(p.blob), a = document.createElement('a');
  a.href = url; a.download = photoName(p); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
// The phone's share sheet (send to Messages, save to Google Photos, ...), where the browser supports it
export function canShare(p) { try { return !!navigator.canShare && navigator.canShare({ files: [new File([p.blob], photoName(p), { type: 'image/jpeg' })] }); } catch { return false; } }
export async function sharePhoto(p) {
  try { await navigator.share({ files: [new File([p.blob], photoName(p), { type: 'image/jpeg' })], title: 'Float Your Boat', text: p.stage ? `${p.stage}, ${p.dist.toLocaleString()} m` : '' }); return true; }
  catch { return false; }
}
