// The Photos tab: snapshots taken during runs (the camera button in a run). Tap one to see it big,
// then save it to the phone, share it, or delete it.
import { $ } from '../util.js';
import { openModal, closeModal } from '../ui/shell.js';
import { listPhotos, getPhoto, deletePhoto, downloadPhoto, canShare, sharePhoto, PHOTO_MAX } from '../snapshots.js';

const when = t => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
let viewUrl = null;

export async function renderPhotos() {
  const box = $('photobox');
  let photos = [];
  try { photos = await listPhotos(); } catch { box.innerHTML = '<p class="note">Photos can\'t be saved in this browser (private mode?).</p>'; return; }
  box.innerHTML = `
    <h2 class="phead">Photos <span class="small">${photos.length} / ${PHOTO_MAX}</span></h2>
    <p class="small">Pause a run and tap 📷 Take a photo to take a snapshot. Tap a photo to save it to your phone or delete it.</p>
    ${photos.length ? `<div class="photogrid">${photos.map(p => `
      <button class="photocard" data-photo="${p.id}"><img src="${p.thumb}" alt="Snapshot"><span>${p.stage || 'Run'}${p.dist ? ' · ' + p.dist.toLocaleString() + ' m' : ''}<br><i>${when(p.time)}</i></span></button>`).join('')}</div>`
      : '<div class="photoempty">📷<p>No snapshots yet. Take one during your next run!</p></div>'}`;
  box.querySelectorAll('[data-photo]').forEach(b => b.onclick = () => openPhoto(b.dataset.photo));
}

async function openPhoto(id) {
  const p = await getPhoto(id);
  if (!p) return renderPhotos();
  if (viewUrl) URL.revokeObjectURL(viewUrl);
  viewUrl = URL.createObjectURL(p.blob);
  openModal(`<div class="photoview">
    <img src="${viewUrl}" alt="Snapshot">
    <p class="small">${p.stage || 'Run'}${p.dist ? ' · ' + p.dist.toLocaleString() + ' m' : ''} · ${when(p.time)}</p>
    <div class="row">
      <button class="tb pv-save">⬇ Save to phone</button>
      ${canShare(p) ? '<button class="tb pv-share">Share…</button>' : ''}
      <button class="tb pv-del danger">🗑 Delete</button>
      <button data-close class="pv-close">Close</button>
    </div></div>`);
  const mc = $('mc');
  mc.querySelector('.pv-save').onclick = () => { downloadPhoto(p); mc.querySelector('.pv-save').textContent = '✓ Saved to Downloads'; };
  const sh = mc.querySelector('.pv-share'); if (sh) sh.onclick = () => sharePhoto(p);
  mc.querySelector('.pv-close').onclick = () => { closeModal(); };
  mc.querySelector('.pv-del').onclick = () => {
    const d = mc.querySelector('.pv-del');
    if (d.dataset.sure) { deletePhoto(p.id).then(() => { closeModal(); renderPhotos(); }); }
    else { d.dataset.sure = 1; d.textContent = 'Tap again to delete'; }
  };
}
