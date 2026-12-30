/* ============================================================
   VENUE GAMES, the engine every game at a lane, a table, a stage or a pitch runs on (rows and message rules: 94-garden-venue-0rules.js).
   One round per place ('bowling:1' is the first lane of the hall `venue-bowling`), several at once. The host's page decides; on your own you are the host.
     vnOpen(i, g, u)   vnJoin(i)   vnReady(i, on)   vnAct(i, k, a)   vnLeave(i)   vnRound(i)   vnMe(R) -> my seat or -1   vnBusy() -> the round I am playing
     vnAdd(g, impl)    a game. impl:
       setup(R)                 the host: R.st for a new round                blank(R)      a guest: an empty R.st to read into
       act(R, s, k, a)          the host: null = not now. { a, wait (or until()), then } = everyone plays the move (play), and after `wait` ms the host runs then(). { now: 1 } = done at once
       play(R, s, k, a, z)      every page: show the move (3D reads R.fx)      think(R, s)   the host: a villager's move { k, a } or null
       state(R) -> ints   read(R, b)        tick(R, dt) the host, 20 times a second       places(R) -> place per seat, or stars(R) -> 0..3
       team                     true: several may win (places gives every winner 0)
       note(R, s)               the record's number for that seat              run(R)   every page: carry the shown move on (time, not frames)      heard(R, s, k, a)   a word for one player's eyes only
     A round R: { i, g, u, ph 'open'|'play'|'end', r, q, s (whose turn), t0, seats: [{ w (friend's slot, 0 the host, -1 a villager), f, rdy, sc, x }], st, fx }
   Friends: gl:vn (see the rules file). State goes out on every change and every 4 s; a guest who hears nothing for 18 s puts the round away.
   ============================================================ */
const _vn = { on: new Map(), impl: {}, tm: 0, wired: false, role: '', out: 0, talk: [], hear: new Set(), asks: new Map() };
const vnAdd = (g, impl) => { _vn.impl[g] = impl; };
const _vnNow = () => performance.now();
const vnRole = () => (typeof _gll !== 'undefined' && _gll.role === 'visit' && _glvLive() ? 'visit' : 'host');
const vnSlot = () => (vnRole() === 'visit' ? _glv.w : 0);
const vnRound = (i) => _vn.on.get(i) || null;
const vnMe = (R) => (R ? R.seats.findIndex(s => s.w === vnSlot()) : -1);
const vnBusy = () => { for (const R of _vn.on.values()) if (vnMe(R) >= 0) return R; return null; };
/** Is there a place for one more? Before it begins: up to the game's most. While it runs: a villager's chair, or a game that anybody may walk into. */
function vnRoom(R) { const G = VENUE_GAMES[R.g], I = _vn.impl[R.g]; return R.ph === 'open' ? R.seats.length < G.max : R.ph === 'play' && (R.seats.some(s => s.w < 0) && I.late !== false || !!(I.grow || I.joins) && R.seats.length < G.max); }
const vnAge = (R) => Math.max(0, _vnNow() - R.t0);
const vnRand = (R, n) => gardenRand('vn' + R.r + '.' + n);
/** What a seat is called. */
function vnName(R, s) { const q = R.seats[s]; if (!q) return ''; if (q.w === vnSlot()) return 'You'; if (q.w < 0) { const f = VALE_FOLK[q.f % VALE_FOLK.length]; return f ? f.name : 'A villager'; } const A = _gll.actors.get(q.w); return A && A.n || (q.w === 0 ? 'Your host' : 'A friend'); }
const vnFolkId = (R, s) => { const q = R.seats[s]; return q && q.w < 0 ? VALE_FOLK[q.f % VALE_FOLK.length].id : ''; };

