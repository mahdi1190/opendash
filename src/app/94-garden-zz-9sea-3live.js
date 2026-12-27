/* ============================================================
   OUT ON THE WATER, with friends (FUN-ROADMAP Phase 4): 100% sync on today's relay, no new message kinds.
   A BOAT ON THE WIRE. Each person aboard says it in what they are doing (gl:dg), when it changes and again now and then:
     a  'row' (the alias the relay knows; act-helm, act-trim ... once it is redeployed: GARDEN_SEA.wireNew)
     x, y  their seat on the water (to half a cell); d  her heading (to six degrees)
     i  the boat: her type's letter, her stage, hull, sail, motif and pennant (base 36), '-', her key (her home's, or v<slot> for a
        visitor's own little boat): 'd2a537-dk7f2'
     h  's<seat><trim>', then '-k<presses>' (a trim press counter: the helm's screen judges each press against the same gusts)
   Her helm also says where she is going (gl:go, every 350 ms while she moves: where she will be half a second on, her heading in
   sixteenths, kw 1; once more when she stops). Crew say nothing more: every screen seats them in the helm's boat.
   An older app sees the rowing pose and, from the look's bt, a figure in a boat; an older friend's figure with a boat look is given a
   rowing boat of its own on this screen. Friends are trusted: anyone may climb aboard a boat with a free seat (the first free one; two
   at once, the lower slot keeps it on every screen).
   ============================================================ */
const _gsl = { goAt: 0, goX: null, goY: null, goH: null, moving: false, retellAt: 0, lastSig: '' };
const _GSL_ID = /^([rdc])(\d)([0-9a-z])([0-9a-z])([0-9a-z])([0-9a-z])-([a-z0-9]{2,8})$/;
function _gslB36(n) { return Math.max(0, Math.min(35, Number(n) || 0)).toString(36); }
/** The boat's id on the wire. */
function gardenSeaBoatWireId(B) { const L = B.look || {}; return B.T.letter + Math.max(0, Math.min(9, L.stage | 0)) + _gslB36(L.hull < 0 ? 0 : L.hull) + _gslB36(L.sail) + _gslB36(L.motif) + _gslB36(L.flag) + '-' + String(B.key).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8); }
function _gslParse(i) {
  const m = _GSL_ID.exec(String(i || '')); if (!m) return null;
  const type = GARDEN_BOAT_BY_LETTER[m[1]]; if (!type) return null;
  return { type, key: m[7], look: { stage: +m[2], hull: type === 'rowing' ? -1 : parseInt(m[3], 36), sail: parseInt(m[4], 36), motif: parseInt(m[5], 36), flag: parseInt(m[6], 36), name: '' } };
}
function _gslSeatH(h) { const m = /^s(\d)(\d)(?:-k([0-9a-z]{1,3}))?/.exec(String(h || '')); return m ? { seat: +m[1], trim: +m[2], k: m[3] ? parseInt(m[3], 36) : 0 } : null; }
function _gslAct(B, seat) { const a = typeof _gseaSeatAct === 'function' ? _gseaSeatAct(B, seat) : 'row'; return GARDEN_SEA.wireNew && GARDEN_ACTS[a] && typeof GL_EMOTES !== 'undefined' && GL_EMOTES.includes('act-' + a) ? a : 'row'; }

