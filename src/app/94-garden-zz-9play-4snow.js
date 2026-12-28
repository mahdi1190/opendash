/* ============================================================
   SNOWBALLS, wherever snow lies (in winter everywhere, on the high ground always). E scoops some up; hold E and the way it will fly is drawn, further the
   longer you hold; let go and it goes. C ducks behind whatever is there. The people of the towns throw back. Hats come off. A snowman takes three goes
   at the snow, stays while there is snow, and is there for everybody. On the board: the forts, two sides and two walls.
     _sno.n            balls in hand (0: not at it)      gardenSnowAim() -> { p 0..1, P: the points of the arc } or null, for the picture
     _sno.balls        [{ x, y, h, vx, vy, vh (units a second), t, w (whose: a slot, -1 a villager), seat }] in the air, the same on every page
     gardenSnowmen()   [{ k, x, y, h, look, hit }]
   Told as 'pl': ball [x*80, y*80, h*100, vx*100, vy*100, vh*100, whose + 1, seat + 1], hit [x*80, y*80, what: 1 a player (slot in 3) 2 somebody in the street 3 a snowman], duck [1 or 0].
   Whoever is hit says so for themselves; for the people of the street and the snowmen the page of whoever threw says it. In the forts the host counts.
   ============================================================ */
const SNOW = Object.freeze({ g: 9, hand: .86, scoop: 3, slow: 5.2, fast: 12.5, full: 1.05, r: .34, tall: 1.12, duck: .58, back: .55, men: 10, wall: 5, hits: 3, sit: 5, turn: 150, goal: 18 });
const _sno = { n: 0, down: 0, balls: [], duck: false, cool: 0, men: new Map(), back: [], sm: null, hint: null };
const _snoLies = (x, y) => { if (_sdSnow()) return true; try { const U = Vale3D.U, h = Vale3D.height(x, y); return h > (U.uSnowLine.value.x + U.uSnowLine.value.y) / 2 + 1; } catch (e) { return false; } };
const _snoFree = () => typeof _gw !== 'undefined' && _gw.on && !_lp.r && !gardenLayer() && !(_tops.on) && !(_ght && _ght.swim) && !_gw.boat && !(typeof _grm !== 'undefined' && _grm.on);
function _snoScoop() { if (_sno.cool > _vnNow()) return; _sno.cool = _vnNow() + 750; const had = _sno.n; _sno.n = 0; try { Vale3D.act('scoop', .7); Vale3D.fx('snow', { x: _gw.px, y: Vale3D.stand(_gw.px, _gw.py) + .1, z: _gw.py * .8, n: 12 }); } catch (e) { /* flat */ } gardenSfx('snscoop'); _sno.ready = _vnNow() + 650; _sno.to = Math.min(6, had + SNOW.scoop); _gw.path = []; }
/** The way I face, as (east, south) in units. */
const _snoFace = () => { const h = typeof _gmv !== 'undefined' && Number.isFinite(_gmv.h) ? _gmv.h * Math.PI / 180 : 0, x = Math.cos(h), z = Math.sin(h) * .8, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
/** The throw that would go now: power 0..1 to a speed, a little help towards somebody who is nearly in line. */
function _snoThrow(p) {
  let [dx, dz] = _snoFace(); const v = SNOW.slow + (SNOW.fast - SNOW.slow) * p, x = _gw.px + dx * .25, y = _gw.py + dz * .25 / .8, h = Vale3D.stand(_gw.px, _gw.py) + (_sno.duck ? .6 : SNOW.hand); let up = .3 + p * .16, best = null, bd = .34; for (const q of _snoMarks()) { const ex = q.x - x, ez = (q.y - y) * .8, d = Math.hypot(ex, ez); if (d < 1.2 || d > 18) continue; const a = Math.abs(Math.atan2(ex * dz - ez * dx, ex * dx + ez * dz)); if (a < bd) { bd = a; best = { q, d, ex, ez }; } }
  if (best) { const k = .78, a = Math.atan2(dz, dx), t = Math.atan2(best.ez, best.ex), e = a + Math.atan2(Math.sin(t - a), Math.cos(t - a)) * k; dx = Math.cos(e); dz = Math.sin(e); const c = Math.cos(up) * v, T = best.d / c, need = (best.q.h + (best.q.tall || .8) - h + SNOW.g * T * T / 2) / T, was = Math.sin(up) * v; return { x, y, h, vx: dx * c, vy: dz * c, vh: was + Math.max(-1.6, Math.min(1.6, need - was)) }; }
  return { x, y, h, vx: Math.cos(up) * v * dx, vy: Math.cos(up) * v * dz, vh: Math.sin(up) * v };
}
/** Everybody worth aiming at: { x, y, h, tall, k (kind), id }. */
function _snoMarks() {
  const out = [], V = window.Vale3D, R = playRound(), fort = R && R.g === 'snow' && R.st ? R : null; if (fort) { const me = vnMe(R); R.seats.forEach((q, n) => { if (n === me || R.seats[n].x === R.seats[me].x) return; const p = _fortAt(R, n); if (p && !(R.st.p[n].out > 0)) out.push({ x: p.x, y: p.y, h: V.stand(p.x, p.y), tall: p.duck ? .5 : .85, k: 'seat', id: n }); }); return out; }
  if (typeof _gll !== 'undefined') for (const [w, A] of _gll.actors) if (!A.me && !A.away && Number.isFinite(A.x) && _plD(A.x, A.y, _gw.px, _gw.py) < 20 && !playHidden(w)) out.push({ x: A.x, y: A.y, h: V.stand(A.x, A.y), tall: A.duck ? .45 : .8, k: 'friend', id: w }); const M = V.street3 && V.street3.M; if (M) for (const [id, r] of M) if (r.X != null && !r.fix && r.d < 20) out.push({ x: r.X, y: r.Z / .8, h: r.hg || 0, tall: r.seat ? .75 : .95, k: 'folk', id }); for (const [k, m] of _sno.men) if (_plD(m.x, m.y, _gw.px, _gw.py) < 20) out.push({ x: m.x, y: m.y, h: V.stand(m.x, m.y), tall: .95, k: 'man', id: k }); return out;
}
function gardenSnowAim() { if (!_sno.n || !_sno.down) return null; const p = Math.min(1, (_vnNow() - _sno.down) / 1000 / SNOW.full), B = _snoThrow(p), P = []; for (let i = 0, t = .06; i < 22; i++, t += .075) { const x = B.x + B.vx * t, y = B.y + B.vy * t / .8, h = B.h + B.vh * t - SNOW.g * t * t / 2; P.push([x, h, y * .8]); if (h < Vale3D.stand(x, y) + .03 || _snoWall(x, y, h)) break; } return { p, P }; }
function _snoGo() { const p = Math.min(1, (_vnNow() - _sno.down) / 1000 / SNOW.full); _sno.down = 0; if (!_sno.n) return; const B = _snoThrow(p); _sno.n--; _snoSend(B, vnSlot(), -1); try { Vale3D.act('hurl', .5); } catch (e) { /* flat */ } gardenSfx('snthrow'); if (!_sno.n && !(playRound() || {}).g) _sno.idle = _vnNow() + 9000; }
function _snoSend(B, w, seat) { _snoAir(B, w, seat, 1); playTell('ball', [B.x * 80, B.y * 80, B.h * 100, B.vx * 100, B.vy * 100, B.vh * 100, w + 1, seat + 1]); }
function _snoAir(B, w, seat, mine) { if (_sno.balls.length > 40) _sno.balls.shift(); _sno.balls.push(Object.assign({}, B, { t: 0, w, seat: seat == null ? -1 : seat, mine: !!mine, x0: B.x, y0: B.y, h0: B.h })); }
/* ---------- what stops one ---------- */
/** Is there a wall there: a house, a fort's wall. */
function _snoWall(x, y, h) { try { const V = Vale3D; if (V.cityAt && V.cityAt(x, y * .8)) return 'house'; } catch (e) { /* open */ } const R = _fortOn(); if (R) { const W = R.F.walls; for (let i = 0; i < W.length; i++) { const q = W[i], s = R.st.w[i]; if (s <= 0) continue; const dx = x - q.x, dz = (y - q.y) * .8, u = dx * q.c + dz * q.s, v = -dx * q.s + dz * q.c; if (Math.abs(u) < q.hw && Math.abs(v) < .2 && h < q.g + .22 + .1 * s) return i + 1; } } return 0; }
const _fortOn = () => { for (const R of _vn.on.values()) if (R.g === 'snow' && R.ph === 'play' && R.st && R.F) return R; return null; };
function _snoBalls(dt) {
  for (let i = _sno.balls.length - 1; i >= 0; i--) {
    const b = _sno.balls[i]; let gone = 0; for (let k = 0, n = Math.max(1, Math.ceil(dt / .012)); k < n && !gone; k++) {
      b.t += dt / n; const t = b.t; b.x = b.x0 + b.vx * t; b.y = b.y0 + b.vy * t / .8; b.h = b.h0 + b.vh * t - SNOW.g * t * t / 2; const g = Vale3D.stand(b.x, b.y), w = _snoWall(b.x, b.y, b.h); if (w) { gone = 1; const R = _fortOn(); if (typeof w === 'number' && R && !R.guest) { R.st.wh = R.st.wh || {}; R.st.wh[w - 1] = (R.st.wh[w - 1] || 0) + 1; if (R.st.wh[w - 1] % 2 === 0) { R.st.w[w - 1]--; vnDirty(R); } } } else if (b.h < g + .04 || t > 5) gone = 1; else gone = _snoTouch(b, g);
    } if (gone) { _sno.balls.splice(i, 1); _snoBurst(b.x, b.h, b.y); }
  }
}
function _snoBurst(x, h, y) { try { Vale3D.fx('snow', { x, y: h, z: y * .8, n: 14, up: 1, out: 1.1 }); } catch (e) { /* unseen */ } const d = _plD(x, y, _gw.px, _gw.py); if (d < 24) gardenSfx('snhit', { k: 1 / (1 + d * .14) }); }
const _snoIn = (b, x, y, g, tall) => b.h > g && b.h < g + tall && _plD(b.x, b.y, x, y) < SNOW.r;
/** Does it meet somebody. Each page answers for itself, for its villagers (the host) and for whom it threw at. */
function _snoTouch(b, g) {
  const R = _fortOn(), me = R ? vnMe(R) : -1; if (b.w !== vnSlot() && !_lp.r && _snoIn(b, _gw.px, _gw.py, g, _sno.duck ? SNOW.duck : SNOW.tall)) { if (R && me >= 0) { if (b.seat >= 0 && R.seats[b.seat] && R.seats[b.seat].x === R.seats[me].x || b.seat < 0 && _fortSeat(R, b.w) >= 0 && R.seats[_fortSeat(R, b.w)].x === R.seats[me].x) return 0; vnAct(R.i, 'hit', [me, b.seat >= 0 ? b.seat : _fortSeat(R, b.w)]); } _snoHit(b.x, b.y, 1, vnSlot()); return 1; }
  if (typeof _gll !== 'undefined') for (const [w, A] of _gll.actors) if (w !== b.w && !A.me && !A.away && Number.isFinite(A.x) && _snoIn(b, A.x, A.y, g, A.duck ? SNOW.duck : SNOW.tall)) return 1;   // (their page says what it did)
  if (R) { if (!R.guest) for (let n = 0; n < R.seats.length; n++) { if (R.seats[n].w >= 0 || n === b.seat) continue; const p = R.st.p[n], from = b.seat >= 0 ? b.seat : _fortSeat(R, b.w); if (from < 0 || R.seats[from].x === R.seats[n].x || p.out > 0) continue; if (_snoIn(b, p.x, p.y, g, p.duck ? SNOW.duck : SNOW.tall)) { _fortHit(R, n, from); playTell('hit', [b.x * 80, b.y * 80, 4, n]); _fortOuch(R, n); return 1; } } else for (let n = 0; n < R.seats.length; n++) { const p = R.st.p[n]; if (R.seats[n].w < 0 && n !== b.seat && _snoIn(b, p.x, p.y, g, p.duck ? SNOW.duck : SNOW.tall)) return 1; } return 0; }
  const M = Vale3D.street3 && Vale3D.street3.M; if (M) for (const [id, r] of M) if (r.X != null && !r.fix && b.w !== -1 && Math.abs(r.X - b.x) < 1 && _snoIn(b, r.X, r.Z / .8, r.hg || g, r.seat ? .95 : SNOW.tall)) { if (b.mine) { _snoHit(b.x, b.y, 2, 0); _snoBack(id, r); } return 1; }
  for (const [k, m] of _sno.men) if (_snoIn(b, m.x, m.y, g, 1.15)) { if (b.mine) { _snoHit(b.x, b.y, 3, 0); try { civicAsk('play', 'smhit', { k }); } catch (e) { /* it stands */ } } return 1; } return 0;
}
/** Say it, and show it here. */
function _snoHit(x, y, kind, w) { playTell('hit', [x * 80, y * 80, kind, w]); _snoOuch(x, y, kind, w); }
function _snoOuch(x, y, kind, w) {
  const V = window.Vale3D; if (!V) return; try {
    if (kind === 1) { const mine = w === vnSlot(), a = V.gamekit.actorOf(mine ? 'me' : w); if (mine) { V.act('recoil', .7); V.shake(.012, .2); gardenSfx('snoof'); } else if (a) a.gesture('recoil', .8); if (a) V.gamekit.hatOff(a, w); } else if (kind === 2) { let b = null, d = 1.3; for (const [id, r] of V.street3.M) if (r.X != null && !r.fix) { const q = Math.hypot(r.X - x, r.Z - y * .8); if (q < d) { d = q; b = r; } } if (b && b.a) { b.a.gesture('recoil', .8); V.gamekit.hatOff(b.a, b.id); } if (_plD(x, y, _gw.px, _gw.py) < 20) gardenSfx('snoof'); }
  } catch (e) { /* not in sight */ }
}
/** The people of the towns give as good as they get. */
function _snoBack(id, r) { const n = gardenHash(id + '|' + _sno.balls.length + '|' + (_sno.told = (_sno.told || 0) + 1)); if (n % 100 > SNOW.back * 100 + 25) return; const k = 1 + n % 2; for (let i = 0; i < k; i++) _sno.back.push({ id, at: _vnNow() + 1100 + i * 1500 + n % 500, miss: ((n >> 4) % 100 / 100 - .5) * .5 }); }
function _snoBackFrame() { for (let i = _sno.back.length - 1; i >= 0; i--) { const q = _sno.back[i]; if (_vnNow() < q.at) continue; _sno.back.splice(i, 1); const r = Vale3D.street3 && Vale3D.street3.M.get(q.id); if (!r || r.X == null) continue; const x = r.X, y = r.Z / .8, d = _plD(x, y, _gw.px, _gw.py); if (d > 14 || d < 1) continue; if (r.a) r.a.gesture('throw', .95); _snoSend(_snoLob(x, y, (r.hg || 0) + .85, _gw.px + (_gw.moving ? _snoFace()[0] * d * .1 : 0), _gw.py + (_gw.moving ? _snoFace()[1] * d * .12 : 0), Vale3D.stand(_gw.px, _gw.py) + (_sno.duck ? .35 : .75), q.miss), -1, -1); } }
/** A throw from here to there: off: how far to the side it goes (radians). */
function _snoLob(x, y, h, tx, ty, th, off) { const ex = tx - x, ez = (ty - y) * .8, d = Math.hypot(ex, ez), v = Math.min(10.5, 5.5 + d * .42), T = Math.max(.2, d / v), a = Math.atan2(ez, ex) + (off || 0) * .35; return { x: x + Math.cos(a) * .3, y: y + Math.sin(a) * .3 / .8, h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vh: Math.min(7, (th - h + SNOW.g * T * T / 2) / T) }; }
Object.assign(_play.on, {
  ball(w, a) { if (a.length < 8) return; const v = [a[3], a[4], a[5]].map(n => n / 100); if (Math.hypot(...v) > 22) return; _snoAir({ x: a[0] / 80, y: a[1] / 80, h: a[2] / 100, vx: v[0], vy: v[1], vh: v[2] }, a[6] - 1, a[7] - 1); const A = _gll.actors.get(w); if (A && a[6] - 1 === w) try { const b = Vale3D.gamekit.actorOf(w); if (b) b.gesture('hurl', .5); } catch (e) { /* far */ } if (_plD(a[0] / 80, a[1] / 80, _gw.px, _gw.py) < 16) gardenSfx('snthrow', { k: .5 }); },
  hit(w, a) { if (a.length < 4) return; if (a[2] === 4) { const R = _fortOn(); if (R && R.seats[a[3]]) _fortOuch(R, a[3]); return; } _snoOuch(a[0] / 80, a[1] / 80, a[2], a[3]); },
  duck(w, a) { const A = _gll.actors.get(w); if (A) A.duck = !!a[0]; },
});
/* ---------- a snowman ---------- */
const gardenSnowmen = () => [..._sno.men.values()];
function _snoMenRead() { if (typeof civicKeys !== 'function') return; const seen = new Set(); try { for (const k of civicKeys('x.play.sm-')) { const v = civicGet(k); if (!v || !v.x || !_snoLies(v.x / 10, v.y / 10)) continue; seen.add(k); const m = _sno.men.get(k); if (m && (v.hit || 0) > m.hit) { const V = window.Vale3D; if (V && _plD(m.x, m.y, _gw.px, _gw.py) < 30) { V.fx('snow', { x: m.x, y: V.stand(m.x, m.y) + .9, z: m.y * .8, n: 24, up: 1.2, out: 1 }); gardenSfx('snhit'); } } _sno.men.set(k, { k, x: v.x / 10, y: v.y / 10, h: (v.h || 0) / 100, look: v.l || 0, hit: v.hit || 0 }); } } catch (e) { return; } for (const k of _sno.men.keys()) if (!seen.has(k)) _sno.men.delete(k); }
if (typeof civicOn === 'function') civicOn('play', (verb, v) => {
  if (!v || typeof _cvRole === 'function' && _cvRole() !== 'own') return; const n = (q, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(q) || 0))), L = () => civicKeys('x.play.sm-').map(k => [k, civicGet(k)]).filter(q => q[1]);
  if (verb === 'sm') { const all = L(); if (all.length >= SNOW.men) civicPut(all.sort((a, b) => (a[1].t || 0) - (b[1].t || 0))[0][0], null); let i = 0; while (civicGet('x.play.sm-' + i)) i++; const last = Math.max(0, ...all.map(q => q[1].t || 0)); civicPut('x.play.sm-' + i, { x: n(v.x, 1, GARDEN_WORLD.cols * 10), y: n(v.y, 1, GARDEN_WORLD.rows * 10), h: n(v.h, -315, 315), l: n(v.l, 0, 9999), hit: 0, t: last + 1 }); }
  if (verb === 'smhit' && /^x\.play\.sm-\d{1,3}$/.test(String(v.k))) { const m = civicGet(v.k); if (!m) return; const hit = (m.hit || 0) + 1; civicPut(v.k, hit > 6 ? null : Object.assign({}, m, { hit })); }
});
function _snoMan() { if (!_sno.sm) { _sno.sm = { x: _gw.px + _snoFace()[0] * .8, y: _gw.py + _snoFace()[1] * .8 / .8, n: 0 }; if (!_gwFree(_sno.sm.x, _sno.sm.y)) { _sno.sm = null; return; } } const S = _sno.sm; S.n++; try { Vale3D.act('scoop', 1.3); Vale3D.fx('snow', { x: S.x, y: Vale3D.stand(S.x, S.y) + S.n * .3, z: S.y * .8, n: 18 }); } catch (e) { /* flat */ } gardenSfx('snscoop'); if (S.n < 3) return; _sno.sm = null; const f = _snoFace(); try { civicAsk('play', 'sm', { x: Math.round(S.x * 10), y: Math.round(S.y * 10), h: Math.round(Math.atan2(-f[0], -f[1]) * 100), l: gardenHash('sm' + Math.round(S.x * 9) + _gdToday()) % 9999 }); } catch (e) { /* it melts */ } gardenSfx('plaway'); const W = _wdG(); W['sm.n'] = (Number(W['sm.n']) || 0) + 1; _wdSave(); }
playRows((px, py) => { const out = [], S = _sno.sm; if (!_snoFree() || playRound()) return out; if (S && _plD(S.x, S.y, px, py) < 1.8) out.push({ act: 'sm-more', key: 'sm-more', id: 'sm-more', src: 'sm-more', kind: 'room', x: S.x, y: S.y, stand: { x: S.x, y: S.y }, pri: 2.5, words: S.n === 1 ? 'Roll its middle' : 'Give it a head', run: _snoMan }); else if (S) _sno.sm = null; return out; });
/* ---------- the forts ---------- */
/** Two walls apiece at either end of the most open line across the square, found on the plan. */
function fortPlan(T) { if (T.fort === undefined) T.fort = playSolve('fort.' + T.i, () => _fortMake(T)); return T.fort; }
playWarm((T) => (T.fort !== undefined || !_snoLies(T.x, T.y) ? null : ['fort.' + T.i, () => _fortMake(T), (F) => { T.fort = F; }]));
function* _fortMake(T) {
  const O = playOpen(T), G = _ctyGraph(); let b = null, bs = 0; for (const [ox, oy] of [[0, 0], [3, 0], [-3, 0], [0, 3.5], [0, -3.5], [5, 4], [-5, 4], [5, -4], [-5, -4]]) for (let a = 0; a < 8; a++) { yield; const u = a * Math.PI / 8, c = Math.cos(u), s = Math.sin(u), x = O.x + ox, y = O.y + oy; if (_plyMark(x, y) < 1) continue; let n = 0, lo = 0, hi = 0; for (const d of [-1, 1]) { let q = 0; while (q < 8.5 && G.open(x + c * d * q, y + s * d * q / .8, .3)) q += .5; if (d < 0) lo = q; else hi = q; } const l = Math.min(lo, hi); if (l < 4) continue; for (let i = -6; i <= 6; i++) for (let j = -3; j <= 3; j++) if (G.open(x + c * i * l / 6 - s * j * .8, y + (s * i * l / 6 + c * j * .8) / .8, .2) && playStand(x + c * i * l / 6 - s * j * .8, y + (s * i * l / 6 + c * j * .8) / .8, .2)) n++; const v = n + l * 6 - (_plRails(x, y) < 5 ? 8 : 0); if (v > bs) { bs = v; b = { x, y, c, s, l: Math.min(7, l - .8) }; } }
  if (!b) return null; const walls = [], put = (d, along, side, hw) => walls.push({ x: b.x + b.c * d * along - b.s * side, y: b.y + (b.s * d * along + b.c * side) / .8, c: -b.s, s: b.c, hw, side: d < 0 ? 0 : 1 }); for (const d of [-1, 1]) { put(d, b.l - .9, -1.35, .8); put(d, b.l - .9, 1.35, .8); put(d, b.l - 2.4, 0, .75); } b.walls = walls.filter(w => playStand(w.x, w.y, .15) && _plRails(w.x, w.y) > .5); b.home = (side, k) => { const d = side ? 1 : -1, o = [0, -1.35, 1.35][k % 3]; return { x: b.x + b.c * d * (b.l + .1) - b.s * o, y: b.y + (b.s * d * (b.l + .1) + b.c * o) / .8 }; }; return b;
}
const _fortSeat = (R, w) => R.seats.findIndex(q => q.w === w);
const _fortAt = (R, n) => { const q = R.seats[n]; if (!q) return null; if (q.w < 0) return R.st.p[n]; const w = _crWho(R, n); return w ? { x: w.x, y: w.y, duck: q.w === vnSlot() ? _sno.duck : !!w.duck } : null; };
const _fortNow = (R) => vnAge(R) / 1000;
function _fortHit(R, n, from) { const S = R.st, p = S.p[n]; if (S.f !== 1 || p.out > 0 || from < 0 || !R.seats[from] || R.seats[from].x === R.seats[n].x) return; p.hp--; S.g[R.seats[from].x]++; R.seats[from].sc++; p.k = (p.k || 0) + 1; if (p.hp <= 0) { p.out = SNOW.sit; p.hp = SNOW.hits; } vnDirty(R); if (S.g[R.seats[from].x] >= SNOW.goal) { S.f = 2; S.end = _fortNow(R); } }
function _fortOuch(R, n) { try { const a = Vale3D.gamekit.folkOf('fort' + R.r + '.' + n); if (a) { a.gesture('recoil', .8); Vale3D.gamekit.hatOff(a, n); } } catch (e) { /* far */ } gardenSfx('snoof', { k: .6 }); }
/** A villager on one side: ducks behind the wall, scoops, comes up, picks somebody and throws. */
function _fortFolk(R, n, dt) {
  const S = R.st, p = S.p[n], now = _fortNow(R), M = (R.ai || (R.ai = {}))[n] || (R.ai[n] = { r: vnRand(R, 'snow' + n), n: 3, at: now + 1 + n * .4, spot: null }); if (p.out > 0) { p.sp = 0; p.duck = 0; return; } const side = R.seats[n].x, W = R.F.walls.filter((w, i) => w.side === side && S.w[i] > 0); if (!M.spot || now > M.move) { M.move = now + 7 + M.r() * 8; const w = W[Math.floor(M.r() * W.length)], d = side ? 1 : -1, o = (M.r() - .5) * 1.1; M.spot = w ? { x: w.x + R.F.c * d * .5 + w.c * o, y: w.y + (R.F.s * d * .5 + w.s * o) / .8 } : R.F.home(side, n); }
  const ex = M.spot.x - p.x, ez = (M.spot.y - p.y) * .8, d = Math.hypot(ex, ez); if (d > .15) { const v = Math.min(2.4, d * 4); p.x += ex / d * v * dt; p.y += ez / d * v * dt / .8; p.sp = v; p.yaw = Math.atan2(ex, ez); p.duck = 0; return; } p.sp = 0;
  const foes = R.seats.map((q, i) => i).filter(i => R.seats[i].x !== side && !(S.p[i].out > 0)), t = foes.length ? foes[Math.floor(now / 5 + n) % foes.length] : -1, q = t >= 0 ? _fortAt(R, t) : null; if (q) p.yaw = Math.atan2(q.x - p.x, (q.y - p.y) * .8); if (now < M.at) { p.duck = M.up && now < M.up ? 0 : 1; return; } if (!M.n) { M.n = 2 + Math.floor(M.r() * 2); M.at = now + 1.7 + M.r(); p.duck = 1; return; } if (!M.up || now > M.up) { M.up = now + .75 + M.r() * .5; M.at = now + .5; M.go = 1; p.duck = 0; return; }
  if (M.go && q) { M.go = 0; M.n--; const h = Vale3D.stand(p.x, p.y) + .85; p.th = (p.th || 0) + 1; _snoSend(_snoLob(p.x, p.y, h, q.x, q.y, Vale3D.stand(q.x, q.y) + (q.duck ? .5 : .75), (M.r() + M.r() - 1) * .62), -1, n); M.at = M.up = now + .25; } M.at = now + .8 + M.r() * 1.6;
}
const _fortBlank = (R) => ({ f: 0, t: 0, g: [0, 0], w: (R.F ? R.F.walls : []).map(() => SNOW.wall), p: R.seats.map(() => ({ x: 0, y: 0, yaw: 0, sp: 0, duck: 0, hp: SNOW.hits, out: 0, k: 0 })) });
const _fortSet = (R) => { if (!R.F) { const T = _plTownOf(R); R.F = T && fortPlan(T); if (R.F) for (const w of R.F.walls) { try { w.g = Vale3D.stand(w.x, w.y); } catch (e) { w.g = 0; } } } return R.F; };
vnAdd('snow', {
  walk: true, team: true, late: true, mid: (R, T) => _fortSet(R) || T,
  setup(R) { _fortSet(R); const H = R.seats.map((q, n) => n).filter(n => R.seats[n].w >= 0), L = H.concat(R.seats.map((q, n) => n).filter(n => R.seats[n].w < 0)), half = Math.ceil(L.length / 2); if (R.u === 2) L.forEach((n, i) => { R.seats[n].x = i % 2; }); else L.forEach((n, i) => { R.seats[n].x = i < half ? 0 : 1; }); R.st = _fortBlank(R); const c = [0, 0]; R.seats.forEach((q, n) => { const h = R.F.home(q.x, c[q.x]++); Object.assign(R.st.p[n], h); }); },
  blank: (R) => { _fortSet(R); return _fortBlank(R); },
  state(R) { const S = R.st; return [S.f, S.t * 10, S.g[0], S.g[1], S.w.length, ...S.w, ...S.p.flatMap(p => [p.x * 80, p.y * 80, p.yaw * 1000, p.sp * 100, p.duck ? 1 : 0, p.hp, p.out * 10, p.k])]; },
  read(R, a) { const S = R.st, me = vnMe(R), was = S.f; S.f = a[0]; S.t = a[1] / 10; S.g = [a[2], a[3]]; const n = a[4]; S.w = a.slice(5, 5 + n); R.seats.forEach((q, i) => { const o = 5 + n + i * 8, p = S.p[i] || (S.p[i] = { x: 0, y: 0, yaw: 0, sp: 0 }); if (a[o] == null) return; const x = a[o] / 80, y = a[o + 1] / 80; if (!p.x || _plD(p.x, p.y, x, y) > 4) { p.x = x; p.y = y; } p.tx = x; p.ty = y; p.yaw = a[o + 2] / 1000; p.sp = a[o + 3] / 100; p.duck = a[o + 4]; p.hp = a[o + 5]; p.out = a[o + 6] / 10; p.k = a[o + 7]; }); if (S.f === 1 && was === 0 && me >= 0) gardenSfx('plbell'); },
  act(R, s, k, a) { if (k === 'hit' && a[0] === s) { if (_vnNow() < (R.st.p[s].safe || 0)) return null; R.st.p[s].safe = _vnNow() + 350; _fortHit(R, s, a[1]); return { now: 1 }; } return null; },
  tick(R, dt) {
    const S = R.st, now = _fortNow(R); if (!_fortSet(R)) { vnEnd(R); return; } if (S.f === 0 && now > 4) { S.f = 1; vnDirty(R); if (vnMe(R) >= 0) gardenSfx('plbell'); } S.t = Math.max(0, 4 + SNOW.turn - now); for (const p of S.p) if (p.out > 0) p.out = Math.max(0, p.out - dt); if (S.f === 1) { R.seats.forEach((q, n) => { if (q.w < 0) _fortFolk(R, n, dt); }); if (S.t <= 0) { S.f = 2; S.end = now; } } if (S.f === 2 && now > S.end + 2.5) { vnEnd(R); return; } if (_vnNow() - (R.told || 0) > 150) { R.told = _vnNow(); vnDirty(R); }
  },
  places: (R) => { const g = R.st.g, n = R.seats.length; return R.seats.map(s => (g[0] === g[1] ? 1 : g[s.x] > g[1 - s.x] ? 0 : n - 1)); }, note: (R, s) => R.seats[s].sc,
  over(R, me) { const g = R.st.g, t = R.seats[me].x; return g[0] === g[1] ? `${g[0]} all. Both forts claim it and go for soup.` : g[t] > g[1 - t] ? `The fort is ours, ${g[t]} to ${g[1 - t]}.` : `Theirs, ${g[1 - t]} to ${g[t]}. There is snow in places you did not know you had.`; },
  chip: (R, n) => (R.seats[n].x === (vnMe(R) >= 0 ? R.seats[vnMe(R)].x : 0) ? 'us ' : 'them ') + R.seats[n].sc,
  hud(R, me) { const S = R.st, t = Math.ceil(S.t), p = S.p[me], my = R.seats[me].x; if (S.f === 0) return { say: 'To your wall. Fill your pockets.', keys: _snoKeys() }; if (p && p.out > 0) return { say: `Down in the snow for ${Math.ceil(p.out)}.` }; return { say: `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}   ${S.g[my]} : ${S.g[1 - my]}   ${p ? '●'.repeat(Math.max(0, p.hp)) + '○'.repeat(Math.max(0, SNOW.hits - p.hp)) : ''}`, keys: _snoKeys() }; },
  key: () => false,
  out(R, me, dt) { const S = R.st; if (R.ph !== 'play' || !S || !_fortSet(R)) return; if (!R.led) { R.led = 1; const c = R.seats.slice(0, me).filter(q => q.x === R.seats[me].x).length, h = R.F.home(R.seats[me].x, c); playPut(h.x, h.y, 1); _sno.n = 3; } if (R.guest) for (let n = 0; n < S.p.length; n++) { const p = S.p[n]; if (R.seats[n] && R.seats[n].w < 0 && p.tx != null) { p.tx += Math.sin(p.yaw) * p.sp * dt; p.ty += Math.cos(p.yaw) * p.sp * dt / .8; const k = 1 - Math.exp(-dt * 9); p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; } } for (let i = 0; i < R.F.walls.length; i++) { const w = R.F.walls[i]; if (S.w[i] <= 0) continue; const dx = _gw.px - w.x, dz = (_gw.py - w.y) * .8, u = dx * w.c + dz * w.s, v = -dx * w.s + dz * w.c; if (Math.abs(u) < w.hw + .1 && Math.abs(v) < .34) { const q = (v < 0 ? -.34 : .34) - v; _gw.px -= w.s * q; _gw.py += w.c * q / .8; } } const p = S.p[me]; if (p && p.out > 0) { if (!R.sat) { R.sat = { x: _gw.px, y: _gw.py }; gardenSfx('snoof'); } _gw.px = R.sat.x; _gw.py = R.sat.y; _gw.path = []; try { Vale3D.act('ground', .3); } catch (e) { /* flat */ } _sno.down = 0; } else R.sat = null; },
  close() { _sno.n = 0; _sno.down = 0; },
  robot(R, s, now) { if (now < (R.bt || 0) || !R.st || R.st.f !== 1) return; R.bt = now + 1400; const f = R.seats.findIndex((q) => q.x !== R.seats[s].x), q = _fortAt(R, f), h = _fortAt(R, s); if (q && h) _snoSend(_snoLob(h.x, h.y, .85, q.x, q.y, .7, 0), vnSlot(), -1); },
});
const _snoKeys = () => (_sno.n ? [['E', 'hold and let go: throw'], ['C', _sno.duck ? 'stand up' : 'duck'], [String(_sno.n), _sno.n === 1 ? 'snowball' : 'snowballs']] : [['E', 'scoop up snow'], ['C', _sno.duck ? 'stand up' : 'duck']]);
playAdd('snow', { words: 'Snow forts', on: (T) => _snoLies(T.x, T.y) && !!fortPlan(T), run: (T) => playPick(T, 'snow') });
/* ---------- the keys, and every frame ---------- */
const _snoFort = () => { const R = playRound(); return R && R.g === 'snow' && R.ph === 'play' ? R : null; };
const _snoAt = () => (_sno.n > 0 || _sno.ready || _snoFort()) && _snoFree();
function gardenSnowStart() { if (!_snoFree() || !_snoLies(_gw.px, _gw.py)) return false; _snoScoop(); _sno.idle = _vnNow() + 25000; return true; }
{ const key = (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey || _vnTyping(ev.target) || typeof _gw === 'undefined' || !_gw.on || _vnh.pick || !_snoAt()) return; const k = ev.key.toLowerCase(), down = ev.type === 'keydown', R = _snoFort(); if (vnBusy() && !R) return; if (k === 'escape' && down && !R) { _sno.n = 0; _sno.down = 0; _snoDuck(false); ev.preventDefault(); ev.stopImmediatePropagation(); return; }
  if (k === 'c') { if (down && !ev.repeat) _snoDuck(!_sno.duck); } else if (k === 'e') { if (down) { if (ev.repeat) { /* held */ } else if (R && R.st.p[vnMe(R)].out > 0) { /* sat in it */ } else if (_sno.n) _sno.down = _vnNow(); else if (!_sno.ready) _snoScoop(); } else if (_sno.down) _snoGo(); } else return; ev.preventDefault(); ev.stopImmediatePropagation(); _sno.idle = _vnNow() + 25000;
}; window.addEventListener('keydown', key, true); window.addEventListener('keyup', key, true); }
function _snoDuck(on) { if (_sno.duck === on) return; _sno.duck = on; playTell('duck', [on ? 1 : 0]); }
playEach((dt) => {
  if (_sno.ready && _vnNow() > _sno.ready) { _sno.ready = 0; _sno.n = _sno.to; } if (_sno.balls.length) _snoBalls(Math.min(dt, .1)); if (_sno.back.length) _snoBackFrame(); if (_sno.duck && (_gw.moving || !_snoFree())) _snoDuck(false); if (_sno.duck && !_sno.down) try { Vale3D.act('crouch', .25); } catch (e) { /* flat */ }
  if (_sno.n && !_snoFort() && (_vnNow() > (_sno.idle || 0) || !_snoFree())) { _sno.n = 0; _sno.down = 0; } if ((_sno.rows = (_sno.rows || 0) - dt) <= 0) { _sno.rows = 1.1; _snoMenRead(); }
  let h = _sno.hint; const on = _sno.n && !vnBusy() && !_vnh.pick && _snoFree(); if (!on) { if (h) { h.remove(); _sno.hint = null; } return; } const box = _vnHost(); if (!box) return; if (!h || !h.isConnected) { h = _sno.hint = document.createElement('div'); h.className = 'vn-hud'; box.appendChild(h); h.sig = ''; } const L = _snoKeys().concat([['Esc', 'brush off your hands']]), s = JSON.stringify(L); if (h.sig !== s) { h.sig = s; h.innerHTML = `<div class="vn-keys">${L.map(q => `<span class="vn-k"><kbd>${esc(q[0])}</kbd>${esc(q[1])}</span>`).join('')}</div>`; }
});
{ /* eslint-disable no-func-assign */
  const n2 = gartActNearby; gartActNearby = function () { return _snoAt() ? [] : n2.apply(this, arguments); };
  /* the ring's own 'Make a snowball' (94-garden-phys-2world.js) is this now, and a snowman beside it */
  const r0 = gardenPhysRing; gardenPhysRing = function () { const L = r0(), i = L.findIndex(q => q.key === 'phsnow'), here = _snoFree() && !vnBusy() && _snoLies(_gw.px, _gw.py); if (i >= 0) L.splice(i, 1); if (here && !gardenPhysHolding()) L.push({ key: 'phsnow', act: 'loose', words: 'Scoop up some snow', icon: 'cloud', run: gardenSnowStart }, { key: 'phman', act: 'loose', words: 'Build a snowman', icon: 'snowflake', run: () => { _snoMan(); return true; } }); return L; };
  /* eslint-enable no-func-assign */ }
Object.assign(_gsSfx, {
  snscoop: (c, o, t) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * .12, { type: 'bandpass', f: 1300 + i * 240, q: .8, a: .02, d: .09, peak: .07 }); },
  snthrow: (c, o, t, R, x) => { _gsHiss(c, o, t, { type: 'bandpass', f: 700, f2: 1500, q: .9, a: .03, d: .16, peak: .08 * ((x && x.k) || 1) }); },
  snhit: (c, o, t, R, x) => { const k = (x && x.k) || 1; _gsHiss(c, o, t, { type: 'lowpass', f: 1500, f2: 420, q: .6, a: .001, d: .13, peak: .22 * k }); _gsTone(c, o, t, { type: 'triangle', f: 150, f2: 80, a: .001, d: .07, peak: .12 * k, lp: 500 }); },
  snoof: (c, o, t, R, x) => { const k = (x && x.k) || 1; _gsTone(c, o, t, { type: 'sawtooth', f: 210, f2: 120, a: .012, d: .17, peak: .06 * k, lp: 700 }); },
});
