/* ============================================================
   SCREEN ONE, behind the quiz hall of the Silver Eel: the room where the 30 minute film runs (docs/dev/GARDEN_CINEMA.md).
   What is here: the room's row, its levels and seats, who is sitting where, the film's one clock, the strip you work it with, and the way in from the foyer.
   What it looks like is src/vale3d/59b-venue-11screen.js; the film is Vale3D.film (86f-film-*.js) and its sound 94-garden-zz-film-1sound.js.
     FLM                    the room's measures, in hall units (x -7..7, z 0 at the front, y 0 on the landing)
     filmPos()              { on (it is running), at (film second, below 0 while the curtain opens), over, idle (nobody has started it) }
     filmPlay(at) / filmPause() / filmSeek(at)      alone you may do what you like with it; in company it can only be started
   One row is shared with friends, 'film.s': 'run;<the shared second at which it was at 0>' or 'stop;<film second>'. Everything else is worked out from that.
   ============================================================ */
const FLM = Object.freeze({ xs: -4.1, pitch: 1.3, drop: .3, rows: 5, n: 7, z0: -2.12, dz: .75, seat: .38, lane: .98, SX: 6.68, SY: .85, SZ: -4.3, SW: 6.4, SH: 6.4 / 2.39, booth: [-4.35, -5.75, .75], lead: 2.6, mains: 1800 });
const flmRowY = (r) => -FLM.drop * (r + 1), flmRowX = (r) => FLM.xs + FLM.pitch * r;
/** Seat i: { r, n, x, z, y (its floor), lx (where you stand to sit in it) }. */
const FLM_SEATS = Object.freeze(Array.from({ length: FLM.rows * FLM.n }, (_, i) => { const r = Math.floor(i / FLM.n), n = i % FLM.n; return Object.freeze({ i, r, n, x: flmRowX(r) + FLM.seat, z: FLM.z0 - n * FLM.dz, y: flmRowY(r), lx: flmRowX(r) + FLM.lane }); }));
/** The townsfolk who are always here, and the seat each of them thinks of as theirs. */
const FLM_FOLK = Object.freeze([['thistle', 3], ['coot', 9], ['fennick', 11], ['bramble', 16], ['wick', 19], ['morwenna', 24], ['clem', 26], ['marigold', 30], ['len', 31]]);
const _flm = { seat: -1, full: 0, look: 0, pop: 0, el: null, sig: '', stir: 0, saved: 0, booth: 0, last: 0, H: null };
const _flmV = () => (window.Vale3D && Vale3D.film) || null, _flmNow = () => gardenSeconds();
const FILM_NAMES = ['The Night the Moon Sneezed', 'Measurements', 'Mrs Thrale’s Lamps', 'The Slow Train North', 'The Shepherd of Fog', 'The House of the North Wind', 'Under the Harbour', 'Everybody Sews', 'The Fitting', 'High Water'];

