/* ============================================================
   OUT ON THE WATER, looking out (FUN-ROADMAP Phase 4, step 2.1). Anywhere high offers "Look out": every upper floor 2.5 H or more up
   (a lighthouse's gallery, a treehouse's deck, a tower's top: gardenLevels, by kind), every thing of the kind `viewpoint` (a toposcope,
   a lookout) and every telescope (its own "Look through the telescope"). Nothing here names a place.

   LOOKING OUT. The camera pulls back from you and drifts out over the land (GardenActivityCamera 'lookout'): to something you have not
   found yet that lies 15 to 45 cells away (a hidden room's door, a trail's unsolved stop, a tunnel's mouth, the falls), picked from the
   viewpoint, the season and the year, so each high place shows you something of its own each season. A "?" goes on the Garden map; walk
   within two cells of it and it is found (5 coins and 2 XP, once a season each).
   From high enough (4 H, or a telescope) within 30 cells of the open sea, the camera first drifts out to sea and a FAR VIEW opens: the
   horizon that way, painted for the season, the time of day and the weather, with every isle whose seamark lies within 62 degrees of it
   on the skyline: a grey shape and a "?" until you have landed there, its name after. An isle seen goes on Bramble's sea chart.
   FRIENDS. While you look out you say so (gl:dg, the look move, i 'lk-<x>-<y>': where you are looking); a friend up high gets "Wave to
   Sam", and a friend looking out too gets "See what Sam sees" (your camera drifts where theirs went).
     gardenSeaLookOut(src)       start looking out from a viewpoint row (the move's own frame starts it for a telescope or a toposcope)
     gardenSeaMapMarks(m)        the "?" marks for the Garden map (H19)
     gardenSeaViewpoints()       every viewpoint in this garden: [{ key, name, x, y, h (px), kind }]
   ============================================================ */
const _gsk = { on: null, cam: null, card: null, bnd: { x: 0, y: 0, width: 1, height: 1 }, marksAt: 0, checkAt: 0, ping: null, friends: new Map(), lastFar: '', farSvg: '' };
const GSK = Object.freeze({ high: 2.5, far: 4, edge: 30, cone: 62, tMin: 15, tMax: 45, pull: 2600, drift: 3400, hold: 1500, back: 1700, find: 2, coins: 5, xp: 2 });
function _gskH() { return typeof GARDEN_H === 'number' ? GARDEN_H : 41.44; }
function _gskNow() { return performance.now(); }
function _gskEase(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
function _gskSeasonKey(m) { try { m = m || gardenHere(); return (m.season || 'summer') + '-' + String(m.today || '').slice(0, 4); } catch (e) { return 'summer-0'; } }

/* ---------- where you can look out from ---------- */
/** Every viewpoint here: the high floors (by kind), the viewpoint and telescope things. */
function gardenSeaViewpoints() {
  const out = [], H = _gskH(), W = GARDEN_WORLD;
  try { for (const lv of typeof gardenLevels === 'function' ? gardenLevels() : []) if (lv.h >= GSK.high * H) out.push({ key: 'lv:' + lv.key, name: lv.name, x: lv.cx / W.cellW, y: (lv.cy - W.sky) / W.cellH, h: lv.h, kind: lv.kind, floor: true }); } catch (e) { /* no floors */ }
  try { for (const t of gardenAffordThings()) if (t.kind === 'viewpoint' || t.kind === 'telescope') out.push({ key: 'th:' + t.id, name: (GARDEN_KINDS[t.kind] || {}).name || 'the view', x: t.x, y: t.y, h: t.kind === 'telescope' ? GSK.far * H : _gskThingH(t), kind: t.kind, front: t.front }); } catch (e) { /* none */ }
  return out;
}
/** How high a viewpoint thing stands (px): the ground's own rise there, else a little over the heads of the land round it. */
function _gskThingH(t) { const H = _gskH(); try { const c = gardenIslandBaseCell(Math.floor(t.x), Math.floor(t.y)); if (c && Number.isFinite(c.elev)) return Math.max(H, c.elev * H); } catch (e) { /* the ground */ } return 2 * H; }

/* ---------- the prompt on a high floor, and the moves that start it ---------- */
if (typeof gartActNearby === 'function') {
  const _gskNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gskNear0();
    try {
      const lv = typeof gardenHeightLevel === 'function' ? gardenHeightLevel() : null;
      if (lv && lv.h >= GSK.high * _gskH() && !_gsk.on && !(typeof gartActBusy === 'function' && gartActBusy())) {
        const W = GARDEN_WORLD;
        rows.push({ key: 'sea-look:' + lv.key, act: 'lookout', name: lv.name, x: _gw.px, y: _gw.py, promptY: _gw.py - lv.h / W.cellH - 1.7, stand: null, deg: null, lift: 0, src: 'sea-look:' + lv.key, words: 'Look out', run: () => _gskFromFloor(lv) });
      }
    } catch (e) { /* not up high */ }
    return rows;
  };
}
/** Up on a floor: the look-out pose, facing the way the view goes. */
function _gskFromFloor(lv) {
  const W = GARDEN_WORLD, src = { key: 'lv:' + lv.key, name: lv.name, x: lv.cx / W.cellW, y: (lv.cy - W.sky) / W.cellH, h: lv.h, kind: lv.kind, floor: true };
  const far = _gskFarDir(src), deg = far ? _gskScreenDeg(far.dir) : 90;
  return gartActRun('lookout', { key: 'sea-look:' + lv.key, act: 'lookout', name: lv.name, src: 'sea-look:' + lv.key, x: _gw.px, y: _gw.py, deg, gskSrc: src });
}
function _gskScreenDeg(d) { const a = d * Math.PI / 180, W = GARDEN_WORLD; return Math.atan2(Math.sin(a) * W.cellH, Math.cos(a) * W.cellW) * 180 / Math.PI; }
/** The viewpoint a move is being done at: the floor's (from its row), or the thing's (a telescope, a toposcope). */
function _gskSrcOf(cur) {
  const sp = cur && cur.spot; if (!sp) return null;
  if (sp.gskSrc) return sp.gskSrc;
  if (sp.kind === 'telescope' || sp.kind === 'viewpoint') {
    const id = String(sp.src || '').replace(/^thing:/, ''), vp = gardenSeaViewpoints().find(v => v.key === 'th:' + id || (Math.hypot(v.x - sp.x, v.y - sp.y) < 1.2 && v.kind === sp.kind));
    return vp || { key: 'th:' + (sp.src || sp.kind), name: sp.name, x: sp.x, y: sp.y, h: sp.kind === 'telescope' ? GSK.far * _gskH() : 2 * _gskH(), kind: sp.kind };
  }
  return null;
}
if (typeof gartActFrame === 'function') {
  const _gskFrame0 = gartActFrame;
  gartActFrame = function () {   // eslint-disable-line no-func-assign
    try { _gskFrame(); } catch (e) { console.error('[garden look]', e); _gskEnd(true); }
    return _gskFrame0();
  };
}
function _gskFrame() {
  if (typeof _gw === 'undefined' || !_gw.on) { if (_gsk.on) _gskEnd(true); return; }
  const cur = typeof _ga !== 'undefined' ? _ga.cur : null, looking = cur && cur.doing && (cur.id === 'lookout' || cur.id === 'look');
  if (looking && !cur._gsk && !_gsk.on) { cur._gsk = 1; const src = _gskSrcOf(cur); if (src) gardenSeaLookOut(src); }
  if (_gsk.on && !looking && !_gsk.on.closing) _gskEnd(false);
  if (_gsk.on) _gskTick();
  const now = _gskNow();
  if (now - _gsk.checkAt > 500) { _gsk.checkAt = now; _gskFoundCheck(); }
}

