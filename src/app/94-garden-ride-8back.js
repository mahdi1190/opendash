/* ============================================================
   LOADED AGAIN: you are where you were.
   This tab remembers (sessionStorage: on this computer, in this tab, nothing of it is ever told) where you stand, in your own garden or a friend's:
     { at, who, lh, x, y, pl, g: [x, y, pl]  the last place on firm ground, r: the floor as it is told (ride_car_part_lx_lz_h), s: a seat [ride, car, part, seat] }
   The page after it takes it up once, when the same garden is opened within ten minutes: there, or the nearest place where one can stand; on
   something that carries you as soon as that is there again; and beside where it runs if it is not.
   ============================================================ */
const GBK = Object.freeze({ key: 'opendash.garden.back', keep: 600e3, every: .5, near: 8, wait: 60 });
const _gbk = { was: (() => { try { const q = JSON.parse(sessionStorage.getItem(GBK.key) || 'null'); return q && Date.now() - q.at < GBK.keep && Number.isFinite(q.x) && Number.isFinite(q.y) ? q : null; } catch (e) { return null; } })(), t: 0, g: null, gWho: '', want: null };   // clock-ok: how long ago this tab was here
const _gbkWho = () => (typeof gardenVisitOn === 'function' && gardenVisitOn() ? 'v' + _gdv.fid : 'me');
/** Where you are, as it is kept. */
function _gbkNow() {
  if (!_gw.on || !_gw.placed || _gbk.want) return null; const lh = _gwPositionKey(), who = _gbkWho(); if (!lh) return null; if (_gbk.gWho !== who) { _gbk.gWho = who; _gbk.g = null; }
  const F = gardenFloorOn(), O = _ride.on, out = _gwOutdoorPosition({ x: _gw.px, y: _gw.py }), r2 = v => Math.round(v * 100) / 100, pl = gardenLayer();
  if (out && !F && !O && !_lp.r && !_ght.swim && !_m6.ride && _gwFree(_gw.px, _gw.py)) _gbk.g = [r2(_gw.px), r2(_gw.py), pl]; const g = _gbk.g; if (!out && !g) return null;
  return { at: Date.now(), who, lh, x: out ? r2(_gw.px) : g[0], y: out ? r2(_gw.py) : g[1], pl: out ? pl : g[2], ...(g ? { g } : {}), ...(F && !O ? { r: gardenFloorWire() } : {}), ...(O && !O.leave ? { s: [O.R.id, O.car, _ridePart(O.R, O.seat), O.seat] } : {}) };   // clock-ok
}
function gardenBackKeep() { try { const q = _gbkNow(); if (q) sessionStorage.setItem(GBK.key, JSON.stringify(q)); } catch (e) { /* a private window: the start, as before */ } }
/** The place to begin at after the page was loaded again, once; null: there is none. */
function gardenBackPlace() {
  const q = _gbk.was; if (!q || q.who !== _gbkWho() || q.lh !== _gwPositionKey()) return null; _gbk.was = null;
  const at = (x, y, pl, r) => { if (GARDEN_MAP6 && _m6.pl !== (pl || 0)) { _m6.pl = pl || 0; _gw.gq = null; } return _gwFree(x, y) ? { x, y } : r ? _gwNearestFreePt(x, y, r) : null; }, up = q.r || q.s, g = Array.isArray(q.g) && q.g.every(Number.isFinite) ? q.g : null;
  let p = at(q.x, q.y, q.pl, GBK.near); if (!p && g) p = at(g[0], g[1], g[2], GBK.near); if (!p) { at(q.x, q.y, 0, 0); p = _gwRestorePosition({ x: q.x, y: q.y }); }
  if (p && up) _gbk.want = { r: q.r, s: q.s, x: p.x, y: p.y, pl: gardenLayer(), t: 0 }; return p;
}
/** On board again, as soon as it is there; a step of your own before that, and you stay where you are. */
function _gbkBoard(dt) {
  const W = _gbk.want; W.t += dt; if (!_gw.on) return; if (W.t > GBK.wait || Math.hypot(_gw.px - W.x, _gw.py - W.y) > .5 || gardenLayer() !== W.pl || _ride.on || gardenFloorOn()) { _gbk.want = null; return; }
  const m = W.r && /^([A-Za-z0-9-]{1,24})_(\d{1,2})_(\d)_(-?\d{1,4})_(-?\d{1,4})(?:_(\d{1,3}))?$/.exec(W.r), S = W.s, R = _ride.rides.get(m ? m[1] : S && S[0]); if (!R) return; const car = m ? +m[2] : S[1], part = m ? +m[3] : S[2]; if (!(car < R.cars)) { _gbk.want = null; return; }
  if (R.floor && R.floor[part]) { gardenFloorGet(R, car, part, m ? m[4] / 100 : 0, m ? m[5] / 100 : 0, m && m[6] != null ? m[6] / 10 : null); try { Vale3D.stage.cam.init = false; } catch (e) { /* flat */ } } else if (R.floor) { _gbk.want = null; return; }
  _gbk.want = null; if (S && R.parts[part] && S[3] >= 0 && S[3] < R.seats) gardenRideOn(R, car, part, S[3]);
}
/** The picture is gone for a while (GardenNative.again) and what carries you drives on unseen: you are off it, beside it where one can stand, else at its nearest stop, else where you last stood on firm ground. False: nothing carried you. */
function gardenRideEnd() {
  const O = _ride.on, F = gardenFloorOn(), Q = O || F; if (!Q) return false; const R = Q.R, by = (q) => Math.hypot(q.x - _gw.px, q.z - _gw.py * RIDE_ZS); let p = O && O.leave ? O.leave.to : null;
  if (!p) { const i = F ? F.part : _ridePart(R, O.seat), P = R.parts[i], g = R.place(Q.car, i, _rideT(R, Q.car), {}), x = _gw.px, z = _gw.py * RIDE_ZS; if (g && P) { const c = Math.cos(g.yaw), n = Math.sin(g.yaw), side = (a, b) => (a - g.x) * c - (b - g.z) * n, me = side(x, z), q = (R.stops || []).find(s => by(s) < 14), k = Math.sign(q ? side(q.x, q.z) : me) || 1; for (const s of [k, -k]) for (const w of [.8, 1.6]) { const d = s * (P.hx + w) - me, a = x + c * d, b = z - n * d; if (!p && _gwFree(a, b / RIDE_ZS)) p = { x: a, y: b / RIDE_ZS }; } } }   // (clear of its side, and of the rails it runs on: the side its stop is on first)
  if (!p) p = _gwNearestFreePt(_gw.px, _gw.py, 3);
  if (!p) for (const q of (R.stops || []).slice().sort((a, b) => by(a) - by(b))) if ((p = _gwNearestFreePt(q.x, q.z / RIDE_ZS, 6))) break; const g = _gbk.g; if (!p && g && g[2] === gardenLayer()) p = { x: g[0], y: g[1] }; if (!p) return false;
  if (O && !O.leave && R.own && R.own.off) R.own.off(O); if (!(O && O.leave)) _ridePay(Q); _ride.on = _ride.me = _fl.on = _fl.slip = null; _ride.keys.clear(); _gw.px = p.x; _gw.py = p.y; _gw.path = []; _gw.gq = _gw.reach = _gw.frameGrid = null; _gwSaveSoon(); _rideSay(); _rideHud();
  if (_gll.role) { coSet('at.' + (_gll.role === 'visit' ? _glv.w : 0), Date.now() % 1e6, { v: p.x.toFixed(1) + ',' + p.y.toFixed(1), ttl: 5 }); gardenLiveWalked({ x: p.x, y: p.y }); } return true;   // clock-ok: only unique. (I am there: nobody sees me run after the tram)
}
gardenRideWaits((dt) => { if (_gbk.want) _gbkBoard(Math.min(dt, .5)); if ((_gbk.t -= dt) > 0) return; _gbk.t = GBK.every; gardenBackKeep(); }, true);
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('pagehide', gardenBackKeep);
