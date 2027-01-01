/* ============================================================
   YOUR OWN HOUSE IS FOR USING, AND FOR TWO. A chair is sat in, a bed lain in, a book read, the window looked out of and something cooked over the
   kitchen fire, by you and by a friend at once: the same rooms' engine for it as in the city (S.use / Q.use, 94-garden-city-2use.js) and the same things
   to do together (94-garden-city-2uses2.js). What can be used comes from the pieces that stand there, by their kind (fk), so a new chair in the
   catalogue needs nothing here.
     _hsPlaces(S)      S.P = { uses, twos }: first and second places, as the plan of a city room has them
     _hsUseRow(S, id)  what the 3D room has to know of whoever is at one: on (the piece), off, high, lie, pose, yaw, tool
   What a piece gave once a day, and its words, are as they were (94-garden-house-2room.js): this is what you do after.
   ============================================================ */
const _HS_POSE = { sit: ['chair'], lie: ['abed'], lie2: ['chair'], read: ['read', 'book'], read2: ['listen'], look: ['gaze'], look2: ['gaze'], warm: ['warm'], warm2: ['bellows'], cook: ['stir', 'spoon'], cook2: ['season'] };
function _hsPlaces(S) {
  const U = [], T = [], F = S.shell || HOUSE_SHELL, put = (L, id, k, x, y, o) => { const q = _grmClamp(x, y); L.push(Object.assign({ id, k, stand: id, x: Math.round(q.x), y: Math.round(q.y) }, o)); };
  for (const p of S.pieces || []) {
    const sh = houseShape(gardenDecor(p.d)); if (!sh || (p.z || 0) > 0 || !/^[A-Za-z0-9_-]{1,24}$/.test(p.u)) continue; const y = p.y + 20;
    if (sh.fk === 'seat') { const wide = sh.w >= 90; put(U, 's1-' + p.u, 'sit', p.x - (wide ? 24 : 0), y, { on: p.u, off: wide ? [-.27, 0] : [0, 0], yaw: 0 }); if (wide) put(U, 's2-' + p.u, 'sit', p.x + 24, y, { on: p.u, off: [.27, 0], yaw: 0 }); }
    if (sh.fk === 'bed') { put(U, 'b1-' + p.u, 'lie', p.x - 20, y, { on: p.u, off: [.04, -.12], high: .42, lie: 1, yaw: Math.PI / 2 }); put(T, 'b2-' + p.u, 'lie2', p.x + 26, y, { of: 'b1-' + p.u, on: p.u, off: [.1, .32], high: .4, yaw: 0 }); }
    if (sh.fk === 'books') { const s = p.x > 620 ? -1 : 1; put(U, 'k1-' + p.u, 'read', p.x, y, { yaw: Math.PI + s * .2 }); put(T, 'k2-' + p.u, 'read2', p.x + s * 58, y + 4, { of: 'k1-' + p.u, yaw: -s * Math.PI / 2 }); }
  }
  const W = F.window, w = (W.x0 + W.x1) / 2; put(U, 'w1', 'look', w - 28, 424, { yaw: Math.PI - .08 }); put(T, 'w2', 'look2', w + 30, 424, { of: 'w1', yaw: Math.PI + .08 });
  if (F.fire && F.hearth) { const x = (F.hearth.x0 + F.hearth.x1) / 2, k = F.slot === 0 ? 'cook' : 'warm'; put(U, 'f1', k, x - 30, 462, { yaw: Math.PI - .25 }); put(T, 'f2', k + '2', x + 32, 462, { of: 'f1', yaw: Math.PI + .3 }); }
  return { uses: U, twos: T, stands: {} };
}
function _hsUseRow(S, id) { const u = id && S && S.P && S.P.uses ? _ctuOf(S, id) : null; if (!u) return null; const D = _HS_POSE[u.k] || ['idle']; return { on: u.on || null, off: u.off || null, high: u.high || 0, lie: u.lie || 0, pose: D[0], yaw: u.yaw, tool: D[1] || '' }; }
/** Take one of these places: the first that is free; quiet: with no words when there is none. */
function _hsTake(R, S, ids) {
  const M = _grm.me, sat = S.p3 && S.p3.seat && S.p3.seat.p ? S.p3.seat.p.u : '', u = ids.map(i => _ctuOf(S, i)).find(q => q && _ctuFree(R, S, q) && !(sat && q.on === sat)); if (!M || !u) { if (M) _grmSay('There is somebody in it.'); return false; }
  if (S.use) _ctuEnd(R, S, true); S.use = u.id; S.useAt = performance.now(); S.back0 = { x: M.x, y: M.y }; M.tx = M.ty = null; M.go = null; M.moving = M.keyed = false; M.em = null; _grm.keys.clear(); M.x = u.x; M.y = u.y; _grmSend(M.x, M.y); return true;
}
/** With whom a thing would be shared, if you took it now: the words for it, or ''. */
function _hsWith(S, first) { const t = S.P && S.P.twos.find(q => q.of === first), u = t && _ctuOf(S, first), W = u && _twAtFirst(S, u); return W ? _CTU[t.k].does + ', with ' + _twName(W) : ''; }
const _hsFirst = (S, n) => { if (!n || !S.P) return ''; if (n.shell) return n.shell === 'window' ? 'w1' : n.shell === 'fire' ? 'f1' : ''; const u = n.p && n.p.u, q = u && S.P.uses.find(o => o.id === 's1-' + u || o.id === 'b1-' + u || o.id === 'k1-' + u); return q ? q.id : ''; };
/** You stand at the free half of what a friend is at: that first, whatever else lies within reach (the chest at the foot of the bed). */
function _hsBeside(S) {
  const M = _grm.me; if (!M || !S.P || S.move || S.carry) return null; for (const t of S.P.twos) { if (Math.hypot(M.x - t.x, (M.y - t.y) * 1.2) > 60 || !_ctuFree(_grm.R, S, t)) continue; const words = _hsWith(S, t.of), p = t.on && S.pieces.find(q => q.u === t.on); if (!words) continue; if (p) return { p, words, x: p.x, y: p.y - 90 }; if (!t.on && /^[wf]/.test(t.of)) return { shell: t.of[0] === 'w' ? 'window' : 'fire', words, x: t.x, y: t.y - 130 }; } return null;
}
/* eslint-disable no-func-assign */
Promise.resolve().then(function houseForTwo() {
  if (typeof HOUSE_PLAY === 'undefined' || typeof _twPress !== 'function') return; const P0 = HOUSE_PLAY, begin0 = P0.begin, key0 = P0.key, esc0 = P0.esc, tap0 = P0.tap, frame0 = P0.frame;
  { const f = _hsRoomRefresh; _hsRoomRefresh = function (R, S, first) { const r = f(R, S, first); S.P = _hsPlaces(S); if (S.use && !_ctuOf(S, S.use)) _ctuEnd(R, S); return r; }; }
  P0.begin = function (R, S) { S.use = ''; S.folk = []; S.P = { uses: [], twos: [], stands: {} }; begin0.call(this, R, S); const leave0 = S.leave; S.leave = () => { _ctuEnd(R, S, true); _tw.T = null; if (_tw.el) { _tw.el.remove(); _tw.el = null; _tw.sig = ''; } if (leave0) leave0(); }; };
  P0.lock = function (R, S) { if (!S.use) return false; const K = _grm.keys; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].some(k => K.has(k)) && performance.now() - S.useAt > 250) { _ctuEnd(R, S); return false; } return true; };
  P0.key = function (R, S, k) { if (S.use) { if (_twPress(k)) return true; if (k === 'e' || k === 'Enter' || k === ' ') { _ctuEnd(R, S); return true; } return false; } return key0.call(this, R, S, k); };
  P0.esc = function (R, S) { if (S.use) { _ctuEnd(R, S); return true; } return esc0.call(this, R, S); };
  P0.tap = function (R, S, p) { if (S.use) _ctuEnd(R, S); return tap0.call(this, R, S, p); };
  P0.frame = function (R, S, dt) {
    frame0.call(this, R, S, dt); if (S.use && (S.move || S.carry)) _ctuEnd(R, S);
    if (S.use) { const u = _ctuOf(S, S.use), me = _ctuSlot(); for (const Q of _grm.m.values()) if (!Q.off && Q.use === S.use && Q.w < me) { _ctuEnd(R, S); _grmSay('You were both going to sit there. They were quicker.'); break; } void u; }
    try { _twHud(R, S); } catch (e) { if (!_tw.bad) { _tw.bad = 1; console.error('[two]', e); } }
  };
  { const f = _hsNearest; _hsNearest = function (S) { if (S.use) { const M = _grm.me, u = _ctuOf(S, S.use), w = u && _CTU[u.k]; return M && w ? { up: 1, words: w.up, x: M.x, y: M.y - 110 } : null; } const b = _hsBeside(S); if (b) return b; const n = f(S), w = n && _hsWith(S, _hsFirst(S, n)); if (w) n.words = w; return n; }; }
  { const f = _hsUse; _hsUse = function (R, S, p) { const id = _hsFirst(S, { p }); if (!id) return f(R, S, p); const two = id.replace(/^(.)1/, '$12'), u = _ctuOf(S, id), held = !_ctuFree(R, S, u); if (!held) { if (u.k !== 'lie' || !coLinked()) f(R, S, p); else if (!gpVisiting() && _hsGive('house.nap', { 'mat:timber': 1 })) _grmSay('You lie down, and something is under the pillow: a good piece of timber.', 6000); } return _hsTake(R, S, [id, two]); }; }
  { const f = _hsShellUse; _hsShellUse = function (R, S, what) { const id = what === 'window' ? 'w1' : what === 'fire' ? 'f1' : '', u = id && _ctuOf(S, id); if (!u) return f(R, S, what); if (_ctuFree(R, S, u)) f(R, S, what); return _hsTake(R, S, [id, id[0] + '2']); }; }
});
