/* ============================================================
   THE CAMERA'S CONTROLS (4.0). In the 3D garden you can look all the way round, down from above and along the street: hold the right (or middle)
   mouse button and move, two fingers on a screen, , and . on the keys, or the buttons in the View panel. The picture itself is made in
   src/vale3d/91-cam.js; this file is the hands on it, what is remembered of it, and which way the walking keys then point.
     gardenKeyVec()   [gx, gz, both]: which way the held keys point on the ground, as the picture lies now (a unit vector), or null
     gardenKeyPx()    [ux, uy, both]: the same as a unit vector of the painted map's pixels, which is what the walker counts in
     gardenPace(ux, uy)   what a step that way is worth, so you walk equally fast whichever way you go
   ============================================================ */
const _gcam = { drag: null, done: 0, keys: new Set(), two: null, yaw: 0, held: '', keep: false, save: 0 };
const GCAM = Object.freeze({ mouse: 0.0045, touch: 0.006, key: 1.8, tilt: 1.1, slack: 6, rise: 12 });
function _gcamV() { return window.GardenVale3D && GardenVale3D.on() ? GardenVale3D.cam() : null; }
function _gcamOn() { return !!_gcamV(); }
function _gcamHeld() { const k = _gw.keys; return [(k.has('right') ? 1 : 0) - (k.has('left') ? 1 : 0), (k.has('down') ? 1 : 0) - (k.has('up') ? 1 : 0)]; }
function gardenKeyVec() {
  const [kx, ky] = _gcamHeld(); if (!kx && !ky) { _gcam.held = ''; _gcam.keep = false; return null; }
  // (when the picture turns by itself behind you, a key keeps meaning the way it meant when you pressed it; your own hand on the camera steers you)
  const C = _gcamV(), held = kx + ',' + ky, a = C ? (C.selfTurn && _gcam.held === held ? _gcam.yaw : (_gcam.yaw = C.yaw)) : 0; _gcam.held = held;
  const c = Math.cos(a), s = Math.sin(a), gx = kx * c + ky * s, gz = ky * c - kx * s, l = Math.hypot(gx, gz) || 1, rz = C ? 1 : 0.8, m = Math.hypot(gx, gz * rz) || 1;
  if (C && !C.selfTurn) _gcam.keep = false; void l; return [gx / m, gz * rz / m, !!(kx && ky)];
}
function gardenKeyPx() { const g = gardenKeyVec(); if (!g) return null; const W = GARDEN_WORLD, x = g[0] * W.cellW, y = g[1] * W.cellH / 0.8, l = Math.hypot(x, y) || 1; return [x / l, y / l, g[2]]; }
/** The painted map counts a step north as shorter than one east. On the ground in 3D they are the same. */
function gardenPace(ux, uy) { if (!_gcamOn()) return 1; const W = GARDEN_WORLD; return 1 / 43 / (Math.hypot(ux / W.cellW, uy / (W.cellH / 0.8)) || 1 / 43); }

/* ---------- what is remembered ---------- */
/** Kept a moment after you let go: how you had it, for the next time you come. */
function gardenCamKeep() {
  clearTimeout(_gcam.save); _gcam.save = setTimeout(() => { const C = _gcamV(); if (!C) return; const p = _gdpPrefs(), r = v => Math.round(v * 1000) / 1000; p.camYaw = r(Math.atan2(Math.sin(C.wantYaw), Math.cos(C.wantYaw))); p.camPitch = C.wantPitch == null ? null : r(C.wantPitch); if (typeof saveUI === 'function') saveUI(); }, 450);
}
function _gcamSpeed() { const v = Number(_gdpPrefs().camSpeed); return v >= 0.4 && v <= 2.5 ? v : 1; }
/** Turn (radians; + looks left) and tilt (+ looks down). */
function gardenCamTurn(dy, dp) { const C = _gcamV(); if (!C) return false; if (Vale3D.lensMine) Vale3D.lensMine(); GardenVale3D.camTurn(dy, dp || 0); gardenCamKeep(); return true; }
/** The view as it always was: from the south, at the zoom you have. */
function gardenCamNorth() { if (!_gcamOn()) return false; GardenVale3D.camHome(); gardenCamKeep(); return true; }