/* ---------- the one clock ---------- */
const FLM_ROW = /^(run|stop);(-?\d{1,10}(?:\.\d{1,2})?)$/;
function _flmRow() { const r = coGet('film.s'), m = r && FLM_ROW.exec(r.v); return m ? { run: m[1] === 'run', q: Number(m[2]) } : null; }
function filmPos() { const r = _flmRow(); if (!r) return { on: false, at: 0, over: false, idle: true }; if (!r.run) return { on: false, at: Math.max(0, Math.min(FLM.mains - .1, r.q)), over: false, idle: false }; const at = _flmNow() - r.q; return at >= FLM.mains + 14 ? { on: false, at: 0, over: true, idle: true } : { on: at < FLM.mains, at: Math.min(at, FLM.mains - .02), over: at >= FLM.mains, idle: false }; }
const _flmPut = (how, q) => coSet('film.s', 1, { v: how + ';' + (Math.round(q * 100) / 100), ttl: how === 'run' ? 4200 : 86400 });
/** Is a friend in here with me? Then the film belongs to the room, not to me. */
const filmCompany = () => { try { if (!_grm.on || !_grm.R) return false; for (const A of _gll.actors.values()) if (!A.me && (A.inN != null ? A.inR : A.rm) === _grm.R.id) return true; return false; } catch (e) { return false; } };   // (by the room they say they are in, not by the figure: a figure can be missed for a moment, and then the film would stop for them as you leave)
function filmPlay(at) { const P = filmPos(); if (P.on) return; const cold = P.idle || P.over; at = Math.max(0, Math.min(FLM.mains - 2, Number(at) || 0)); _flmPut('run', _flmNow() - at + (cold ? FLM.lead : 0)); gardenSfx('open'); _flmHud(); }
function filmPause() { const P = filmPos(); if (!P.on || filmCompany()) return; _flmPut('stop', Math.max(0, P.at)); _flmKeep(Math.max(0, P.at)); gardenSfx('tab'); _flmHud(); }
function filmSeek(at) { const P = filmPos(); if (filmCompany() || P.idle && !P.on) return; at = Math.max(0, Math.min(FLM.mains - 1, at)); _flmPut(P.on ? 'run' : 'stop', P.on ? _flmNow() - at : at); _flmKeep(at); _flmHud(); }
/** Where you left off, in the garden's own save (not in a friend's garden). */
const filmLeft = () => { try { return Math.max(0, Math.min(FLM.mains - 1, Number(_wdG()['film.at']) || 0)); } catch (e) { return 0; } };
function _flmKeep(at) { try { if (vnRole() === 'visit') return; const W = _wdG(), v = at > FLM.mains - 12 ? 0 : Math.round(at); if ((Number(W['film.at']) || 0) === v) return; if (v) W['film.at'] = v; else delete W['film.at']; _wdSave(); } catch (e) { /* nothing to keep it in */ } }
coOn('film', { ok: (thing, row) => thing === 's' && !!row && FLM_ROW.test(row.v || ''), on() { if (_flm.H) _flmHud(); } });
const flmClock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ---------- the room ---------- */
{
  const S0 = FLM, H = vnHall('screenone', { name: 'Screen One', w: 14, bg: '#0c1413', edge: ['#13201f', '#070b0b'], walk: { x0: -6.45, x1: 6.0, z0: -7.2, z1: -.35 }, units: [],
    say: 'Screen One of the Silver Eel. Down the steps, along a row, and sit where you like.', how: 'Sit down to start the film, or thread it yourself in the booth. The popcorn is on the house.',
    blocks: [...Array.from({ length: S0.rows }, (_, r) => [flmRowX(r) + .38, -4.4, .27, 2.72]), [-6.3, -2.95, .62, .95], [-4.95, -5.75, .72, .1], [-5.0, -6.75, .46, .5], [6.2, -4.3, .3, 3.6]],
    extra: () => _flmSpots(), act: (S, id) => _flmAct(id),
    enter() { _flm.H = H; _flm.seat = -1; _flm.full = 0; _flm.pop = 0; _flm.last = performance.now(); _flmHud(); },
    left() { const P = filmPos(); if (P.on || !P.idle && !P.over) _flmKeep(Math.max(0, P.at)); if (P.on && !filmCompany()) _flmPut('stop', Math.max(0, P.at)); _flm.seat = -1; _flm.full = 0; _flm.pop = 0; _flm.H = null; _flmHud(); if (typeof filmSoundStop === 'function') filmSoundStop(); },
    frame(S, dt) { _flmFrame(dt); } });
  const px = (x) => vnPx(H, x, 0).x, py = (z) => vnPx(H, 0, z).y, box = (x0, x1, z0, z1) => [px(x0), px(x1), py(z0), py(z1)], z0 = -7.2, z1 = -.35;
  H.room.rise = { decks: [...Array.from({ length: S0.rows }, (_, r) => [...box(flmRowX(r), r === S0.rows - 1 ? 6.0 : flmRowX(r + 1), z0, z1), flmRowY(r)]), [...box(-6.45, S0.booth[0], z0, S0.booth[1]), S0.booth[2]]],
    steps: [...Array.from({ length: S0.rows }, (_, r) => [...box(flmRowX(r), flmRowX(r) + .36, -1.5, z1), r ? flmRowY(r - 1) : 0, flmRowY(r), 'x+']), [...box(-6.45, -5.75, S0.booth[1], -4.65), 0, S0.booth[2], 'y-']] };
  H.room.back1 = () => { flmDoor(false); return true; };
}
const _flmH = () => VENUE_HALLS.screenone, _flmIn = () => !!(_flm.H && _grm.on && _grm.R && _grm.R.id === 'venue-screenone');
/** Through the door between the foyer and Screen One. */
function flmDoor(inward) {
  const to = inward ? _flmH() : VENUE_HALLS.cinema; if (!to) return; _ctyThrough(to.room);
  if (!inward) { const at = vnPx(to, 5.2, -4.62), t0 = performance.now(), set = () => { if (_grm.on && _grm.R === to.room && _grm.me) { _grm.me.x = at.x; _grm.me.y = at.y; _grm.me.dir = 'w'; _grmSend(at.x, at.y); } else if (performance.now() - t0 < 6000) requestAnimationFrame(set); }; requestAnimationFrame(set); }   // (you come out by the door you went in by)
}
{ /* eslint-disable no-func-assign */
  const near = gardenRoomNear, walk = _grmWalk; gardenRoomNear = function () { return _flmIn() ? _flmNear() || (Math.hypot(_grm.me.x - GRM.door.x, _grm.me.y - GRM.door.y) < 70 ? { id: 'door', x: 66, y: 540, words: 'Back to the foyer' } : null) : near(); };
  _grmWalk = function (x, y, go) { if (!_flmIn()) return walk(x, y, go); if (_flm.seat >= 0) return undefined; const M = _grm.me, L = _flmWay(x, y); let i = 0; const next = () => { const p = L[i++]; M.tx = p.x; M.ty = p.y; M.way = null; M.go = i >= L.length ? go || null : next; M.keyed = false; M.stuck = 0; _grmSend(p.x, p.y); }; next(); return undefined; };
  const f = wknZones; wknZones = function (R, S) { const L = f(R, S); if (R.id !== 'venue-cinema') return L; const H = VENUE_HALLS.cinema, p = vnPx(H, 5.6, -4.62); L.push({ id: 'film', box: [R.floor.x1 - 12, 990, p.y - 26, p.y + 26], dirs: 'e', go: () => flmDoor(true) }); return L; };
  /* eslint-enable no-func-assign */
  const C = VENUE_HALLS.cinema, x0 = C.extra, a0 = C.act; C.extra = function (S) { return (x0 ? x0.call(this, S) : []).concat([{ id: 'film', x: 5.6, z: -4.62, tip: filmPos().on ? 'Screen One: the film is running' : 'Screen One: The Moon’s Overcoat' }]); }; C.act = function (S, id) { if (id === 'film') { flmDoor(true); return; } if (a0) a0.call(this, S, id); };
}

