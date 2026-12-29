/* ============================================================
   CLICK WHAT YOU WANT, INDOORS. The same as outside (94-garden-zz-7touch.js), in a room: what the pointer is on has the line and the label, a click walks you over and does it,
   and the bare floor does nothing. A room is small, so all of it is within reach.
     gardenRoomLook(cx, cy, p)   what is under the pointer: { key, words, door, th (what the line goes round), go() }, or null
     gardenRoomNear()            the nearest thing to where you stand, for Enter: { words, id, x, y, p }
     gardenRoomTouch()           every frame a room is drawn (94-garden-native-rooms.js): the line and the label
   A room that knows its own things (your house, the museum) says so itself: GRM_PLAY[x].thingAt(R, S, p).
   ============================================================ */
const _gti = { hot: null, seen: -1, looked: 0, key: false };
function _gtiArrange() { const S = _grm.on && _grm.S; return !!(S && (S.move || S.carry || S.stringing) || _grm.carry); }
const _gtiV = () => (window.GardenVale3D && GardenVale3D.inside() && window.Vale3D && window.Vale3D.light ? window.Vale3D : null);
function gardenRoomLook(cx, cy, at) {
  const N = window.GardenNativeRooms, s = N && N.current(); if (!s) return null; const p = at || N.point(cx, cy); if (!p) return null; const V3 = _gtiV() && window.Vale3D.inside;
  if (s.music) { const D = EE.door; return p.x >= D.x0 - 6 && p.x <= D.x1 + 6 && p.y >= D.y0 - 34 && p.y <= D.y1 + 6 ? { key: 'door', door: 1, words: 'Go out', go: () => _eeWalkTo(D.x, D.y, true) } : null; }
  if (!_grm.on || _gtiArrange()) return null; const R = _grm.R, S = _grm.S, P = GRM_PLAY[R.play], F = R.floor || GRM.floor, D = GRM.door, solid = 'id' in p, line = (id) => p.thing || V3 && V3.thingAt && V3.thingAt(id) || null;
  if (P.thingAt && !(solid && p.id == null)) { const t = P.thingAt(R, S, p); if (t) return { key: t.key, door: t.door, words: t.words, th: t.piece != null && V3 ? V3.thing(t.piece) : line(t.spot || t.key), go: () => { if (S.pieces) _hsWalkTo(S, t.stand, t.run); else _grmWalk(t.stand.x, t.stand.y, t.run); } }; }
  else {
    const hit = p.id != null && p.id !== 'door' ? _grmAllSpots(R, S).find(q => String(q.id) === String(p.id) && !q.still) : null, q = hit || (solid ? null : (h => h && h.kind === 'room-spot' ? h.spot : null)(N.pick(p.x, p.y)));   // (a room in 3D says which thing it is itself; a drawn one goes by where things stand)
    if (q) return { key: 's:' + q.id, first: 1, words: q.tip || R.tip || 'Have a look', th: line(q.id), go: () => { if (q.now) _grmAct(q.id); else _grmWalk(q.x, Math.max(q.y + 26, F.y0 + 8), () => _grmAct(q.id)); } };
  }
  if (p.id === 'door' || !solid && p.x >= D.x0 - 6 && p.x <= D.x1 + 6 && p.y >= D.y0 - 20 && p.y <= D.y1 + 6) return P.thingAt ? null : { key: 'door', door: 1, words: 'Go out', th: line('door'), go: () => _grmWalk(D.x, D.y, () => N.leave()) };
  if (R.play === 'net') { let b = null, bd = 56; for (const q of S.bugs || []) { const d = Math.hypot(q.x - p.x, q.y - (q.lift || 0) - p.y); if (d < bd) { bd = d; b = q; } } if (b) return { key: 'bug:' + b.key, words: 'Net the ' + String(b.def && b.def.name || 'bug').toLowerCase(), go: () => _grbChase(b) }; }
  if (N.pick(p.x, p.y).kind === 'water') return { key: 'water', words: 'Cast here', go: () => N.cast(p.x, p.y) };
  return null;
}
function gardenRoomNear() {
  const s = GardenNativeRooms.current(); if (!s || !_grm.on && !s.music) return null; if (s.music) return Math.hypot(_ee.me.x - EE.door.x, _ee.me.y - EE.door.y) < 70 ? { id: 'door', words: 'Go out', x: EE.door.x, y: EE.door.y - 60 } : null;
  const R = _grm.R, S = _grm.S, M = _grm.me; if (!M) return null;
  if (S.pieces) return S.move || S.carry ? null : _hsNearest(S);
  if (R.play === 'museum' || String(R.id).startsWith('mu-')) { const b = _p1muNearest(R, S); return b ? { id: b.kind === 'slot' ? 'slot-' + b.slot.key : b.id || b.kind, x: b.x, y: b.y, words: b.words || b.tip || b.label || 'Look closer' } : null; }
  if (Math.hypot(M.x - GRM.door.x, M.y - GRM.door.y) < 70 && !(R.city && (S.use || _ctuByDoor(R, S)))) return { id: 'door', x: 66, y: 540, words: 'Go out' };
  let n = null, bd = 130; for (const q of _grmAllSpots(R, S)) { if (q.still || q.at && !gardenSameFloor(q.at)) continue; const d = Math.hypot(M.x - q.x, Math.max(0, M.y - q.y)) - (q.lead || 0); if (d < bd) { bd = d; n = { id: q.id, x: q.x, y: q.y, words: q.tip || R.tip }; } } return n;
}
function gardenRoomTouch() {
  const s = GardenNativeRooms.current(), V = _gtiV(), IN = V && V.inside, now = performance.now(), arrange = _gtiArrange(), busy = !s || _gwFishBusy() || _gtoMode() || s.ask && s.ask.childElementCount || typeof _vnh !== 'undefined' && _vnh.pick || typeof _wd !== 'undefined' && _wd.talk;
  if (busy || !_gto.on || arrange) _gti.hot = null; else if (now - _gti.looked > 60 && _gti.seen !== _gto.moved || now - _gti.looked > 260) { _gti.looked = now; _gti.seen = _gto.moved; try { _gti.hot = gardenRoomLook(_gto.x, _gto.y); } catch (e) { if (!_gti.bad) { _gti.bad = 1; console.error('[garden touch] indoors', e); } } }
  if (_gti.seenKey !== _gto.moved) { _gti.seenKey = _gto.moved; _gti.key = false; }
  const h = _gti.hot; if (V) V.light(h && h.th || null, null); { const c = h ? h.door ? 'door' : 'hand' : ''; if (_gti.cur !== c) { _gti.cur = c; if (!arrange) gameCursor(_gw.box, c); } }
  if (h) { _gtoLabel(h.words); return; } const n = busy || !arrange && !_gti.key ? null : gardenRoomNear();   // (the nearest one is named while you use the keys, or arrange your things)
  _gtoLabel(n && n.words && IN ? n.words : '', n && IN ? n.id != null && IN.sp ? IN.overSpecial(n.id, n.x, n.y) : IN.over(n.x, n.y, n.p && n.p.u) : null);
}
/** Out of the room: nothing of it stays lit. */
function gardenRoomTouchOff() { _gti.hot = null; _gti.key = false; if (_gti.cur) { _gti.cur = ''; gameCursor(_gw.box, ''); } if (_gto.tip) _gto.tip.hidden = true; const V = window.Vale3D; if (V && V.light) V.light(null, null); }
if (typeof window !== 'undefined') window.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === 'Tab' || ev.gardenUse) && typeof _grm !== 'undefined' && (_grm.on || _ee.on)) _gti.key = true; }, true);