/* ---------- the mouse ---------- */
function _gcamStart(ev) { const C = _gcamV(); if (!C) return false; _gcam.drag = { b: ev.button, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, on: false, tilt: false, menu: null }; return true; }
function gardenCamBusy() { return !!(_gcam.drag && _gcam.drag.on); }
function _gcamMove(ev) {
  const D = _gcam.drag; if (!D) return; const dx = ev.clientX - D.x, dy = ev.clientY - D.y; D.x = ev.clientX; D.y = ev.clientY;
  if (!(ev.buttons & (D.b === 1 ? 4 : 2))) { _gcamEnd(ev); return; }   // (let go outside the window)
  if (!D.on) { if (Math.hypot(ev.clientX - D.x0, ev.clientY - D.y0) <= GCAM.slack) return; D.on = true; if (_gw.box) _gw.box.classList.add('gd-looking'); if (typeof _gdpHoverOff === 'function') _gdpHoverOff(); }
  if (!D.tilt && Math.abs(ev.clientY - D.y0) > GCAM.rise) D.tilt = true;
  const k = GCAM.mouse * _gcamSpeed(), inv = _gdpPrefs().camInvY ? -1 : 1; gardenCamTurn(-dx * k, D.tilt ? dy * k * inv : 0); ev.preventDefault();
}
function _gcamEnd(ev) {
  const D = _gcam.drag; if (!D) return; _gcam.drag = null; if (_gw.box) _gw.box.classList.remove('gd-looking');
  if (D.on) { _gcam.done = performance.now(); return; } if (D.menu) { const f = D.menu; D.menu = null; f(ev); }   // (Mac and Linux ask for the bubble as the button goes down: it waits for the release)
}
/** Called with every right click on the picture. True: it was the end of a look round, or it may yet become one. */
function gardenCamMenu(ev, go) {
  if (performance.now() - _gcam.done < 350) { ev.preventDefault(); return true; } const D = _gcam.drag; if (D && D.b === 2) { ev.preventDefault(); if (!D.on) D.menu = go; return true; } return false;
}
function gardenCamBind(canvas, signal) {
  const o = { signal }; canvas.addEventListener('mousedown', ev => { if ((ev.button === 2 || ev.button === 1) && !GardenNative.inRoom() && !(typeof gardenDesignOn === 'function' && gardenDesignOn()) && _gcamStart(ev) && ev.button === 1) ev.preventDefault(); }, o);
  window.addEventListener('mousemove', _gcamMove, o); window.addEventListener('mouseup', ev => { if (_gcam.drag && ev.button === _gcam.drag.b) _gcamEnd(ev); }, { signal, capture: true });
  window.addEventListener('contextmenu', ev => { if (ev.target !== canvas && performance.now() - _gcam.done < 350) { ev.preventDefault(); ev.stopPropagation(); } }, { signal, capture: true });
  window.addEventListener('blur', () => { _gcam.drag = null; _gcam.keys.clear(); if (_gw.box) _gw.box.classList.remove('gd-looking'); }, o);
}

