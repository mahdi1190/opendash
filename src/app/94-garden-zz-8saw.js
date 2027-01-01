/* ============================================================
   THE TWO-MAN SAW: a tree comes down, and it takes two to do it well. (Multiplayer first, 2 Jan 2027.)
   At any tree of a wood you may take the big saw. A ring closes as your end comes home: press then, and the saw bites. Alone you pull both ways and it goes slowly.
   With a friend at the other end you pull in turn, every pull bites deeper, and it is done in a third of the time; the timber is for both of you, and more each than alone.
   It falls the same way on every screen, leaves a stump and a stack of logs, and by the next day another has grown in its place.
   WHERE: by kind and by ground, never by name: a stout tree that stands among others (a wood can spare one), not a fruit tree, not by a street. Nobody is held: walk off and the other saws on.
   WHO DECIDES: who is at it is the shared round 'saw:<tree>' (94-garden-live-9with.js). Two rows say the rest:
     sc.<tree>   how deep the cut is (said by whoever just pulled; the two pull in turn, so never at once)      gone after 15 min
     sf.<tree>   it is down, and which way it fell (said by the pull that did it)                                 gone after 20 hours: it has grown back
   A friend on a version before this knows neither, and sees you stand at a tree.
     gardenSawRows(px, py)   the offer at a tree (94-garden-zz-7act-1core.js)     gardenSawKey(ev, down)   the pull (94-garden-zz-7reach.js)     gardenSawFrame()   once a frame (94-garden-fish-3game.js)
     gardenSawOn()   am I sawing?     gardenSawGone(b)   is this trunk of the walker's list down?     gardenSawWork(), gardenSawFelled()   what there is to draw (57h-saw.js in src/vale3d)
   ============================================================ */
const GSAW = Object.freeze({ beat: 1.5, good: .2, one: 6, two: 9, base: 76, perW: 100, stand: .62, near: 2.1, ttl: 72000, pays: 8, dirs: Object.freeze([[0, -1], [0, 1], [-1, 0], [1, 0]]) });
const _saw = { T: null, r: null, side: 0, axis: 0, at: false, cyc: -1, missTo: 0, last: 0, hit: 0, tries: 0, mateAt: -1e9, el: null, lineAt: 0, ver: 0, since: 0, S: null, bites: new Map() };
const _SAW_ID = /^\d{1,5}-\d{1,5}$/;
coOn('sc', { ok: (t, q) => _SAW_ID.test(t) && (q.o !== 'set' || q.n > 0 && q.n < 400), on: (t, r, mine) => { if (r) _saw.bites.set(t, performance.now()); if (r && !mine && _saw.T && _saw.T.id === t) _saw.mateAt = performance.now(); } });
coOn('sf', { ok: (t, q) => _SAW_ID.test(t) && q.o === 'set' && q.n >= 0 && q.n < 4, on: (t, r) => { _saw.ver++; if (r && _saw.T && _saw.T.id === t) _sawDone(r); } });
withOn('saw', { auto: false, name: () => 'the big saw', ask: (r, who) => who + ' is sawing down a tree. Take the other end?', late: (r, who) => who + ' is sawing down a tree. Take the other end?',
  ok: (t) => _SAW_ID.test(t), quiet: () => { const now = performance.now(); if (now < _saw.lineAt) return true; _saw.lineAt = now + 600000; return false; },   // (one line in ten minutes, not one a tree: whoever stands by has it on offer anyway)
  open: (r) => { const T = _sawTree(r.what); if (!T || !_sawTake(T, r)) { r.leave(); gardenToast('Both ends of the saw are taken.', { icon: 'axe' }); } } });

