/* ============================================================
   THE WINTER DROP, on the ice (C:/tmp/r3/plans/winter-drop.md 5.3). Whatever still water froze (94-garden-zz-2season.js gardenStillWaters,
   by the layout's own rows, never a name) is ice; a body of at least GARDEN_WINTER.stillMin cells bears you, and in skates you skate on it.
     gardenIceBodies()            the frozen bodies: [{ i, id, name, n (cells), bears, x0, y0, x1, y1 }], index = the still water's
     gardenIceTerrainAt(x, y)     frozen ground (the terrain type 'ice', 94-garden-zz-7act-0scan.js)
     gardenIceBears(x, y)         ice that bears a skater
     gardenGroundFeel(px, py)     the walker's feel there (94-garden-native-world.js): { acc, brake, top } on ice in skates, else null
     gardenSkateSpace(ev)         Space on the ice: a spin (94-garden-world-0walk.js asks first)
     gardenIceLinesAll()          every blade line to draw on the ice on screen now (the native winter layer replays them)
     gardenIceLinesGen()          changes when those must be drawn again
   Skates come by post from Bramble (94-garden-wonder-2post.js 'skates'); a visitor skates in a friend's vale on Bramble's spare pair.
   Everyone on bearing ice skates on every screen: their figure from where they are (the walk messages already say), so nothing new is sent
   but a spin (act-spin). Lines are kept in the garden whose ice they are on (state.garden.wi.sk: the host keeps its visitors' lines too),
   the newest GW_SKATE.strokes; a new snowfall wipes the ice clean, and so does the thaw.
   ============================================================ */