/* ---------- the wire ---------- */
function _vnTell(v, fid) { if (vnRole() !== 'host' || typeof _gll === 'undefined' || _gll.role !== 'host' || !_glhAnyone()) return; try { _glhSend(fid || 'all', 'vn', { v }); } catch (e) { /* the line is down: the next state says it again */ } }
function _vnAsk(v) { if (v.e === 'open' || v.e === 'join' || v.e === 'ready' || v.e === 'leave') _vn.asks.set(v.i, { v, t: _vnNow(), n: 0 }); try { return _glvSend('vn', { v }); } catch (e) { return null; } }
/* A place taken, ready, a place left: asked again until the host's state shows it (one word in ten can be lost). Each of them may arrive twice and it is the same. A throw or a card is not said again: it might be a second one. */
function _vnAskSeen(v) {
  const A = _vn.asks.get(v.i); if (!A) return; const l = v.l && v.l.find(q => q[0] === vnSlot()), e = A.v.e;
  if (e === 'leave' ? !l : e === 'ready' ? !l || v.ph === 'play' || (v.ph === 'open' && l[2] === A.v.n) : l || v.e === 'stop') _vn.asks.delete(v.i);
}
function _vnAskAgain(now) {
  for (const [i, A] of _vn.asks) { if (now - A.t < 1600) continue; if (A.n >= 4 || vnRole() !== 'visit') { _vn.asks.delete(i); continue; } A.n++; A.t = now; try { _glvSend('vn', { v: A.v }); } catch (e) { /* the line is down */ } }
}
function _vnState(R) { const I = _vn.impl[R.g]; return { e: 'state', i: R.i, g: R.g, u: R.u, r: R.r, ph: R.ph, q: R.q, s: R.s, t: Math.min(3600000, Math.round(vnAge(R))), l: R.seats.map(s => [s.w, s.f, s.rdy, Math.round(s.sc), Math.round(s.x)]), b: R.ph === 'open' ? [] : I.state(R).map(n => Math.round(n) || 0) }; }
function vnDirty(R) { R.dirty = 1; }
function _vnWire() {
  if (_vn.wired || typeof _glhEvent !== 'function' || typeof _glvEvent !== 'function') return; _vn.wired = true;
  /* eslint-disable no-func-assign */
  { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'vn') { try { _vnHostHear(ev.w, ev.f, ev.v); } catch (e) { console.error('[venue]', e); } return undefined; } const gone = ev && ev.k === 'leave' ? ev.w : null, r = f.apply(this, arguments); if (gone != null) vnGone(gone); if (ev && ev.k === 'join') setTimeout(() => { for (const R of _vn.on.values()) _vnTell(_vnState(R), ev.f); }, 900); return r; }; }
  { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'vn') { try { _vnGuestHear(ev.v); } catch (e) { console.error('[venue]', e); } return undefined; } return f.apply(this, arguments); }; }
  /* eslint-enable no-func-assign */
}
_vnWire();   /* (from the first moment: a page that has just been loaded otherwise throws away what the host says of the rounds until the garden's side parts have begun, half a minute on a slow line) */
function _vnHostHear(w, fid, v) {
  if (v.e === 'open') { const had = _vn.on.get(v.i); if (had && had.ph !== 'end') _vnSeat(had, w); else { const N = _vnMake(v.i, v.g, v.u || 0, w); if (N && v.n === 0) N.want = 1; } return; }
  const R = _vn.on.get(v.i); if (!R) { _vnTell({ e: 'stop', i: v.i }, fid); return; } const s = R.seats.findIndex(q => q.w === w);
  if (v.e === 'join') _vnSeat(R, w); else if (s < 0) return; else if (v.e === 'ready') _vnReady(R, s, v.n); else if (v.e === 'leave') _vnOut(R, s); else if (v.e === 'act' && v.r === R.r) _vnHostAct(R, s, v.k, v.a);
}
function _vnGuestHear(v) {
  let R = _vn.on.get(v.i); const now = _vnNow(); if (v.e === 'stop' || v.e === 'state') _vnAskSeen(v); if (v.e === 'stop') { if (R) _vnDrop(R); return; }
  if (v.e === 'state') {
    if (_vn.asks.has(v.i) && _vn.asks.get(v.i).v.e === 'leave') return;   // (I have got up: not back into my chair because the word is still on its way)
    const L = _vn.left; if (L && L.i === v.i && L.r === v.r && now - L.t < 6000 && !_vn.asks.has(v.i) && v.l.some(q => q[0] === vnSlot())) return;   // (nor because an older word came late)
    if (!R || R.r !== v.r || R.g !== v.g) { if (R) _vnDrop(R, 1); R = { i: v.i, g: v.g, u: v.u || 0, r: v.r, seats: [], ph: 'open', q: 0, s: -1, t0: now, st: null, fx: null, guest: 1, born: now }; _vn.on.set(v.i, R); _vnLoop(); }
    R.heard = now; if (R.busy > now + 60 && v.q === R.q && v.ph !== 'open') { if (!R.pend) R.pendAt = now; R.pend = v; return; } _vnTake(R, v); return;
  }
  if (!R || v.r !== R.r) return; R.heard = now; const I = _vn.impl[R.g];
  if (v.e === 'go') { if (R.pend) { const p = R.pend; R.pend = null; _vnTake(R, p); } R.q = v.q; R.busy = now + 60000; I.play(R, v.w, v.k, v.a, v.z || 0); if (R.fx && R.fx.wait) R.busy = now + R.fx.wait; vnSay(R, 'go'); } else if (v.e === 'see' && I.heard) I.heard(R, vnMe(R), v.k, v.a);
}
function _vnTake(R, v) {
  const I = _vn.impl[R.g], was = R.ph, turn = R.s; R.ph = v.ph; R.q = v.q; R.s = v.s; if (was !== v.ph || Math.abs(vnAge(R) - v.t) > 400) R.t0 = _vnNow() - v.t; R.seats = v.l.map(l => ({ w: l[0], f: l[1], rdy: l[2], sc: l[3], x: l[4] })); R.busy = 0; if (!VENUE_GAMES[R.g].live) R.fx = null;   // (the move is over: the state after it is here)
  if (v.ph !== 'open') { if (!R.st) R.st = I.blank ? I.blank(R) : {}; I.read(R, v.b); } if (was !== v.ph) _vnPhase(R, was); else if (turn !== R.s) vnSay(R, 'turn');
}