/* ---------- what you say ---------- */
if (typeof _gadBody === 'function') {
  const _gslBody0 = _gadBody;
  _gadBody = function () {   // eslint-disable-line no-func-assign
    const b = _gslBody0();
    if (b && b.a && !GARDEN_SEA.wireNew && GARDEN_ACTS[b.a] && GARDEN_ACTS[b.a].wire) b.a = GARDEN_ACTS[b.a].wire;   // (a new move goes as its alias until the relay knows it)
    const M = _gsea.me; if (!M || !b) return b;
    const B = M.boat;
    delete b.p; delete b.fx; delete b.fy; delete b.i; delete b.h;
    b.a = _gslAct(B, M.seat); b.x = Math.round(_gw.px * 2) / 2; b.y = Math.round(_gw.py * 2) / 2; b.t = 0;
    let d = Math.round(gardenSeaWrap(B.h) / 6) * 6; if (d < -180) d = -180; if (d > 180) d = 180; b.d = d === -180 ? 180 : d;
    b.i = gardenSeaBoatWireId(B); b.h = 's' + M.seat + (_gseaNow() < (B.trimUntil || 0) ? 1 : 0) + (M.presses ? '-k' + (M.presses % 1296).toString(36) : '');
    return b;
  };
}
if (typeof _gaTell === 'function') {
  const _gslTell0 = _gaTell;
  _gaTell = function (id, x, y) { if (!GARDEN_SEA.wireNew && GARDEN_ACTS[id] && GARDEN_ACTS[id].wire) id = GARDEN_ACTS[id].wire; return _gslTell0(id, x, y); };   // eslint-disable-line no-func-assign
}
/* (aboard, the walk's own "here I am" messages stop: the helm says where she goes, the crew nothing) */
if (typeof gardenLiveWalked === 'function') { const _gslWalked0 = gardenLiveWalked; gardenLiveWalked = function (pt) { if (_gsea.me && !_gsea.sending) return; return _gslWalked0(pt); }; }   // eslint-disable-line no-func-assign
if (typeof _glvWalked === 'function') { const _gslVWalked0 = _glvWalked; _glvWalked = function (pt) { if (_gsea.me && !_gsea.sending) return; return _gslVWalked0(pt); }; }   // eslint-disable-line no-func-assign
if (typeof _gllGoNow === 'function') { const _gslGoNow0 = _gllGoNow; _gllGoNow = function () { if (_gsea.me) return; return _gslGoNow0(); }; }   // eslint-disable-line no-func-assign
/** The helm's go: where she will be half a second on (her seat's point), her heading in sixteenths, kw while she moves. */
function _gslGo(B, now) {
  let live = false; try { live = _gll.role === 'visit' ? typeof _glvLive === 'function' && _glvLive() : typeof _glh !== 'undefined' && _glh.on && typeof _glhAnyone === 'function' && _glhAnyone(); } catch (e) { live = false; }
  if (!live) return;
  const moving = Math.abs(B.v) > 0.05 || Math.abs(B.w) > 4;
  if (moving ? now - _gsl.goAt < 350 : (!_gsl.moving || now - _gsl.goAt < 200)) return;
  const a = B.h * Math.PI / 180, ahead = moving ? 0.5 : 0, M = _gsea.me, p = _gseaSeatPoint(B, M.seat, { x: 0, y: 0 });
  const x = Math.round((p.x + Math.cos(a) * B.v * ahead) * 10) / 10, y = Math.round((p.y + Math.sin(a) * B.v * ahead) * 10) / 10, h = ((Math.round(gardenSeaWrap(_gseaScreenDeg(B.h)) / 22.5) % 16) + 16) % 16;
  const W = GARDEN_WORLD; if (!(x >= 0 && y >= 0 && x < W.cols && y < W.rows)) return;
  const body = { x, y, h }; if (moving) body.kw = 1;
  _gsl.goAt = now; _gsl.moving = moving;
  try {
    const t = Date.now();   // clock-ok: spacing messages
    if (_gll.role === 'visit') { clearTimeout(_glv.goT); _glv.lastGo = _glv.goAt = t; _glv.goX = x; _glv.goY = y; _glv.goH = h; _glvSend('go', body); }
    else { _glh.lastGo = t; _glh.goX = x; _glh.goY = y; _glh.goH = h; _glhSend('all', 'go', body); }
  } catch (e) { /* alone */ }
}