/* ---------- which trees ---------- */
const _sawId = (b) => Math.round((b.x0 + b.x1) * 5) + '-' + Math.round((b.y0 + b.y1) * 5);
const gardenSawGone = (b) => _saw.ver > 0 && !!coGet('sf.' + _sawId(b));
function _sawOf(b) { const x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, w = b.x1 - b.x0; return { id: _sawId(b), x, y, w, sp: b.sp || '', need: Math.round(GSAW.base + GSAW.perW * Math.min(.7, w)) }; }
/** May this one come down? It stands in a wood: three more within eight cells, and no street by it. Worked out once a tree. */
const _sawMay = new Map();
function _sawWood(b, L) {
  const id = _sawId(b), had = _sawMay.get(id); if (had !== undefined) return had; const x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, w = b.x1 - b.x0; let n = 0;
  if (w >= .28 && w < .95 && b.sp !== 'water' && gardenTreeKind(b.sp || '') === 'tree') for (const t of L) if (t !== b && t.sp !== 'water' && Math.abs((t.x0 + t.x1) / 2 - x) < 8 && Math.abs((t.y0 + t.y1) / 2 - y) < 8) n++;
  let ok = n >= 3; if (ok) for (const [i, j] of [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.8], [0, -1.8]]) if (/stone|path|wood/.test(_gsSurface(Math.floor(x + i), Math.floor(y + j)))) ok = false;
  if (ok) for (let k = 0; k < 16 && ok; k++) { const a = k * Math.PI / 8, q = k % 2 ? 2.5 : 5; if (foCellWhat(x + Math.cos(a) * q, y + Math.sin(a) * q / .8) === 'house') ok = false; }   // (nor one in somebody's yard: it would come down on the roof)
  _sawMay.set(id, ok); return ok;
}
function _sawTree(id) { for (const b of _gwPaintedTrunks()) if (_sawId(b) === id) return _sawOf(b); return null; }
/** Where the two stand: across the trunk from one another, along the first line that is open at both ends. side 0 and side 1. */
function _sawStands(T) { const d = T.w / 2 + GSAW.stand; for (const axis of [0, 1]) { const S = axis ? [[T.x, T.y + d / .8], [T.x, T.y - d / .8]] : [[T.x - d, T.y], [T.x + d, T.y]]; if (S.every(p => _gwFree(p[0], p[1]))) return { axis, S }; } return null; }

/* ---------- taking it, leaving it ---------- */
const gardenSawOn = () => !!_saw.T;
const _sawIn = (r) => r.who().filter(q => q.here && (q.st === 'in' || q.st === 'coming'));
function gardenSawRows(px, py) {
  if (_saw.T || _gw.boat || _gwFishBusy() || gardenLayer() || !coHere()) return []; const out = [], L = _gwPaintedTrunks();
  for (const b of L) {
    const x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2; if (Math.abs(x - px) > GSAW.near || Math.abs(y - py) > GSAW.near * 1.25 || !_sawWood(b, L) || gardenSawGone(b)) continue;
    const T = _sawOf(b), r = withFind('saw', T.id), n = r ? _sawIn(r).length : 0; if (n > 1 || !_sawStands(T)) continue;
    out.push({ key: 'saw:' + T.id, src: 'saw:' + T.id, act: 'saw', words: n ? 'Take the other end of the saw' : 'Saw it down', icon: 'axe', name: 'the tree', x, y: b.y1, promptY: y - 1.9, pri: n ? 1.4 : -.55, run: () => gardenSawBegin(T) });
  }
  return out;
}
function gardenSawBegin(T) {
  const on = withFind('saw', T.id); if (on) { if (_sawIn(on).filter(q => !q.me).length > 1) return false; withJoin(on, true); if (_sawTake(T, on)) return true; on.leave(); return false; }
  const Q = _sawStands(T); if (!Q) return false; const r = withStart('saw', T.id); if (!r) return false; const d = Q.S.map(p => Math.hypot(p[0] - _gw.px, p[1] - _gw.py)); r.put('side', Q.axis * 2 + (d[1] < d[0] ? 1 : 0)); r.go(0); return _sawTake(T, r);
}
function _sawTake(T, r) {
  const Q = _sawStands(T), q = r.got('side'), others = _sawIn(r).filter(p => !p.me); if (!Q || others.length > 1 || coGet('sf.' + T.id)) return false; let side = q ? q.n % 2 : 0;
  if (others.length) { const A = _gll.actors.get(others[0].w), near = A ? (Math.hypot(A.x - Q.S[0][0], A.y - Q.S[0][1]) <= Math.hypot(A.x - Q.S[1][0], A.y - Q.S[1][1]) ? 0 : 1) : side; side = others[0].w === r.by && q ? 1 - side : 1 - near; }   // (across from whoever is at it)
  gardenSawLeave(); try { gartActStop(true); gardenB2PickTool('hands'); } catch (e) { /* as you are */ }
  Object.assign(_saw, { T, r, side, axis: Q.axis, S: Q.S[side], at: false, cyc: -1, hit: 0, tries: 0, mateAt: -1e9, since: performance.now() });
  const [x, y] = _saw.S, put = () => { if (_saw.T !== T) return; _gw.px = x; _gw.py = y; _gw.path = []; _gw.then = null; _gw.spd = 0; _gw.moving = false; _saw.at = true; };
  if (Math.hypot(x - _gw.px, y - _gw.py) < 1.3) put(); else gardenWalkToPoint({ x, y }, put);
  gardenToast(others.length ? 'You have the other end. Pull when the ring closes: you two take turns.' : 'Pull when the ring closes. With a friend at the other end it goes three times as fast.', { icon: 'axe' }); return true;
}
function gardenSawLeave() { const T = _saw.T; _sawRing(false); if (!T) return; _saw.T = null; _saw.at = false; const r = _saw.r; _saw.r = null; if (r && r.in) r.leave(); }

