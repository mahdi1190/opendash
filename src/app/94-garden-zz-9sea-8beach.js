/* ============================================================
   LAND HERE: your boat put ashore on any bank, and pushed off again.

     gardenSeaLandSpot(B)     the ground beside her a boat's nose can rest on and you can step to: {x, y, h, at:{x,y}} or null
     gardenSeaLand()          at the helm: her bow on the bank, everyone steps out, and there she stays
     gardenSeaPushOff(key)    a boat lying on a bank: a shove, and you are away in her with you at the helm
     gardenSeaSendHome(key)   she goes back to her own mooring, and the bank is empty

   No place is named here: any water a boat may be on and any open ground beside it will do. Anyone in the garden may push off any boat that lies on a bank
   (friends share everything). A landed boat is kept in _gsea.boats with moored and beached both true. Whoever landed her last tells the others, in the
   message that says what they are doing (dg: i the boat, h 'bk' with her heading, x and y her middle), every few seconds while they stand idle; no new
   message kind. Your own boats lie where you left them when you open the garden again.
   ============================================================ */
const GSEA_BEACH = Object.freeze({ reach: 2.3, near: 2.6, tellMs: 7000, forgetMs: 25000, slow: 1.1 });
const _gbch = { mine: '', toldAt: 0, spotAt: 0, spot: null, spotFor: null, restored: '', gone: { key: '', n: 0 } };
const _GBCH_H = /^bk(-?\d{1,3})$/;

/** Ground beside her: the nearest open bank, with where she comes to rest (her bow just over the water's edge). */
function gardenSeaLandSpot(B) {
  if (!B || B.anchored && Math.abs(B.v) > 0.2) return null;
  const now = _gseaNow(); if (_gbch.spotFor === B && now - _gbch.spotAt < 400) return _gbch.spot;
  _gbch.spotFor = B; _gbch.spotAt = now; _gbch.spot = null;
  const W = GARDEN_WORLD, hl = B.T.L * _gseaH() / W.cellW * 0.5, p = _gseaShorePoint(B.x, B.y, hl + GSEA_BEACH.reach); if (!p) return null;
  const dx = p.x - B.x, dy = p.y - B.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  // the water's edge on the way to it, and nothing hard (a quay's face, a pier) between: a bank a nose can slide up
  let edge = d; for (let q = 0; q <= d; q += 0.1) if (!gardenSeaWaterClass(B.x + ux * q, B.y + uy * q)) { edge = q; break; }
  try { const V3 = window.Vale3D; if (V3 && V3.height && V3.waterY) { const up = V3.stand(p.x, p.y, 0) - V3.waterY(B.x, B.y); if (up > 0.95) return null; } } catch (e) { /* flat */ }
  const go = Math.max(-hl, edge - hl + 0.3);   // (lying along the bank she backs off as she turns her nose in)
  let px = p.x, py = p.y; for (const [q, s] of [[edge + 1, 0], [edge + 0.8, 0], [edge + 0.5, 0.95], [edge + 0.5, -0.95], [edge + 0.3, 1.2], [edge + 0.3, -1.2]]) { const x = B.x + ux * q - uy * s, y = B.y + uy * q + ux * s; if (_gwFree(x, y)) { px = x; py = y; break; } }   // (you stand before her bow or beside it, not in it)
  return (_gbch.spot = { x: px, y: py, h: Math.atan2(uy, ux) * 180 / Math.PI, at: { x: B.x + ux * go, y: B.y + uy * go } });
}