/* ---------- asking (whoever you are) ---------- */
function vnOpen(i, g, u) { const G = VENUE_GAMES[g]; if (!G || !_vn.impl[g]) return false; const m = vnBusy(); if (m && m.i !== i) vnLeave(m.i); _vnLoop(); if (vnRole() === 'visit') { _vn.left = null; _vnAsk({ e: 'open', i, g, u: u == null ? G.opts[0][0] : u }); return true; } const had = _vn.on.get(i); if (had && had.ph !== 'end') return _vnSeat(had, 0); _vnMake(i, g, u == null ? G.opts[0][0] : u, 0); return true; }
function vnJoin(i) { const m = vnBusy(); if (m && m.i !== i) vnLeave(m.i); if (vnRole() === 'visit') { _vn.left = null; _vnAsk({ e: 'join', i }); } else { const R = _vn.on.get(i); if (R) _vnSeat(R, 0); } }
function vnReady(i, on) { const R = _vn.on.get(i), s = vnMe(R); if (s < 0) return; if (vnRole() === 'visit') { R.seats[s].rdy = on ? 1 : 0; _vnAsk({ e: 'ready', i, n: on ? 1 : 0 }); } else _vnReady(R, s, on ? 1 : 0); }
function vnLeave(i) { const R = _vn.on.get(i), s = vnMe(R); if (s < 0) return; if (vnRole() === 'visit') { _vn.left = { i, r: R.r, t: _vnNow() }; _vnAsk({ e: 'leave', i }); _vnDrop(R); } else _vnOut(R, s); }
function vnAct(i, k, a) { const R = _vn.on.get(i), s = vnMe(R); if (s < 0 || R.ph !== 'play') return false; a = (a || []).map(n => Math.max(-32768, Math.min(32767, Math.round(n) || 0))); if (vnRole() === 'visit') { if (R.g && !VENUE_GAMES[R.g].live && (R.busy > _vnNow() || R.s !== s && R.s >= 0)) return false; _vnAsk({ e: 'act', i, r: R.r, k, a }); return true; } return _vnHostAct(R, s, k, a); }