/* ---------- what you hear ---------- */
if (typeof gartActDoingIn === 'function') {
  const _gslIn0 = gartActDoingIn;
  gartActDoingIn = function (A, ev) {   // eslint-disable-line no-func-assign
    if (A && ev && ev.i && ev.h && (typeof glDoingOk !== 'function' || !glDoingOk(ev))) { const P = _gslParse(ev.i), S = _gslSeatH(ev.h); if (P && S && GARDEN_BOATS[P.type]) { A.dg = true; if (ev.gk || ev.gz) { try { _gadGatesIn(ev); } catch (e) { /* the snapshot says it */ } } _gslHear(A, ev, P, S); return; } }
    if (A && A.sea) _gslUnhear(A);   // (they are out of her: whatever they do now, on the bank)
    return _gslIn0(A, ev);
  };
}
/** A friend is in a boat: hers on this screen (made if new), them in their seat. */
function _gslHear(A, ev, P, S) {
  const now = _gseaNow();
  let B = _gsea.boats.get(P.key);
  if (B && B.mine) {   // (they have climbed into your boat)
    B.crew.set(A.w, S.seat); A.sea = { key: B.key, seat: S.seat, t: now }; A.seaNew = true;
    if (A.seaK == null) A.seaK = S.k;   // (their counter as it stands when they come aboard)
    else if (S.k !== A.seaK) { A.seaK = S.k; if (_gseaSeatAct(B, S.seat) === 'trim') { const good = gardenSeaTrimNow(B); if (good) _gseaSay('trimfriend', (A.n || 'Your friend') + ' trimmed her on the gust!', 2200, 1200); } }
    return;
  }
  if (!B) {
    const homes = gardenSeaHomes(), home = Object.values(homes).find(h => h.key === P.key) || _gslVisitorHome(A, P);
    if (!home) return;
    B = _gseaBoatNew(P.type, home, P.look, { key: P.key, mine: false, helm: S.seat === 0 ? A.w : null });
    B.wx = B.x; B.wy = B.y;
    if (Number.isFinite(ev.x)) { const c = _gslCentre(B, S.seat, ev.x, ev.y, Number.isFinite(ev.d) ? ev.d : B.h); B.x = c.x; B.y = c.y; B.h = Number.isFinite(ev.d) ? ev.d : B.h; B.wx = B.x; B.wy = B.y; }
  }
  if (B.moored) { B.moored = false; B.beached = false; B.helm = S.seat === 0 ? A.w : B.helm; }   // (their own boat from the pier's end: out on the water now)
  B.look = Object.assign({}, B.look, P.look, { name: B.look.name || '' });
  B.crew.set(A.w, S.seat); A.sea = { key: B.key, seat: S.seat, t: now }; A.seaNew = true;
  if (S.seat === 0) { B.helm = A.w; B.wireT = now; if (Number.isFinite(ev.d)) B.wh = ev.d; if (Number.isFinite(ev.x) && !B.goAt) { const c = _gslCentre(B, 0, ev.x, ev.y, B.wh != null ? B.wh : B.h); B.wx = c.x; B.wy = c.y; } }
  B.trimUntil = S.trim ? now + 600 : B.trimUntil;
  B.dropAt = 0;
  // (you were in that seat of their boat: the lower slot keeps it, on every screen)
  const M = _gsea.me; if (M && M.boat === B && M.seat === S.seat && A.w < _gseaSlot()) { const free = _gslFreeSeat(B, true); if (free >= 0) M.seat = free; else { _gseaSay('full', 'The boat is full.', 3000, 2000); _gseaStepAshore(); } }
}
/** Where her middle is, from a seat's point and her heading. */
function _gslCentre(B, seat, x, y, h) { const s = B.T.seats[seat] || B.T.seats[0], u = s.at * B.T.L * _gseaH() / GARDEN_WORLD.cellW, a = h * Math.PI / 180; return { x: x - Math.cos(a) * u, y: y - Math.sin(a) * u }; }
/** A friend has left their boat (or gone): off the boat on this screen; the boat goes when nobody is left in her. */
function _gslUnhear(A) {
  const k = A.sea && A.sea.key; A.sea = null; A.seaK = null; A.hZ = null; A.seaDir = null;
  try { const sh = A.root && A.root.querySelector('.gll-shadow'); if (sh) sh.setAttribute('opacity', '1'); const tg = A.root && A.root.querySelector('.gll-name'); if (tg) tg.setAttribute('y', String(Math.round(-64 * GARDEN_ACTOR_SCALE) - 2)); } catch (e) { /* fine */ }   // (their shadow back, their name over their head standing)
  A.key = '';
  const B = k && _gsea.boats.get(k); if (!B) return;
  B.crew.delete(A.w);
  if (!B.mine && B.helm === A.w) {   // the helm stepped ashore: she is home (or left where she lies); anyone still in her steps ashore too
    B.helm = null;
    const M = _gsea.me; if (M && M.boat === B) { _gseaSay('helmgone', (A.n || 'The helm') + ' has stepped ashore.', 3200, 1500); const p = _gseaShorePoint(_gw.px, _gw.py, 3) || (B.home && B.home.ashore); if (p) { _gsea.anim = { kind: 'ashore', t0: _gseaNow(), ms: 520, from: { x: _gw.px, y: _gw.py }, to: p }; } else _gseaToShore(B); }
    B.dropAt = _gseaNow() + 1200;   // (her sprite stays a moment at rest while her home's own picture comes back)
  }
}
/** A visitor's own little boat: tied at the end of the host's pier (the pier's end by kind), her home while they visit. */
function _gslVisitorHome(A, P) {
  if (!/^v\d{1,2}$/.test(P.key)) return null;
  const end = _gslPierEnd(); if (!end) return null;
  const slot = Number(P.key.slice(1)) || 0, side = slot % 2 ? 1 : -1;
  const rest = { x: end.x + side * (end.w / 2 + 0.9), y: end.y - 0.6 - (slot % 3) * 0.2, h: -90 };
  return { type: P.type, key: P.key, t: { id: 'pier-end', x: end.x, y: end.y, kind: 'pier' }, rest, dock: { x: rest.x, y: rest.y + 0.4, h: -90 }, ashore: { x: end.x, y: end.y - 0.45 }, front: 90, visitor: true };
}
function _gslPierEnd() { try { const decks = typeof _gardenPierDecksNow === 'function' ? _gardenPierDecksNow() : [], d = decks[decks.length - 1]; return d ? { x: d.x + d.w / 2, y: d.y + d.h, w: d.w } : null; } catch (e) { return null; } }
/** The first seat nobody is in (the helm's last); -1 when she is full. */
function _gslFreeSeat(B, notHelm) { for (let i = notHelm ? 1 : 0; i < B.T.seats.length; i++) { let taken = false; for (const s of B.crew.values()) if (s === i) taken = true; if (B.mine && i === 0) taken = true; if (!taken) return i; } return -1; }
/* The helm's go: where her middle is going, not a walk. A crew member's figure never walks while seated. */
if (typeof _gllWalkTo === 'function') {
  const _gslWalkTo0 = _gllWalkTo;
  _gllWalkTo = function (A, x, y, then) {   // eslint-disable-line no-func-assign
    if (A && A.sea && !A.me) { const B = _gsea.boats.get(A.sea.key); if (B && !B.mine && B.helm === A.w && Number.isFinite(x)) { const c = _gslCentre(B, A.sea.seat, x, y, B.wh != null ? B.wh : B.h); B.wx = c.x; B.wy = c.y; B.goAt = _gseaNow(); } if (B) return; }
    return _gslWalkTo0(A, x, y, then);
  };
}
if (typeof _gllWalkVia === 'function') {
  const _gslVia0 = _gllWalkVia;
  _gllWalkVia = function (A, turns, x, y) { if (A && A.sea && !A.me && _gsea.boats.get(A.sea.key)) { _gllWalkTo(A, x, y, A.then); return; } return _gslVia0(A, turns, x, y); };   // eslint-disable-line no-func-assign
}
if (typeof _glhWalk === 'function') {   // (the host: a visitor out in a boat goes straight there, over the water, and the others hear it)
  const _gslHostWalk0 = _glhWalk;
  _glhWalk = function (A, ev) {   // eslint-disable-line no-func-assign
    if (A && A.sea && _gsea.boats.get(A.sea.key)) {
      if (!Number.isFinite(ev.x) || !Number.isFinite(ev.y)) return;
      _gllWalkTo(A, ev.x, ev.y);
      if (_gll.actors.size > 1) _glhSend('all', 'go', { w: ev.w, x: ev.x, y: ev.y, ...(Number.isInteger(ev.h) ? { h: ev.h } : {}), ...(ev.kw === 1 ? { kw: 1 } : {}) });
      return;
    }
    return _gslHostWalk0(A, ev);
  };
}
/* Seated in a boat: at their seat (where her middle is on this screen), drawn at its row, no shadow on the water, posed for the seat. */
if (typeof _gllStep === 'function') {
  const _gslStep0 = _gllStep;
  _gllStep = function (A, dt, quiet) {   // eslint-disable-line no-func-assign
    const B = A && A.sea && !A.me ? _gsea.boats.get(A.sea.key) : null;
    if (A && A.sea && !A.me && !B) _gslUnhear(A);   // (their boat has gone from this screen: they are ashore here too)
    if (!B) { const r = _gslStep0(A, dt, quiet); if (A && !A.me && !A.sea && !A.seaNew && A.g && A.g.bt) { try { _gslLegacy(A, dt); } catch (e) { /* their walk */ } } return r; }
    const p = _gseaSeatPoint(B, A.sea.seat, { x: 0, y: 0 });
    A.x = p.x; A.y = p.y; A.tx = null; A.ty = null; A.way = null; A.then = null; A.drift = null; A.moving = false; A.stopAt = 0;
    A.hZ = gardenSeaSeatZ(B, A.sea.seat);
    const sd = _gseaScreenDeg(B.h);
    if (A.seaDir == null || Math.abs(gardenSeaWrap(sd - A.seaDir)) > 11) { A.seaDir = sd; try { const D = _gmvDrawing(sd); if (D.dir !== A.dir || (D.dir === 'e' && D.mirror !== A.face)) { A.dir = D.dir; if (D.dir === 'e') A.face = D.mirror; A.yaw = D.yaw; if (A.gm) A.gm.h = sd; A.key = ''; } } catch (e) { /* as drawn */ } }
    const r = _gslStep0(A, dt, quiet);
    A.moving = false;
    if (!quiet) { try { const sh = A.root && A.root.querySelector('.gll-shadow'); if (sh && sh.getAttribute('opacity') !== '0') sh.setAttribute('opacity', '0'); const tg = A.root && A.root.querySelector('.gll-name'), ty = String(Math.round(-64 * GARDEN_ACTOR_SCALE) + 22); if (tg && tg.getAttribute('y') !== ty) tg.setAttribute('y', ty); const inner = A.inner, body = inner && (inner._nativePlayerCurrent ? inner._nativePlayerCurrent.node : inner.firstChild); if (body) _gseaPoseBody(body, _gseaSeatAct(B, A.sea.seat), B.row || 0, B); } catch (e) { /* as drawn */ } }
    return r;
  };
}
/* (their moves wiped while seated: a held act from an older path does not stand them up in the boat) */
if (typeof gartActRemote === 'function') {
  const _gslRemote0 = gartActRemote;
  gartActRemote = function (A, id, off) { if (A && A.sea && _gsea.boats.get(A.sea.key)) return true; return _gslRemote0(A, id, off); };   // eslint-disable-line no-func-assign
}