/* ---------- landing ---------- */
function gardenSeaLand() {
  const M = _gsea.me, B = M && M.boat; if (!B || !B.mine || _gsea.anim) return false;
  if (Math.abs(B.v) > GSEA_BEACH.slow) { _gseaSay('fast', 'Slow her down first, then bring her nose to the bank.', 3200, 1500); return false; }
  const s = gardenSeaLandSpot(B); if (!s) { _gseaSay('noland', 'Bring her closer to a bank or a beach to land.', 3600, 2000); return false; }
  B.auto = null; B.target = null; B.then = null; B.anchored = false; B.v = 0; B.w = 0;
  _gsea.anim = { kind: 'land', t0: _gseaNow(), ms: _gseaMotion() ? 1700 : 160, a: { x: B.x, y: B.y, h: B.h }, s };
  try { gardenSfx('splash'); } catch (e) { /* quiet */ }
  return true;
}
/** She lies on the bank from here on: nobody in her, nobody's helm. */
function _gbchRest(B) { B.mine = false; B.helm = null; B.crew.clear(); B.v = 0; B.w = 0; B.dropAt = 0; B.sail = false; B.moored = true; B.beached = true; B.moving = false; B.anchored = false; B.target = null; B.auto = null; B.wx = B.wy = null; B.goAt = 0; _gsea.afloat = null; }
/** The boats of your own garden, kept where they lie (a visitor's are not kept: they go home with them). */
function _gbchSave(B) {
  try { if (/^v\d/.test(B.key) || typeof gardenVisitOn === 'function' && gardenVisitOn()) return; const L = _gbchSaved().filter(r => r.t !== B.type); if (B.beached) L.push({ t: B.type, x: Math.round(B.x * 100) / 100, y: Math.round(B.y * 100) / 100, h: Math.round(B.h) }); _gdG().seen['pl.sea.ashore'] = L.map(r => [r.t, r.x, r.y, r.h].join(',')).join(';'); _gseaSaveQuiet(); } catch (e) { /* not ready */ }
}
function _gbchSaved() { try { return String(gpGet('sea.ashore', '') || '').split(';').map(s => { const [t, x, y, h] = s.split(','); return { t, x: +x, y: +y, h: +h }; }).filter(r => GARDEN_BOATS[r.t] && Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.h)); } catch (e) { return []; } }
function _gbchRestore() {
  if (typeof gardenVisitOn === 'function' && gardenVisitOn()) { _gbch.restored = 'visit'; return; }
  if (_gbch.restored === 'home') return; const H = gardenSeaHomes(), L = _gbchSaved(); if (!Object.keys(H).length) return; _gbch.restored = 'home';
  for (const r of L) { const h = H[r.t]; if (!h || _gsea.boats.has(h.key) || !gardenSeaWaterClass(r.x, r.y)) continue; const B = _gseaBoatNew(r.t, h, _gseaLookFor(r.t), { mine: false, helm: null, at: r }); _gbchRest(B); _gbch.mine = B.key; }
}

