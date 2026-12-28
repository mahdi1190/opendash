
/* ============================================================
   PHOTO MODE IN THE 3D GARDEN (P). The panels go away, the lens is yours to fly (src/vale3d/92p-photo.js), you strike a pose, choose the light, a look and a frame, and the
   picture goes into your album in Memories. With a friend there, "Together" counts down on both screens and both of you keep the very same picture: the view, the hour, the look
   and the frame go along as small whole numbers (`gl:fx snap cam`), never the picture itself.
     gardenLensOpen()   gardenLensClose()   gardenLensOn()   gardenLensKey(ev, down)
     gardenLensGroup(job)   the group photo's picture here, in 3D (94-garden-live-7snap.js)
   ============================================================ */
const GLENS = Object.freeze({
  looks: Object.freeze([['As it is', ''], ['Warm', 'saturate(1.18) sepia(.16) brightness(1.04)'], ['Old print', 'sepia(.72) contrast(.94) brightness(1.03)'], ['Black and white', 'grayscale(1) contrast(1.14)'], ['Bright', 'saturate(1.32) brightness(1.07)'], ['Moonlight', 'hue-rotate(14deg) saturate(.6) brightness(.86) contrast(1.06)']]),
  frames: Object.freeze([['No frame', ''], ['Snapshot', 'snap'], ['Postcard', 'card'], ['Film', 'film']]),
  shapes: Object.freeze([['Wide', 16 / 9], ['Square', 1], ['Tall', 3 / 4]]),
});
const _lens = { on: false, el: null, over: null, mask: null, keys: new Set(), look: 0, frame: 0, shape: 0, hour: null, bare: false, busy: false, face: true, drag: null, fast: false, iv: 0 };
const _lensV = () => { try { return window.Vale3D && Vale3D.photo && window.GardenVale3D && GardenVale3D.on() ? Vale3D.photo : null; } catch (e) { return null; } };
function gardenLensOn() { return _lens.on; }
/** False when there is nothing to fly: the painted garden (its own photo mode opens instead), a room, a story scene. */
function gardenLensOpen() {
  if (_lens.on) return true; const P = _lensV(), box = typeof _gw !== 'undefined' && _gw.on && _gw.box; if (!P || !box) return false;
  if (typeof gardenBubbleClose === 'function') gardenBubbleClose(); if (typeof _ghClosePanels === 'function') _ghClosePanels(box); if (typeof _gwFishBusy === 'function' && _gwFishBusy()) return false;
  _gw.keys.clear(); _gw.path = []; _gw.then = null; _gw.hold = null; if (typeof _gllGoNow === 'function') _gllGoNow();
  if (!P.open()) return false; Object.assign(_lens, { on: true, bare: false, hour: null, busy: false, drag: null, fast: false }); _lens.keys.clear(); box.classList.add('is-lens');
  const over = _lens.over = _lensE('div', 'gd-lens-over'); over.dataset.lens = '1'; box.appendChild(over); _lens.mask = _lensE('div', 'gd-lens-mask'); over.appendChild(_lens.mask); _lens.el = _lensE('div', 'gd-lens'); _lens.el.dataset.lens = '1'; _lens.el.setAttribute('role', 'group'); _lens.el.setAttribute('aria-label', 'Photo mode'); for (const t of ['pointerdown', 'click', 'wheel', 'contextmenu', 'dblclick']) _lens.el.addEventListener(t, ev => ev.stopPropagation()); box.appendChild(_lens.el);
  over.addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); _lens.drag = { x: ev.clientX, y: ev.clientY }; try { over.setPointerCapture(ev.pointerId); } catch (e) { /* no matter */ } });
  over.addEventListener('pointermove', ev => { ev.stopPropagation(); const D = _lens.drag; if (!D) return; const k = 0.0042 * (typeof _gcamSpeed === 'function' ? _gcamSpeed() : 1), inv = _gdpPrefs().camInvY ? -1 : 1; P.turn(-(ev.clientX - D.x) * k, (ev.clientY - D.y) * k * inv); D.x = ev.clientX; D.y = ev.clientY; });
  for (const t of ['pointerup', 'pointercancel']) over.addEventListener(t, ev => { ev.stopPropagation(); _lens.drag = null; }); for (const t of ['click', 'dblclick', 'contextmenu', 'mousedown']) over.addEventListener(t, ev => { ev.stopPropagation(); ev.preventDefault(); });
  over.addEventListener('wheel', ev => { ev.preventDefault(); ev.stopPropagation(); P.zoom(Math.max(-2, Math.min(2, ev.deltaY / (ev.deltaMode === 1 ? 3 : 100)))); _lensPaint(); }, { passive: false });
  window.addEventListener('keydown', _lensDown, true); window.addEventListener('keyup', _lensUp, true); window.addEventListener('blur', _lensLoose);
  _lens.iv = setInterval(() => { if (!_gw.on || !_lensV() || !_lens.el.isConnected || !Vale3D.photo.on) gardenLensClose(); else _lensMask(); }, 400); _lensBuild(); _lensMask(); if (typeof gardenSfx === 'function') gardenSfx('open'); return true;
}
function gardenLensClose() {
  if (!_lens.on) return; _lens.on = false; clearInterval(_lens.iv); _lensLoose(); try { Vale3D.photo.close(); } catch (e) { /* the garden is gone */ } _lensFilter('');
  window.removeEventListener('keydown', _lensDown, true); window.removeEventListener('keyup', _lensUp, true); window.removeEventListener('blur', _lensLoose); if (_lens.el) _lens.el.remove(); if (_lens.over) _lens.over.remove(); _lens.el = _lens.over = _lens.mask = null; const box = _gw.box; if (box) { box.classList.remove('is-lens', 'is-lens-bare'); if (box.focus) box.focus({ preventScroll: true }); }
}
function _lensE(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function _lensFilter(f) { try { Vale3D.stage.r.domElement.style.filter = f; } catch (e) { /* no picture */ } }

/* ---------- the keys ---------- */
const _LENS_KEYS = Object.freeze({ KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyE: 'u', PageUp: 'u', KeyQ: 'd', PageDown: 'd' });
function _lensPush() { const P = _lensV(), K = _lens.keys; if (P) { P.fast = _lens.fast; P.move((K.has('r') ? 1 : 0) - (K.has('l') ? 1 : 0), (K.has('u') ? 1 : 0) - (K.has('d') ? 1 : 0), (K.has('f') ? 1 : 0) - (K.has('b') ? 1 : 0)); } }
function _lensLoose() { _lens.keys.clear(); _lens.fast = false; _lens.drag = null; _lensPush(); }
function _lensDown(ev) {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.key === 'Tab' || document.querySelector('dialog[open], .dlg')) return; const slide = ev.target && ev.target.closest && ev.target.closest('.gd-lens input'), arrow = ev.key.startsWith('Arrow'); if (slide && arrow) return; ev.stopPropagation(); const d = _LENS_KEYS[ev.code];
  if (ev.key === 'Shift') { _lens.fast = true; _lensPush(); return; } if (d) { ev.preventDefault(); _lens.keys.add(d); _lensPush(); return; }
  if (ev.key === ' ' || ev.key === 'Enter') { const b = document.activeElement; if (b && b.closest && b.closest('.gd-lens button') && !b.classList.contains('gd-lens-go')) return; ev.preventDefault(); if (!ev.repeat) gardenLensShoot(); return; } if (ev.repeat) return;
  if (ev.key === 'Escape' || ev.code === 'KeyP') { ev.preventDefault(); gardenLensClose(); } else if (ev.code === 'KeyH') { ev.preventDefault(); _lens.bare = !_lens.bare; if (_gw.box) _gw.box.classList.toggle('is-lens-bare', _lens.bare); } else if (ev.key === '+' || ev.key === '=') { _lensV().zoom(-1.5); _lensPaint(); } else if (ev.key === '-' || ev.key === '_') { _lensV().zoom(1.5); _lensPaint(); }
}
function _lensUp(ev) { const d = _LENS_KEYS[ev.code]; if (ev.key === 'Shift') _lens.fast = false; else if (d) _lens.keys.delete(d); else return; ev.stopPropagation(); _lensPush(); }