/* ---------- each frame: friends' boats glide to where their helm says, the helm's go goes, late arrivals hear it all again ---------- */
function gardenSeaWireFrame(dt) {
  const now = _gseaNow(), M = _gsea.me;
  if (M && M.boat.mine) {
    _gslGo(M.boat, now);
    // (told again every six seconds while aboard: a late arrival or a lost message comes right by itself)
    if (now - _gsl.retellAt > 6000) { _gsl.retellAt = now; try { if (typeof _gad !== 'undefined') _gad.sig = ''; if (typeof gartActDoingPush === 'function') gartActDoingPush(false); } catch (e) { /* alone */ } }
  } else if (M && now - _gsl.retellAt > 6000) { _gsl.retellAt = now; try { if (typeof _gad !== 'undefined') _gad.sig = ''; if (typeof gartActDoingPush === 'function') gartActDoingPush(false); } catch (e) { /* alone */ } }
  for (const B of [..._gsea.boats.values()]) {
    if (B.mine) continue;
    if (B.dropAt && now > B.dropAt) { _gseaBoatDrop(B); continue; }
    if (B.dropAt) continue;
    if (B.legacy != null || B.moored) continue;
    // nobody left of hers here (they went, or the visit ended): she goes
    let any = false; for (const w of B.crew.keys()) { const A = typeof _gll !== 'undefined' && _gll.actors.get(w); if (A && A.sea && A.sea.key === B.key) any = true; else B.crew.delete(w); }
    if (!any && !(M && M.boat === B)) { B.dropAt = now + 600; continue; }
    // glide to where her helm says (the go is half a second ahead), turn to her heading (or the way she goes, between headings)
    const ox = B.x, oy = B.y, k = Math.min(1, dt / 0.42);
    if (B.wx != null) { B.x += (B.wx - B.x) * k; B.y += (B.wy - B.y) * k; }
    const vx = (B.x - ox) / (dt || 0.016), vy = (B.y - oy) / (dt || 0.016), sp = Math.hypot(vx, vy);
    B.v = B.v * 0.8 + sp * 0.2; B.moving = sp > 0.05;
    let th = B.wh != null ? B.wh : B.h;
    if (sp > 0.35 && (B.wh == null || now - (B.wireT || 0) > 2500)) th = Math.atan2(vy, vx) * 180 / Math.PI;
    B.h = gardenSeaWrap(B.h + gardenSeaWrap(th - B.h) * Math.min(1, dt * 4));
    if (B.type === 'dinghy' && B.look.stage >= 2) { const w = gardenSeaWind(), off = Math.abs(gardenSeaWrap(B.h - w.from)); B.sail = true; B.boomSide = gardenSeaWrap(B.h - w.from) >= 0 ? 1 : -1; B.boom += (Math.max(6, Math.min(80, (off - 32) * 0.58)) - B.boom) * Math.min(1, dt * 2.2); }
    if (_gseaMotion() && B.v > 0.08 && B.T.drive === 'oars') B.row = (B.row + dt * (0.45 + B.v * 0.35)) % 1;
  }
  if (M && !M.boat.mine) { const p = _gseaSeatPoint(M.boat, M.seat, _gsea.pt); if (!_gsea.anim) { _gw.px = p.x; _gw.py = p.y; } }
}
/** An older friend's figure with a boat look (gear bt) and no boat on the wire: a rowing boat round them on this screen. */
function _gslLegacy(A, dt) {
  const key = 'l' + A.w; let B = _gsea.boats.get(key);
  if (!B) { const home = { type: 'rowing', key, t: { id: 'legacy', x: A.x, y: A.y }, rest: { x: A.x, y: A.y, h: 0 }, dock: { x: A.x, y: A.y, h: 0 }, ashore: { x: A.x, y: A.y } }; B = _gseaBoatNew('rowing', home, { stage: 1, hull: -1, sail: 0, motif: 1, flag: 0, name: '' }, { key, mine: false, helm: A.w }); B.legacy = A.w; }
  const ox = B.x, oy = B.y, p = { x: A.x, y: A.y }, u = B.T.seats[0].at * B.T.L * _gseaH() / GARDEN_WORLD.cellW;
  const mx = A.lux != null ? A.lux : 0, my = A.luy != null ? A.luy : 0;
  if (A.moving && Math.hypot(mx, my) > 0.1) B.h = gardenSeaWrap(B.h + gardenSeaWrap(Math.atan2(my * GARDEN_WORLD.cellW / GARDEN_WORLD.cellH, mx) * 180 / Math.PI - B.h) * Math.min(1, dt * 3));
  const a = B.h * Math.PI / 180; B.x = p.x - Math.cos(a) * u; B.y = p.y - Math.sin(a) * u;
  const sp = Math.hypot(B.x - ox, B.y - oy) / (dt || 0.016); B.v = B.v * 0.8 + sp * 0.2; B.moving = sp > 0.05;
  if (_gseaMotion() && B.v > 0.08) B.row = (B.row + dt * (0.45 + B.v * 0.35)) % 1;
  A.hZ = gardenSeaSeatZ(B, 0);
  try { const inner = A.inner, body = inner && (inner._nativePlayerCurrent ? inner._nativePlayerCurrent.node : inner.firstChild); if (body) _gseaPoseBody(body, 'row', B.row, B); const sh = A.root && A.root.querySelector('.gll-shadow'); if (sh && sh.getAttribute('opacity') !== '0') sh.setAttribute('opacity', '0'); } catch (e) { /* as drawn */ }
}
/* (an older friend's boat goes when their look no longer has one, or they go) */
if (typeof gardenSeaWireFrame === 'function') {
  const _gslLegacyGone = () => { for (const B of [..._gsea.boats.values()]) if (B.legacy != null) { const A = typeof _gll !== 'undefined' && _gll.actors.get(B.legacy); if (!A || A.sea || !(A.g && A.g.bt)) { _gseaBoatDrop(B); if (A) { A.hZ = null; try { const sh = A.root && A.root.querySelector('.gll-shadow'); if (sh) sh.setAttribute('opacity', '1'); } catch (e) { /* fine */ } } } } };
  const _gslWF0 = gardenSeaWireFrame;
  gardenSeaWireFrame = function (dt) { _gslWF0(dt); _gslLegacyGone(); };   // eslint-disable-line no-func-assign
}