/* ---------- away again ---------- */
function gardenSeaPushOff(key) {
  if (typeof _gw === 'undefined' || !_gw.on || _gsea.me || _gsea.anim) return false;
  const B = _gsea.boats.get(key); if (!B || !B.beached) return false;
  if (_gseaIceAt(B.x, B.y)) { _gseaSay('ice', 'She is frozen in until the thaw.', 4200, 3000); return true; }
  try { if (typeof gartActStop === 'function') gartActStop(true); if (typeof _ga !== 'undefined' && _ga.carry && typeof gartActSetDown === 'function') gartActSetDown(); } catch (e) { /* fine */ }
  // out the way she came: back from the bank until all of her floats, the clearest of a few ways
  const a = B.h * Math.PI / 180; let to = null;
  for (const t of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) { for (const d of [1.6, 2.2, 2.9, 1.1]) { const x = B.x - Math.cos(a + t) * d, y = B.y - Math.sin(a + t) * d; if (!_gseaFits(B, x, y, _gseaWr(B.h + 180 + t * 180 / Math.PI))) { to = { x, y, h: _gseaWr(B.h + 180 + t * 180 / Math.PI) }; break; } } if (to) break; }
  if (!to) { _gseaSay('stuck', 'There is no room to push her off here. She can be sent home instead.', 4600, 2500); return true; }
  B.moored = false; B.beached = false; B.mine = true; B.dropAt = 0; B.sail = B.type === 'dinghy' && (B.look.stage | 0) >= 2 && !gardenSeaWind().fog; B.crew.clear(); B.crew.set(_gseaSlot(), 0); B.helm = _gseaSlot(); if (_gbch.mine === key) _gbch.mine = '';
  _gsea.me = { boat: B, seat: 0 }; _gw.boat = true; _gw.path = []; _gw.then = null; _gw.reach = null; _gw.spd = 0; _gw.moving = false;
  _gsea.anim = { kind: 'shove', t0: _gseaNow(), ms: _gseaMotion() ? 2000 : 200, from: { x: _gw.px, y: _gw.py }, seat: _gseaSeatPoint(B, 0, { x: 0, y: 0 }), a: { x: B.x, y: B.y, h: B.h }, b: to };
  _gbchSave(B);
  try { _gcaUseDirty(); _gdEmit('gear', { kind: 'boat' }); gardenSfx('step'); } catch (e) { /* the look waits */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  _gseaHud(true); return true;
}
function gardenSeaSendHome(key) {
  const B = _gsea.boats.get(key); if (!B || !B.beached) return false;
  B.beached = false; _gbchSave(B); if (_gbch.mine === key) _gbch.mine = ''; _gbch.gone = { key: gardenSeaBoatWireId(B), n: 3 }; _gbch.toldAt = 0; _gseaBoatDrop(B); try { gardenSfx('splash'); } catch (e) { /* quiet */ }
  gardenToast('She is back at her mooring.'); return true;
}

/* ---------- the moves themselves ---------- */
if (typeof _gseaAnimStep === 'function') {
  const _gbchAnim0 = _gseaAnimStep;
  _gseaAnimStep = function () {   // eslint-disable-line no-func-assign
    const A = _gsea.anim, M = _gsea.me, B = M && M.boat; if (!A || (A.kind !== 'land' && A.kind !== 'shove')) return _gbchAnim0();
    if (!B) { _gsea.anim = null; return; }
    const k = Math.min(1, (_gseaNow() - A.t0) / A.ms), e = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    if (A.kind === 'land') {   // her nose up on to the bank, then you over her side
      const q = e(k / 0.6), s = A.s; B.x = A.a.x + (s.at.x - A.a.x) * q; B.y = A.a.y + (s.at.y - A.a.y) * q; B.h = _gseaWr(A.a.h + _gseaWr(s.h - A.a.h) * e(k / 0.45));
      if (q > 0.85 && !A.thud) { A.thud = true; B.beached = true; try { gardenSfx('step'); } catch (x) { /* quiet */ } }
      const p = _gseaSeatPoint(B, M.seat, _gsea.pt), o = e((k - 0.62) / 0.38); _gw.px = p.x + (s.x - p.x) * o; _gw.py = p.y + (s.y - p.y) * o;
      if (k >= 1) { const key = B.key; _gsea.anim = null; B.beached = false; _gseaToShore(B); _gbchRest(B); _gbch.mine = key; _gbch.toldAt = 0; _gbchSave(B); _gw.px = s.x; _gw.py = s.y; if (typeof gardenLiveWalked === 'function') try { gardenLiveWalked({ x: s.x, y: s.y }); } catch (x) { /* alone */ } if (!gpGet('sea.hint.land', 0)) { try { _gdG().seen['pl.sea.hint.land'] = 1; _gseaSaveQuiet(); } catch (x) { /* fine */ } gardenToast('She will wait for you here. Come back to push her off, or send her home.'); } }
    } else {   // a shove from the bow, a stride through the shallows, and in
      const q = e((k - 0.12) / 0.88), t = e((k - 0.4) / 0.6); B.x = A.a.x + (A.b.x - A.a.x) * q; B.y = A.a.y + (A.b.y - A.a.y) * q; B.h = _gseaWr(A.a.h + _gseaWr(A.b.h - A.a.h) * t);
      if (q > 0.12 && !A.splash) { A.splash = true; try { gardenSfx('splash'); const W = GARDEN_WORLD, wt = GardenNative.water(); if (wt && wt.effect) wt.effect('cast', B.x * W.cellW, W.sky + B.y * W.cellH, { scale: 0.9 }); } catch (x) { /* quiet */ } }
      const p = _gseaSeatPoint(B, M.seat, A.seat), o = e(k / 0.42); _gw.px = A.from.x + (p.x - A.from.x) * o; _gw.py = A.from.y + (p.y - A.from.y) * o;
      if (k >= 1) { _gsea.anim = null; B.v = 0; }
    }
    if (typeof _GPL !== 'undefined') { _GPL.lastX = _gw.px; _GPL.lastY = _gw.py; }
  };
}

/* ---------- a landed boat counts as out: her mooring is empty, and asking for her there brings her back first ---------- */
if (typeof gardenSeaBoatOut === 'function') { const _gbchOut0 = gardenSeaBoatOut; gardenSeaBoatOut = function (type) { const h = gardenSeaHomes()[type], B = h && _gsea.boats.get(h.key); return B && B.beached ? true : _gbchOut0(type); }; }   // eslint-disable-line no-func-assign
if (typeof gardenSeaBoard === 'function') { const _gbchBoard0 = gardenSeaBoard; gardenSeaBoard = function (type) { const h = gardenSeaHomes()[type], B = h && _gsea.boats.get(h.key); if (B && B.beached && !_gsea.me && !_gsea.anim) gardenSeaSendHome(B.key); return _gbchBoard0(type); }; }   // eslint-disable-line no-func-assign
if (typeof gardenSeaBoardOwn === 'function') { const _gbchOwn0 = gardenSeaBoardOwn; gardenSeaBoardOwn = function () { const B = _gsea.boats.get('v' + _gseaSlot()); if (B && B.beached) gardenSeaSendHome(B.key); return _gbchOwn0(); }; }   // eslint-disable-line no-func-assign

/* ---------- the button at the helm, and the words on the bank ---------- */
if (typeof gardenSeaHudExtra === 'function') {
  const _gbchHud0 = gardenSeaHudExtra;
  gardenSeaHudExtra = function (B, M) {   // eslint-disable-line no-func-assign
    const out = _gbchHud0(B, M); if (!B || !M || !B.mine || _gsea.anim || Math.abs(B.v) > GSEA_BEACH.slow) return out;
    const d = B.home && B.home.dock; if (d && Math.hypot(B.x - d.x, B.y - d.y) < 2.2 || !gardenSeaLandSpot(B)) return out;
    return (out || []).concat([['landhere', 'Land here', 'footprints', true]]);
  };
}
if (typeof gardenSeaHudAct === 'function') { const _gbchAct0 = gardenSeaHudAct; gardenSeaHudAct = function (a) { if (a === 'landhere') { gardenSeaLand(); return true; } return _gbchAct0(a); }; }   // eslint-disable-line no-func-assign
if (typeof gartActInteract === 'function') {
  const _gbchE0 = gartActInteract;
  gartActInteract = function () {   // eslint-disable-line no-func-assign
    const M = _gsea.me, B = M && M.boat;
    if (B && B.mine && !_gsea.anim && !(typeof _gwFishBusy === 'function' && _gwFishBusy()) && Math.abs(B.v) <= GSEA_BEACH.slow && Math.hypot(B.x - B.home.dock.x, B.y - B.home.dock.y) >= 2.2 && gardenSeaLandSpot(B)) { gardenSeaLand(); return true; }
    return _gbchE0();
  };
}
if (typeof gartActNearby === 'function') {
  const _gbchNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    let rows = _gbchNear0(); if (_gsea.me || typeof _gw === 'undefined' || !_gw.on) return rows;
    try {
      for (const B of _gsea.boats.values()) {
        if (!B.beached) continue; const hl = B.T.L * _gseaH() / GARDEN_WORLD.cellW * 0.5, a = B.h * Math.PI / 180, bx = B.x + Math.cos(a) * hl, by = B.y + Math.sin(a) * hl;
        if (Math.hypot(bx - _gw.px, by - _gw.py) > GSEA_BEACH.near) continue;
        const own = 'sea-own:' + B.key; rows = rows.filter(r => r.key !== own);
        rows.unshift({ key: 'sea-off:' + B.key, act: 'sit', name: 'the boat', x: bx, y: by, stand: null, deg: null, lift: 0, src: 'sea:' + B.key, wet: true, words: 'Push off', run: () => gardenSeaPushOff(B.key) }, { key: 'sea-home:' + B.key, act: 'sit', name: 'the boat', x: B.x, y: B.y, stand: null, deg: null, lift: 0, src: 'sea:' + B.key, wet: true, words: 'Send her home', run: () => gardenSeaSendHome(B.key) });
      }
    } catch (e) { /* none */ }
    return rows;
  };
}