/* ---------- pulling ---------- */
/** Where my end is in its stroke: 0 it is home, .5 it is all the way out. Both go by the garden's own clock. */
const gardenSawPhase = (side) => { const u = gardenSeconds() / GSAW.beat - side / 2; return u - Math.floor(u); };
function _sawPull() {
  const T = _saw.T, now = performance.now(); if (!T || !_saw.at || now - _saw.last < 300) return; const t = gardenSeconds() / GSAW.beat - _saw.side / 2, c = Math.round(t), e = Math.abs(t - c) * GSAW.beat; if (c === _saw.cyc) return; _saw.last = now; _saw.tries++;
  if (e > GSAW.good) { _saw.missTo = now + 320; return; } _saw.cyc = c; _saw.hit++;
  const n = Math.min(399, coNum('sc.' + T.id) + (now - _saw.mateAt < GSAW.beat * 1150 ? GSAW.two : GSAW.one)); if (n < T.need) { coSet('sc.' + T.id, n, { ttl: 900 }); return; }
  const K = _saw.axis ? [2, 3] : [0, 1], room = (k) => { const [i, j] = GSAW.dirs[k]; let f = 0; for (let m = 1; m <= 6; m++) if (_gwFree(T.x + i * m, T.y + j * m / .8)) f++; return f + (gardenHouseNear(T.x + i * 3, T.y + j * 3.7) ? -4 : 0); }, a = room(K[0]), b = room(K[1]), k = a === b ? K[coRand('saw' + T.id, gardenDay()) < .5 ? 0 : 1] : a > b ? K[0] : K[1];
  const who = _sawIn(_saw.r).filter(q => !q.me && q.st === 'in').map(q => q.w), good = _saw.hit / Math.max(1, _saw.tries); coDel('sc.' + T.id); coSet('sf.' + T.id, k, { ttl: GSAW.ttl });
  setTimeout(() => gardenWin({ game: 'saw', round: _gdUid('sw'), good: Math.min(1, .35 + good * .65), won: who.length > 0, with: who, tell: true }), 1500);
}
const gardenHouseNear = (x, y) => { try { return !!gardenPropAt(Math.floor(x), Math.floor(y)); } catch (e) { return false; } };
/** It is down, and I was at it: timber for everybody who sawed, more each when it was two. */
function _sawDone(row) {
  const T = _saw.T, r = _saw.r, two = !!r && _sawIn(r).some(q => !q.me && q.st === 'in'), at = _saw.at; gardenSawLeave(); if (!at || !gardenEnsure()) return; const n = two ? 3 : 2;
  const L = _gdG().led, today = _gdToday(); let had = 0; for (const k in L) if (L[k].w === 'saw' && L[k].d === today) had++; if (had < GSAW.pays) { _gdLed('pl', { i: { 'mat:timber': n }, n: 1, w: 'saw' }); _gdSave(); gardenTickSoon(); }
  setTimeout(() => gardenToast(had < GSAW.pays ? (two ? `Timber! ${n} lengths for each of you.` : `Timber! ${n} lengths for you.`) : 'Timber! Your store has had its wood for today.', { icon: 'axe' }), 1300);
}
/** Enter, E or Space is the pull for as long as you have the saw. */
function gardenSawKey(ev, down) { const k = ev.key; if (!_saw.T || k !== 'e' && k !== 'E' && k !== 'Enter' && k !== ' ') return false; ev.preventDefault(); if (down && !ev.repeat) _sawPull(); return true; }