/* ---------- climbing aboard a friend's boat (by the bank, a free seat), and your own boat on a friend's pier ---------- */
/** In you get: the first free seat, a step down into her. */
function gardenSeaClimbAboard(B, seat) {
  if (_gsea.me || _gsea.anim || !B || typeof _gw === 'undefined') return false;
  const i = seat == null ? _gslFreeSeat(B, true) : seat; if (i < 0) { gardenMessage('The boat is full.'); return false; }
  try { if (typeof gartActStop === 'function') gartActStop(true); if (typeof _ga !== 'undefined' && _ga.carry && typeof gartActSetDown === 'function') gartActSetDown(); } catch (e) { /* fine */ }
  if (typeof gardenHeightOutOfWater === 'function') gardenHeightOutOfWater();   // (over the side from the water: you are not swimming any more)
  B.crew.set(_gseaSlot(), i);
  _gsea.me = { boat: B, seat: i, presses: 0 };
  _gw.boat = true; _gw.path = []; _gw.then = null; _gw.spd = 0; _gw.moving = false;
  _gsea.anim = { kind: 'in', t0: _gseaNow(), ms: _gseaMotion() ? 600 : 120, from: { x: _gw.px, y: _gw.py }, seat: _gseaSeatPoint(B, i, { x: 0, y: 0 }) };
  _gsea.anim.seatOf = i;
  try { _gcaUseDirty(); _gdEmit('gear', { kind: 'boat' }); gardenSfx('splash'); } catch (e) { /* fine */ }
  try { _gseaFirst(_gseaSeatAct(B, i)); } catch (e) { /* fine */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  _gseaHud(true);
  const act = _gseaSeatAct(B, i);
  _gseaSay('crew', act === 'trim' ? 'You have the sheet. When a gust darkens the water, press Trim (or E) just as it reaches her.' : 'You are aboard. Sit back and enjoy the water.', 6000, 0);
  return true;
}
/* The boarding move for a seat other than the helm's: the seat it steps into is the one chosen. */
if (typeof _gseaAnimStep === 'function') {
  const _gslAnim0 = _gseaAnimStep;
  _gseaAnimStep = function () {   // eslint-disable-line no-func-assign
    const A = _gsea.anim, M = _gsea.me;
    if (A && A.kind === 'in' && M && !M.boat.mine) { const k = Math.min(1, (_gseaNow() - A.t0) / A.ms), q = k * k * (3 - 2 * k), p = _gseaSeatPoint(M.boat, M.seat, A.seat); _gw.px = A.from.x + (p.x - A.from.x) * q; _gw.py = A.from.y + (p.y - A.from.y) * q; if (k >= 1) _gsea.anim = null; return; }
    return _gslAnim0();
  };
}
if (typeof gartActNearby === 'function') {
  const _gslNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gslNear0();
    if (_gsea.me || typeof _gw === 'undefined' || !_gw.on) return rows;
    try {
      for (const B of _gsea.boats.values()) {
        if (B.mine || B.dropAt || B.legacy != null || B.helm == null || Math.abs(B.v) > 0.4) continue;
        const i = _gslFreeSeat(B, true); if (i < 0) continue;
        const p = _gseaSeatPoint(B, i, { x: 0, y: 0 }), d = Math.hypot(p.x - _gw.px, (p.y - _gw.py) * 1.3); if (d > 2.4) continue;
        const A = typeof _gll !== 'undefined' && _gll.actors.get(B.helm), who = A && A.n ? A.n + '’s' : 'the';
        rows.unshift({ key: 'sea-aboard:' + B.key, act: 'sit', name: 'the boat', x: p.x, y: p.y, stand: null, deg: null, lift: 0, src: 'sea:' + B.key, wet: true, words: 'Climb aboard ' + who + ' boat', run: () => gardenSeaClimbAboard(B, null) });
      }
    } catch (e) { /* none */ }
    return rows;
  };
}

