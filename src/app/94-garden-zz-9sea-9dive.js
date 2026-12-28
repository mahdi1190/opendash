/* ============================================================
   UNDER THE WATER: while you swim, Space or E takes you under, and again brings you up.

     gardenDive(down)         under (true), up (false), or the other way (nothing given). False when it is too shallow
     gardenDiveDepth(F?)      how far under you are now (units; a friend's: their figure F)
     gardenDiveFinds(x, y, r) what lies on the bed near a point today: [{key, id, x, y}] (the same for everyone: the day, the garden's number and the ground say)

   You go down while you hold your breath (GSEA_DIVE.air seconds), as deep as the bed lets you, and come up by yourself when it is spent. A find within reach is
   picked up and goes in your bag with the shore's own finds (shells, sea glass). Friends see you go under: one word in the message that says what you are doing (dg: h 'dv').
   By the depth of the water only: any lake, river or sea deep enough will do. The picture: src/vale3d/77e-dive.js.
   ============================================================ */
const GSEA_DIVE = Object.freeze({ air: 18, least: 0.78, clear: 0.42, down: 1.05, up: 1.7, reach: 0.75, day: 8, cell: 5 });
const _gdiv = { down: false, d: 0, air: 1, t: 0, el: null, near: [], nearT: 0, dayKey: '', got: null };

function _gdivBed(x, y) { try { const V = window.Vale3D; return V && V.height && V.waterY ? V.waterY(x, y) - V.height(x, y) : 0; } catch (e) { return 0; } }
/** The nearest water deep enough to go under in, a few strokes off at most. */
function _gdivDeeper(x, y) { for (let d = .5; d <= 4.5; d += .4) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d / .8; if (_gdivBed(X, Y) >= GSEA_DIVE.least + .06 && _ghtSwimFree(X, Y) && _ghtSwimFree((x + X) / 2, (y + Y) / 2)) return { x: X, y: Y }; } return null; }
function gardenDiveDepth(F) { return F && !F.me ? F.diveD || 0 : _gdiv.d; }
function gardenDive(down) {
  const S = typeof _ght !== 'undefined' && _ght.swim; if (!S || !S.on || S.out) return false;
  const on = down == null ? !_gdiv.down : !!down; if (on === _gdiv.down) return true;
  if (on && _gdivBed(_gw.px, _gw.py) < GSEA_DIVE.least) { const p = _gdivDeeper(_gw.px, _gw.py); if (p && gardenWalkToPoint(p, () => gardenDive(true), { radius: .3 })) return true; gardenToast('Too shallow to dive here.'); return false; }   // (by a bank or a quay: a stroke or two out to where it is deep enough, then down)
  if (on && _gdiv.air < 0.25) return false;
  _gdiv.down = on; try { gardenSfx('splash'); } catch (e) { /* quiet */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  if (on && !gpGet('dive.hint', 0)) { try { _gdG().seen['pl.dive.hint'] = 1; _gseaSaveQuiet(); } catch (e) { /* fine */ } gardenToast('Swim along the bottom to pick up what lies there. Space brings you up.'); }
  if (typeof _gwEnsureLoop === 'function') _gwEnsureLoop(); return true;
}

/* ---------- what lies on the bed ---------- */
function _gdivGot() { const d = _gdToday(); if (_gdiv.dayKey !== d || !_gdiv.got) { const [k, l] = String(gpGet('dive.got', '') || '').split(':'); _gdiv.dayKey = d; _gdiv.got = new Set(k === d && l ? l.split(',') : []); } return _gdiv.got; }
function gardenDiveFinds(x, y, r) {
  const out = [], C = GSEA_DIVE.cell, day = gardenDay(), got = _owAway() && _ow.ready ? new Set(coAll('fd').filter(q => q[0].startsWith('dv.' + day + '.')).map(q => q[0].slice(14))) : _gdivGot(); if (got.size >= GSEA_DIVE.day || typeof GARDEN_SHORE_FINDS === 'undefined') return out;
  const small = _gdivBed.L || (_gdivBed.L = GARDEN_SHORE_FINDS.filter(f => f.rar !== 'l' && /shell|glass/.test(f.what)));
  for (let j = Math.floor((y - r) / C); j <= Math.floor((y + r) / C); j++) for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) {
    const h = gardenHash('dive|' + day + '|' + i + '|' + j) >>> 0; if (h % 5 > 1) continue; const key = i.toString(36) + '.' + j.toString(36); if (got.has(key)) continue;
    const fx = (i + 0.15 + (h >>> 4) % 97 / 97 * 0.7) * C, fy = (j + 0.15 + (h >>> 11) % 89 / 89 * 0.7) * C; if (Math.hypot(fx - x, fy - y) > r || _gdivBed(fx, fy) < GSEA_DIVE.least) continue;
    const pick = small[(h >>> 17) % small.length]; if (pick) out.push({ key, id: pick.id, x: fx, y: fy });
  }
  return out;
}
coFindOn('dv.', { list: () => [..._gdivGot()].map(k => 'dv.' + _gdToday() + '.' + k), had: (k) => _gdivGot().has(k.slice(14)), give(k, own, E) { const q = k.slice(14), got = _gdivGot(); if (got.has(q)) return false; got.add(q); _gdG().seen['pl.dive.got'] = _gdToday() + ':' + [...got].join(','); if (Object.keys(E.i).length) _gdLed('tf', { i: E.i, n: 1 }); } });
function _gdivPick(f) {
  const def = GARDEN_SHORE_FINDS.find(q => q.id === f.id), got = _gdivGot(); got.add(f.key); if (!def) return;
  _gdG().seen['pl.dive.got'] = _gdToday() + ':' + [...got].join(','); _gdLed('tf', { i: { ['sh:' + f.id]: 1 }, n: 1 }); coFind('dv.' + gardenDay() + '.' + f.key, null, { i: { ['sh:' + f.id]: 1 } }); _gseaSaveQuiet();
  try { gardenSfx('pick'); } catch (e) { /* quiet */ } gardenToast(def.name + ', from the bottom. ' + (def.line || '')); try { if (window.Vale3D && Vale3D.diveFound) Vale3D.diveFound(f); } catch (e) { /* no picture */ }
}