const GW_FEEL = Object.freeze({ acc: GW_SKATE.acc, brake: GW_SKATE.brake, top: GW_SKATE.top });
const GW_FEEL_SPIN = Object.freeze({ acc: 1, brake: 1, top: 0 });   // (spinning on the spot: the keys wait for it to end)
const _gwi = { sz: -1, st: null, cells: null, list: [], skates: false, skT: 0, iceOn: false, live: new Map(), mine: [], gen: 0, sig: '', epoch: 0, wiped: '', said: 0, gmA: new WeakMap(), lastCount: -1, ext: 0, later: [], dirty: false, hostSk: true, decoded: null, decKey: '', saidFig: 0 };
/* ---------- the ice ---------- */
function _gwiBuild() {
  const sz = typeof _GD_ICE !== 'undefined' ? _GD_ICE.size : 0, st = typeof _gtgStill !== 'undefined' ? _gtgStill : null;
  if (_gwi.cells && sz === _gwi.sz && st === _gwi.st) return;
  const W = GARDEN_WORLD, cells = new Uint8Array(W.cols * W.rows), list = [];
  const S = sz && typeof gardenStillWaters === 'function' ? gardenStillWaters() : [];
  S.forEach((w, i) => {
    let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    if (i < 15) for (const [x, y] of w.ice) { if (!_GD_ICE.has(x + ',' + y)) continue; cells[y * W.cols + x] = i + 1; n++; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    list.push(Object.freeze({ i, id: w.id, name: w.name || '', n, bears: n >= GARDEN_WINTER.stillMin, x0: n ? x0 : 0, y0: n ? y0 : 0, x1: n ? x1 + 1 : 0, y1: n ? y1 + 1 : 0 }));
  });
  _gwi.cells = cells; _gwi.list = list; _gwi.sz = sz; _gwi.st = st;
}
function gardenIceBodies() { _gwiBuild(); return _gwi.list; }
function gardenIceBodyAt(x, y) {
  _gwiBuild(); const W = GARDEN_WORLD, cx = Math.floor(x), cy = Math.floor(y);
  if (!(cx >= 0 && cy >= 0 && cx < W.cols && cy < W.rows)) return -1;
  return _gwi.cells[cy * W.cols + cx] - 1;
}
function gardenIceTerrainAt(x, y) { return gardenIceBodyAt(x, y) >= 0; }
function gardenIceBears(x, y) { const b = gardenIceBodyAt(x, y); return b >= 0 && !!_gwi.list[b] && _gwi.list[b].bears; }
/* ---------- skates ---------- */
function gardenHasSkates() {
  const t = typeof performance !== 'undefined' ? performance.now() : 0;
  if (t - _gwi.skT > 1000) { _gwi.skT = t; try { _gwi.skates = gardenHas('gear:skates') > 0; } catch (e) { _gwi.skates = false; } }
  return _gwi.skates;
}
/** You may skate here: your own skates, or (in a friend's vale) Bramble's spare pair. */
function _gwiCan() { return (typeof gpVisiting === 'function' && gpVisiting()) || gardenHasSkates(); }
/** Skating now: on ice that bears you, in skates, on your own feet (not in a boat, not up on something). */
function _gwiSkateNow() {
  if (typeof _gw === 'undefined' || !_gw.on || _gw.boat || !_gwi.iceOn) return false;
  if (typeof _gwFishBusy === 'function' && _gw.fishing && _gw.fishing.state && _gw.fishing.state !== 'idle') return false;
  return gardenIceBears(_gw.px, _gw.py) && _gwiCan();
}
/** A friend's figure on your screen skates where it stands on bearing ice. In their own vale the host skates only in their own skates (wi.k). */
function _gwiActorSkates(st, o) {
  if (!_gwi.iceOn || !o || !gardenIceBears(o.px, o.py)) return false;
  const A = _gwi.gmA.get(st);
  if (A && A.w === 0 && typeof _gll !== 'undefined' && _gll.role === 'visit') return _gwi.hostSk;   // (their own skates, from their snapshot: read once a second in _gwiTick)
  return true;
}
function gardenGroundFeel(px, py) {
  if (!_gwi.iceOn || !gardenIceBears(px, py) || !_gwiCan()) return null;
  if (typeof _ga !== 'undefined' && _ga.cur && _ga.cur.doing && _ga.cur.id === 'spin') return GW_FEEL_SPIN;
  return GW_FEEL;
}
/* On skates the x1.3 slide of walking on ice (94-garden-zz-2season.js) gives way to the skate's own top speed (gardenGroundFeel). */
if (typeof gardenLandWalkK === 'function') { const _gwiK1 = gardenLandWalkK; gardenLandWalkK = function () { return _gwiSkateNow() && typeof _gtgWalkK0 === 'function' ? _gtgWalkK0() : _gwiK1(); }; }   // eslint-disable-line no-func-assign
/* On skates you carve round: the turn is half as quick and a reversal is a wide arc, never the walk's pivot on the spot. */
if (typeof gartMoveSteer === 'function') {
  const _gwiSteer0 = gartMoveSteer;
  gartMoveSteer = function (ux, uy, dt) {   // eslint-disable-line no-func-assign
    if (!_gwiSkateNow() || !_gmvMotion()) return _gwiSteer0(ux, uy, dt);
    const now = performance.now(), want = Math.atan2(uy, ux); _gmv.keyAt = now;
    if (_gmv.steer == null || _gmv.steerT < now - 250) { _gmv.steer = want; _gmv.steerT = now; _gmv.keyH = _gmvKeyHeading(ux, uy); return [ux, uy]; }
    _gmv.steerT = now;
    let d = want - _gmv.steer; d = Math.atan2(Math.sin(d), Math.cos(d));
    const step = 13 * GW_SKATE.turn * dt; _gmv.steer += Math.abs(d) <= step ? d : Math.sign(d) * step;
    _gmv.keyH = _gmvKeyHeading(Math.cos(_gmv.steer), Math.sin(_gmv.steer));
    return [Math.cos(_gmv.steer), Math.sin(_gmv.steer)];
  };
}
/* ---------- the skater's figure: blades on the feet, a push to the side and a long glide ---------- */
function _gwiBlades(body, on) {
  if (!body) return;
  if (!on) { const B = body._gwiBl; if (B) { for (const g of B) { try { if (g.parentNode) g.parentNode.removeChild(g); if (g.destroy) g.destroy(); } catch (e) { /* gone */ } } body._gwiBl = null; } return; }
  if (body._gwiBl) return;
  const L = typeof _gmvLimbs === 'function' ? _gmvLimbs(body) : null; if (!L || !L.legA || !L.legB) return;
  const out = [], mk = () => (typeof gardenSceneElement === 'function' && L.native ? gardenSceneElement('g') : document.createElementNS('http://www.w3.org/2000/svg', 'g'));
  for (const [leg, knee] of [[L.legA, L.kneeA], [L.legB, L.kneeB]]) {
    const host = (knee && knee.el) || leg.el; if (!host) continue;
    const x = L.side ? (knee ? knee.ox : leg.ox) + 1.2 : leg.ox, hw = L.side ? 6.4 : 2.8, toe = L.side ? 1.8 : 0.5, g = mk(); g.setAttribute('class', 'gwi-blade');
    // a black boot-plate under the sole, the bright steel blade under it with its toe curled up (side on); end on, the blade seen end first
    g.innerHTML = `<path d="M${(x - hw * 0.78).toFixed(1)} -0.4h${(hw * 1.56).toFixed(1)}" stroke="#34383e" stroke-width="1.6" stroke-linecap="round"/><path d="M${(x - hw * 0.5).toFixed(1)} 0.2v0.9M${(x + hw * 0.5).toFixed(1)} 0.2v0.9" stroke="#5a6068" stroke-width="0.8"/><path d="M${(x - hw).toFixed(1)} 1.3h${(hw * 1.9).toFixed(1)}q${toe} 0 ${toe} -1.5" stroke="#e8f0f6" stroke-width="1.05" fill="none" stroke-linecap="round"/>`;
    host.appendChild(g); out.push(g);
  }
  body._gwiBl = out;
}
function _gwiSkatePose(st, body, S, o) {
  const L = _gmvLimbs(body); if (!L.legA || !L.legB) return null;
  const Wd = GARDEN_WORLD, nat = L.native;
  const ddx = st.lpx == null ? 0 : (o.px - st.lpx) * Wd.cellW, ddy = st.lpy == null ? 0 : (o.py - st.lpy) * Wd.cellH; st.lpx = o.px; st.lpy = o.py;
  const v = o.moving ? Math.max(0, o.v || 0) : 0, k = Math.min(1, v / 140);
  // a stroke every 64 px of ice, one leg then the other: it pushes out (70% of the stroke) and comes back in to glide beside the other
  st.skP = ((st.skP || 0) + Math.min(40, Math.hypot(ddx, ddy)) / 64 * (0.35 + 0.65 * k)) % 2;
  const left = st.skP < 1, p = st.skP % 1, push = (p < 0.7 ? Math.sin(Math.PI * p / 0.7) : 0) * k;
  const yaw = Number.isFinite(o.yaw) ? o.yaw : L.side ? 90 : o.dir === 'n' ? 180 : 0, yr = yaw * Math.PI / 180, sy = Math.abs(Math.sin(yr)), cy = Math.abs(Math.cos(yr));
  const out = 26 * push * cy, back = 34 * push * sy, lift = 0.07 * push;
  _gmvSet(L.legA, left ? out + back : 2 * cy, left ? 1 - lift : 0.97, 0, nat);
  _gmvSet(L.legB, left ? -2 * cy : -out + back, left ? 0.97 : 1 - lift, 0, nat);
  _gmvSet(L.kneeA, left ? -6 * sy * push : 8 * sy * k, null, 0, nat); _gmvSet(L.kneeB, left ? 8 * sy * k : -6 * sy * push, null, 0, nat);
  // the arms out for balance, swaying a little with the strokes; the body leans into it side on (12 degrees at speed), over the gliding leg end on
  const sway = Math.sin(st.skP * Math.PI) * 6 * k;
  _gmvSet(L.armA, 50 * cy - 34 * sy + sway, 0.96, 0, nat); _gmvSet(L.armB, -50 * cy + 26 * sy + sway, 0.96, 0, nat);
  _gmvSet(L.up, 12 * sy * k + (left ? -2.5 : 2.5) * cy * k, 1 - 0.05 * cy * k, 0, nat);
  _gmvSet(L.root, (left ? -1.5 : 1.5) * cy * k, null, 1.2 * k, nat);
  return L;
}
if (typeof _gmvStride === 'function') {
  const _gwiStride0 = _gmvStride;
  _gmvStride = function (st, body, S, o) {   // eslint-disable-line no-func-assign
    const on = st === _gmv ? _gwiSkateNow() : _gwiActorSkates(st, o);
    if (!on) { if (body && body._gwiBl) _gwiBlades(body, false); return _gwiStride0(st, body, S, o); }
    _gwiBlades(body, true);
    return _gwiSkatePose(st, body, S, o);
  };
}
/* standing on the ice in skates, too (the stride is drawn only while you move) */
if (typeof gartMoveFrame === 'function') {
  const _gwiFrame0 = gartMoveFrame;
  gartMoveFrame = function (inner, bob, gw, time) {   // eslint-disable-line no-func-assign
    _gwiFrame0(inner, bob, gw, time);
    if (!_gwi.iceOn && !(inner && inner._gwiAny)) return;
    try { const body = inner && (inner._nativePlayerCurrent && inner._nativePlayerCurrent.node || inner.firstChild); if (body && body.querySelector) { const on = _gwiSkateNow(); if (on !== !!body._gwiBl) _gwiBlades(body, on); inner._gwiAny = on; } } catch (e) { /* the next frame */ }
  };
}
if (typeof gartMoveActor === 'function') {
  const _gwiActor0 = gartMoveActor;
  gartMoveActor = function (A) {   // eslint-disable-line no-func-assign
    _gwiActor0(A);
    if (!A || !A.inner || (!_gwi.iceOn && !A._gwiAny)) return;
    if (A.gm) _gwi.gmA.set(A.gm, A);
    try { const body = A.inner.firstChild; if (body && body.querySelector) { const on = !!A.gm && _gwiActorSkates(A.gm, { px: A.x, py: A.y }); if (on !== !!body._gwiBl) _gwiBlades(body, on); A._gwiAny = on; } } catch (e) { /* the next frame */ }
  };
}
/* ---------- Space: a spin ---------- */
function gardenSkateSpace(ev) {
  if (!_gwiSkateNow() || (typeof _wd !== 'undefined' && _wd.talk) || (typeof gardenWorldCovered === 'function' && gardenWorldCovered())) return false;
  if (typeof _gwFishBusy === 'function' && _gwFishBusy()) return false;
  if (ev && ev.repeat) return true;
  if (typeof gartActBusy === 'function' && gartActBusy()) return true;
  const x = _gw.px, y = _gw.py, b = gardenIceBodyAt(x, y);
  _gwiEnd('me', true);
  if (typeof gartActRun === 'function') gartActRun('spin');
  _gwiCircle(b, x, y);
  return true;
}
/** A spin's tight circle cut in the ice at someone's feet (drawn now; your own is kept like any line). */
function _gwiCircle(b, x, y, keep) {
  const Wl = _gwiLayer(); if (b < 0) return;
  const R = GW_SKATE.spinR, pts = [];
  for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2; pts.push(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8); }
  if (Wl) for (let j = 2; j < pts.length; j += 2) Wl.seg(b, pts[j - 2], pts[j - 1], pts[j], pts[j + 1]);
  if (keep !== false && _gwiMayKeep()) _gwiSave(b, pts); else _gwiKeepSession(b, pts);
}
/* ---------- blade lines ---------- */
function _gwiLayer() { try { return window.GardenNative && GardenNative.winter ? GardenNative.winter() : null; } catch (e) { return null; } }
/** Lines are kept in your own garden (yours, and your visitors'); in a friend's the host keeps them, and yours stay on your screen till you go. */
function _gwiMayKeep() { return !(typeof gpVisiting === 'function' && gpVisiting()); }
function _gwiKeepSession(b, pts) { _gwi.mine.push({ body: b, pts }); if (_gwi.mine.length > GW_SKATE.strokes) _gwi.mine.shift(); }
/** The hour (day number x 24 + hour) of the latest snowfall up to now: lines cut before it are under the snow. */
function _gwiEpochAt(iso, h, south, real) {
  const n = gardenDayNum(iso), now = n * 24 + h, y = Number(String(iso).slice(0, 4)), mo = Number(String(iso).slice(5, 7));
  let best = 0;
  for (const W of [south ? y : mo >= 7 ? y : y - 1]) for (const s of gardenSnowSpells(W, south)) { const t = s.from * 24 + (s.fall.length ? s.fall[0][0] : 0); if (t <= now && t > best) best = t; }
  if (Array.isArray(real) && real.length >= 2) { const t = real[0] * 24 + (Number(real[2]) || 0) / 4; if (t <= now && t > best) best = t; }
  return Math.floor(best);
}
function _gwiEpochNow() {
  try {
    const now = _gdNow(), iso = _gdDayOf(now), p = Clock.parts(now), g = _gdG();
    return _gwiEpochAt(iso, p.h + p.mi / 60, _gdSouth(), g.wd && g.wd['wn.real']);
  } catch (e) { return 0; }
}
function _gwiSk(create) { const g = _gdG(); if (!g.wi || typeof g.wi !== 'object') { if (!create) return null; g.wi = {}; } if (!g.wi.sk || typeof g.wi.sk !== 'object') { if (!create) return null; g.wi.sk = {}; } return g.wi.sk; }
/** Keep a line in this garden: the newest GW_SKATE.strokes and .points, under the snowfall it was cut after. */
function _gwiSave(b, pts) {
  try {
    const sk = _gwiSk(true), E = _gwiEpochNow(), key = E.toString(36) + '.' + Math.floor(_gdNow()).toString(36) + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
    sk[key] = gardenIceStrokeEncode(b, pts).join(',');
    _gwiPrune(sk, E);
    _gwi.lastCount = Object.keys(sk).length;
    _gwi.dirty = true;   // (written when you next stand still: the save writes the whole garden, never mid-glide)
  } catch (e) { console.error('[garden winter]', e); }
}
function _gwiPrune(sk, E) {
  const keys = Object.keys(sk).sort();
  let pts = 0; const live = [];
  for (const k of keys) { if (parseInt(k.split('.')[0], 36) < E || typeof sk[k] !== 'string') { delete sk[k]; continue; } live.push(k); }
  for (let i = live.length - 1; i >= 0; i--) { const n = (sk[live[i]].split(',').length - 1) / 2; pts += n; if (live.length - i > GW_SKATE.strokes || pts > GW_SKATE.points) delete sk[live[i]]; }
}
/** Every line kept here now, newest last: { body, pts } (decoded once until what is kept changes). */
function _gwiKept() {
  const m = gardenHere(), E = _gwi.epoch;
  if (m && m.visit) {
    const s = m.visit.snap, sk = s && s.wi && Array.isArray(s.wi.sk) ? s.wi.sk : [], key = 'v|' + (s ? s.at : 0) + '|' + sk.length;
    if (_gwi.decKey !== key) { _gwi.decKey = key; _gwi.decoded = sk.map(gardenIceStrokeDecode).filter(Boolean); }
    return _gwi.decoded;
  }
  const sk = _gwiSk(false) || {}, keys = Object.keys(sk).sort(), key = 'h|' + E + '|' + keys.length + '|' + (keys[keys.length - 1] || '');
  if (_gwi.decKey !== key) { _gwi.decKey = key; _gwi.decoded = keys.filter(k => parseInt(k.split('.')[0], 36) >= E).map(k => gardenIceStrokeDecode(String(sk[k]).split(',').map(Number))).filter(Boolean); }
  return _gwi.decoded;
}
function gardenIceLinesAll() {
  if (!_gwi.iceOn) return [];
  const out = _gwiKept().slice();
  for (const L of _gwi.mine) out.push(L);
  for (const s of _gwi.live.values()) if (s.n > 1) out.push({ body: s.body, pts: Array.from(s.pts.subarray(0, s.n * 2)) });
  return out;
}
function gardenIceLinesGen() { return _gwi.gen; }
/** The newest lines for friends (the snapshot's wi.sk): at most GARDEN_WINTER_SNAP strokes and points, newest first. */
function gardenIceLinesWire() {
  if (!_gwi.iceOn) return null;
  const sk = _gwiSk(false); if (!sk) return null;
  const E = _gwi.epoch, keys = Object.keys(sk).filter(k => parseInt(k.split('.')[0], 36) >= E).sort().reverse(), out = [];
  let pts = 0;
  for (const k of keys) {
    const a = String(sk[k]).split(',').map(Number); if (a.length < 5 || a.length > GARDEN_WINTER_SNAP.perStroke || a.some(v => !Number.isInteger(v))) continue;
    const n = (a.length - 1) / 2; if (pts + n > GARDEN_WINTER_SNAP.points || out.length >= GARDEN_WINTER_SNAP.strokes) break;
    pts += n; out.push(a);
  }
  return out.length ? out : null;
}
/* someone on the ice: their line grows as they go (a point every GW_SKATE.every cells), drawn at once; it ends when they stop or leave */
function _gwiTrack(owner, x, y, on, dt) {
  let s = _gwi.live.get(owner);
  if (!on) { if (s) _gwiEnd(owner, true); return; }
  const b = gardenIceBodyAt(x, y); if (b < 0) { if (s) _gwiEnd(owner, true); return; }
  if (!s || s.body !== b) { if (s) _gwiEnd(owner, true); s = { pts: new Float32Array(GW_SKATE.points * 2), n: 1, body: b, lx: x, ly: y, rest: 0, len: 0 }; s.pts[0] = x; s.pts[1] = y; _gwi.live.set(owner, s); return; }
  const d = Math.hypot(x - s.lx, y - s.ly);
  if (d < 0.004) { s.rest += dt; if (s.rest > GW_SKATE.rest) _gwiEnd(owner, true); return; }
  s.rest = 0;
  if (d > 3) { _gwiEnd(owner, true); return; }   // (a jump across the map: not skated)
  if (d < GW_SKATE.every) return;
  const Wl = _gwiLayer(); if (Wl) Wl.seg(b, s.lx, s.ly, x, y);
  s.pts[s.n * 2] = x; s.pts[s.n * 2 + 1] = y; s.n++; s.len += d; s.lx = x; s.ly = y;
  if (s.n * 2 >= s.pts.length - 2) _gwiEnd(owner, true);
}
function _gwiEnd(owner, keep) {
  const s = _gwi.live.get(owner); if (!s) return; _gwi.live.delete(owner);
  if (s.n < 3 || s.len < GW_SKATE.minLen) return;
  const raw = Array.from(s.pts.subarray(0, s.n * 2));
  let pts = gardenIceSimplify(raw, GW_SKATE.tol);
  for (let t = GW_SKATE.tol * 2; pts.length / 2 > GW_SKATE.perStroke && t < 1; t *= 1.6) pts = gardenIceSimplify(raw, t);
  if (keep && _gwiMayKeep()) _gwiSave(s.body, pts); else _gwiKeepSession(s.body, pts);
  if (owner === 'me') _gwiMine(raw, s);
}
/** One of your own lines ended: a day's skating rewards you once; a figure you drew is in your Journal. */
function _gwiMine(raw, s) {
  try {
    if (s.len >= 3 && typeof gardenRewardDid === 'function') _gwiLater(() => gardenRewardDid('skate'));
    const f = gardenIceFigure(raw); if (!f) return;
    const W = _wdG(), k = 'wn.fg.' + f, row = WINTER_FIGURES.find(r => r.id === f), first = !W[k];
    if (first) {
      W[k] = _gdToday(); _gwi.dirty = true;
      wdAmbient(row.line, 6500, 'winter-figure');
      _gwiLater(() => { if (typeof gpPay === 'function') gpPay('ice-' + f, { xp: 4 }); if (typeof gardenRewardDid === 'function') gardenRewardDid('figure'); if (WINTER_FIGURES.every(r => W['wn.fg.' + r.id]) && typeof gpGrant === 'function' && gpGrant('wn-skate-rack', { 'decor:gw-skate-rack': 1 })) setTimeout(() => wdAmbient('All four figures on the ice. A skate rack for your door is in your bag.', 7000, 'winter-figure'), 1500); });
      if (!_gwi.saidFig && !WINTER_FIGURES.every(r => W['wn.fg.' + r.id])) { _gwi.saidFig = 1; setTimeout(() => wdAmbient('It is in your Field Journal, under Places: Figures on the ice.', 5500, 'winter-figure'), 3000); }
    } else if (performance.now() - (_gwi.said || 0) > 120000) { _gwi.said = performance.now(); wdAmbient(row.name + ', again.', 3500, 'winter-figure'); }
  } catch (e) { console.error('[garden winter]', e); }
}
/* what writes the garden (a save, a reward) waits until you stand still: it writes the whole garden, a long task if done mid-glide */
function _gwiLater(fn) { _gwi.later.push(fn); }
function _gwiFlush(force) {
  if (!force && typeof _gw !== 'undefined' && (_gw.moving || (_gw.keys && _gw.keys.size) || (_gw.path && _gw.path.length))) return;
  const L = _gwi.later.splice(0); for (const fn of L) { try { fn(); } catch (e) { console.error('[garden winter]', e); } }
  if (_gwi.dirty) { _gwi.dirty = false; if (typeof _wdSave === 'function') _wdSave(); }
}
/* ---------- on the bank: step on to the ice ---------- */
function _gwiStepRow() {
  if (!_gwi.iceOn || typeof _gw === 'undefined' || !_gw.on || _gw.boat || gardenIceTerrainAt(_gw.px, _gw.py) || !_gwiCan()) return null;
  let best = null, bd = 1.7;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const x = Math.floor(_gw.px) + dx + 0.5, y = Math.floor(_gw.py) + dy + 0.5; if (!gardenIceBears(x, y)) continue;
    const d = Math.hypot(x - _gw.px, (y - _gw.py) * 1.3); if (d < bd && (typeof _gwFree !== 'function' || _gwFree(x, y))) { bd = d; best = { x, y }; }
  }
  if (!best) return null;
  return { key: 'ice:step', act: 'skate', src: 'ice', words: 'Step on to the ice', x: best.x, y: best.y, stand: null, run: () => { if (typeof gardenWalkToPoint === 'function') gardenWalkToPoint({ x: best.x, y: best.y }, null, { radius: 0.6 }); return true; } };
}
if (typeof gartActNearby === 'function') {
  const _gwiNear0 = gartActNearby;
  gartActNearby = function () {   // eslint-disable-line no-func-assign
    const rows = _gwiNear0();
    try {
      const r = _gwiStepRow();
      if (r) { if (!rows.length || rows[0].src === 'water') rows.unshift(r); else rows.push(r); }   // (by the frozen water, before the ducks)
      if (_gwi.iceOn && rows.length) for (let i = rows.length - 1; i >= 0; i--) if (rows[i].src === 'water' && gardenIceTerrainAt(rows[i].x, rows[i].y)) rows.splice(i, 1);   // (no ducks to feed nor stones to skim on ice)
    } catch (e) { /* as it was */ }
    return rows;
  };
}
/* ---------- the chestnut barrow: a coin for a cone ---------- */
const WINTER_CHESTNUT_LINES = Object.freeze(['Hot chestnuts. Mind your fingers.', 'The barrow’s warmth reaches right down to your knees.', 'One for you, and one for the walk home.', 'They taste of smoke and of December.', 'The paper cone keeps your hands warm all the way round the ice.']);
function _gwiChestnuts(cur) {
  try {
    if (gardenWallet().coins < 1) { gartActStop(); gardenToast('A cone of hot chestnuts is 1 coin. Finished tasks bring coins.', { icon: 'coins' }); return; }
    _gdLed('pl', { c: _gdCost(1), i: {}, x: 0, n: 1, w: 'chestnuts' }); _gdSave();
    if (typeof gardenRewardDid === 'function') gardenRewardDid('chestnuts');
    const r = gardenRand('chestnuts|' + _gdToday() + '|' + Math.floor(_gdNow() / 60000));
    setTimeout(() => { if (_ga.cur === cur) wdAmbient(WINTER_CHESTNUT_LINES[Math.floor(r() * WINTER_CHESTNUT_LINES.length)], 4500, 'winter-chestnuts'); }, 900);
  } catch (e) { console.error('[garden winter]', e); }
}
/* ---------- the module: once a second, and every frame while the ice holds ---------- */
function _gwiTick(m) {
  _gwiBuild(); _gwiFlush(false);
  _gwi.iceOn = m.season === 'winter' && _gwi.list.some(b => b.bears);
  _gwi.hostSk = !m.visit || !!(m.visit.snap && m.visit.snap.wi && m.visit.snap.wi.k === 1);
  const E = m.visit ? 0 : _gwiEpochNow();
  if (!m.visit && E !== _gwi.epoch && _gwi.epoch) {
    const sk = _gwiSk(false), had = sk && Object.keys(sk).some(k => parseInt(k.split('.')[0], 36) < E);
    if (sk) { _gwiPrune(sk, E); if (typeof _wdSave === 'function') _wdSave(); }
    if (had && _gwi.wiped !== String(E)) { _gwi.wiped = String(E); wdAmbient('The snow has wiped the ice clean.', 6000, 'winter-wipe'); }
  }
  _gwi.epoch = E;
  // what is kept changed by something other than your own skating (another device, a friend's snapshot, a new snowfall, the season): drawn again
  let n = 0; try { const sk = _gwiSk(false); n = sk ? Object.keys(sk).length : 0; } catch (e) { n = 0; }
  if (n !== _gwi.lastCount) { _gwi.lastCount = n; _gwi.ext++; }   // (your own lines set lastCount as they are kept: only lines from elsewhere count here)
  const sig = [m.visit ? 'v:' + m.visit.fid + ':' + ((m.visit.snap && m.visit.snap.at) || 0) : 'h', E, _gwi.iceOn ? 1 : 0, _gwi.sz, _gwi.ext].join('|');
  if (sig !== _gwi.sig) { _gwi.sig = sig; _gwi.gen++; }
}
function _gwiFrameTick(dt) {
  if (!_gwi.iceOn || typeof _gw === 'undefined' || !_gw.on) return;
  const cur = typeof _ga !== 'undefined' ? _ga.cur : null, busy = !!(cur && cur.doing && cur.id !== 'spin');
  _gwiTrack('me', _gw.px, _gw.py, _gwiSkateNow() && !busy, dt);
  if (cur && cur.doing && cur.id === 'chestnuts' && !cur._gwiPaid) { cur._gwiPaid = 1; _gwiChestnuts(cur); }
  if (typeof _gll !== 'undefined' && _gll.actors && _gll.actors.size) for (const A of _gll.actors.values()) {
    if (!A || A.me || A.rm || A.away) continue;
    if (!A._gwiKey) A._gwiKey = 'w' + A.w;
    const on = !!A.gm && _gwiActorSkates(A.gm, { px: A.x, py: A.y }) && !(A.actId && A.actId !== 'spin');
    _gwiTrack(A._gwiKey, A.x, A.y, on, dt);
    if (A.actId === 'spin' && A._gwiSpin !== A.actT0) { A._gwiSpin = A.actT0; _gwiCircle(gardenIceBodyAt(A.x, A.y), A.x, A.y); }
  }
}
wdMod({ id: 'gw-ice', fun: false, visit: true,
  begin(m) { _gwi.live.clear(); _gwi.mine.length = 0; _gwi.sig = ''; _gwiTick(m); },
  tick(m) { _gwiTick(m); },
  frame(dt) { _gwiFrameTick(dt); },
  end() { for (const k of [..._gwi.live.keys()]) _gwiEnd(k, true); _gwiFlush(true); _gwi.mine.length = 0; _gwi.iceOn = false; _gwi.gen++; },
});
