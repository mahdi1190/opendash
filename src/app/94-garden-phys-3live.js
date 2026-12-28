/* ============================================================
   LOOSE THINGS WITH FRIENDS (gl:ph; the row's shape: 94-garden-phys-1rules.js). Whoever touched a thing last speaks for it, at once, on their own screen; the others run the same simulation on from what they
   last heard and ease the difference away. A touch makes the thing's number `n` one higher: the higher number wins, and of two alike the lower slot. The host keeps the record: it passes everything on, gives the
   whole list to whoever comes in, speaks for what nobody speaks for any more, and says the list over again now and then.
     gardenPhysLive(dt)      once a picture: what I have to say        gardenPhysTell(o, st)  one row, now
     gardenPhysIn(ev, w)     rows from w (its slot; 0 the host)        gardenPhysJoin(f)      the list, for somebody who has just come in
     gardenPhysLeft(w)       somebody left: what was in their hands falls, what they spoke for is the host's
   ============================================================ */
const _gpl2 = { out: new Map(), at: -9, budget: [], heal: 0, healI: 0, sent: 0, got: 0, late: 0, jump: 0, say: -9 };
function _gpxPeers() { if (typeof _gll === 'undefined') return ''; if (_gll.role === 'visit') return _glvLive() && _glv.mode !== 'thin' ? 'visit' : ''; return _glhAnyone() ? 'host' : ''; }
function _gpxSend(l, to, j) { const body = { l }; if (j) body.j = 1; _gpl2.sent += l.length; const p = _gll.role === 'visit' ? _glvSend('ph', body) : _glhSend(to || 'all', 'ph', body); if (p && p.catch) p.catch(() => { /* the next one says it again */ }); }
function gardenPhysTell(o, st) { if (_gpxPeers() && o.b) _gpl2.out.set(o.id, gardenLooseRow(o, st)); }
function _gpxSt(o) { const b = o.b; return (b.held ? GPX_ST.held : b.rest ? GPX_ST.rest : 0) | (o.kicked ? GPX_ST.kick : 0); }
function gardenPhysLive(dt) {
  const role = _gpxPeers(), t = _gpx.t, me = _gpxMine(), L = _gpl2, was = _gpx.role; _gpx.role = role || (typeof _gll !== 'undefined' && _gll.role === 'visit' ? 'visit' : ''); if (was !== _gpx.role && (was === 'visit' || _gpx.role === 'visit')) _gpxFresh();
  if (!role) { L.out.clear(); for (const o of _gpx.near) { o.say = 0; o.kicked = 0; if (o.b && o.n && !_gpx.role && o.own && o.held < 0) o.own = 0; } return; }
  let far = 0; for (const o of _gpx.near) {
    const b = o.b; if (!b || !o.n) continue; if (o.own !== me) { if (role === 'host' && o.held < 0 && !b.rest && t - o.heard > GPX.lost) { o.own = 0; o.n++; o.say = 1; } else if (o.held >= 0 && role === 'host' && t - o.heard > 14) { o.held = -1; b.held = false; o.own = 0; o.n++; o.say = 1; _gpx.W.wake(b); } else { o.say = 0; o.kicked = 0; } if (o.own !== me) continue; }
    const wait = b.held ? 4 : L.budget.length > GPX.min * .7 ? GPX.thin : GPX.every; if (o.say && t - o.said > .045 || !b.rest && t - o.said > wait || b.rest && o.rest1 !== o.n + '|' + b.x.toFixed(2) + b.z.toFixed(2) + b.h.toFixed(2)) { L.out.set(o.id, gardenLooseRow(o, _gpxSt(o))); if (o.say || o.kicked) far = 1; o.said = t; o.say = 0; o.kicked = 0; o.rest1 = b.rest ? o.n + '|' + b.x.toFixed(2) + b.z.toFixed(2) + b.h.toFixed(2) : ''; }
  }
  if (role === 'host' && t - L.heal > 6) { L.heal = t; const all = _gpx.list.filter(o => o.b && o.away && o.n); for (let i = 0; i < Math.min(6, all.length); i++) { const o = all[L.healI++ % all.length]; if (!L.out.has(o.id) && (o.own === me || o.b.rest)) L.out.set(o.id, gardenLooseRow(o, _gpxSt(o) & ~GPX_ST.kick)); } }
  if (!L.out.size) return; while (L.budget.length && t - L.budget[0] > 60) L.budget.shift(); let sec = 0; for (let i = L.budget.length - 1; i >= 0 && t - L.budget[i] < 1; i--) sec++;
  if (sec >= GPX.sec || L.budget.length >= GPX.min || t - L.at < (far ? .045 : .1) || _gllQ.list.length > 8) return; L.at = t; L.budget.push(t); const l = []; for (const [k, r] of L.out) { l.push(r); L.out.delete(k); if (l.length >= GL_PH.rows) break; } _gpxSend(l);
}
/** Into another garden or home again: everything stands where the map has it. */
function _gpxFresh() { _gpx.hold = null; for (const o of [..._gpx.list]) { if (!o.home) _gpxDrop(o); else { o.n = 0; o.own = 0; o.say = 0; if (o.b) _gpxHome(o); } } _gpx.gone.clear(); _gpl2.out.clear(); }
function gardenPhysIn(ev, w) {
  if (!gardenPhysOn() || !Array.isArray(ev.l)) return; _gpxMake(); const W = _gpxWorld(), t = _gpx.t, me = _gpxMine();
  for (const s of ev.l) {
    const r = gardenLooseRead(s); if (!r || _gpx.gone.has(r.id)) continue; _gpl2.got++; let o = _gpx.by.get(r.id); if (r.st & GPX_ST.broke) { if (o) { _gpxFeel({ o, v: 4, x: r.x, h: r.h, z: r.z, broke: 1 }); if (o.home) { o.n = r.n; _gpxBody(o); _gpxHome(o); } else _gpxDrop(o); } else _gpx.gone.set(r.id, t); continue; }
    if (!o) { const k = gardenLooseKindOf(r.id); if (!k || _gpx.list.length > 400) continue; o = _gpxThing(r.id, k, r.s, null); }
    if (r.n < o.n || r.n === o.n && r.own > o.own) { _gpl2.late++; if (_gpx.role !== 'visit' && o.b) o.say = 1; continue; }   // (somebody touched it since: the host says so again)
    const mineWas = o.own === me && o.n > 0, first = !o.b; if (mineWas && r.own !== me && _gpx.hold === o) { _gpx.hold = null; try { const A = _gll.actors.get(r.own); gardenToast((A && A.n || 'Your friend') + ' had it first.', { icon: 'hand' }); } catch (e) { /* no matter */ } } if (r.own === me && w !== me && mineWas && r.n === o.n) continue;   // (my own words come back)
    const b = _gpxBody(o, first ? r : null), sx = o.dx, sh = o.dh, sz = o.dz, from = o.own; o.n = r.n; o.own = r.own; o.heard = t; o.s = r.s; o.away = 1; o.seen = Math.max(o.seen, t - GPX.home * .5); o.say = 0;
    if (r.st & GPX_ST.home) { _gpxHome(o); continue; } const held = r.st & GPX_ST.held, rest = r.st & GPX_ST.rest; if (held) { if (o.held < 0) { o.from = [sx, sh, sz]; o.takeT = t; } o.held = r.own; b.held = true; b.rest = 0; b.x = r.x; b.h = r.h; b.z = r.z; continue; } if (o.held >= 0) { o.held = -1; b.held = false; o.high = 1; }
    const k = rest ? 0 : GPX.ahead; W.place(b, r.x + r.vx * k, r.h + (r.vh > .3 || r.vh < -.3 ? r.vh * k : 0), r.z + r.vz * k, r.q); const g = _gpxFloor(b.x, b.z, b.h, o.s), low = b.h - W.low(b); if (low < g - .03 && low > g - .5) b.h += g - low; if (low > g + .13) o.high = 1; if (rest) W.sleep(b); else { W.throw(b, r.vx, r.vh, r.vz, r.wx, r.wy, r.wz); }
    const ox = sx - b.x, oh = sh - b.h, oz = sz - b.z, d = Math.hypot(ox, oh, oz); if (first || d > GPX.jump) { if (!first) _gpl2.jump++; o.cut = 1; } else { o.off[0] = ox; o.off[1] = oh; o.off[2] = oz; } if (d > (_gpl2.worst || 0) && !first) _gpl2.worst = d;
    if (!_gpx.near.includes(o)) _gpx.near.push(o); if (r.st & GPX_ST.kick && from !== me | 1) { _gpx.hits.push({ o, v: 5, x: r.x, h: r.h, z: r.z, kick: 1 }); try { if (window.Vale3D.physActor) Vale3D.physActor(r.own, 'kicked'); } catch (e) { /* not in sight */ } }
  }
}
function gardenPhysJoin(f) { if (!_gpx.W) return; const l = _gpx.list.filter(o => o.b && o.away && o.n).map(o => gardenLooseRow(o, _gpxSt(o) & ~GPX_ST.kick)); for (let i = 0, k = 0; i < l.length && i < 240; i += GL_PH.rows, k++) setTimeout(() => { try { _gpxSend(l.slice(i, i + GL_PH.rows), f, 1); } catch (e) { /* gone again */ } }, 300 + k * 160); }
function gardenPhysLeft(w) { if (_gpx.role === 'visit') return; for (const o of _gpx.list) if (o.own === w && o.b && w) { o.own = 0; o.n++; o.say = 1; if (o.held === w) { o.held = -1; o.b.held = false; o.high = 1; o.b.h = Math.max(o.b.h, _gpxFloor(o.b.x, o.b.z, 99, o.s) + .3); _gpx.W.throw(o.b, 0, 0, 0); } } }
/** Whose hands is it in, on this screen: the thing slot w carries, or null. */
function gardenPhysHeldBy(w) { for (const o of _gpx.near) if (o.held === w && o.b && o.b.held && o !== _gpx.hold) return o; return null; }