/* ---------- two fingers: apart and together zooms, sliding looks round, twisting turns ---------- */
/** A second finger is down (points {x, y}). */
function gardenCamTwo(a, b) { _gcam.two = _gcamOn() ? { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, sx: 0, sy: 0, st: 0, sz: 0, slide: false, tilt: false, twist: false, zoom: false } : null; return !!_gcam.two; }
/** They moved. True when the camera took it. */
function gardenCamTwoMove(a, b, zoom) {
  const T = _gcam.two; if (!T) return false; const d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), an = Math.atan2(b.y - a.y, b.x - a.x), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, dx = x - T.x, dy = y - T.y, da = Math.atan2(Math.sin(an - T.a), Math.cos(an - T.a)), dz = Math.log(T.d / d) / Math.log(1.22);
  T.d = d; T.a = an; T.x = x; T.y = y; T.sx += dx; T.sy += dy; T.st += da; T.sz += dz; const go = (n, q, lim) => { if (T[n]) return true; if (Math.abs(q) > lim) T[n] = true; return false; };   // (each waits for a clear sign that it is meant, so a pinch does not also turn the world)
  const k = GCAM.touch * _gcamSpeed(), inv = _gdpPrefs().camInvY ? -1 : 1; let yaw = 0, tilt = 0; if (go('slide', T.sx, 16)) yaw -= dx * k; if (go('tilt', T.sy, 20)) tilt = dy * k * inv; if (go('twist', T.st, 0.16)) yaw += da; if (go('zoom', T.sz, 0.35)) zoom(dz * 1.15);
  if (yaw || tilt) gardenCamTurn(yaw, tilt); return true;
}
function gardenCamTwoEnd() { _gcam.two = null; }