/* ---------- a visitor's own little boat, tied up at the end of the host's pier ---------- */
/** The little boats of the people here who have one, moored at the pier's end (made again every two seconds): on your screen your own
 *  (on a visit) and every friend's whose look your Freeflo knows (their published garden), else none. Nobody's moored boat is taken
 *  but its owner's. */
function _gslMoored() {
  const now = _gseaNow(); if (now - (_gsl.mooredAt || 0) < 2000) return; _gsl.mooredAt = now;
  const want = new Map(), end = _gslPierEnd(); if (!end || typeof _gll === 'undefined') return;
  const visit = typeof gardenVisitOn === 'function' && gardenVisitOn() && typeof _glvLive === 'function' && _glvLive();
  if (visit) { const L = gardenSeaLook(); if (L.stage >= 1) want.set('v' + _gseaSlot(), L); }
  for (const A of _gll.actors.values()) {
    if (!A || A.me || A.w === 0 || A.rm || A.away) continue;   // (the host's own boats are at the host's own slipway)
    let L = null; try { const c = typeof gardenSocialFriendCached === 'function' ? gardenSocialFriendCached(A.f) : null, raw = c && c.garden && c.garden.snap && c.garden.snap.sea, s = typeof gardenSeaSnapClean === 'function' ? gardenSeaSnapClean(raw) : null; if (s && s.b) L = { stage: s.b[0], hull: s.b[1], sail: s.b[2], motif: s.b[3], flag: s.b[4], name: s.n || '' }; } catch (e) { L = null; }
    if (L && L.stage >= 1) want.set('v' + A.w, L);
  }
  for (const [key, L] of want) {
    const B = _gsea.boats.get(key);
    if (B && !B.moored) continue;   // (out on the water: the wire has her)
    if (B) { B.look = Object.assign({}, B.look, L); continue; }
    const home = _gslVisitorHome(null, { key, type: 'dinghy' }); if (!home) continue;
    const M = _gseaBoatNew('dinghy', home, L, { key, mine: false, helm: null }); M.moored = true; M.sail = false;
  }
  for (const B of [..._gsea.boats.values()]) if (B.moored && !B.beached && !want.has(B.key)) _gseaBoatDrop(B);
}
/** Sail your own little boat from the end of a friend's pier (a live visit). */
function gardenSeaBoardOwn() {
  if (_gsea.me || _gsea.anim || typeof _gw === 'undefined') return false;
  const L = gardenSeaLook(); if (L.stage < 1) return false;
  const key = 'v' + _gseaSlot(), home = _gslVisitorHome(null, { key, type: 'dinghy' }); if (!home) return false;
  const old = _gsea.boats.get(key); if (old) _gseaBoatDrop(old);
  const B = _gseaBoatNew('dinghy', home, L, { key, mine: true });
  B.crew.set(_gseaSlot(), 0); B.helm = _gseaSlot(); B.sail = L.stage >= 2;
  _gsea.me = { boat: B, seat: 0 };
  _gw.boat = true; _gw.path = []; _gw.then = null; _gw.spd = 0; _gw.moving = false;
  _gsea.anim = { kind: 'in', t0: _gseaNow(), ms: _gseaMotion() ? 650 : 150, from: { x: _gw.px, y: _gw.py }, seat: _gseaSeatPoint(B, 0, { x: 0, y: 0 }) };
  try { _gcaUseDirty(); _gdEmit('gear', { kind: 'boat' }); gardenSfx('splash'); } catch (e) { /* fine */ }
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  _gseaHud(true);
  return true;
}
if (typeof gardenSeaWireFrame === 'function') {
  const _gslWF1 = gardenSeaWireFrame;
  gardenSeaWireFrame = function (dt) { try { _gslMoored(); } catch (e) { /* none moored */ } _gslWF1(dt); };   // eslint-disable-line no-func-assign
}
/* (the moored ones are not boats anybody is in: the wire's tidy-up leaves them be) */
if (typeof gartActNearby === 'function') {
  const _gslNear1 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gslNear1();
    if (_gsea.me || typeof _gw === 'undefined' || !_gw.on) return rows;
    try { const B = _gsea.boats.get('v' + _gseaSlot()); if (B && B.moored && typeof gardenVisitOn === 'function' && gardenVisitOn()) { const p = B.home.ashore; if (Math.hypot(p.x - _gw.px, (p.y - _gw.py) * 1.3) < 1.9) rows.unshift({ key: 'sea-own:' + B.key, act: 'sit', name: 'your boat', x: p.x, y: p.y, stand: null, deg: null, lift: 0, src: 'sea-own', words: 'Sail your own boat', run: () => gardenSeaBoardOwn() }); } } catch (e) { /* none */ }
    return rows;
  };
}