/* ---------- the seats ---------- */
/** Which seat somebody holds: mine by my own word, a friend's by where they are (nobody can stand on a seat). */
function filmSeatOf(M, me) { if (me) return _flm.seat; if (!M) return -1; if (M.seat9 != null) return M.seat9; for (const s of FLM_SEATS) { const p = vnPx(_flmH(), s.x, s.z); if (Math.abs(M.x - p.x) < 5 && Math.abs(M.y - p.y) < 5) return s.i; } return -1; }
/* Which seat somebody is in goes with every word of where they are (p: 'seat-12'). By their place alone it was never found: a place is told in steps of sixteen and kept clear of the
   furniture, and a seat is furniture. So a friend was never seen sitting, and both could have one seat. */
{ /* eslint-disable no-func-assign */
  const send0 = _grmSend, hear0 = gardenRoomHear, say = (v, m) => Math.max(0, Math.min(m, Math.round(v / GRM.U)));
  _grmSend = function (x, y, e) { if (e === 'out' || !_flmIn() || _flm.seat < 0) return send0(x, y, e); try { gardenLiveFx('hall', e || 'at', { i: _grm.R.id, tt: gardenRoomCount(_grm.R.id), x: say(x, 59), y: say(y, 37), p: 'seat-' + _flm.seat }); } catch (err) { /* only a message */ } };
  gardenRoomHear = function (A, ev) {
    hear0(A, ev); if (!A || A.me || !ev || ev.e !== 'in' && ev.e !== 'at' || ev.i !== 'venue-screenone' || !_flmIn() || A.inN != null && ev.tt !== A.inN) return; const Q = _grm.m.get(A.w), m = /^seat-(\d{1,2})$/.exec(ev.p || ''), s = m && FLM_SEATS[+m[1]], was = Q && Q.seat9 >= 0 ? FLM_SEATS[Q.seat9] : null; if (!Q) return;
    if (s) { const p = vnPx(_flmH(), s.x, s.z); Q.seat9 = s.i; Q.x = p.x; Q.y = p.y; Q.tx = Q.ty = null; } else if (was) { const p = vnPx(_flmH(), was.lx, was.z); Q.seat9 = -1; Q.x = p.x; Q.y = p.y; } else if (A.inN != null) Q.seat9 = -1;   // (up again: from the lane beside it)
  };
  /* eslint-enable no-func-assign */
}
function _flmTaken() { const T = new Set(FLM_FOLK.map(q => q[1])); for (const M of _grm.m.values()) { const s = filmSeatOf(M); if (s >= 0) T.add(s); } return T; }
/** Everything there is to use in here. A spot is where your feet go (the rooms' engine walks to 26 pixels in front of it). */
function _flmSpots() {
  if (_flm.seat >= 0 || !_grm.me) return []; const T = _flmTaken(), P = filmPos(), out = FLM_SEATS.filter(s => !T.has(s.i)).map(s => ({ id: 'seat:' + s.i, x: s.lx, z: s.z - .52, tip: 'Sit down' }));
  out.push({ id: 'popcorn', x: -5.45, z: -3.4, tip: _flm.pop ? 'More popcorn' : 'Popcorn' }, { id: 'booth', x: -5.72, z: -7.1, tip: P.on ? (filmCompany() ? 'Watch the reels go round' : 'Stop the film') : P.idle ? 'Thread the film' : 'Start it again' }); return out;
}
/** What is in reach of your hand: on your own step only. */
function _flmNear() { if (!_flmIn() || _flm.seat >= 0 || !_grm.me) return null; const H = _flmH(), R = window.Vale3D && Vale3D.RK, M = _grm.me, hi = (x, y) => (R ? R.riseY(H.room.rise, x, y) : 0), y0 = hi(M.x, M.y); let b = null, bd = 1.15; for (const q of _flmSpots()) { const p = vnPx(H, q.x, q.z + .52), d = Math.hypot((M.x - p.x) / 62, (M.y - p.y) / 50); if (d < bd && Math.abs(hi(p.x, p.y) - y0) < .1) { bd = d; b = { id: q.id, x: p.x, y: p.y, words: q.tip }; } } return b; }
/** On foot from step to step: along the row to the aisle, down it, and along the other row. */
function _flmWay(x, y) {
  const H = _flmH(), M = _grm.me, F = H.room.floor, a = vnAt(H, M.x, M.y), b = vnAt(H, Math.max(F.x0, Math.min(F.x1, x)), Math.max(F.y0, Math.min(F.y1, y))), row = (q) => (q.x < FLM.xs ? (q.z < FLM.booth[1] + 1.1 && q.x < -5.7 && q.z < -4.6 ? -2 : -1) : Math.min(FLM.rows - 1, Math.floor((q.x - FLM.xs) / FLM.pitch))), ra = row(a), rb = row(b), aisle = -.85, L = [], out = (q, r) => (r === -2 ? [[-6.1, Math.max(q.z, -6.0)], [-6.1, -4.3], [-5.0, aisle]] : r === -1 ? [[Math.max(q.x, -5.2), aisle]] : [[q.x, aisle]]);
  if (rb >= 0 && rb < FLM.rows - 1 && b.z < -1.6) b.x = Math.max(b.x, flmRowX(rb) + FLM.lane); if (ra !== rb) { L.push(...out(a, ra), ...out(b, rb).reverse()); } L.push([b.x, b.z]); return L.map(q => vnPx(H, q[0], q[1]));
}
function _flmAct(id) {
  if (id.startsWith('seat:')) { filmSit(Number(id.slice(5))); return; }
  if (id === 'popcorn') { gardenSfx('open'); const L = ['Large. There is no other size. There was, but it kept being finished.', 'You again. It is the salt. It is always the salt.', 'That is the bottom of the machine you are eating now.']; _grmSay(L[Math.min(L.length - 1, _flm.pop)], 5000); _flm.pop = Math.min(9, _flm.pop + 1); if (typeof filmPopSound === 'function') filmPopSound(); return; }
  if (id === 'booth') { const P = filmPos(); if (P.on) { if (filmCompany()) _grmSay('Ten reels, and one of them is always the goose’s favourite.', 5000); else { filmPause(); _grmSay('You stop it with your thumb. Everybody turns round.', 5000); } } else { const at = P.idle ? filmLeft() : P.at; filmPlay(at); _grmSay(at > 5 ? `It picks up at ${flmClock(at)}. Go and sit down.` : 'Over, under, round, and through the gate. Go and sit down, it has started.', 6000); } }
}
function filmSit(i) { const s = FLM_SEATS[i], H = _flmH(); if (!s || !_grm.me || _flmTaken().has(i)) return; const p = vnPx(H, s.x, s.z), M = _grm.me; _flm.seat = i; _flm.look = 0; M.tx = M.ty = M.way = null; M.go = null; M.x = p.x; M.y = p.y; _grm.keys.clear(); _grmSend(p.x, p.y); gardenSfx('tab'); _flmWake(); _flmHud(); const P = filmPos(); if (!P.on) _flm.pickAt = performance.now(); }
function filmUp() { if (_flm.seat < 0) return; const s = FLM_SEATS[_flm.seat], p = vnPx(_flmH(), s.lx, s.z), M = _grm.me; _flm.seat = -1; _flm.full = 0; if (M) { M.x = p.x; M.y = p.y; _grmSend(p.x, p.y); } const P = filmPos(); if (P.on || !P.idle) _flmKeep(Math.max(0, P.at)); _flmHud(); }
function filmFill(on) { if (_flm.seat < 0) return; const v = on == null ? !_flm.full : !!on; if (!!_flm.full === v) return; _flm.full = v ? 1 : 0; _flmWake(); _flmHud(); }