/* ---------- the bar ---------- */
function _lensSeg(name, rows, cur, pick) { const g = _lensE('div', 'gd-lens-seg'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name); rows.forEach((r, i) => { const b = _lensE('button', '', r[0]); b.type = 'button'; b.setAttribute('aria-pressed', String(i === cur)); b.onclick = () => { pick(i); for (const q of g.children) q.setAttribute('aria-pressed', String(q === b)); _lensMask(); }; g.appendChild(b); }); return g; }
function _lensSlide(name, key, min, max, step, value, set, say) { const l = _lensE('label', 'gd-lens-slide'), s = _lensE('span', '', name), i = _lensE('input'), o = _lensE('output', '', say(value)); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = value; i.dataset.k = key; i.setAttribute('aria-label', name); i.oninput = () => { set(Number(i.value)); o.textContent = say(Number(i.value)); }; l._say = say; l.append(s, i, o); return l; }
const _lensHour = (h) => h < 0 ? 'Now' : `${String(Math.floor(h) % 24).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
/** The moves you own that make a picture, a handful of each sort. */
function _lensPoses() { const ids = ['wave', 'cheer', 'thumbs', 'point', 'bow', 'kiss', 'laugh', 'think', 'shrug', 'sit', 'kneel', 'lie', 'dance', 'twirl', 'handstand', 'starjump', 'airguitar', 'salute']; return ids.filter(id => typeof GART_EMOTES !== 'undefined' && GART_EMOTES[id] && gartEmoteOwned(id)); }
function _lensBuild() {
  const el = _lens.el, P = _lensV(); if (!el || !P) return; el.textContent = ''; const q = P.get(), row = (cls, ...kids) => { const r = _lensE('div', 'gd-lens-row' + (cls ? ' ' + cls : '')); r.append(...kids); el.appendChild(r); return r; };
  const poses = _lensE('div', 'gd-lens-poses'); poses.setAttribute('role', 'group'); poses.setAttribute('aria-label', 'Your pose'); for (const id of _lensPoses()) { const b = _lensE('button'); b.type = 'button'; b.dataset.pose = id; b.innerHTML = icon(GART_EMOTES[id].icon) + `<span>${esc(GART_EMOTES[id].name)}</span>`; b.onclick = () => gardenLensPose(id); poses.appendChild(b); } const look = _lensE('button', 'gd-lens-face'); look.type = 'button'; look.innerHTML = icon('eye') + '<span>Look here</span>'; look.onclick = () => _lensFace(); poses.prepend(look); row('', poses);
  row('gd-lens-sets', _lensSlide('Closer', 'fov', 12, 85, 1, 97 - Math.round(q.fov), v => P.set({ fov: 97 - v }), v => Math.round(24 / Math.tan((97 - v) * Math.PI / 360)) + ' mm'), _lensSlide('Soft background', 'blur', 0, 1, 0.1, q.blur, v => P.set({ blur: v }), v => v ? Math.round(v * 100) + '%' : 'Off'), _lensSlide('Time of day', 'hour', -0.5, 23.5, 0.5, q.hour == null ? -0.5 : q.hour, v => { _lens.hour = v < 0 ? null : v; P.set({ hour: _lens.hour }); }, _lensHour), _lensSlide('Tilt', 'roll', -0.6, 0.6, 0.02, q.roll, v => P.set({ roll: Math.abs(v) < 0.03 ? 0 : v }), v => Math.round(v * 57.3) + '°'));
  row('', _lensSeg('Look', GLENS.looks, _lens.look, i => { _lens.look = i; _lensFilter(GLENS.looks[i][1]); }), _lensSeg('Shape', GLENS.shapes, _lens.shape, i => { _lens.shape = i; }), _lensSeg('Frame', GLENS.frames, _lens.frame, i => { _lens.frame = i; }));
  const out = _lensE('button', 'gd-lens-b', 'Done'); out.type = 'button'; out.onclick = gardenLensClose; const go = _lensE('button', 'gd-lens-go'); go.type = 'button'; go.setAttribute('aria-label', 'Take the picture'); go.innerHTML = icon('camera') + '<span>Take it</span>'; go.onclick = () => gardenLensShoot(); const tip = _lensE('small', 'gd-lens-tip'); tip.innerHTML = '<kbd>W A S D</kbd> fly <kbd>E Q</kbd> up, down · drag to look · wheel to zoom · <kbd>Space</kbd> takes it · <kbd>H</kbd> hides this'; const end = row('gd-lens-end', out, tip); if (typeof gardenSnapCan === 'function' && gardenSnapCan()) { const both = _lensE('button', 'gd-lens-b'); both.type = 'button'; both.innerHTML = icon('users') + '<span>Together</span>'; both.setAttribute('data-tip', 'You both get this picture, after a countdown'); both.onclick = () => gardenSnapAsk(); end.appendChild(both); } end.appendChild(go); _lensFilter(GLENS.looks[_lens.look][1]);
}
function _lensPaint() { const P = _lensV(), el = _lens.el; if (!P || !el) return; const i = el.querySelector('[data-k="fov"]'); if (i) { i.value = 97 - P.get().fov; i.nextSibling.textContent = i.parentNode._say(Number(i.value)); } }
/** What will be in the picture: the rest of the screen is a little darker. */
function _lensMask() { const m = _lens.mask, o = _lens.over; if (!m || !o) return; const w = o.clientWidth, h = o.clientHeight, a = GLENS.shapes[_lens.shape][1], iw = Math.min(w, h * a), ih = iw / a; Object.assign(m.style, { left: (w - iw) / 2 + 'px', top: (h - ih) / 2 + 'px', width: iw + 'px', height: ih + 'px' }); m.dataset.frame = GLENS.frames[_lens.frame][1]; }
/** Turn to look into the lens. Friends see you turn. */
function _lensFace() { const P = _lensV(); if (!P || typeof _gaFace !== 'function') return; _gaFace(Math.round(P.facing() * 180 / Math.PI)); try { if (typeof _gwBody === 'function') _gwBody(); if (typeof gardenLiveWalked === 'function') gardenLiveWalked({ x: _gw.px, y: _gw.py }); } catch (e) { /* only a look */ } }
/** A group photo is about to be taken from there: whoever stands with nothing to do turns to the lens, on their own screen and on everybody's. Following a friend goes on. */
function gardenLensTurn(cam) {
  const P = _lensV(); if (!P || !cam || !P.reaches(cam) || typeof _gaFace !== 'function' || typeof gartGesturing !== 'function' || gartGesturing() || typeof _ght !== 'undefined' && _ght.swim) return;
  const follow = typeof _glv !== 'undefined' ? _glv.followGo : null;
  try { _gaFace(Math.round(P.facing(cam) * 180 / Math.PI)); if (typeof _gwBody === 'function') _gwBody(); if (follow != null) _glv.followGo = true; if (typeof gardenLiveWalked === 'function') gardenLiveWalked({ x: _gw.px, y: _gw.py }); } catch (e) { /* only a look */ }
  if (follow != null) _glv.followGo = follow;
}
function gardenLensPose(id) { if (id === 'sit' && typeof _peSit === 'function') { _peSit(); return; } gartEmoteRun(id); if (_lens.face) _lensFace(); }

/* ---------- taking it ---------- */
/** The view in small whole numbers, as a friend's own screen can draw it again: where, which way, how wide, and the shape, the hour, the look, the frame and the soft background. */
function _lensWire() { const P = _lensV(); if (!P) return null; const asp = GLENS.shapes[_lens.on ? _lens.shape : 0][1], v = _lens.on ? P.where(asp) : P.group(_lensPeople(), asp); return v && [...v, _lens.on ? _lens.shape : 0, _lens.on && _lens.hour != null ? Math.round(_lens.hour * 10) : -1, _lens.on ? _lens.look : 0, _lens.on ? _lens.frame : 0, _lens.on ? Math.round(P.blur * 100) : 25]; }
function _lensPeople() { const out = [[_gw.px, _gw.py]]; try { for (const A of _gll.actors.values()) if (!A.me && !A.away && !A.rm && Number.isFinite(A.x) && Math.hypot(A.x - _gw.px, A.y - _gw.py) < 9) out.push([A.x, A.y]); } catch (e) { /* alone */ } return out; }
async function _lensTake(wire) {
  const P = _lensV(), [shape, hour, look, frame, blur] = wire.slice(7), canvas = await P.shoot({ cam: wire.slice(0, 7), aspect: GLENS.shapes[shape][1], blur: blur / 100, hour: hour < 0 ? null : hour / 10 }); if (!canvas) throw new Error('No picture'); return _lensDevelop(canvas, look, frame);
}
function _lensDevelop(src, look, frame) {
  const kind = GLENS.frames[frame][1], w = src.width, h = src.height, u = Math.min(w, h) / 100, m = kind === 'snap' ? [4 * u, 4 * u, 4 * u, 15 * u] : kind === 'card' ? [3 * u, 3 * u, 3 * u, 3 * u] : kind === 'film' ? [0, 9 * u, 0, 9 * u] : [0, 0, 0, 0], c = document.createElement('canvas'); c.width = Math.round(w + m[0] + m[2]); c.height = Math.round(h + m[1] + m[3]); const x = c.getContext('2d'), words = gardenLensCaption();
  x.fillStyle = kind === 'film' ? '#14110f' : kind === 'card' ? '#f8efd9' : '#fbf9f2'; x.fillRect(0, 0, c.width, c.height); if (GLENS.looks[look][1]) x.filter = GLENS.looks[look][1]; x.drawImage(src, m[0], m[1]); x.filter = 'none'; x.textBaseline = 'middle';
  if (kind === 'snap') { x.fillStyle = '#3a3226'; x.font = `italic ${5.6 * u}px Georgia, serif`; x.textAlign = 'center'; x.fillText(words, c.width / 2, c.height - 7.4 * u, c.width - 10 * u); }
  if (kind === 'card') { x.font = `italic ${5.4 * u}px Georgia, serif`; const t = 'Greetings from ' + words, tw = Math.min(x.measureText(t).width, c.width - 24 * u); x.fillStyle = 'rgba(255,253,245,.92)'; x.fillRect(7 * u, c.height - 17 * u, tw + 7 * u, 9.6 * u); x.fillStyle = '#3a3226'; x.textAlign = 'left'; x.fillText(t, 10.5 * u, c.height - 12 * u, tw); }
  if (kind === 'film') { x.fillStyle = '#f6efe0'; for (const y of [2.6 * u, c.height - 6.4 * u]) for (let i = 0; i * 7 * u < c.width; i++) x.fillRect(i * 7 * u + 2 * u, y, 3.4 * u, 3.8 * u); }
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('No picture')), 'image/jpeg', 0.94));
}
/** The place's own name (as the map gives it) and the garden's date. */
function gardenLensCaption() { let place = ''; try { const r = gardenIslandRegionAt(_gw.px, _gw.py); place = r && r.name || ''; } catch (e) { place = ''; } const d = Clock.fmtDate ? Clock.fmtDate(typeof _gdNow === 'function' ? _gdNow() : Clock.now(), { day: 'numeric', month: 'long' }) : _gdToday(); return (place || 'Fleetwater Vale') + ', ' + d; }
async function gardenLensShoot() {
  if (!_lens.on || _lens.busy) return; const go = _lens.el && _lens.el.querySelector('.gd-lens-go'); _lens.busy = true; if (go) { go.disabled = true; go.lastChild.textContent = 'Developing…'; } _glsFlash();
  try {
    const blob = await _lensTake(_lensWire()), m = typeof gardenHere === 'function' ? gardenHere() : null; await memPhotoKeep(blob, { iso: _gdToday(), ts: Clock.now(), kind: 'garden', at: m && m.visit ? String(m.visit.fid || '') : '' }); _lensGot(URL.createObjectURL(blob));
    for (const f of [() => gardenLiveCheer('photo'), () => petLifeEvent('photo'), () => _grGive('did.pose', { x: 1 }), () => usJob('photo')]) try { f(); } catch (e) { /* only a moment */ }
  } catch (e) { console.warn('[photo]', e); gardenToast('The photo could not be kept.', { icon: 'camera', kind: 'err', timeout: 5000, retry: gardenLensShoot }); }
  _lens.busy = false; if (go && go.isConnected) { go.disabled = false; go.lastChild.textContent = 'Take it'; }
}
/** The print slides in at the corner for a moment; press it to see the album. */
function _lensGot(url) { const box = _gw.box; if (!box) { URL.revokeObjectURL(url); return; } const old = box.querySelector(':scope > .gd-lens-got'); if (old) old.remove(); const b = _lensE('button', 'gd-lens-got'); b.type = 'button'; b.dataset.lens = '1'; const i = _lensE('img'); i.alt = 'Your picture'; i.src = url; b.append(i, _lensE('span', '', 'In your album')); b.onclick = (ev) => { ev.stopPropagation(); gardenLensClose(); setView('memories:photos'); }; box.appendChild(b); setTimeout(() => { b.classList.add('is-off'); setTimeout(() => { b.remove(); URL.revokeObjectURL(url); }, 500); }, 5200); }
/** The group photo here: the asker's own view when it came along and you are near enough for your garden to have it all, else a view of everyone by you. */
async function gardenLensGroup(job) { const P = _lensV(); if (!P) return null; const w = job.cam && P.reaches(job.cam) ? job.cam : [...P.group(_lensPeople(), GLENS.shapes[0][1]), 0, -1, 0, 0, 25]; return _lensTake(w); }
registerCommand({ id: 'garden-lens', label: 'Photo mode in the garden', icon: 'camera', keywords: 'garden photo camera picture pose album', run: () => { if (!gardenLensOpen() && typeof gardenPhotoOpen === 'function') gardenPhotoOpen(); } });