/* ---------- what is out there ---------- */
/** From a viewpoint high enough and near enough the open sea: the way to it (degrees, 0 east, 90 south), the edge point, the isles that
 *  lie that way. Null when there is no sea to see. */
function _gskFarDir(src) {
  const H = _gskH(); if (!src || (src.h < GSK.far * H && src.kind !== 'telescope')) return null;
  // the way to the nearest seamark in reach (the isles lie its way), else to the nearest stretch of open sea
  let best = null;
  try { for (const t of gardenAffordThings()) { if (t.kind !== 'seamark' || !gardenSeaIslesOf(t).length) continue; const d = Math.hypot(t.x - src.x, t.y - src.y); if (d <= GSK.edge + 6 && (!best || d < best.d)) { const dir = Math.atan2(t.y - src.y, t.x - src.x) * 180 / Math.PI, r = dir * Math.PI / 180; best = { dir, d, x: Math.max(0, Math.min(GARDEN_WORLD.cols, t.x + Math.cos(r) * 3)), y: Math.max(0, Math.min(GARDEN_WORLD.rows + 2, t.y + Math.sin(r) * 3)), buoy: t.id }; } } } catch (e) { best = null; }
  if (!best) for (let a = 0; a < 360; a += 10) {
    const r = a * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r);
    for (let d = 3; d <= GSK.edge; d += 1.5) { const x = src.x + ca * d, y = src.y + sa * d; if (x < 0 || y < 0 || x > GARDEN_WORLD.cols || y > GARDEN_WORLD.rows) break; if (gardenSeaOpenEdge(x, y)) { if (!best || d < best.d) best = { dir: a, d, x, y }; break; } }
  }
  if (!best) return null;
  if (src.kind === 'telescope' && src.front != null && Math.abs(gardenSeaWrap(src.front - best.dir)) > 100) return null;   // (a telescope looks the way it faces)
  const isles = [];
  try {
    for (const t of gardenAffordThings()) {
      const list = gardenSeaIslesOf(t); if (t.kind !== 'seamark' || !list.length) continue;
      const brg = Math.atan2(t.y - src.y, t.x - src.x) * 180 / Math.PI, off = gardenSeaWrap(brg - best.dir);
      if (Math.abs(off) > GSK.cone) continue;
      list.forEach((id, i) => { const I = gardenSeaIsle(id); if (I && I.from !== 'fog') isles.push({ I, off: Math.max(-GSK.cone, Math.min(GSK.cone, off + (i - (list.length - 1) / 2) * 22)) }); });
    }
  } catch (e) { /* no seamarks */ }
  best.isles = isles;
  return best;
}
/** Things you could still find, 15 to 45 cells from (x, y): by kind and by what you have not done, on any layout. */
function _gskTargets(src, m) {
  const out = [], sk = _gskSeasonKey(m), seen = new Set();
  const add = (key, x, y, words) => { if (seen.has(key) || !Number.isFinite(x) || !Number.isFinite(y)) return; seen.add(key); const d = Math.hypot(x - src.x, y - src.y); if (d < GSK.tMin || d > GSK.tMax) return; if (gpGet('sea.tg.' + sk + '.' + key, 0)) return; out.push({ key, x, y, words }); };
  try { if (typeof GRM_ROOMS !== 'undefined' && typeof _grmDoorPt === 'function') for (const R of GRM_ROOMS) { if (_grmG(R, 'f')) continue; const P = _grmDoorPt(R); if (P) add('room-' + R.id, P.x, P.y, 'a way in somewhere you have not found yet'); } } catch (e) { /* no rooms */ }
  try { if (typeof gardenExploreStops === 'function') for (const s of gardenExploreStops(m)) if (!(typeof gardenExploreKnown === 'function' && gardenExploreKnown(s.row.sight, m))) add('trail-' + s.row.id, s.point.x, s.point.y, 'something waiting at the end of a trail'); } catch (e) { /* no trails */ }
  try { for (const t of gardenAffordThings()) { if (t.kind === 'tunnel') add('tunnel-' + t.id, t.x, t.y, 'the mouth of a tunnel'); else if (t.kind === 'falls') add('falls-' + t.id, t.x, t.y, 'the falls, from the top of the world'); else if (t.kind === 'fruit-tree' && m.season === 'spring') add('blossom-' + t.id, t.x, t.y, 'blossom out on the trees'); else if (t.kind === 'lighthouse' && m.tod === 'night') add('light-' + t.id, t.x, t.y, 'the lighthouse, lit'); } } catch (e) { /* none */ }
  out.sort((a, b) => (a.key < b.key ? -1 : 1));
  return out;
}
/** The one this viewpoint shows you this season (the same each time you look, until you have found it). */
function _gskPick(src, m) {
  const list = _gskTargets(src, m); if (!list.length) return null;
  return list[gardenHash('look|' + src.key + '|' + _gskSeasonKey(m)) % list.length];
}
/** The marks on the Garden map: the "?"s you have seen from up high and not yet walked to (this season). */
function _gskMarks() { try { const L = gpGet('sea.tgts', null); return Array.isArray(L) ? L.filter(r => Array.isArray(r) && r.length >= 4 && r[3] === _gskSeasonKey()) : []; } catch (e) { return []; } }
function _gskMarkAdd(t) {
  if (!t || !coHere()) return;
  const sk = _gskSeasonKey(), L = _gskMarks().filter(r => r[0] !== t.key); L.push([t.key, Math.round(t.x * 10) / 10, Math.round(t.y * 10) / 10, sk, String(t.words || '').slice(0, 60)]);
  gardenSeaSet('sea.tgts', L.slice(-8));
}
/** Walk within two cells of a "?" and it is found. */
function _gskFoundCheck() {
  if (!coHere()) return;
  const L = _gskMarks(); if (!L.length) return;
  const sk = _gskSeasonKey();
  for (const r of L) {
    if (Math.hypot(r[1] - _gw.px, r[2] - _gw.py) > GSK.find) continue;
    const key = 'sea.tg.' + sk + '.' + r[0]; if (gpGet(key, 0)) continue;
    const g = _gdG(), lk = 'sea.tg.' + sk + '.' + r[0];
    if (g.led[lk] || g.seen['pl.' + key]) continue;
    g.led[lk] = { d: _gdToday(), k: 'pl', c: GSK.coins, x: GSK.xp, n: 1 }; g.seen['pl.' + key] = _gdToday();
    try { gpSet('sea.tgts', L.filter(q => q[0] !== r[0])); } catch (e) { _gdSave(); }
    try { gardenToast('You found what you saw from up high' + (r[4] ? ': ' + r[4] : '') + '. ' + GSK.coins + ' coins.', { icon: 'binoculars' }); gardenSfx('twinkle'); } catch (e) { /* quiet */ }
    if (typeof gardenTickSoon === 'function') try { gardenTickSoon(); } catch (e) { /* later */ }
    return;
  }
}
/** The "?" marks for the Garden map (svg in map cells). */
function gardenSeaMapMarks() {
  let s = '';
  // (the map is drawn squashed to its panel, about 3 wide to 2 high: the mark is drawn half again as tall so it reads round there)
  for (const r of _gskMarks()) s += `<g class="gsk-mapq" transform="translate(${r[1]} ${r[2]}) scale(1 1.5)"><circle r="2.6" fill="#fff6dc" stroke="#6a4a24" stroke-width=".45"/><text y="1.2" text-anchor="middle" font-size="3.6" font-weight="700" font-family="Georgia, serif" fill="#6a4a24">?</text></g>`;
  return s;
}