/* ---------- on the rooms' own engine ---------- */
{
  const G = GRM_PLAY.venue, lock = G.lock, esc0 = G.esc, tap = G.tap;
  const key0 = G.key; G.key = function (R, S, k) { if (_flmIn() && (k === ' ' || k === 'Enter')) { const n = _flmNear(); if (n) { _flmAct(n.id); return true; } if (Math.hypot(_grm.me.x - GRM.door.x, _grm.me.y - GRM.door.y) > 70) return true; } return key0.call(this, R, S, k); };
  G.lock = function (R, S) { return _flmIn() && _flm.seat >= 0 || lock.call(this, R, S); }; G.esc = function (R) { if (_flmIn() && _flm.seat >= 0) { _flmEsc(); return true; } return esc0.call(this, R); }; G.tap = function (R, S, p) { return _flmIn() && _flm.seat >= 0 || tap.call(this, R, S, p); };
}
function _flmEsc() { if (_flm.full) filmFill(false); else filmUp(); }
function _flmFrame(dt) {
  if (_flm.seat >= 0) for (const Q of _grm.m.values()) if (Q.seat9 === _flm.seat && !Q.off && Q.w < _ctuSlot()) { filmUp(); _grmSay('You both went for that seat. They were quicker.'); break; }
  const P = filmPos(), V = _flmV(), now = performance.now(), it = P.on || !P.idle && !P.over; void dt; if (typeof filmSoundTick === 'function') { if (P.on && P.at >= 0 && V) filmSoundTick(P.at, true, _flm.seat >= 0 ? 1 : .72); else if (it || P.over) filmSoundTick(Math.max(0, P.at), false); else filmSoundStop(); }
  if (P.on && P.at > 0 && now - _flm.saved > 30000) { _flm.saved = now; _flmKeep(P.at); } if (_flm.seat >= 0 || _flm.el) _flmHud();
}