/* ---------- the host ---------- */
function _vnMake(i, g, u, w) {
  const G = VENUE_GAMES[g]; if (!G || !_vn.impl[g]) return null; if (!G.opts.some(o => o[0] === u)) u = G.opts[0][0]; const old = _vn.on.get(i); if (old) _vnDrop(old, 1);
  const R = { i, g, u, r: 1 + Math.floor(Math.random() * 999998), ph: 'open', q: 0, s: -1, t0: _vnNow(), seats: [], st: null, fx: null, born: _vnNow() }; _vn.on.set(i, R); _vnLoop(); _vnSeat(R, w); return R;
}
function _vnFolkFor(R) { const L = vnHands(R), taken = new Set(R.seats.filter(s => s.w < 0).map(s => s.f)); for (let n = 0; n < 40; n++) { const f = L[(R.r + n) % L.length]; if (!taken.has(f)) return f; } return 0; }
/** The villagers who like this game, by their place in VALE_FOLK. */
function vnHands(R) { const L = []; VALE_FOLK.forEach((f, n) => { if (f && !f.story) L.push(n); }); VALE_FOLK.forEach((f, n) => { if (f && f.story && gardenHash(R.g + f.id) % 3) L.push(n); }); return L.length ? L : [0]; }
function _vnSeat(R, w) {
  if (R.seats.some(s => s.w === w)) return true; const G = VENUE_GAMES[R.g];
  if (R.ph === 'play') { const s = R.seats.findIndex(q => q.w < 0); if (s >= 0 && _vn.impl[R.g].late !== false) { R.seats[s].w = w; R.seats[s].rdy = 1; } else if (R.seats.length < G.max && (_vn.impl[R.g].grow || _vn.impl[R.g].joins)) { R.seats.push({ w, f: 0, rdy: 1, sc: 0, x: 0 }); (_vn.impl[R.g].grow || _vn.impl[R.g].joins)(R, R.seats.length - 1); } else return false; } else { if (R.seats.length >= G.max) return false; R.seats.push({ w, f: 0, rdy: 0, sc: 0, x: 0 }); }
  vnDirty(R); vnSay(R, 'seat', R.seats.findIndex(s => s.w === w)); return true;
}
function _vnReady(R, s, on) { if (R.ph === 'end') { _vnAgain(R, s); return; } if (R.ph !== 'open') return; R.seats[s].rdy = on; if (on && !R.readyAt) R.readyAt = _vnNow(); if (!R.seats.some(q => q.rdy)) R.readyAt = 0; vnDirty(R); _vnMaybeGo(R); }
function _vnMaybeGo(R) { const H = R.seats.filter(s => s.w >= 0); if (R.ph !== 'open' || !H.some(s => s.rdy)) return; if (H.every(s => s.rdy) || R.readyAt && _vnNow() - R.readyAt > VN.first) _vnStart(R); }
function _vnStart(R) {
  const G = VENUE_GAMES[R.g], I = _vn.impl[R.g]; R.seats = R.seats.filter(s => s.w >= 0 && (s.rdy || R.seats.length === 1)); const want = Math.max(R.seats.length, Math.min(G.max, R.want == null ? (I.fill ? I.fill(R) : R.seats.length > G.fill ? R.seats.length : G.fill + 1) : R.want));
  while (R.seats.length < want) R.seats.push({ w: -1, f: _vnFolkFor(R), rdy: 1, sc: 0, x: 0 }); for (const s of R.seats) { s.sc = 0; s.x = 0; }
  R.ph = 'play'; R.t0 = _vnNow(); R.q = 0; R.s = VENUE_GAMES[R.g].live ? -1 : 0; R.fx = null; R.pays = 0; I.setup(R); vnDirty(R); _vnPhase(R, 'open');
}
/** The same people, the same place, once more. */
function _vnAgain(R, s) { const keep = R.seats.filter(q => q.w >= 0), me = R.seats[s]; R.ph = 'open'; R.r = 1 + (R.r * 7 + 13) % 999983; R.t0 = _vnNow(); R.st = null; R.fx = null; R.s = -1; R.q = 0; R.readyAt = _vnNow(); R.seats = keep.map(q => ({ w: q.w, f: 0, rdy: q === me ? 1 : 0, sc: 0, x: 0 })); vnDirty(R); _vnPhase(R, 'end'); _vnMaybeGo(R); }
function _vnOut(R, s) {
  const q = R.seats[s], I = _vn.impl[R.g]; if (!q) return; if (R.ph === 'play' && !I.grow) { q.f = _vnFolkFor(R); q.w = -1; } else { R.seats.splice(s, 1); if (I.shrink && R.st) I.shrink(R, s); /* (before it begins there is nothing of theirs yet) */ if (R.s > s) R.s--; }
  if (!R.seats.some(p => p.w >= 0)) { _vnTell({ e: 'stop', i: R.i }); _vnDrop(R); return; } vnDirty(R); vnSay(R, 'seat', -1); _vnMaybeGo(R);
}
function vnGone(w) { for (const R of [..._vn.on.values()]) { const s = R.seats.findIndex(q => q.w === w); if (s >= 0) _vnOut(R, s); } }
function _vnDrop(R, quiet) { const I = _vn.impl[R.g]; _vn.on.delete(R.i); R.dead = 1; if (I.close) I.close(R); if (!quiet) vnSay(R, 'gone'); }
function _vnHostAct(R, s, k, a) {
  const I = _vn.impl[R.g], G = VENUE_GAMES[R.g]; if (R.ph !== 'play' || !G.live && (R.s !== s || R.then)) return false; let o = null; try { o = I.act(R, s, k, a || []); } catch (e) { console.error('[venue]', R.g, e); } if (!o) return false; R.idleAt = _vnNow();
  if (o.see) { const v = { e: 'see', i: R.i, r: R.r, k, a: o.see }; if (R.seats[s].w === 0) I.heard(R, s, k, o.see); else if (R.seats[s].w > 0) { const A = _gll.actors.get(R.seats[s].w); if (A && A.f) _vnTell(v, A.f); } return true; }
  if (o.now) { if (!o.quiet) vnDirty(R); else R.soon = 1; /* (steering, a hold: twice a second is enough, but the others do hear of it) */ return true; } R.q++; const z = o.z || 0, arg = (o.a || a || []).map(n => Math.round(n)); _vnTell({ e: 'go', i: R.i, r: R.r, q: R.q, w: s, k, a: arg, z }); I.play(R, s, k, arg, z); const wait = o.wait || (R.fx && R.fx.wait) || 0; R.busy = _vnNow() + wait; R.then = { at: o.until ? 0 : R.busy, until: o.until, f: o.then }; vnSay(R, 'go'); return true;
}
/** Everyone has played: who won, and it stays up a little while. */
function vnEnd(R) { if (R.ph !== 'play') return; R.then = null; /* (a move still under way must not hold back the word that it is over) */ R.ph = 'end'; R.t0 = _vnNow(); R.s = -1; vnDirty(R); _vnPhase(R, 'play'); }
function vnNext(R, s) { R.s = s; R.idleAt = _vnNow(); R.thinkAt = 0; vnDirty(R); vnSay(R, 'turn'); }
function _vnTick() {
  const now = _vnNow(), dt = Math.min(1.5, (now - (_vn.last || now)) / 1000), parts = Math.max(1, Math.ceil(dt / .1 - 1e-9)); _vn.last = now;   /* (a late clock plays all the time that went by, a tenth of a second at a time: the others' game never slows down with the host's page) */ const role = vnRole(); if (_vn.role !== role) { if (_vn.role) for (const R of [..._vn.on.values()]) _vnDrop(R); _vn.role = role; }
  if (_vn.asks.size) _vnAskAgain(now);
  if (!_vn.on.size && !_vn.asks.size) { gardenEveryEnd(_vn.tm); _vn.tm = 0; _vn.last = 0; vnHud(); return; }
  for (const R of [..._vn.on.values()]) {
    const I = _vn.impl[R.g], G = VENUE_GAMES[R.g];
    if (R.guest) { if (R.fx && I.run) I.run(R); if (R.pend && (now >= R.busy || R.fx && R.fx.wait && R.fx.t * 1000 >= R.fx.wait || now - R.pendAt > 2500)) { const p = R.pend; R.pend = null; _vnTake(R, p); } if (now - R.heard > VN.gone) _vnDrop(R); continue; }
    if (R.ph === 'open') _vnMaybeGo(R);
    else if (R.ph === 'play') {
      if (R.then && (R.then.until ? R.then.until() : now >= R.then.at)) { const f = R.then.f; R.then = null; R.idleAt = now; try { if (f) f(); } catch (e) { console.error('[venue]', R.g, e); } vnDirty(R); }
      if (R.ph === 'play' && I.tick) { try { for (let i = 0; i < parts && R.ph === 'play'; i++) I.tick(R, dt / parts); } catch (e) { console.error('[venue]', R.g, e); } }
      if (R.ph === 'play' && !G.live && !R.then && R.s >= 0) {
        const q = R.seats[R.s], folk = q && q.w < 0, slow = !folk && now - (R.idleAt || now) > VN.idle; if (!R.idleAt) R.idleAt = now; if (folk && !R.thinkAt) R.thinkAt = now + (I.pause || 900) + Math.random() * 900;
        if (folk && now >= R.thinkAt || slow) { R.thinkAt = 0; const m = I.think(R, R.s); if (m) _vnHostAct(R, R.s, m.k, m.a); else R.idleAt = now; }
      }
    } else if (vnAge(R) > VN.result + 20000) { _vnTell({ e: 'stop', i: R.i }); _vnDrop(R); continue; }
    if (R.dirty && now - (R.sent || 0) > 110 || R.soon && now - (R.sent || 0) > 500 || !R.then && now - (R.sent || 0) > VN.beat) { R.dirty = R.soon = 0; R.sent = now; if (!R.then) _vnTell(_vnState(R)); else R.dirty = 1; }
  }
  if (now - _vn.out > 200) { _vn.out = now; vnHud(); }
}
function _vnLoop() { _vnWire(); if (!_vn.tm) { _vn.last = _vnNow(); _vn.role = vnRole(); _vn.tm = gardenEvery(_vnTick, 50); } vnHud(); }