/* ---------- each frame while you swim ---------- */
function _gdivRing() {
  const box = typeof _gdgBox === 'function' ? _gdgBox() : null, on = _gdiv.air < 0.995 && typeof _ght !== 'undefined' && _ght.swim; let el = _gdiv.el; if (!on || !box) { if (el) { el.remove(); _gdiv.el = null; } return; }
  if (!el || el.parentNode !== box) { if (el) el.remove(); el = _gdiv.el = document.createElement('div'); el.setAttribute('role', 'meter'); el.setAttribute('aria-label', 'Breath'); el.style.cssText = 'position:absolute;left:50%;bottom:92px;width:46px;height:46px;margin-left:-23px;border-radius:50%;pointer-events:none;z-index:6;display:grid;place-items:center;box-shadow:0 1px 6px rgba(8,40,56,.35)'; el.innerHTML = '<span style="width:34px;height:34px;border-radius:50%;background:rgba(20,62,80,.92);color:#e8f7fb;display:grid;place-items:center">' + icon('waves') + '</span>'; box.appendChild(el); }
  const a = Math.round(_gdiv.air * 100); if (el._a === a) return; el._a = a; el.setAttribute('aria-valuenow', a); el.style.background = `conic-gradient(${a < 28 ? '#f2a65a' : '#bfeaf5'} ${a * 3.6}deg, rgba(20,62,80,.45) 0)`;
}
function _gdivTick(now) {
  const dt = Math.min(0.1, _gdiv.t ? (now - _gdiv.t) / 1000 : 0.016); _gdiv.t = now; const S = _ght.swim;
  if (!S || !S.on || S.out) { if (_gdiv.down) { _gdiv.down = false; } _gdiv.d = Math.max(0, _gdiv.d - dt * 3); if (!S) { _gdiv.d = 0; _gdiv.air = 1; } _gdivRing(); return; }
  const bed = _gdivBed(_gw.px, _gw.py), want = _gdiv.down ? Math.max(0, bed - GSEA_DIVE.clear) : 0;
  if (_gdiv.down && bed < GSEA_DIVE.least * 0.8) gardenDive(false);
  _gdiv.d += Math.max(-GSEA_DIVE.up * dt, Math.min(GSEA_DIVE.down * dt, want - _gdiv.d));
  const was = _gdiv.air; _gdiv.air = Math.max(0, Math.min(1, _gdiv.air + (_gdiv.d > 0.35 ? -dt / GSEA_DIVE.air : dt / 4)));
  if (_gdiv.air <= 0 && was > 0 && _gdiv.down) { gardenDive(false); gardenToast('Up for air.'); }
  _gdivRing();
  if (_gdiv.down && now - _gdiv.nearT > 250) { _gdiv.nearT = now; if (bed - _gdiv.d < 0.9) for (const f of gardenDiveFinds(_gw.px, _gw.py, GSEA_DIVE.reach)) { _gdivPick(f); break; } }
}
if (typeof _ghtSwimTick === 'function') { const _gdivTick0 = _ghtSwimTick; _ghtSwimTick = function (now) { _gdivTick0(now); if (_ght.swim || _gdiv.d > 0 || _gdiv.el || _gdiv.down) _gdivTick(performance.now()); }; }   // eslint-disable-line no-func-assign
if (typeof gardenLeapKey === 'function') { const _gdivKey0 = gardenLeapKey; gardenLeapKey = function (ev) { if (typeof _ght !== 'undefined' && _ght.swim && _ght.swim.on && !_ght.swim.out && _gw.on) { if (!(ev && ev.repeat)) gardenDive(); return true; } return _gdivKey0(ev); }; }   // eslint-disable-line no-func-assign
if (typeof gartActNearby === 'function') {
  const _gdivNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gdivNear0(), S = typeof _ght !== 'undefined' && _ght.swim; if (!S || !S.on || S.out || _gsea.me || rows.some(r => !r.note) && !_gdiv.down) return rows;   // (a timetable's notice is no reason not to dive)
    if (!_gdiv.down && _gdivBed(_gw.px, _gw.py) < GSEA_DIVE.least) return rows;
    return [{ key: 'water:dive', act: 'swim', name: 'the water', x: _gw.px, y: _gw.py, stand: null, deg: null, lift: 0, src: 'water', wet: true, words: _gdiv.down ? 'Come up' : 'Dive', run: () => gardenDive() }].concat(_gdiv.down ? [] : rows);
  };
}
/* the others see it */
if (typeof _gadBody === 'function') { const _gdivBody0 = _gadBody; _gadBody = function () { const b = _gdivBody0(); if (b && _gdiv.down && !b.i && !b.h) b.h = 'dv'; return b; }; }   // eslint-disable-line no-func-assign
if (typeof gartActDoingIn === 'function') { const _gdivIn0 = gartActDoingIn; gartActDoingIn = function (A, ev) { if (A && ev) A.dive = ev.h === 'dv' && !ev.i; return _gdivIn0(A, ev); }; }   // eslint-disable-line no-func-assign
