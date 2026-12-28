/* ============================================================
   THE GROUP PHOTO (2.32, docs/dev/GARDEN_TOGETHER.md section 19). Anyone in a live garden can ask for a group photo: `gl:fx snap ask` carries only an id and the cell the frame is
   centred on. Every screen that hears it counts down three seconds ("Sam wants a group photo", with Skip) and then draws the SAME part of the garden itself (the live stage, with
   the people and pets in it, cropped to that frame), and keeps the picture in its own Memories (93-memories-photos.js; the album is on this computer). The picture is never sent:
   nobody receives your copy, and skipping costs nothing. A friend whose app is older than this just does not hear the ask.

     gardenSnapCan()      is anyone here with you, live?
     gardenSnapAsk()      ask for a photo: the countdown starts for you too
     _glsHear(A, ev)      they asked
   ============================================================ */
const _gls = { cams: new Map(), job: null, mine: 0, heard: new Map(), seen: new Set() };
function gardenSnapCan() {
  try { return _gll.role === 'visit' ? _glvLive() : _gll.role === 'host' ? !!(_glh.on && _glhAnyone()) : false; } catch (e) { return false; }
}
/** The part of the garden a photo shows, in the garden's units: centred on the cell the asker stood on, kept inside the garden. */
function _glsFrame(cx, cy) {
  const W = GARDEN_WORLD, wpx = W.cols * W.cellW, hpx = W.sky + W.rows * W.cellH;
  const fw = Math.min(GL_SNAP.w, wpx), fh = Math.min(GL_SNAP.h, hpx);
  const px = (cx + 0.5) * W.cellW, py = W.sky + cy * W.cellH;
  return { x: Math.max(0, Math.min(wpx - fw, px - fw / 2)), y: Math.max(0, Math.min(hpx - fh, py - fh * 0.62)), w: fw, h: fh };
}
function gardenSnapAsk() {
  if (!gardenSnapCan() || typeof _gw === 'undefined' || !_gw.on) return false;
  const t = Date.now();   // clock-ok: a rate window
  if (_gls.job) return false;
  if (t - _gls.mine < GL_SNAP.gap * 1000) { if (typeof toast === 'function') gardenToast('One group photo at a time. Try again in a moment.', { icon: 'camera', timeout: 3000 }); return false; }
  _gls.mine = t;
  const x = Math.max(0, Math.min(GARDEN_WORLD.cols - 1, Math.round(_gw.px))), y = Math.max(0, Math.min(GARDEN_WORLD.rows - 1, Math.round(_gw.py))), id = _gllNewId();
  const cam = typeof gardenLensOn === 'function' ? _lensWire() : null;   // (in the 3D garden the view goes along, so you both keep the very same picture: 94-garden-zz-7lens.js. A message of its own: an older app has only the ask)
  if (cam) gardenLiveFx('snap', 'cam', { i: id, x, y, cm: cam });
  gardenLiveFx('snap', 'ask', { i: id, x, y });
  _glsStart({ id, x, y, cam, by: '', mine: true });
  return true;
}
function _glsHear(A, ev) {
  if (!A) return;
  if (ev.e === 'cam') { if (glSnapCamOk(ev.cm)) { if (_gls.cams.size > 20) _gls.cams.clear(); _gls.cams.set(String(ev.i || ''), ev.cm); } return; }
  if (ev.e !== 'ask') return;
  const id = String(ev.i || ''), t = Date.now();   // clock-ok: a rate window
  if (!GL_ID_RE.test(id) || _gls.seen.has(id)) return;
  if (_gls.seen.size > 50) _gls.seen.clear();
  _gls.seen.add(id);
  if (_gls.job || typeof _gw === 'undefined' || !_gw.on || document.hidden) return;   // (one at a time, and only if the garden is in front of you)
  if (t - (_gls.heard.get(A.w) || 0) < GL_SNAP.gap * 1000) return;   // (the same person asking again and again)
  _gls.heard.set(A.w, t);
  _glsStart({ id, x: ev.x, y: ev.y, cam: _gls.cams.get(id) || null, by: String(A.n || 'Someone').split(/\s+/)[0] || 'Someone', mine: false });
}
function _glsStart(o) {
  const box = _gw.box; if (!box) return;
  const job = _gls.job = { id: o.id, x: o.x, y: o.y, cam: o.cam || null, n: GL_SNAP.count, t: 0, el: null };
  const el = document.createElement('div'); el.className = 'gls-count'; el.setAttribute('role', 'status');
  const msg = document.createElement('span'); msg.className = 'gls-msg'; msg.textContent = o.mine ? 'Group photo. Smile!' : `${o.by} wants a group photo`;
  const num = document.createElement('b'); num.className = 'gls-n'; num.textContent = String(job.n);
  const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'gls-skip'; skip.textContent = o.mine ? 'Cancel' : 'Skip';
  skip.onclick = () => _glsEnd(job, false);
  el.append(msg, num);
  if (typeof gardenLensPose === 'function') for (const id of ['wave', 'cheer', 'sit']) if (GART_EMOTES[id]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'gls-skip gls-pose'; b.innerHTML = icon(GART_EMOTES[id].icon); b.setAttribute('aria-label', GART_EMOTES[id].name); b.setAttribute('data-tip', GART_EMOTES[id].name); b.onclick = () => gardenLensPose(id); el.appendChild(b); }
  el.dataset.lens = '1'; el.append(skip); box.appendChild(el); job.el = el;
  const turn = () => { if (job.cam && typeof gardenLensTurn === 'function') gardenLensTurn(job.cam); }; turn();   // (everybody looks into the lens, in both copies)
  job.t = setInterval(() => {
    if (_gls.job !== job) return;
    job.n -= 1;
    if (job.n > 0) { num.textContent = String(job.n); if (job.n === 2) turn(); return; }   // (once more, for who walked up in the meantime)
    _glsEnd(job, true);
  }, 1000);
}
function _glsEnd(job, shoot) {
  if (_gls.job !== job) return;
  _gls.job = null; clearInterval(job.t);
  if (job.el) job.el.remove();
  if (shoot) _glsShoot(job);
}
function _glsFlash() {
  const box = _gw.box; if (!box) return;
  if (!_gllReduced()) { const f = document.createElement('div'); f.className = 'gls-flash'; box.appendChild(f); setTimeout(() => f.remove(), 700); }
  if (typeof _fxSound === 'function') _fxSound('shutter');
}
/** The part of the live stage a photo shows, as a PNG (the same drawing photo mode uses; the people's name tags and the walking guides are left out). */
function _glsBlob(frame) { return GardenNative.capture(frame); }
async function _glsShoot(job) {
  _glsFlash();
  try {
    const frame = _glsFrame(job.x, job.y);
    const blob = (typeof gardenLensGroup === 'function' && await gardenLensGroup(job)) || await _glsBlob(frame);
    if (typeof _lensGot === 'function') _lensGot(URL.createObjectURL(blob));
    const who = _gll.role === 'host' ? [...new Set([..._gll.actors.values()].map(A => String(A.f || '')).filter(Boolean))] : [];
    await memPhotoKeep(blob, { iso: _gllToday(), ts: Clock.now(), kind: 'group', at: _gll.role === 'visit' ? String(_glv.fid || '') : '', who });
    if (typeof toast === 'function') gardenToast('Group photo kept in your Memories', { icon: 'camera', kind: 'ok', timeout: 6000, action: { label: 'See it', run: () => setView('memories:photos') } });
  } catch (e) {
    if (typeof toast === 'function') gardenToast('The group photo could not be kept.', { icon: 'camera', kind: 'err', timeout: 5000 });
  }
}