/* ---------- what happened, for whoever shows it ---------- */
/** vnOn(f): f(R, what, seat) hears 'open' 'play' 'end' (a phase), 'turn', 'go', 'seat', 'gone', 'score'. */
const vnOn = (f) => { _vn.hear.add(f); };
function vnSay(R, what, s) { for (const f of _vn.hear) { try { f(R, what, s); } catch (e) { console.error('[venue]', e); } } vnHud(); }
function _vnPhase(R, was) { if (R.ph === 'end') _vnPay(R); vnSay(R, R.ph, was); }
/** The order at the end: place per seat, 0 the best (equal scores share it). */
function vnPlaces(R) { const I = _vn.impl[R.g]; if (I.places) return I.places(R); return R.seats.map(s => R.seats.filter(q => q.sc > s.sc).length); }

/* ---------- being paid: on your own page, once a round, with a day's cap over every venue ---------- */
function vnCoinsToday() { const led = _gdG().led, p = 'vn.' + _gdToday() + '.'; let n = 0; for (const k in led) if (k.startsWith(p)) n += led[k].c || 0; return n; }
const _VN_STEPS = Object.freeze([[1, { 'mat:timber': 2 }], [5, { 'mat:stone': 3 }], [15, { 'mat:timber': 6 }], [40, { 'mat:stone': 10 }]]);
function _vnPay(R) {
  const s = vnMe(R); if (s < 0 || R.pays) return; R.pays = 1; const G = VENUE_GAMES[R.g], I = _vn.impl[R.g], P = vnPlaces(R), stars = I.stars ? I.stars(R) : 0, friends = R.seats.some((q, n) => n !== s && q.w >= 0), won = G.coop ? stars >= 2 : I.team ? P[s] === 0 && P.some(p => p > 0) : R.seats.length > 1 ? P[s] === 0 && P.filter(p => !p).length === 1 : stars >= 2;
  const out = { won, place: P[s], stars, coins: 0, best: 0, first: 0 }; R.paid = out;
  try {
    const day = _gdToday(), key = 'vn.' + day + '.' + R.i.replace(/[^a-z0-9]/g, '') + '.' + R.r, led = _gdG().led; if (!led[key]) { const c = Math.max(0, Math.min(VN.dayCap - vnCoinsToday(), vnWorth(R.g, P[s], R.seats.length, stars, friends))); led[key] = { d: day, k: 'pl', c, x: 2, n: 1, w: 'venue ' + R.g }; out.coins = c; }
    const W = _wdG(), n = I.note ? I.note(R, s) : R.seats[s].sc, bk = 'vb.' + R.g, wk = 'vr.' + R.g; W['vn.' + R.g] = (Number(W['vn.' + R.g]) || 0) + 1; if (won) W[wk] = (Number(W[wk]) || 0) + 1; if (G.best === 'wins') W[bk] = Number(W[wk]) || 0; else if (n > 0 && (G.best === 'least' ? !W[bk] || n < W[bk] : n > (Number(W[bk]) || 0))) { if (W[bk]) out.best = 1; W[bk] = n; }
    const wins = Number(W[wk]) || 0; if (won) { for (const [at, items] of _VN_STEPS) if (wins >= at && gpGrant('vn-' + R.g + '-' + at, items)) out.first = at; for (const q of R.seats) if (q.w < 0) { const f = VALE_FOLK[q.f % VALE_FOLK.length]; if (f && typeof _wkAdd === 'function') _wkAdd(f.id, 1); } }
    _wdSave(); _gdSave(); if (typeof gardenTickSoon === 'function') gardenTickSoon();
  } catch (e) { console.error('[venue] pay', e); }
}
/** The record board of a venue: rows [what, number, unit]. */
function vnRecords(games) { const W = _wdG(), out = []; for (const g of games) { const G = VENUE_GAMES[g], b = Number(W['vb.' + g]) || 0; out.push([G.name, b, G.unit, Number(W['vr.' + g]) || 0, Number(W['vn.' + g]) || 0]); } return out; }
/** For the achievements (71-ach-pack-b6-town.js): games finished, games won, how many kinds won, each game's wins, and the same for the games tables. */
function gardenVenueFacts() {
  try {
    const W = _wdG(), out = {}; let n = 0, w = 0, k = 0, tw = 0, tk = 0; for (const g in VENUE_GAMES) { n += Number(W['vn.' + g]) || 0; const v = Number(W['vr.' + g]) || 0; w += v; if (v) { k++; out['garden.win.' + g] = v; } }
    if (typeof GT_GAMES !== 'undefined') for (const g of GT_GAMES) { const v = Number(gpGet('tg.' + g.id + '.w', 0)) || 0; tw += v; if (v) tk++; }
    return Object.assign(out, { 'garden.venuePlays': n, 'garden.venueWins': w, 'garden.venueKinds': k, 'garden.tableWins': tw, 'garden.tableKinds': tk });
  } catch (e) { return {}; }
}