/* ---------- looking out ---------- */
coBothOn('view', (k) => { if (!gpGet('sea.view.' + k, 0)) { gardenSeaSet('sea.view.' + k, _gdToday()); gardenSeaSet('sea.views', (Number(gpGet('sea.views', 0)) | 0) + 1); _grGive('sea.view.' + k, { x: GSK.xp }); } });
/** Start looking out from a viewpoint: the first time there, a journal line; then the drift (and the far view, if there is sea to see). */
function gardenSeaLookOut(src) {
  if (!src || _gsk.on || typeof _gw === 'undefined' || !_gw.on) return false;
  let m = null; try { m = gardenHere(); } catch (e) { return false; }
  const far = _gskFarDir(src), tgt = _gskPick(src, m), P = { x: _gw.px, y: _gw.py };
  const L = _gsk.on = { src, far, tgt, P, t0: _gskNow(), phase: 'pull', phaseT: _gskNow(), closing: false, sea: far ? { x: far.x, y: far.y } : null };
  if (!far && !tgt) { L.phase = 'idle'; _gskSay('Out over the vale, as far as you can see. Nothing new from up here this season.'); }
  // the first time at this viewpoint
  if (coHere()) coBoth('view', src.key); if (coHere() && !gpGet('sea.view.' + src.key, 0)) {
    try { gardenSeaSet('sea.view.' + src.key, _gdToday()); gardenSeaSet('sea.views', (Number(gpGet('sea.views', 0)) | 0) + 1); _grGive('sea.view.' + src.key, { x: GSK.xp }); } catch (e) { /* not kept */ }
    try { if (typeof _gseaFirst === 'function') _gseaFirst('lookout'); } catch (e) { /* fine */ }
  }
  if (tgt) _gskMarkAdd(tgt);
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  _gskHud(true);
  return true;
}
function _gskSay(t, ms) { try { gardenMessage(t, { ms: ms || 5200 }); } catch (e) { /* no stage */ } }
/** Each frame while looking out: the phases of the drift, the card, the way back. */
function _gskTick() {
  const L = _gsk.on, now = _gskNow(), t = now - L.phaseT;
  if (L.phase === 'pull' && t > GSK.pull) { if (L.far) { L.phase = 'card'; L.phaseT = now; _gskCardOpen(L); } else if (L.tgt) { L.phase = 'drift'; L.phaseT = now; } else { L.phase = 'idle'; L.phaseT = now; } }
  else if (L.phase === 'drift' && t > GSK.drift) { L.phase = 'hold'; L.phaseT = now; _gskPing(L.tgt); _gskSay(L.far ? 'And on the way back, something over there you have not seen. It is on your map now (M).' : 'Something over there you have not seen. It is on your map now (M).', 6000); }
  else if (L.phase === 'hold' && t > GSK.hold) { L.phase = 'back'; L.phaseT = now; _gskPingOff(); }
  else if (L.phase === 'back' && t > GSK.back) { L.phase = 'idle'; L.phaseT = now; }
  if (now - (L.hudT || 0) > 600) { L.hudT = now; _gskHud(false); }
}
/** The camera's subject while looking out: a box that grows out from you to where the view drifts, and back. */
function _gskBounds() {
  const L = _gsk.on; if (!L || L.phase === 'idle') return null;
  const W = GARDEN_WORLD, now = _gskNow(), t = now - L.phaseT, P = L.P;
  let C = null, pad = 5;
  if (L.phase === 'pull') { const to = L.far ? L.sea : L.tgt; if (!to) return null; const k = _gskEase(t / GSK.pull) * (L.far ? 1 : 0.55); C = { x: P.x + (to.x - P.x) * k, y: P.y + (to.y - P.y) * k }; pad = 4 + 6 * k; }
  else if (L.phase === 'card') { C = L.sea; pad = 10; }
  else if (L.phase === 'drift') { const a = L.far ? L.sea : { x: P.x + (L.tgt.x - P.x) * 0.55, y: P.y + (L.tgt.y - P.y) * 0.55 }, k = _gskEase(t / GSK.drift); C = { x: a.x + (L.tgt.x - a.x) * k, y: a.y + (L.tgt.y - a.y) * k }; pad = 6; }
  else if (L.phase === 'hold') { C = L.tgt; pad = 5; }
  else if (L.phase === 'back') { const k = _gskEase(t / GSK.back), a = L.tgt || L.sea || P; C = { x: a.x + (P.x - a.x) * k, y: a.y + (P.y - a.y) * k }; pad = 5 - 3 * k; }
  if (!C) return null;
  const up = L.src && L.src.floor ? (L.src.h || 0) / W.cellH + 2.4 : 0;   // (up on a floor: your figure is drawn that high, and stays in the frame)
  const B = _gsk.bnd, x0 = Math.min(P.x, C.x) - pad, x1 = Math.max(P.x, C.x) + pad, y0 = Math.min(P.y - up, C.y) - pad * 0.8, y1 = Math.max(P.y, C.y) + pad * 0.8;
  B.x = x0 * W.cellW; B.y = W.sky + y0 * W.cellH; B.width = Math.max(1, (x1 - x0) * W.cellW); B.height = Math.max(1, (y1 - y0) * W.cellH);
  return B;
}
if (window.GardenActivityCamera) GardenActivityCamera.define('lookout', () => { const b = _gsk.on ? _gskBounds() : null; return b ? { id: _gsk.on.src.key, bounds: b } : null; }, 40);
/** A ring and a "?" over what the view stops on, while it holds there. */
function _gskPing(t) {
  _gskPingOff(); if (!t || typeof gardenWorldAdd !== 'function') return;
  const svg = '<g class="gsk-ping" transform="scale(2.2)"><ellipse rx="40" ry="14" fill="none" stroke="#fff6dc" stroke-width="3" opacity=".9"/><ellipse rx="56" ry="20" fill="none" stroke="#fff6dc" stroke-width="1.6" opacity=".5"/><g transform="translate(0 -70)"><circle r="17" fill="#fff6dc" stroke="#6a4a24" stroke-width="2"/><text y="8" text-anchor="middle" font-size="24" font-weight="700" font-family="Georgia, serif" fill="#6a4a24">?</text></g></g>';
  _gsk.ping = gardenWorldAdd({ id: 'gsk-ping', svg, x: t.x, y: t.y, z: 999, lift: 0, still: false, update(dt, S) { S.k = (S.k || 0) + dt; if (S.node) { const o = String(Math.round((0.65 + 0.35 * Math.sin(S.k * 4)) * 100) / 100); if (S._o !== o) { S._o = o; S.node.setAttribute('opacity', o); } } } });
}
function _gskPingOff() { if (_gsk.ping) { try { _gsk.ping.remove(); } catch (e) { /* gone */ } _gsk.ping = null; } }
/** Looking out ends: you moved, or stood down, or closed the garden. */
function _gskEnd(hard) {
  const L = _gsk.on; if (!L) return;
  L.closing = true; _gskCardClose(true); _gskPingOff(); _gsk.on = null; _gskHud(true);
  if (hard && typeof gartActStop === 'function' && typeof _ga !== 'undefined' && _ga.cur && (_ga.cur.id === 'lookout' || _ga.cur.id === 'look')) try { gartActStop(true); } catch (e) { /* fine */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
}
/** See where a friend is looking: the view drifts to it and holds. */
function _gskFollow(x, y, who) {
  const L = _gsk.on; if (!L || !Number.isFinite(x)) return;
  L.tgt = { key: 'friend', x, y, words: '' }; L.phase = 'drift'; L.phaseT = _gskNow(); _gskCardClose(true);
  _gskSay((who || 'Your friend') + ' is looking over there.', 4200);
}

/* ---------- the look-out's corner: wave, see what they see, and the way back ---------- */
function _gskHud(force) {
  const box = typeof _gdgBox === 'function' ? _gdgBox() : null; if (!box) return;
  let el = box.querySelector(':scope > .gsk-hud');
  if (!_gsk.on) { if (el) el.remove(); _gsk.hudSig = ''; return; }
  const btns = [];
  try {
    if (typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) {
      if (!A || A.me || !A.n) continue;
      const up = !!A.hLv, look = _gsk.friends.get(A.w);
      if (up || look) btns.push(['wave:' + A.w, 'Wave to ' + String(A.n).slice(0, 20), 'hand']);
      if (look && Date.now() - look.t < 15000) btns.push(['see:' + A.w, 'See what ' + String(A.n).slice(0, 20) + ' sees', 'binoculars']);   // clock-ok: how long ago they said it
    }
  } catch (e) { /* alone */ }
  if (_gsk.on.far && _gsk.on.phase !== 'card') btns.push(['far', 'The far view', 'waves']);
  btns.push(['done', 'Stop looking', 'x']);
  const sig = btns.map(b => b[0]).join('|') + (_gsk.card ? '|card' : '');
  if (!force && sig === _gsk.hudSig && el) return;
  _gsk.hudSig = sig;
  if (!el) {
    el = document.createElement('div'); el.className = 'gsk-hud'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Looking out');
    el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    el.addEventListener('click', (ev) => { ev.stopPropagation(); const b = ev.target.closest('button[data-a]'); if (b) _gskHudDo(b.dataset.a); });
    box.appendChild(el);
  }
  el.innerHTML = btns.map(b => `<button type="button" class="gsea-b" data-a="${esc(b[0])}">${icon(b[2])}<span>${esc(b[1])}</span></button>`).join('');
  el.hidden = !!_gsk.card;   // (never over the far view: its own Back is the way on)
}
function _gskHudDo(a) {
  if (a === 'done') { _gskEnd(true); return; }
  if (a === 'far') { const L = _gsk.on; if (L && L.far) { L.phase = 'card'; L.phaseT = _gskNow(); _gskCardOpen(L); } return; }
  const m = /^(wave|see):(\d+)$/.exec(a); if (!m) return;
  const w = Number(m[2]), A = typeof _gll !== 'undefined' && _gll.actors.get(w); if (!A) return;
  if (m[1] === 'wave') { try { if (typeof gartEmoteRun === 'function') gartEmoteRun('wave'); } catch (e) { /* fine */ } _gskSay('You wave to ' + (A.n || 'your friend') + '.', 2600); return; }
  const look = _gsk.friends.get(w); if (look) _gskFollow(look.x, look.y, A.n);
}
/* what you are looking at goes on the wire with the look move (a friend looking out too can see it); theirs comes in the same way */
if (typeof _gadBody === 'function') {
  const _gskBody0 = _gadBody;
  _gadBody = function () {   // eslint-disable-line no-func-assign
    const b = _gskBody0(); const L = _gsk.on;
    if (b && L && (b.a === 'look' || b.a === 'lookout') && !(typeof _gsea !== 'undefined' && _gsea.me)) { const t = L.phase === 'card' || L.phase === 'pull' ? (L.sea || L.tgt) : (L.tgt || L.sea); if (t) b.i = 'lk-' + Math.round(t.x * 10) + '-' + Math.round(t.y * 10); }
    return b;
  };
}
if (typeof gartActDoingIn === 'function') {
  const _gskIn0 = gartActDoingIn;
  gartActDoingIn = function (A, ev) {   // eslint-disable-line no-func-assign
    try { const mm = ev && typeof ev.i === 'string' && /^lk-(\d{1,4})-(\d{1,4})$/.exec(ev.i); if (A && mm && (ev.a === 'look' || ev.a === 'lookout' || ev.a === 'act-lookout')) _gsk.friends.set(A.w, { x: Number(mm[1]) / 10, y: Number(mm[2]) / 10, t: Date.now() }); else if (A && ev && ev.a) _gsk.friends.delete(A.w); } catch (e) { /* only a note */ }   // clock-ok: when they said it
    return _gskIn0(A, ev);
  };
}

/* ---------- the far view: the horizon that way, painted ---------- */
function _gskCardClose(quiet) {
  const c = _gsk.card; if (!c) return;
  _gsk.card = null; try { c.el.remove(); } catch (e) { /* gone */ } document.removeEventListener('keydown', c.key, true);
  const L = _gsk.on; if (!quiet && L && L.phase === 'card') { if (L.tgt) { L.phase = 'drift'; L.phaseT = _gskNow(); } else { L.phase = 'back'; L.phaseT = _gskNow(); } }
}
function _gskCardOpen(L) {
  _gskCardClose(true);
  const box = typeof _gdgBox === 'function' ? _gdgBox() : null; if (!box) return;
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  const far = L.far, fog = gardenSeaFogOn(), svg = _gskFarSvg(L.src, far, m, fog);
  // the isles drawn are seen: on the chart, and a line about them the first time
  const fresh = [];
  if (!fog) for (const r of far.isles) { if (gardenSeaIsleMark(r.I.id, GSEA_BIT.seen)) fresh.push(r.I); }
  const named = far.isles.filter(r => gardenSeaIsleBits(r.I.id) & GSEA_BIT.landed).map(r => r.I.name.replace(/^The /, 'the '));
  const point = GARDEN_SEA_POINTS[((Math.round(((far.dir % 360) + 360) % 360 / 45) % 8) + 8) % 8];
  const where = (L.src.floor ? 'From ' + String(L.src.name || 'up here').replace(/^The /, 'the ') : L.src.kind === 'telescope' ? 'Through the telescope' : 'From ' + String(L.src.name || 'here').replace(/^The /, 'the ')) + ', looking ' + point + '.';
  let line = '';
  if (fog) line = 'Fog over the sea. Nothing to see out there, but somewhere a horn is answering.';
  else if (!far.isles.length) line = 'Open sea all the way to the sky. Nothing out there this way.';
  else if (fresh.length) line = (fresh.length === 1 ? 'A shape far out: ' : (fresh.length === 2 ? 'Two' : String(fresh.length)) + ' shapes far out: ') + fresh.map(I => I.far).join(', and ') + '. Bramble will want to know: it is on the sea chart now.';
  else line = named.length ? 'Out there: ' + named.join(' and ') + '.' + (far.isles.length > named.length ? ' And shapes you have not been to yet.' : '') : 'The same shapes far out. A keel, a sail and a fair wind would get you there.';
  const el = document.createElement('div'); el.className = 'gsk-far'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The far view');
  el.innerHTML = `<div class="gsk-far-in"><div class="gsk-far-pic">${svg}</div><div class="gsk-far-txt"><b>${esc(where)}</b><p>${esc(line)}</p></div><div class="gsk-far-go">${typeof gardenSeaChartOpen === 'function' ? `<button type="button" class="btn btn-sm btn-ghost" data-a="chart">${icon('map')}<span>The sea chart</span></button>` : ''}<button type="button" class="btn btn-sm btn-primary" data-a="close">Back</button></div></div>`;
  el.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  el.addEventListener('click', (ev) => { ev.stopPropagation(); const b = ev.target.closest('button[data-a]'); if (!b) return; if (b.dataset.a === 'chart') { _gskCardClose(false); gardenSeaChartOpen(); } else _gskCardClose(false); });
  const key = (ev) => { if (ev.key === 'Escape' || ev.key === 'Enter') { ev.preventDefault(); ev.stopImmediatePropagation(); _gskCardClose(false); } };
  document.addEventListener('keydown', key, true);
  box.appendChild(el); _gsk.card = { el, key };
  if (fresh.length) { try { gardenSfx('twinkle'); } catch (e) { /* quiet */ } if (typeof gardenTickSoon === 'function') try { gardenTickSoon(); } catch (e) { /* later */ } }
  requestAnimationFrame(() => { try { el.classList.add('is-on'); const b = el.querySelector('[data-a="close"]'); if (b) b.focus({ preventScroll: true }); } catch (e) { /* fine */ } });
}
/** The far view's picture (960 by 360): sky, sea and the isles that way, by season, time of day and weather. Built when it opens. */
function _gskFarSvg(src, far, m, fog) {
  const band = m.tod || 'day', season = m.season || 'summer', rain = !!(m.rain && m.rain.now), snow = !!(m.rain && m.rain.snow);
  const key = [src.kind, Math.round(far.dir), band, season, rain ? 1 : 0, snow ? 1 : 0, fog ? 1 : 0, far.isles.map(r => r.I.id + gardenSeaIsleBits(r.I.id)).join(',')].join('|');
  if (_gsk.lastFar === key && _gsk.farSvg) return _gsk.farSvg;
  const R = (typeof gardenRand === 'function' ? gardenRand('far|' + key) : Math.random), N = (v) => Math.round(v * 10) / 10, HZ = 186;
  const P = _gskPalette(band, season, rain || snow, fog);
  let s = `<svg viewBox="0 0 960 360" width="960" height="360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>`
    + `<linearGradient id="gsk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sky[0]}"/><stop offset=".62" stop-color="${P.sky[1]}"/><stop offset="1" stop-color="${P.sky[2]}"/></linearGradient>`
    + `<linearGradient id="gsk-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sea[0]}"/><stop offset=".22" stop-color="${P.sea[1]}"/><stop offset="1" stop-color="${P.sea[2]}"/></linearGradient>`
    + `<radialGradient id="gsk-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${P.sun}" stop-opacity=".95"/><stop offset=".18" stop-color="${P.sun}" stop-opacity=".55"/><stop offset="1" stop-color="${P.sun}" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="gsk-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.haze}" stop-opacity="0"/><stop offset="1" stop-color="${P.haze}" stop-opacity=".75"/></linearGradient>`
    + `<clipPath id="gsk-clip"><rect width="960" height="360" rx="14"/></clipPath></defs><g clip-path="url(#gsk-clip)">`;
  s += `<rect width="960" height="${HZ + 2}" fill="url(#gsk-sky)"/>`;
  // the sun or the moon, where it is in the sky relative to the way you look
  const sunB = band === 'dawn' ? 0 : band === 'dusk' ? 180 : band === 'night' ? 150 : 90, rel = gardenSeaWrap(sunB - far.dir), sx = 480 + rel / 75 * 470, sy = band === 'day' ? 62 : band === 'night' ? 74 : HZ - 26;
  if (band === 'night') {
    for (let i = 0; i < 140; i++) { const x = R() * 960, y = R() * (HZ - 20); s += `<circle cx="${N(x)}" cy="${N(y)}" r="${N(0.5 + R() * 1.1)}" fill="#fff8e8" opacity="${N(0.3 + R() * 0.6)}"/>`; }
    if (!fog && !rain && Math.abs(rel) < 80) s += `<circle cx="${N(sx)}" cy="${N(sy)}" r="90" fill="url(#gsk-sun)" opacity=".55"/><circle cx="${N(sx)}" cy="${N(sy)}" r="15" fill="#f4eed4"/><circle cx="${N(sx - 4)}" cy="${N(sy - 3)}" r="3" fill="#d8d0b0" opacity=".7"/>`;
  } else if (!fog && Math.abs(rel) < 85) s += `<circle cx="${N(sx)}" cy="${N(sy)}" r="${band === 'day' ? 150 : 210}" fill="url(#gsk-sun)" opacity="${rain ? 0.3 : 0.9}"/>` + (rain ? '' : `<circle cx="${N(sx)}" cy="${N(sy)}" r="${band === 'day' ? 17 : 22}" fill="${P.disc}" opacity=".95"/>`);
  // clouds: soft banks in layers, lit on the sun's side
  const clouds = rain || snow ? 9 : season === 'summer' ? 4 : 6;
  for (let i = 0; i < clouds; i++) {
    const cx = R() * 1000 - 20, cy = 24 + R() * (HZ - 70) * (rain ? 0.7 : 1), w = 90 + R() * 160, h = 14 + R() * 18, lit = cx < sx ? 1 : -1;
    let g = ''; for (let k = 0; k < 6; k++) { const ox = (k - 2.5) * w * 0.17 + (R() - 0.5) * 20, oy = (R() - 0.5) * h * 0.6, rx = w * (0.16 + R() * 0.12), ry = h * (0.55 + R() * 0.5); g += `<ellipse cx="${N(cx + ox)}" cy="${N(cy + oy)}" rx="${N(rx)}" ry="${N(ry)}" fill="${P.cloud[0]}"/>`; }
    s += `<g opacity="${N(0.55 + R() * 0.35)}">${g}<ellipse cx="${N(cx + lit * w * 0.12)}" cy="${N(cy - h * 0.35)}" rx="${N(w * 0.32)}" ry="${N(h * 0.32)}" fill="${P.cloud[1]}" opacity=".7"/><ellipse cx="${N(cx)}" cy="${N(cy + h * 0.5)}" rx="${N(w * 0.42)}" ry="${N(h * 0.22)}" fill="${P.cloud[2]}" opacity=".55"/></g>`;
  }
  // the sea: a band of light under the sun, the swell coming in row on row, white caps near
  s += `<rect y="${HZ}" width="960" height="${360 - HZ}" fill="url(#gsk-sea)"/>`;
  if (!fog && Math.abs(rel) < 85) { for (let i = 0; i < 46; i++) { const k = i / 46, y = HZ + 2 + k * k * (360 - HZ), w = (8 + k * 120) * (0.4 + R() * 0.8), x = sx + (R() - 0.5) * (20 + k * 260); s += `<path d="M${N(x - w / 2)} ${N(y)}h${N(w)}" stroke="${P.glint}" stroke-width="${N(0.8 + k * 2.6)}" stroke-linecap="round" opacity="${N((rain ? 0.25 : 0.7) * (1 - k * 0.5))}"/>`; } }
  for (let row = 0; row < 15; row++) {
    const k = row / 14, y = HZ + 4 + k * k * (360 - HZ - 6), amp = 1 + k * 6, len = 26 + k * 90;
    let d = ''; for (let x = -40 - R() * 60; x < 1000; x += len * (0.8 + R() * 0.6)) d += `M${N(x)} ${N(y + (R() - 0.5) * 4 * k)}q${N(len * 0.25)} ${N(-amp)} ${N(len * 0.5)} 0t${N(len * 0.5)} 0`;
    s += `<path d="${d}" fill="none" stroke="${P.swell}" stroke-width="${N(0.6 + k * 1.8)}" opacity="${N(0.25 + k * 0.35)}"/>`;
    if (k > 0.25) for (let i = 0; i < 3 + row; i++) { const x = R() * 960, w = 6 + k * 34; s += `<path d="M${N(x)} ${N(y - 1)}q${N(w / 2)} ${N(-2 - k * 4)} ${N(w)} 0" fill="none" stroke="#ffffff" stroke-width="${N(0.8 + k * 1.6)}" opacity="${N(rain ? 0.55 : 0.4 + k * 0.3)}"/>`; }
  }
  s += `<rect y="${HZ - 10}" width="960" height="20" fill="url(#gsk-haze)" opacity=".6"/>`;
  // the isles on the skyline
  if (!fog) for (const r of far.isles.slice().sort((a, b) => Math.abs(b.off) - Math.abs(a.off))) s += _gskIsleSil(r.I, 480 + r.off / GSK.cone * 360, HZ, P, band, R);
  else s += `<rect width="960" height="360" fill="${P.haze}" opacity=".82"/><g class="gsk-horn"><ellipse cx="${N(480 + (R() - 0.5) * 300)}" cy="${HZ + 10}" rx="60" ry="10" fill="none" stroke="#ffffff" stroke-width="2" opacity=".7"/><ellipse cx="${N(480)}" cy="${HZ + 10}" rx="110" ry="18" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".35"/></g>`;
  // gulls
  if (!fog && band !== 'night') for (let i = 0; i < 4; i++) { const x = 120 + R() * 720, y = 60 + R() * 90, k = 0.6 + R() * 0.8; s += `<path d="M${N(x - 7 * k)} ${N(y)}q${N(3.5 * k)} ${N(-4 * k)} ${N(7 * k)} 0q${N(3.5 * k)} ${N(-4 * k)} ${N(7 * k)} 0" fill="none" stroke="${band === 'dusk' ? '#3a2a3a' : '#f8f6f0'}" stroke-width="${N(1.3 * k)}" stroke-linecap="round" opacity=".85"/>`; }
  // rain, snow
  if (rain && !snow) { let d = ''; for (let i = 0; i < 160; i++) { const x = R() * 980, y = R() * 360; d += `M${N(x)} ${N(y)}l-4 12`; } s += `<path d="${d}" stroke="#e8eef2" stroke-width=".8" opacity=".35"/>`; }
  if (snow) for (let i = 0; i < 140; i++) s += `<circle cx="${N(R() * 960)}" cy="${N(R() * 360)}" r="${N(1 + R() * 1.8)}" fill="#ffffff" opacity="${N(0.5 + R() * 0.5)}"/>`;
  // what you are looking from: the gallery's rail, the tower's battlements, the deck's rail, the toposcope's stone, the telescope's eyepiece
  s += _gskFront(src, P);
  s += '</g></svg>';
  _gsk.lastFar = key; _gsk.farSvg = s;
  return s;
}
/** The sky's and sea's colours for a time of day, season and weather. */
function _gskPalette(band, season, wet, fog) {
  const P = {
    dawn: { sky: ['#5a6a9a', '#d898a0', '#f6d0a4'], sea: ['#c8a8a8', '#6a7a98', '#2e4a6a'], sun: '#fff0c8', disc: '#fff6dc', glint: '#ffe8c0', swell: '#f0d4c4', haze: '#f0c8b0', cloud: ['#e8b0b0', '#fff0dc', '#a87890'] },
    day: { sky: ['#5f98cc', '#a8cce6', '#e2eef2'], sea: ['#bcd4dc', '#4f86a8', '#1e4a6a'], sun: '#fffbe8', disc: '#fffdf2', glint: '#ffffff', swell: '#d8eaf0', haze: '#e8f2f4', cloud: ['#f4f6f6', '#ffffff', '#c8d4dc'] },
    dusk: { sky: ['#2e2e5e', '#c0688a', '#f2a464'], sea: ['#d89878', '#5a4a78', '#1e2446'], sun: '#ffd890', disc: '#ffe8b0', glint: '#ffd8a0', swell: '#e8a888', haze: '#f0a880', cloud: ['#8a5a7a', '#f8c8a0', '#4a3a5a'] },
    night: { sky: ['#070c22', '#16224a', '#2a3a64'], sea: ['#2a3a5e', '#14223e', '#060c1c'], sun: '#dce4ff', disc: '#f4eed4', glint: '#cfd8f0', swell: '#5a6a90', haze: '#2a3658', cloud: ['#2a3456', '#4a5478', '#141c34'] },
  }[band] || null;
  const out = JSON.parse(JSON.stringify(P || {}));
  if (season === 'winter') { out.sky = out.sky.map(c => _gskMix(c, '#c8d4e0', 0.25)); out.sea = out.sea.map(c => _gskMix(c, '#5a6a7a', 0.2)); }
  if (season === 'autumn') out.sky = out.sky.map(c => _gskMix(c, '#e8b878', 0.12));
  if (season === 'spring') out.sea = out.sea.map(c => _gskMix(c, '#5aa0a0', 0.12));
  if (wet) { out.sky = out.sky.map(c => _gskMix(c, '#8a949c', 0.55)); out.sea = out.sea.map(c => _gskMix(c, '#4a5a64', 0.4)); out.cloud = out.cloud.map(c => _gskMix(c, '#7a848c', 0.5)); out.haze = _gskMix(out.haze, '#a8b0b4', 0.5); }
  if (fog) { out.sky = ['#c8ccd0', '#dcdfe0', '#e8eae8']; out.sea = ['#d8dcdc', '#a8b4b8', '#7a8a90']; out.haze = '#e8ebea'; }
  return out;
}
function _gskMix(a, b, t) { const h = (c) => { c = c.replace('#', ''); const n = parseInt(c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }, p = h(a), q = h(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
/** One isle on the skyline: its shape, hazed by the distance; a "?" until you have landed there, its name after. */
function _gskIsleSil(I, x, hz, P, band, R) {
  const N = (v) => Math.round(v * 10) / 10, bits = gardenSeaIsleBits(I.id), landed = (bits & GSEA_BIT.landed) > 0, ink = _gskMix(band === 'night' ? '#141c30' : band === 'dusk' ? '#3a2a40' : '#4a5664', P.haze, band === 'night' ? 0.15 : 0.38), lit = _gskMix(ink, P.sky[2], 0.35);
  let s = `<g class="gsk-isle" transform="translate(${N(x)} ${hz})">`;
  if (I.sil === 'skerry') {
    s += `<path d="M-92 1Q-80 -5 -60 -7Q-40 -12 -18 -9Q4 -13 24 -8Q48 -10 66 -6Q84 -4 94 1Z" fill="${ink}"/><path d="M-60 -7Q-40 -12 -18 -9" stroke="${lit}" stroke-width="1.2" fill="none" opacity=".6"/>`;
    for (const [hx, hy] of [[-30, -11], [-14, -12], [8, -12.5], [38, -10.5]]) s += `<ellipse cx="${hx}" cy="${hy}" rx="3.4" ry="2.6" fill="${ink}"/>`;
    s += `<path d="M-96 2q12 -3 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" stroke="#ffffff" stroke-width="1.4" fill="none" opacity=".55"/>`;
  } else if (I.sil === 'light') {
    const lit2 = (bits & GSEA_BIT.story) > 0 && (band === 'night' || band === 'dusk');
    s += `<path d="M-46 1Q-40 -10 -24 -16Q-8 -24 8 -22Q26 -18 36 -8Q42 -3 48 1Z" fill="${ink}"/><rect x="-6" y="-48" width="13" height="28" fill="${ink}"/><path d="M-9 -48h19l-3 -6h-13z" fill="${ink}"/><rect x="-3" y="-44" width="7" height="7" fill="${lit2 ? '#ffe7a0' : lit}" opacity="${lit2 ? 1 : 0.5}"/>`;
    if (lit2) s += `<circle cx="0.5" cy="-40" r="26" fill="#ffe7a0" opacity=".25"/><path d="M4 -41L150 -60L150 -24Z" fill="#ffe7a0" opacity=".12"/>`;
    s += `<path d="M-50 2q10 -3 20 0t20 0t20 0t20 0t20 0" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".55"/>`;
  } else if (I.sil === 'stack') {
    s += `<path d="M-30 1L-24 -30Q-22 -58 -14 -74Q-4 -80 8 -76Q16 -64 18 -40L22 -14L28 1Z" fill="${ink}"/><path d="M-14 -74Q-4 -80 8 -76Q2 -74 -14 -72Z" fill="${_gskMix(ink, '#6a8a5a', 0.4)}"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${N(-16 + R() * 30)} ${N(-70 + R() * 60)}v${N(4 + R() * 10)}" stroke="#f4f4ee" stroke-width="1" opacity=".5"/>`;
    for (let i = 0; i < 9; i++) { const bx = -50 + R() * 100, by = -100 + R() * 40; s += `<path d="M${N(bx - 2.4)} ${N(by)}q1.2 -1.6 2.4 0q1.2 -1.6 2.4 0" stroke="${ink}" stroke-width=".9" fill="none"/>`; }
    s += `<path d="M-34 2q8 -3 16 0t16 0t16 0t16 0" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".55"/>`;
  } else if (I.sil === 'holm') {
    s += `<path d="M-74 1Q-60 -14 -34 -22Q-6 -30 20 -26Q48 -20 64 -8Q72 -3 78 1Z" fill="${_gskMix(ink, '#5a7a4a', 0.35)}"/><rect x="10" y="-34" width="10" height="8" fill="${ink}"/><path d="M8 -34l7 -5l7 5z" fill="${ink}"/>`;
    if (band !== 'night') s += `<path d="M16 -40q-4 -10 2 -18t0 -18" stroke="${_gskMix(P.sky[2], '#ffffff', 0.4)}" stroke-width="2.2" fill="none" opacity=".6"/>`;
    s += `<path d="M-78 2q10 -3 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" stroke="#ffffff" stroke-width="1.3" fill="none" opacity=".5"/>`;
  }
  const top = I.sil === 'stack' ? -92 : I.sil === 'light' ? -64 : -34;
  if (landed) s += `<text y="${top - 6}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="15" fill="${band === 'night' ? '#e8ecf4' : '#2e2418'}" stroke="${band === 'night' ? '#0a1020' : '#fff8e8'}" stroke-width="3" paint-order="stroke">${esc(I.short)}</text>`;
  else s += `<g transform="translate(0 ${top - 14})"><circle r="11" fill="#fff6dc" opacity=".92"/><text y="5.5" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="16" fill="#6a4a24">?</text></g>`;
  return s + '</g>';
}
/** The near edge of what you are looking from, across the foot of the view. */
function _gskFront(src, P) {
  const k = src.kind;
  if (k === 'telescope') return `<path d="M0 0H960V360H0Z M480 22a300 168 0 1 0 0.1 0Z" fill="#14100c" fill-rule="evenodd"/><ellipse cx="480" cy="190" rx="300" ry="168" fill="none" stroke="#c8963e" stroke-width="10"/><ellipse cx="480" cy="190" rx="306" ry="174" fill="none" stroke="#6a4a1e" stroke-width="4"/><path d="M230 120Q300 60 420 40" stroke="#fff4c8" stroke-width="3" fill="none" opacity=".35"/>`;
  if (k === 'lighthouse') {
    let s = `<rect y="318" width="960" height="42" fill="#1e2a2a"/><path d="M0 318H960" stroke="#5a6a68" stroke-width="2"/><path d="M0 284H960" stroke="#22302e" stroke-width="7"/><path d="M0 281H960" stroke="#7a8a86" stroke-width="1.6" opacity=".8"/>`;
    for (let x = 30; x < 960; x += 120) s += `<rect x="${x}" y="282" width="7" height="40" fill="#22302e"/><rect x="${x + 1}" y="282" width="2" height="40" fill="#7a8a86" opacity=".7"/>`;
    return s + `<path d="M0 302H960" stroke="#22302e" stroke-width="3"/>`;
  }
  if (k === 'tower') { let s = '<path d="M0 360V318H960V360Z" fill="#4a463e"/>'; for (let x = -20; x < 960; x += 150) s += `<path d="M${x} 318V262H${x + 86}V318Z" fill="#5a554a"/><path d="M${x} 262H${x + 86}" stroke="#8a8470" stroke-width="3"/><path d="M${x + 6} 280h70M${x + 6} 300h70" stroke="#3a362e" stroke-width="1.4" opacity=".7"/>`; return s + '<path d="M0 318H960" stroke="#8a8470" stroke-width="2.4"/><path d="M60 330q20 -6 40 0M420 340q30 -8 60 0M760 332q24 -6 48 0" stroke="#6a7a44" stroke-width="5" fill="none" stroke-linecap="round"/>'; }
  if (src.floor) { let s = '<rect y="326" width="960" height="34" fill="#5a3e24"/><path d="M0 326H960" stroke="#a87e50" stroke-width="2"/><path d="M0 292H960" stroke="#6a4a2a" stroke-width="8" stroke-linecap="round"/><path d="M0 289H960" stroke="#c8a070" stroke-width="1.6" opacity=".7"/>'; for (let x = 50; x < 960; x += 140) s += `<rect x="${x}" y="290" width="9" height="38" fill="#6a4a2a"/>`; return s; }
  return '<path d="M0 360V326Q240 312 480 318Q720 312 960 328V360Z" fill="#5a6e3a"/><path d="M300 360V322Q480 304 660 322V360Z" fill="#8a8478"/><ellipse cx="480" cy="320" rx="150" ry="10" fill="#a8a294"/><ellipse cx="480" cy="318" rx="110" ry="6" fill="#c8963e"/><path d="M480 318L560 316" stroke="#6a4a1e" stroke-width="2"/><path d="M40 330l4 -12M48 332l2 -10M900 332l3 -11M910 334l-2 -9" stroke="#7a9a4a" stroke-width="2" stroke-linecap="round"/>';
}

/* the moves end when the garden closes */
if (typeof gardenWorldStop === 'function') {
  const _gskStop0 = gardenWorldStop;
  gardenWorldStop = function (keepOn) { if (!keepOn && _gsk.on) { try { _gskEnd(true); } catch (e) { _gsk.on = null; } } return _gskStop0(keepOn); };   // eslint-disable-line no-func-assign
}