/* ---------- Race you home! (two boats or more out, each 8 cells or more from the pier's end) ----------
   The starter's h gets the start second (base 36, a few seconds on); every helm whose screen sees it counts 3, 2, 1 with them; whoever
   touches the pier's end first puts the time in their h; every screen puts the finishers in the same order. No new message. */
const GSL_RACE = Object.freeze({ lead: 4000, reach: 1.4, far: 8, give: 60000 });
function _gslNow() { try { return typeof _gdNow === 'function' ? _gdNow() : Date.now(); } catch (e) { return Date.now(); } }   // clock-ok: the race's start, the same on every screen
/** Is a race on offer to you now? */
function gardenSeaRaceButton() {
  const M = _gsea.me, end = _gslPierEnd(); if (!M || !M.boat.mine || !end || _gsea.race) return null;
  const B = M.boat; if (Math.hypot(B.x - end.x, B.y - end.y) < GSL_RACE.far) return null;
  for (const O of _gsea.boats.values()) if (O !== B && !O.mine && !O.moored && !O.dropAt && O.helm != null && O.legacy == null && Math.hypot(O.x - end.x, O.y - end.y) >= GSL_RACE.far) return ['race', 'Race you home!', 'flag'];
  return null;
}
function gardenSeaRaceStart() {
  if (!gardenSeaRaceButton()) return false;
  const start = Math.ceil((_gslNow() + GSL_RACE.lead) / 1000) * 1000;
  _gsea.race = { start, id: Math.floor(start / 1000).toString(36), fin: new Map(), said: -1, done: false, mine: null };
  if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  _gseaHud(true); return true;
}
/** Their h: a race they started or joined, and their finish. */
function _gslRaceHear(A, h) {
  const r = /-r([0-9a-z]{5,8})/.exec(String(h || '')), f = /-f([0-9a-z]{1,4})/.exec(String(h || '')); if (!r) return;
  const start = parseInt(r[1], 36) * 1000; if (!Number.isFinite(start) || Math.abs(start - _gslNow()) > 120000) return;
  const M = _gsea.me;
  if (!_gsea.race && M && M.boat.mine) { _gsea.race = { start, id: r[1], fin: new Map(), said: -1, done: false, mine: null }; _gseaSay('racejoin', (A.n || 'A friend') + ' says: race you home!', 3000, 0); if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ } }
  if (_gsea.race && _gsea.race.id === r[1] && f) _gsea.race.fin.set(A.w, parseInt(f[1], 36));
}
if (typeof _gslHear === 'function') { const _gslHear0 = _gslHear; _gslHear = function (A, ev, P, S) { _gslHear0(A, ev, P, S); try { _gslRaceHear(A, ev.h); } catch (e) { /* no race */ } }; }   // eslint-disable-line no-func-assign
if (typeof _gadBody === 'function') {
  const _gslBody1 = _gadBody;
  _gadBody = function () { const b = _gslBody1(); const R = _gsea.race; if (b && b.h && R && _gsea.me) { const x = b.h + '-r' + R.id + (R.mine != null ? '-f' + Math.min(46655, R.mine).toString(36) : ''); if (x.length <= 64) b.h = x; } return b; };   // eslint-disable-line no-func-assign
}
/** Each frame: 3, 2, 1, go; your finish at the pier's end; when everyone is in (or a minute after the first), the order and the ribbons. */
function _gslRaceFrame() {
  const R = _gsea.race; if (!R) return;
  const now = _gslNow(), M = _gsea.me, left = R.start - now;
  if (left > -500) { const n = Math.ceil(left / 1000); if (n !== R.said && n >= 0 && n <= 3) { R.said = n; try { gardenMessage(n ? String(n) : 'Go!', { ms: 900 }); gardenSfx(n ? 'tick' : 'cheer'); } catch (e) { /* quiet */ } } }
  const end = _gslPierEnd();
  if (M && M.boat.mine && R.mine == null && left <= 0 && end && Math.hypot(M.boat.x - end.x, M.boat.y - end.y) < GSL_RACE.reach) {
    R.mine = Math.max(1, Math.round(-left / 100)); R.fin.set(_gseaSlot(), R.mine);
    if (typeof gartActDoingPush === 'function') try { gartActDoingPush(true); } catch (e) { /* alone */ }
  }
  if (R.done) return;
  const first = R.fin.size ? Math.min(...R.fin.values()) : null, racers = new Set([_gseaSlot()]);
  for (const O of _gsea.boats.values()) if (!O.mine && O.helm != null && !O.moored && O.legacy == null) racers.add(O.helm);
  const allIn = [...racers].every(w => R.fin.has(w));
  if (R.mine != null && (allIn || (first != null && now - R.start - first * 100 > GSL_RACE.give))) {
    R.done = true;
    const order = [...R.fin.entries()].sort((a, b) => a[1] - b[1] || a[0] - b[0]), won = order[0] && order[0][0] === _gseaSlot();
    try { gpSet('sea.raced', (Number(gpGet('sea.raced', 0)) || 0) + 1); if (won) gpSet('sea.raceWon', (Number(gpGet('sea.raceWon', 0)) || 0) + 1); _grGive('sea.race', { 'mat:timber': 1, x: 3 }); } catch (e) { /* the race still happened */ }
    const name = (w) => { if (w === _gseaSlot()) return 'You'; const A = typeof _gll !== 'undefined' && _gll.actors.get(w); return (A && A.n) || 'A friend'; };
    try { gardenMessage((won ? 'First to the quay! ' : 'A good race. ') + order.map((o, i) => (i + 1) + '. ' + name(o[0]) + ' ' + (o[1] / 10).toFixed(1) + ' s').join(', '), { ms: 7000 }); gardenSfx('cheer'); } catch (e) { /* quiet */ }
    setTimeout(() => { if (_gsea.race === R) { _gsea.race = null; _gseaHud(true); } }, 8000);
  }
  if (!M && now - R.start > GSL_RACE.give * 2) _gsea.race = null;   // (ashore long since: it is over)
}
if (typeof gardenSeaWireFrame === 'function') {
  const _gslWF2 = gardenSeaWireFrame;
  gardenSeaWireFrame = function (dt) { _gslWF2(dt); try { _gslRaceFrame(); } catch (e) { _gsea.race = null; } };   // eslint-disable-line no-func-assign
}