/* ---------- the wheel and the keys ---------- */
/** One turn of the wheel or a trackpad's slide. True when it was taken. zoom(steps): + further off. */
function gardenCamWheel(dx, dy, ev, zoom) {
  if (!_gcamOn()) return false; const u = ev && ev.deltaMode === 1 ? 33 : ev && ev.deltaMode === 2 ? 300 : 1; dx *= u; dy *= u;
  if (Math.abs(dx) > Math.abs(dy) * 1.5 && !(ev && ev.shiftKey)) { gardenCamTurn(-dx * 0.0028 * _gcamSpeed(), 0); return true; }
  if (Vale3D.lensMine) Vale3D.lensMine(); const small = ev && ev.ctrlKey && Math.abs(dy) < 40; zoom(Math.max(-1.6, Math.min(1.6, dy * (small ? 0.05 : 0.0105)))); return true;
}
const _GCAM_KEYS = { Comma: 'l', Period: 'r', PageUp: 'u', PageDown: 'd' };
/** , and . look round, Page Up and Page Down tilt, Home is the old view. True when it was one of these. */
function gardenCamKey(ev, down) {
  const k = _GCAM_KEYS[ev.code]; if (!down) { if (k) _gcam.keys.delete(k); return !!k; } if (!_gcamOn()) return false;
  if (k) { _gcam.keys.add(k); return true; } if (ev.key === 'Home' || ev.code === 'Home') { gardenCamSet('follow'); gardenCamNorth(); return true; } return false;
}
/** Once a frame, from the 3D garden. */
function gardenCamFrame(dt) {
  const K = _gcam.keys; if (K.size) { const s = _gcamSpeed() * Math.min(0.05, dt); gardenCamTurn(((K.has('l') ? 1 : 0) - (K.has('r') ? 1 : 0)) * GCAM.key * s, ((K.has('d') ? 1 : 0) - (K.has('u') ? 1 : 0)) * GCAM.tilt * s); }
  // the little compass: there only while you are turned away from north; pressing it turns you back
  const box = _gw.box, C = _gcamV(); if (!box || !C) return; let el = _gcam.rose; if (!el || !el.isConnected) { const nav = box.querySelector(':scope > .gd-viewtools'); if (!nav) return; el = nav.querySelector('.gd-rose'); if (!el) { el = document.createElement('button'); el.type = 'button'; el.className = 'gd-rose'; el.setAttribute('aria-label', 'Face north again (Home)'); el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 16 12H8Z" fill="#c8452f"/><path d="M12 21.500 8 12h8Z" fill="#8d7c66"/></svg>'; el.addEventListener('click', ev => { ev.stopPropagation(); gardenCamNorth(); }); nav.prepend(el); } _gcam.rose = el; _gcam.roseK = ''; }
  const a = Math.atan2(Math.sin(C.yaw), Math.cos(C.yaw)), show = Math.abs(a) > 0.09 || C.wantPitch != null, key = show ? Math.round(a * 57.3) + '' : 'x'; if (key !== _gcam.roseK) { _gcam.roseK = key; el.hidden = !show; if (show) el.firstChild.style.transform = `rotate(${key}deg)`; }
}

/* ---------- the View panel's part ---------- */
function gardenCamPanelHtml() {
  return `<div class="gd-look"><div class="gd-camera-row gd-look-row"><button type="button" data-look="l" aria-label="Look left">${icon('rotate-ccw')}<span>Left</span></button><button type="button" data-look="r" aria-label="Look right">${icon('rotate-ccw', 'gd-flip')}<span>Right</span></button><button type="button" data-look="u" aria-label="Look up">${icon('chevron-up')}<span>Up</span></button><button type="button" data-look="d" aria-label="Look down">${icon('chevron-down')}<span>Down</span></button></div><button type="button" class="gd-view-help" data-look="n">Face north</button>
<label class="gd-look-set"><span>Turning speed</span><input type="range" min="0.4" max="2.5" step="0.1" data-look-set="camSpeed"></label><label class="gd-look-set"><span>Swap up and down</span><input type="checkbox" data-look-set="camInvY"></label><label class="gd-look-set"><span>Turn with me as I walk</span><input type="checkbox" data-look-set="camAuto"></label></div>`;
}
function gardenCamPanelBind(el) {
  const paint = () => { const p = _gdpPrefs(), on = _gcamOn(), L = el.querySelector('.gd-look'); if (!L) return; L.hidden = !on; for (const i of L.querySelectorAll('[data-look-set]')) if (i.type === 'range') i.value = _gcamSpeed(); else i.checked = !!p[i.dataset.lookSet]; }; el._gcamPaint = paint; paint();
  const stop = () => _gcam.keys.clear(); el.addEventListener('pointerdown', ev => { const b = ev.target.closest('[data-look]'); if (!b || b.dataset.look === 'n') return; stop(); _gcam.keys.add(b.dataset.look); try { b.setPointerCapture(ev.pointerId); } catch (e) { /* no matter */ } }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, stop);
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-look]'); if (!b) return; if (b.dataset.look === 'n') { gardenCamNorth(); return; } if (ev.detail) return; const k = b.dataset.look; gardenCamTurn(k === 'l' ? 0.35 : k === 'r' ? -0.35 : 0, k === 'u' ? -0.15 : k === 'd' ? 0.15 : 0); });   // (detail 0: pressed with the keyboard, one step a press)
  el.addEventListener('input', ev => { const i = ev.target.closest('[data-look-set]'); if (!i) return; const v = i.type === 'checkbox' ? i.checked : Number(i.value); if (typeof _gdpSetPref === 'function') _gdpSetPref(i.dataset.lookSet, v); else { _gdpPrefs()[i.dataset.lookSet] = v; if (typeof saveUI === 'function') saveUI(); } });
}

/* ---------- where things lie from where you look: sounds, edge marks, the map ---------- */
/** Left (-0.9) to right (0.9) for a sound at x, y (cells), as the picture lies. was: what the flat map makes of it. */
function gardenPanOf(x, y, was) { return _gcamOn() && window.Vale3D && Vale3D.pan ? Vale3D.pan(x, y) : was; }
/** Where a mark for something out of the picture sits, screen px, or null when it is in it. */
function gardenEdgeOf(x, y, w, h) { const V = window.Vale3D; if (!_gcamOn() || !V || !V.bearing) return null; const q = GardenVale3D.project(x, y, 0); if (!q.behind && q.x > 0 && q.y > 0 && q.x < w && q.y < h) return [q.x, q.y]; const b = V.bearing(x, y); return [w / 2 + Math.sin(b) * w, h / 2 - Math.cos(b) * h]; }
/** The wedge on the small map: which way you look and how wide. */
function gardenMiniCone(C) { const r = Math.max(7, Math.min(20, C.want * 0.8)), a = C.wide / 2, p = s => { const q = C.yaw + s * a; return (_gw.px - Math.sin(q) * r).toFixed(1) + ' ' + (_gw.py - Math.cos(q) * r / 0.8).toFixed(1); }; return `M${_gw.px.toFixed(1)} ${_gw.py.toFixed(1)}L${p(1)}L${p(0)}L${p(-1)}Z`; }