/* ---------- the strip you work it with ---------- */
const _flmWake = () => { _flm.stir = performance.now(); };
function _flmHud() {
  const box = typeof _gw !== 'undefined' && _gw.on && _gw.box || null; let el = _flm.el; if (!box || _flm.seat < 0 || !_flm.H) { if (el) { el.remove(); _flm.el = null; _flm.sig = ''; } if (box) box.classList.remove('flm-full', 'flm-still', 'flm-on'); return; }
  if (!el || !el.isConnected) {
    if (el) el.remove(); el = _flm.el = document.createElement('div'); el.className = 'flm'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'The film'); el.innerHTML = '<p class="flm-sub" aria-live="off"></p><div class="flm-bar"></div>'; box.appendChild(el); box.classList.add('flm-on'); _flm.sig = ''; const bar = el.lastChild;
    bar.addEventListener('click', (ev) => { const b = ev.target.closest('[data-flm]'); if (!b) return; ev.stopPropagation(); _flmDo(b.dataset.flm); }); bar.addEventListener('input', (ev) => { if (!ev.target.matches('.flm-seek')) return; _flmWake(); _flm.drag = Number(ev.target.value); const c = bar.querySelector('.flm-t'); if (c) c.textContent = flmClock(_flm.drag) + ' / 30:00'; }); bar.addEventListener('change', (ev) => { if (!ev.target.matches('.flm-seek')) return; const v = Number(ev.target.value); _flm.drag = null; filmSeek(v); ev.target.blur(); }); for (const t of ['pointerdown', 'pointerup']) bar.addEventListener(t, ev => ev.stopPropagation());
  }
  const P = filmPos(), V = _flmV(), with_ = filmCompany(), at = Math.max(0, P.at), reel = Math.floor(at / 180), left = filmLeft(), idle = P.idle || P.over, B = (c, k, w, o) => `<button type="button" class="flm-b${o && o.on ? ' is-on' : ''}${o && o.main ? ' is-main' : ''}" data-flm="${c}"${o && o.cur ? ' aria-current="true"' : ''}${o && o.t ? ` title="${esc(o.t)}"` : ''}>${k ? `<kbd>${esc(k)}</kbd>` : ''}${esc(w)}</button>`;
  const reels = (cur) => `<div class="flm-reels" role="group" aria-label="Reels">${FILM_NAMES.map((n, i) => B('reel:' + i, '', String(i + 1), { cur: i === cur, on: i === cur, t: `Reel ${i + 1}: ${n}` })).join('')}</div>`; let h = '';
  const full = B('fill', 'F', _flm.full ? 'Back to the room' : 'Fill the window'), up = B('up', 'Esc', _flm.full ? 'Leave full view' : 'Get up');
  if (idle) h = `<div class="flm-head"><b>The Moon’s Overcoat</b><span>a film in ten reels, half an hour</span></div><div class="flm-row">${left > 5 ? B('go:' + left, 'Space', `Go on from ${flmClock(left)}`, { main: 1 }) + B('go:0', '', 'From the beginning') : B('go:0', 'Space', 'Start the film', { main: 1 })}</div>${with_ ? '' : `<div class="flm-row"><span class="flm-q">or a reel</span>${reels(-1)}</div>`}<div class="flm-row">${up}</div>`;
  else if (with_) h = `<div class="flm-row"><span class="flm-n">Reel ${reel + 1}. ${esc(FILM_NAMES[reel])}</span>${P.on ? `<span class="flm-q">You are all watching the same print, so it runs on.</span>` : B('play', 'Space', 'Go on', { main: 1 })}<span class="flm-t"></span></div><div class="flm-row">${full}${up}</div>`;
  else h = `<div class="flm-row">${B(P.on ? 'pause' : 'play', 'Space', P.on ? 'Pause' : 'Go on', { main: 1 })}<input type="range" class="flm-seek" min="0" max="1799" step="1" aria-label="Where in the film"><span class="flm-t"></span></div><div class="flm-row">${reels(reel)}<span class="flm-n">${esc(FILM_NAMES[reel])}</span></div><div class="flm-row">${full}${up}</div>`;
  if (h !== _flm.sig) { const had = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset.flm : null; _flm.sig = h; el.lastChild.innerHTML = h; if (had) { const b = el.querySelector(`[data-flm="${had}"]`) || el.querySelector('.is-main'); if (b) b.focus({ preventScroll: true }); } }
  const t = el.querySelector('.flm-t'), k = el.querySelector('.flm-seek'); if (_flm.drag == null) { const w = flmClock(at) + ' / 30:00'; if (t && t.textContent !== w) t.textContent = w; if (k) { if (Math.abs(k.value - at) >= .5) k.value = at; k.style.setProperty('--at', (at / 18).toFixed(2) + '%'); } } else if (k) k.style.setProperty('--at', (_flm.drag / 18).toFixed(2) + '%');
  const shown = !!(_flm.full && _flm.look), sub = shown && V && P.at >= 0 && it(P) ? V.sub(at) : null, p = el.firstChild, key = sub ? sub.key : ''; if (p.dataset.k !== key) { p.dataset.k = key; p.textContent = sub ? sub.words : ''; p.classList.toggle('is-soft', !!(sub && sub.soft)); }
  box.classList.toggle('flm-full', shown); const quiet = P.on && _flm.drag == null && performance.now() - _flm.stir > 3000 && !el.querySelector('.flm-bar:hover'); box.classList.toggle('flm-still', quiet);
  function it(q) { return q.on || !q.idle && !q.over; }
}
function _flmDo(c) { _flmWake(); const [a, b] = c.split(':'); if (a === 'go') filmPlay(Number(b)); else if (a === 'play') filmPlay(filmPos().at); else if (a === 'pause') filmPause(); else if (a === 'fill') filmFill(); else if (a === 'up') _flmEsc(); else if (a === 'reel') { const P = filmPos(), at = Number(b) * 180; if (P.idle || P.over) filmPlay(at); else if (Math.floor(P.at / 180) !== Number(b)) filmSeek(at); } }
/* your keys while you sit: heard before the garden's own */
window.addEventListener('keydown', (ev) => {
  if (!_flmIn() || _flm.seat < 0 || ev.ctrlKey || ev.metaKey || ev.altKey || _vnTyping(ev.target) && !ev.target.matches('.flm-seek') || document.querySelector('dialog[open], .modal.is-open')) return; const k = ev.key === ' ' ? 'space' : ev.key.toLowerCase(), P = filmPos(), idle = P.idle || P.over; if (k === 'tab' || k === 'shift' || /^f\d/.test(k)) { _flmWake(); return; } if (k === 'enter' && ev.target.closest && ev.target.closest('.flm')) { _flmWake(); return; }
  let used = true; if (k === 'escape') { if (!ev.repeat) _flmEsc(); } else if (k === 'space' || k === 'k' || k === 'enter') { if (!ev.repeat) { if (idle) filmPlay(filmLeft()); else if (P.on) filmPause(); else filmPlay(P.at); } } else if (k === 'f') { if (!ev.repeat && !idle) filmFill(); } else if (k === 'arrowleft') filmSeek(P.at - 10); else if (k === 'arrowright') filmSeek(P.at + 10); else if (k === 'e') { if (!ev.repeat && !_flm.full) filmUp(); } else if (/^([wasd]|arrowup|arrowdown)$/.test(k)) { /* sitting is sitting */ } else used = false;
  _flmWake(); if (used) { ev.preventDefault(); ev.stopImmediatePropagation(); }
}, true);
window.addEventListener('pointermove', () => { if (_flm.seat >= 0) _flmWake(); }, { passive: true });
