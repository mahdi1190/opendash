/* ============================================================
   CARTS AND RAILS. The carrier's cart goes by the roads, and a road may cross a tram's or a railway's track or share a gate, a bridge, a street with it.
   One at a time, by one rule for every such place, found from the two lines themselves:
     - no cart lies waiting, and none sets off or pulls up, where a car's side would reach it: its landing is moved along its own way until it is clear (gardenRideWay)
     - under way it goes across only when no car will be there before it is over; else it stops short of the place, and goes on behind the car (gardenCartStep)
   The car on the rails never waits for the cart and the cart never stops on the rails, so neither can hold up the other for ever.
   Whoever rides says where the cart stops, in one word (coLag); a friend's page brakes to the same spot.
     gardenRideWay(r)              the way of a ride as it is driven: [[x, y]...]
     gardenRideEnds(r)             where one gets on and off, at both ends of it
     gardenCartStep(R, dt, key)    how many seconds a ride gets on in this picture (R: _m6.ride, or a friend's ride6)
   ============================================================ */
const CART = Object.freeze({ back: 1.6, fore: 3.4, half: .75, room: .2, pace: 8.5, brake: 7, off: 16 }), _crt = { D: null, rails: null, ways: new WeakMap() };
/** Every rail there is, a point each half step: x, z, and how far from the middle of its line a car's side reaches. By squares of four. */
function _crtRails() {
  const D = gardenIslandData(); if (_crt.D === D && _crt.rails) return _crt.rails; _crt.D = D; const M = _crt.rails = new Map(), Q = gardenRideData(D);
  for (const [L, half] of [[Q.trams, 1.63], [Q.rails, .85]]) for (const l of L) for (let i = 1; i < l.line.length; i++) { const a = l.line[i - 1], b = l.line[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], (b[1] - a[1]) * RIDE_ZS) / .5)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = (a[1] + (b[1] - a[1]) * k / n) * RIDE_ZS, c = Math.floor(x / 4) * 4096 + Math.floor(z / 4); if (!M.has(c)) M.set(c, []); M.get(c).push([x, z, half]); } }
  return M;
}
/** The middle of a cart, pony and all, whose rider sits at way point i and drives on towards the next: a spot each half step. */
function _crtBody(W, i, back) { const a = W[i], b = W[back ? i - 1 : i + 1] || W[back ? i + 1 : i - 1], s = W[back ? i - 1 : i + 1] ? 1 : -1, dx = (b[0] - a[0]) * s, dz = (b[1] - a[1]) * RIDE_ZS * s, l = Math.hypot(dx, dz) || 1, P = []; for (let u = -CART.back; u <= CART.fore + .01; u += .5) P.push([a[0] + dx / l * u, a[1] * RIDE_ZS + dz / l * u]); return P; }
/** Does a cart there reach into the room of some rail? By the map alone, never by the ground as it is built: a page asks this before its ground is there, and both pages must find the same way. */
function _crtMeets(W, i, back) {
  const M = _crtRails(); if (!M.size) return false; for (const [x, z] of _crtBody(W, i, back)) { const I = Math.floor(x / 4), J = Math.floor(z / 4); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of M.get((I + a) * 4096 + J + b) || []) if (Math.hypot(p[0] - x, p[1] - z) < p[2] + CART.half + CART.room) return true; } return false;
}
function gardenRideWay(r) {
  const W = r.way; if (!W || W.length < 4 || /^ferry/.test(r.kind)) return W || [r.a, r.b]; return _crtWay(r).W;
}
/** Its two landings: where one stands to get on, beside the cart. */
function gardenRideEnds(r) { const W = r.way; return !W || W.length < 4 || /^ferry/.test(r.kind) ? [r.a, r.b] : _crtWay(r).ends; }
function _crtWay(r) {
  const W = r.way, had = _crt.ways.get(W); if (had && had.D === gardenIslandData()) return had; const most = Math.min(CART.off, Math.floor(W.length / 3));
  let a = 0, b = 0; const at = (i) => _crtMeets(W, i, false) || _crtMeets(W, i, true);   /* (facing either way: as it comes and as it lies there) */ while (a < most && at(a)) a++; const sa = a === most; if (sa) a = 0; while (b < most && at(W.length - 1 - b)) b++; const sb = b === most; if (sb) b = 0;
  let out = a || b ? W.slice(a, W.length - b) : W; if (sb) out = _crtAside(out, r.b); if (sa) out = _crtAside(out.slice().reverse(), r.a).reverse();
  const n = out.length - 1, had2 = { D: gardenIslandData(), W: out, ends: [a || sa ? [out[0][0] + r.a[0] - W[0][0], out[0][1] + r.a[1] - W[0][1]] : r.a, b || sb ? [out[n][0] + r.b[0] - W[W.length - 1][0], out[n][1] + r.b[1] - W[W.length - 1][1]] : r.b] }; _crt.ways.set(W, had2); return had2;
}
/** A way whose last stretch runs along the rails: it draws out of them to the side its landing lies on, and lies there beside them. */
function _crtAside(W, land) {
  const M = _crtRails(), near = (x, z) => { let b = null, bd = 1e9; const I = Math.floor(x / 4), J = Math.floor(z / 4); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const p of M.get((I + a) * 4096 + J + c) || []) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < bd) { bd = d; b = p; } } return b; };
  const n = W.length - 1, e = W[n], q = W[Math.max(0, n - 4)], dx = e[0] - q[0], dz = (e[1] - q[1]) * RIDE_ZS, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, R0 = near(e[0], e[1] * RIDE_ZS); if (!R0) return W; const s = (land[0] - R0[0]) * nx + (land[1] * RIDE_ZS - R0[1]) * nz < 0 ? -1 : 1;
  return W.map((p, i) => { const k = Math.min(1, (i - (n - 11)) / 6); if (k <= 0) return p; const z = p[1] * RIDE_ZS, r = near(p[0], z); if (!r) return p; const at = ((p[0] - r[0]) * nx + (z - r[1]) * nz) * s, to = r[2] + CART.half + CART.room + .15, g = (Math.max(at, to) - at) * k * k * (3 - 2 * k) * s; return [p[0] + nx * g, (z + nz * g) / RIDE_ZS]; });
}
/** The stretches of a drive on which the cart is in the room of a rail: [first, last] by the points of R.mid. */
function _crtShared(mid) { const Z = []; let on = null; for (let i = 0; i < mid.length; i++) { if (!_crtMeets(mid, i, false)) { if (on && i - on[1] > CART.back + CART.fore + 3) on = null; continue; } if (on) on[1] = i; else Z.push(on = [i, i]); } for (const z of Z) { z.P = []; for (let i = z[0]; i <= z[1]; i++) for (const p of _crtBody(mid, i, false)) if (!z.P.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < .9)) z.P.push(p); } return Z; }
/** Will a car be in that stretch within so many seconds (from: and not sooner than so many), as it runs now? */
function _crtComes(z, secs, from) { from = from || 0;
  const c0 = z.P[z.P.length >> 1], g = {}; for (const R of _ride.rides.values()) { if (!/^(tram|train)$/.test(R.kind) || (R.layer || 0)) continue; for (let c = 0; c < R.cars; c++) { const T = _rideT(R, c); for (let p = 0; p < R.parts.length; p++) { R.place(c, p, T, g); if (Math.hypot(g.x - c0[0], g.z - c0[1]) > 26 + secs * 13) continue; const hx = R.parts[p].hx + CART.half + CART.room + .1, hz = R.parts[p].hz + CART.half + CART.room + .4;
    for (let u = from; u <= secs + .29; u += .3) { if (u) R.place(c, p, T + u, g); const n = Math.sin(g.yaw), k = Math.cos(g.yaw); for (const q of z.P) { const dx = q[0] - g.x, dz = q[1] - g.z; if (Math.abs(dx * k - dz * n) < hx && Math.abs(dx * n + dz * k) < hz) return true; } } } } } return false;
}
/** How free the brake is, d units before the place to stop at. */
const _crtFree = (d) => { const w = Math.min(1, Math.sqrt(2 * 5.6 * Math.max(0, d)) / CART.pace); return w < .06 ? 0 : w; }, _crtBrake = (s, want, dt) => { s.k = Math.max(0, Math.min(1, s.k + Math.max(-dt * 6, Math.min(dt * 1.1, want - s.k)))); s.lag += dt * (1 - s.k); };
/** While the cart stands and waits you may step down from it, with any walking key: beside it, and a friend sees it too. */
function _crtOff(R, p) {
  if (![..._gw.keys].some(k => k !== 'shift' && k !== 'creep')) return false; const i = Math.max(0, Math.min(R.mid.length - 2, p.f | 0)), a = R.mid[i], b = R.mid[i + 1], dx = b[0] - a[0], dz = (b[1] - a[1]) * RIDE_ZS, l = Math.hypot(dx, dz) || 1; let to = null;
  for (const s of [1.3, -1.3, 1.8, -1.8]) { const x = p.x + dz / l * s, y = p.y - dx / l * s / RIDE_ZS; if (gardenFeetFree(x, y, -.02)) { to = { x, y }; break; } } to = to || _gwNearestFreePt(p.x, p.y, 3); if (!to) return false;
  _m6.ride = null; gardenLayerGo(0, to.x, to.y); if (typeof _gaTell === 'function') _gaTell('cart', to.x, to.y); return true;
}
function gardenCartStep(R, dt, key) {
  if (!R.mid || /^ferry/.test(R.cart || R.kind || '')) return dt; if (!R.zn) { R.zn = _crtShared(R.mid); if (R.zn.length) { R.st = { lag: 0, k: R.zn[0][0] < CART.brake ? 0 : 1 }; R.el = R.t * R.T; R.key = 'ct-' + key + '-' + R.id; _rlS.delete(R.key); } } if (!R.zn.length) return dt;
  const mine = R === _m6.ride, fAt = (t) => { const p = _m6RideAt(R.mid, R.T, Math.max(0, Math.min(1, t / R.T))); return p.f == null ? -99 : p.f; }, was = R.el - R.st.lag; R.el += dt; let want = 1, stop = -1;
  if (mine) {
    const f = fAt(was), z = f < 0 ? null : R.zn.find(q => f < q[0]); if (z && z[0] - f < CART.brake + 1 && !z.go) {   // (once it has begun to cross it goes over)
      if ((R.look = (R.look || 0) - dt) <= 0) { R.look = .25; const late = R.wait || 0, k = R.st.k, secs = late > 60 ? -1 : (z[1] + CART.back - f) / CART.pace + (1 - k) * 1.3 + .8; if (secs < 0 || !_crtComes(z, secs)) z.go = 1; }
      if (!z.go) { R.wait = (R.wait || 0) + dt; if (R.st.k < .02 && R.wait > .5) { if (!R.said) { R.said = 1; gardenToast('The tram goes first.'); } if (_crtOff(R, _m6RideAt(R.mid, R.T, Math.min(1, R.t)))) return 0; } stop = Math.max(0, Math.round((z[0] - .5) * 10)) * 2; want = _crtFree(stop / 20 - f); }
    } if (stop < 0) R.wait = 0;
  }
  coLag(R.key, R.st, mine, want, _crtBrake, dt, stop, (lag, st, ago) => { const f = fAt(R.el - ago - lag); return f < 0 ? 1 : _crtFree(st / 20 - f); });
  if (R.st.lag > R.el + .3) { const S = _rlS.get(R.key); if (S) Object.assign(S, { lag: 0, k: 1, want: 1, stop: -1, tell: mine }); R.st.lag = 0; R.st.k = 1; }   // (later than it has been under way: a word left over from the drive before)
  return Math.max(0, R.el - R.st.lag - was);
}