/* ---------- once a frame ---------- */
function gardenSawFrame() {
  const T = _saw.T; if (!T) return; const r = _saw.r;
  if (r && r.dead) { const q = withFind('saw', T.id); if (q && q !== r) { withJoin(q, true); if (_sawTake(T, q)) return; q.leave(); } }   // (both began at the same moment: one saw, and I have the other end)
  if (_gwFishBusy() || _gw.boat || gardenLayer() || _grm.on || !r || r.dead || !r.in || (_saw.at ? Math.hypot(_gw.px - _saw.S[0], _gw.py - _saw.S[1]) > .3 : performance.now() - _saw.since > 9000)) { gardenSawLeave(); return; }
  _sawRing(_saw.at);
}
function _sawRing(on) {
  let el = _saw.el; if (!on) { if (el) { el.remove(); _saw.el = null; } return; } const box = _gdgBox(), T = _saw.T; if (!box) return;
  if (!el || !el.isConnected) { el = _saw.el = document.createElement('button'); el.type = 'button'; el.className = 'gd-netring is-saw'; el.setAttribute('aria-label', 'Pull the saw as the ring closes'); el.innerHTML = '<i></i><b></b><span>Pull<u><s></s></u></span>'; el.onpointerdown = (ev) => { ev.stopPropagation(); ev.preventDefault(); _sawPull(); }; box.appendChild(el); }
  const p = _ghProject(T.x, T.y), W = box.clientWidth, H = box.clientHeight, x = p && !p.behind ? Math.max(80, Math.min(W - 80, p.x)) : W / 2, y = p && !p.behind ? Math.max(150, Math.min(H - 190, p.y - 120)) : H * .4, now = performance.now(), u = gardenSawPhase(_saw.side), e = Math.min(u, 1 - u) * GSAW.beat;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; el.firstChild.style.transform = `scale(${(1 + (1 - u) * 1.9).toFixed(3)})`; el.firstChild.style.opacity = (.35 + u * .65).toFixed(2); el.classList.toggle('is-near', e <= GSAW.good); el.classList.toggle('is-miss', now < _saw.missTo);
  const s = el.querySelector('s'), w = Math.round(Math.min(1, coNum('sc.' + T.id) / T.need) * 100) + '%'; if (s.style.width !== w) s.style.width = w;
}

/* ---------- what there is to draw ---------- */
/** Every saw at work just now: { id, x, y, w, axis, pull (seconds since the last bite), ends: [{ w, me, side }] }. */
function gardenSawWork() {
  const out = []; for (const r of _with.R.values()) {
    if (r.kind !== 'saw' || r.dead) continue; const q = r.got('side'), L = _sawIn(r).filter(p => p.st === 'in'); if (!q || !L.length) continue; const T = r.saw3 || (r.saw3 = _sawTree(r.what)); if (!T || coGet('sf.' + T.id)) continue; const axis = q.n >> 1, Q = _sawStands(T), ends = [];
    for (const p of L.slice(0, 2)) { if (p.me) { if (_saw.at && _saw.T && _saw.T.id === T.id) ends.push({ w: p.w, me: true, side: _saw.side }); continue; } const A = _gll.actors.get(p.w); if (!A || !Q) continue; const d = Q.S.map(s => Math.hypot(A.x - s[0], A.y - s[1])), side = d[0] <= d[1] ? 0 : 1; if (d[side] < .8) ends.push({ w: p.w, me: false, side }); }
    if (ends.length) out.push({ id: T.id, x: T.x, y: T.y, w: T.w, axis, pull: (performance.now() - (_saw.bites.get(T.id) || -1e9)) / 1000, ends });
  } return out;
}
/** Every tree that is down: [{ id, x, y, w, sp, dir: [dx, dy], ago (seconds) }]. Asked again only when one fell or came back. */
let _sawDown = { ver: -1, at: 0, L: [] };
function gardenSawFelled() {
  const now = performance.now(); if (_sawDown.ver === _saw.ver && now - _sawDown.at < 5000) return _sawDown.L; const L = []; for (const [id, r] of coAll('sf')) { const m = /^(\d+)-(\d+)$/.exec(id); if (m) L.push({ id, x: m[1] / 10, y: m[2] / 10, dir: GSAW.dirs[r.n] || GSAW.dirs[0], ago: (_gdNow() - r.at) / 1000 }); }
  if (L.length) _saw.ver = Math.max(1, _saw.ver); _sawDown = { ver: _saw.ver, at: now, L }; return L;
}

/* ---------- its sound: a rasp there and back; then the crack, the rush and the thud ---------- */
if (typeof _gsSfx !== 'undefined') Object.assign(_gsSfx, {
  saw: (c, o, t, R) => { _gsHiss(c, o, t, { f: 1500 + R() * 200, f2: 2300, q: 1.6, a: .07, d: .34, peak: .1 }); _gsHiss(c, o, t + .05, { f: 620, f2: 820, q: 2.2, a: .08, d: .3, peak: .07 }); },
  timber: (c, o, t, R) => { for (let i = 0; i < 4; i++) _gsHiss(c, o, t + i * .16 + R() * .05, { type: 'highpass', f: 1700, d: .03, peak: .13 }); _gsTone(c, o, t + .1, { type: 'sawtooth', f: 92, f2: 61, a: .1, d: .9, peak: .06, bp: 520, q: 4 }); _gsHiss(c, o, t + .7, { f: 900, f2: 2600, q: .6, a: .6, d: .5, peak: .13 }); },
  thump: (c, o, t) => { _gsTone(c, o, t, { type: 'sine', f: 74, f2: 38, a: .004, d: .42, peak: .36, lp: 300 }); _gsHiss(c, o, t, { type: 'lowpass', f: 900, f2: 240, q: .7, a: .004, d: .5, peak: .2 }); },
});