/* ---------- the others see her there ---------- */
if (typeof _gadBody === 'function') {
  const _gbchBody0 = _gadBody;
  _gadBody = function () {   // eslint-disable-line no-func-assign
    const b = _gbchBody0(); if (!b || _gsea.me || b.a || b.i || b.p != null) return b;
    const G = _gbch.gone; if (G.n > 0) { b.i = G.key; b.h = 'bk999'; b.x = 0; b.y = 0; return b; }
    const B = _gbch.mine && _gsea.boats.get(_gbch.mine); if (!B || !B.beached) return b;
    b.i = gardenSeaBoatWireId(B); b.h = 'bk' + Math.round(_gseaWr(B.h)); b.x = Math.round(B.x * 100) / 100; b.y = Math.round(B.y * 100) / 100; return b;
  };
}
if (typeof gartActDoingIn === 'function') {
  const _gbchIn0 = gartActDoingIn;
  gartActDoingIn = function (A, ev) {   // eslint-disable-line no-func-assign
    const m = A && ev && ev.i && _GBCH_H.exec(String(ev.h || '')); if (!m) return _gbchIn0(A, ev);
    if (typeof glDoingOk === 'function' && glDoingOk(ev)) return; const P = _gslParse(ev.i);
    const rest = Object.assign({}, ev); delete rest.i; delete rest.h; delete rest.x; delete rest.y; _gbchIn0(A, rest);   // (all else they say, first: if they had been in her, they are out of her now)
    if (!P || !GARDEN_BOATS[P.type]) return; let B = _gsea.boats.get(P.key); if (B && B.mine) return;
    if (+m[1] === 999) { if (B && B.beached) { B.beached = false; _gbchSave(B); if (_gbch.mine === P.key) _gbch.mine = ''; _gseaBoatDrop(B); } return; }
    if (!Number.isFinite(ev.x) || !Number.isFinite(ev.y)) return;
    if (B && !B.beached && !B.dropAt && [...B.crew.keys()].some(w => w !== A.w)) return;   // (somebody has pushed her off since)
    if (!B) { const home = Object.values(gardenSeaHomes()).find(h => h.key === P.key) || _gslVisitorHome(A, P); if (!home) return; B = _gseaBoatNew(P.type, home, P.look, { key: P.key, mine: false, helm: null }); }
    const was = B.beached; _gbchRest(B); B.x = ev.x; B.y = ev.y; B.h = +m[1]; B.landBy = A.w; B.landAt = _gseaNow(); if (_gbch.mine === P.key) _gbch.mine = ''; if (!was) _gbchSave(B);
  };
}
if (typeof gardenSeaWireFrame === 'function') {
  const _gbchWF0 = gardenSeaWireFrame;
  gardenSeaWireFrame = function (dt) {   // eslint-disable-line no-func-assign
    _gbchWF0(dt); const now = _gseaNow();
    if ((_gbch.mine || _gbch.gone.n > 0) && !_gsea.me && now - _gbch.toldAt > (_gbch.gone.n > 0 ? 1200 : GSEA_BEACH.tellMs)) { _gbch.toldAt = now; try { _gad.sig = ''; gartActDoingPush(true); } catch (e) { /* alone */ } if (_gbch.gone.n > 0) _gbch.gone.n--; }
    for (const B of [..._gsea.boats.values()]) if (B.beached && B.landBy != null && now - B.landAt > GSEA_BEACH.forgetMs) { const A = _gll.actors.get(B.landBy); if (A) { B.landAt = now; continue; } if (/^v/.test(B.key)) _gseaBoatDrop(B); else { B.landBy = null; _gbch.mine = B.key; } }   // (whoever left her has gone home: their own boat goes with them, one of the garden's stays, and we say where)
  };
}
if (typeof _gseaFrame === 'function') { const _gbchFrame0 = _gseaFrame; _gseaFrame = function () { if (!_gbch.restoreT || _gseaNow() - _gbch.restoreT > 1500) { _gbch.restoreT = _gseaNow(); try { _gbchRestore(); } catch (e) { /* later */ } } return _gbchFrame0(); }; }   // eslint-disable-line no-func-assign
if (typeof gardenWorldStop === 'function') { const _gbchStop0 = gardenWorldStop; gardenWorldStop = function (keepOn) { if (!keepOn) { _gbch.restored = ''; _gbch.mine = ''; } return _gbchStop0(keepOn); }; }   // eslint-disable-line no-func-assign
