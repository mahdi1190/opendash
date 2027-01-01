/* ============================================================
   SCREEN ONE, FOR TWO (the room, its film and its seats: 94-garden-x-venue-g-screen.js). Beside each other in the seats there is popcorn to throw and to catch,
   while the film runs, with P. In the booth the film is threaded by two: one has the chart, the other knows how the rollers want it. Both are games of the
   kind that rooms have (TWO_PLAY, 94-garden-city-2uses2.js). Alone, the booth and the popcorn are as they were.
     filmBag(key)      has this one a bag of popcorn ('me', 'f3')? Shared as 'corn.b<number>', so you see theirs too
     filmCorn()        the piece that is in the air just now: { from, to (seats), k 0..1, hit } or null (59b-venue-11screen2.js draws it)
   ============================================================ */
const FLC = Object.freeze({ throws: 12, fly: 1.5, reach: .34, gap: 1.1, near: 2 });
coOn('corn', { ok: (thing, row) => /^b[0-7]$/.test(thing) && (row.o === 'del' || row.n >= 0 && row.n <= 9), on() { /* only looked at */ } });
function filmBag(key) { if (key === 'me') return _flm.pop > 0; const w = Number(String(key).slice(1)), Q = typeof _grm !== 'undefined' && _grm.m.get(w), q = Q && coGet('corn.b' + w); return !!(q && q.n > 0); }

/* ---------- popcorn: thrown in turns, caught with the mouth ---------- */
/** Every throw so far, from both words: { by, t (thrown), aim 0..9, at (comes down), c (the catcher's moment, or null), hit } and whose turn it is from when. */
function _flcLine(T) {
  const read = (v) => { const L = { t: [], c: [] }; for (let i = 0; i < v.length;) { if (v[i] === 't') { L.t.push({ aim: +v[i + 1] || 0, t: parseInt(v.slice(i + 2, i + 4), 36) / 10 }); i += 4; } else if (v[i] === 'c') { L.c.push(parseInt(v.slice(i + 1, i + 3), 36) / 10); i += 3; } else break; } return L; }, A = read(T.a), B = read(T.b), out = []; let from = 0;
  for (let r = 0; r < FLC.throws; r++) { const a = r % 2 === 0, q = (a ? A : B).t[r >> 1]; if (!q || q.t < from - .3) return { L: out, r, from, by: a ? 'a' : 'b' }; const at = q.t + FLC.fly, c = (a ? B : A).c.find(t => t > q.t && t < at + .7); out.push({ by: a ? 'a' : 'b', t: q.t, aim: q.aim, at, c: c == null ? null : c, hit: c != null && Math.abs(c - at) < FLC.reach * (.45 + q.aim / 16) }); from = at + FLC.gap; }
  return { L: out, r: FLC.throws, from, by: '' };
}
const _flcAim = (t) => 1 - Math.abs(Math.sin(t * 2.3));
TWO_PLAY.corn = {
  name: 'Popcorn', a: 'In turns: one throws, the other opens their mouth just as it comes down.', b: 'In turns: one throws, the other opens their mouth just as it comes down.', cap: 'P',
  now(T) { const Q = _flcLine(T), q = Q.L[Q.L.length - 1]; return { Q, q: q && T.t < q.at + FLC.gap - .1 ? q : null }; },
  steady: 1,
  view(T) { void T; return '<div class="tw-corn"><i></i><b></b></div><p class="tw-p" data-say></p>' + _twRow([_twB(' ', 'Throw', { main: 1, cap: 'P' }), _twB('up', 'Enough', { cap: '', cls: 'is-up' })]); },
  tick(T, el) {
    const { Q, q } = this.now(T), box = el.querySelector('.tw-corn'), say = el.querySelector('[data-say]'), b = el.querySelector('.is-main'); if (!box || !say || !b) return; const dot = box.firstChild, mark = box.lastChild, set = (n, w) => { if (n.textContent !== w) n.textContent = w; }, word = (w) => { const s = b.lastChild; if (s.textContent !== w) s.textContent = w; };
    const n = Q.L.filter(o => o.hit).length, done = Q.L.filter(o => T.t > o.at + .3).length, tally = ` ${n} of ${done} caught.`; box.classList.toggle('is-air', !!q); box.classList.toggle('is-hit', !!(q && q.hit && T.t > q.at - .05));
    if (q) { const k = Math.min(1.12, (T.t - q.t) / FLC.fly), mine = q.by === T.part, x = mine ? k : 1 - k; dot.style.transform = `translate(${(x * 300).toFixed(1)}px, ${(-Math.sin(Math.min(1, k) * Math.PI) * 46 + Math.max(0, k - 1) * 160).toFixed(1)}px)`; mark.style.transform = `translateX(${mine ? 300 : 0}px)`; word(mine ? 'Throw' : 'Open your mouth'); b.disabled = mine; set(say, T.t > q.at + .25 ? (q.hit ? 'Caught.' : q.c == null ? 'It is in somebody’s collar.' : 'On the nose.') + tally : mine ? `${T.who} leans back.` : 'Here it comes.'); return; }
    const me = Q.by === T.part; b.disabled = !me; word(me ? 'Throw' : 'Open your mouth'); const a = _flcAim(T.t); dot.style.transform = `translate(${me ? 0 : 300}px, ${me ? -a * 46 : 0}px)`; mark.style.transform = `translateX(${me ? 300 : 0}px)`; set(say, (me ? 'Your throw. The higher your hand, the better.' : `${T.who} takes aim.`) + tally);
  },
  key(T, k) { if (k !== ' ' || T.mine.length > 74) return null; const { Q, q } = this.now(T); if (q) { if (q.by === T.part || q.c != null && T.t > q.t || T.t > q.at + .7) return null; _twTone(Math.abs(T.t - q.at) < FLC.reach * (.45 + q.aim / 16) ? [784, 988] : [196], { len: .09, gap: .06, vol: .035 }); return T.mine + 'c' + _tw36(T.t); } if (Q.by !== T.part || T.t < Q.from - .1) return null; _twTone([330], { len: .05, vol: .03 }); return T.mine + 't' + Math.min(9, Math.round(_flcAim(T.t) * 9)) + _tw36(T.t); },
  done(T) { const Q = _flcLine(T); if (Q.r < FLC.throws || T.t < Q.from - .5) return null; return Math.round(Q.L.filter(q => q.hit).length / FLC.throws * 100); },
};
TWO_END.corn = ['The row behind you has had most of it.', 'You could both be in a circus, a small one.', 'Somebody claps, and it is not for the film.'];

/* ---------- the booth: the chart, and how the rollers want it ---------- */
const FLC_ROLL = ['copper', 'steel', 'wooden', 'brass'];
TWO_PLAY.thread = {
  name: 'Threading the film', a: 'You have the film in your hands, and know how each roller wants it. Your friend has the chart.', b: 'You have the chart: point at the next roller. Your friend knows whether it goes over or under.', steps: 8, secs: 75,
  path(T) { if (T.path) return T.path; const L = []; for (let i = 0; i < this.steps; i++) { let n = Math.floor(T.rnd('roll' + i) * 4); if (n === L[i - 1]) n = (n + 1 + Math.floor(T.rnd('alt' + i) * 3)) % 4; L.push(n); } return (T.path = L); },
  rule: (T) => { const o = Math.floor(T.rnd('rule') * 4), q = Math.floor(T.rnd('turn') * 3); return { over: [o, (o + 1 + q) % 4], after: FLC_ROLL.findIndex((_, i) => i !== o && i !== (o + 1 + q) % 4) }; },
  right(T, i) { const P = this.path(T), R = this.rule(T), n = i > 0 ? +T.b[i - 1] : -1; return R.over.includes(+T.b[i]) !== (n === R.after) ? 0 : 1; void P; },
  view(T) {
    const P = this.path(T), i = Math.min(T.a.length, T.b.length), R = this.rule(T), c = T.part === 'b'; if (i >= this.steps) return _twP('And shut the gate.'); const was = i ? (this.right(T, i - 1) === +T.a[i - 1] && +T.b[i - 1] === P[i - 1] ? 'It lies well.' : 'It has jumped off there. Go on, it may hold.') : '';
    let h = was ? _twP(was, 'is-soft') : ''; if (c) { h += `<ol class="tw-chart">${P.map((n, j) => `<li class="${j < i ? 'is-past' : j === i ? 'is-it' : ''}">${esc(FLC_ROLL[n])}</li>`).join('')}</ol>` + (T.b.length > i ? _twP(`${T.who} has it in hand.`) : _twP(`Roller ${i + 1} of ${this.steps}. Point at it.`)) + _twRow(FLC_ROLL.map((w, n) => _twB(n + 1, w, { off: T.b.length > i }))); return h; }
    return h + _twP(`Over the ${FLC_ROLL[R.over[0]]} and the ${FLC_ROLL[R.over[1]]} one, under the others. Straight after the ${FLC_ROLL[R.after]} one it is the other way round.`) + _twP(T.b.length > i ? `${T.who} points at the ${FLC_ROLL[+T.b[i]]} roller.` : `${T.who} looks at the chart.`) + _twRow([_twB(1, 'Over', { off: T.b.length <= i }), _twB(2, 'Under', { off: T.b.length <= i })]);
  },
  key(T, k) { const n = Number(k) - 1, i = Math.min(T.a.length, T.b.length); if (i >= this.steps || !(n >= 0)) return null; if (T.part === 'b') { if (n > 3 || T.b.length > i) return null; _twTone([520 + n * 60], { len: .07 }); return T.mine + n; } if (n > 1 || T.b.length <= i) return null; _twTone(this.right(T, i) === n ? [392, 523] : [180], { gap: .07, type: 'triangle' }); return T.mine + n; },
  done(T) { if (T.a.length < this.steps || T.b.length < this.steps) return null; const P = this.path(T); let n = 0; for (let i = 0; i < this.steps; i++) n += (+T.b[i] === P[i] ? .5 : 0) + (this.right(T, i) === +T.a[i] ? .5 : 0); return Math.round(n / this.steps * 100); },
};
TWO_END.thread = ['It runs. Nobody breathe near it.', 'It runs, and hardly rattles.', 'It purrs. The machine has waited years for the two of you.'];
Object.assign(_CTU, { thread: { does: 'Thread the film', up: 'Step back from it' }, thread2: { does: 'Take the chart', up: 'Step back from it' } });
/** Beside each other at the machine, before whoever keeps the booth. */
function _flcPlaces(H) { const at = (id, k, x, z, o) => { const p = vnPx(H, x, z); return Object.assign({ id, k, stand: id, x: p.x, y: p.y, yaw: Math.PI / 2 }, o); }; return { uses: [at('fb1', 'thread', -5.8, -6.2)], twos: [at('fb2', 'thread2', -6.4, -6.5, { of: 'fb1' })], stands: {} }; }

/* ---------- finding each other ---------- */
/** The friend whose mouth is in reach: in your row or the next, two seats away at the most. */
function _flcBeside() { const me = FLM_SEATS[_flm.seat]; let b = null, bd = 9; if (me) for (const Q of _grm.m.values()) { const s = !Q.off && FLM_SEATS[Q.seat9]; if (!s) continue; const d = Math.abs(s.r - me.r) * 1.2 + Math.abs(s.n - me.n); if (Math.abs(s.r - me.r) <= 1 && Math.abs(s.n - me.n) <= FLC.near && d < bd) { bd = d; b = Q; } } return b; }
const _flcAsk = { on: false, no: 0 };
/** Seated: the popcorn between you, once one of you has begun it. */
function _flcPair(S) { if (!_flmIn() || _flm.seat < 0) return null; const Q = _flcBeside(); if (!Q) { _flcAsk.on = false; return null; } const r = coGet(_twKey(_grm.R, 'corn')), n = r && r.n > 0 ? r.n : 0; if (n && _flcAsk.no === n || !n && !_flcAsk.on) return null; if (n && !_flcAsk.on && _flcAsk.seen !== n) { _flcAsk.seen = n; const s = Math.floor(_twNow()) % 1e8; if (s - n > 90 || s < n - 5) { _flcAsk.no = n; return null; } } return { of: 'corn', k: 'corn', part: _ctuSlot() < Q.w ? 'a' : 'b', W: { Q } }; }
function filmCorn() { const T = _tw.T; if (!T || T.k !== 'corn' || !T.live || !T.W.Q || _flm.seat < 0) return null; const { q } = TWO_PLAY.corn.now(T); if (!q) return null; const mine = q.by === T.part, you = T.W.Q.seat9; return { from: mine ? _flm.seat : you, to: mine ? you : _flm.seat, k: (T.t - q.t) / FLC.fly, hit: q.hit }; }
/** Begin it, go on, or let it be. */
function _flcGo() { const T = _tw.T; if (T && T.k === 'corn') { _twPress(' '); return; } if (!_flcBeside()) return; _flcAsk.on = true; _flcAsk.no = 0; if (!_flm.pop) _flmAct('popcorn'); const S = _grm.S, N = _twRead(_grm.R, S); if (N && (!N.live || N.over || N.t > 90)) { N.over = N.over || N.live; _twBegin(N); } }
function _flcStop() { const r = coGet(_twKey(_grm.R, 'corn')); _flcAsk.on = false; _flcAsk.no = r ? r.n : 0; }

/* eslint-disable no-func-assign */
Promise.resolve().then(function screenForTwo() {
  const V0 = GRM_PLAY.venue, key0 = V0.key, lock0 = V0.lock, esc0 = V0.esc, tap0 = V0.tap, frame0 = V0.frame, held = (S) => _flmIn() && !!S.use;
  _flmH().room.two = true;   // (what you are at goes with every word of where you are: 94-garden-city-2use.js)
  { const f = _twPair; _twPair = function (S) { return _flcPair(S) || (_flmIn() && _flm.seat >= 0 ? null : f(S)); }; }
  { const f = _twTap; _twTap = function (k) { if (k === 'up' && _flmIn() && _flm.seat >= 0) { _flcStop(); return; } f(k); }; }
  V0.lock = function (R, S) { if (held(S)) { const K = _grm.keys; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].some(k => K.has(k)) && performance.now() - S.useAt > 250) { _ctuEnd(R, S); return false; } return true; } return lock0.call(this, R, S); };
  V0.key = function (R, S, k) { if (!held(S)) return key0.call(this, R, S, k); if (_twPress(k)) return true; if (k === 'e' || k === 'Enter' || k === ' ') { _ctuEnd(R, S); if (!filmPos().on) _flmAct1('booth'); return true; } return false; };
  V0.esc = function (R, S) { if (held(S)) { _ctuEnd(R, S); return true; } return esc0.call(this, R, S); };
  V0.tap = function (R, S, p) { if (held(S)) _ctuEnd(R, S); return tap0.call(this, R, S, p); };
  V0.frame = function (R, S, dt) {
    frame0.call(this, R, S, dt); if (!_flmIn()) return; if (!S.P) { S.use = ''; S.folk = []; S.P = _flcPlaces(S.H); const leave0 = S.leave; S.leave = () => { _ctuEnd(R, S, true); _flcAsk.on = false; coSet('corn.b' + _ctuSlot(), 0, { ttl: 5 }); _tw.T = null; if (_tw.el) { _tw.el.remove(); _tw.el = null; _tw.sig = ''; } if (leave0) leave0(); }; }
    if (S.use) for (const Q of _grm.m.values()) if (!Q.off && Q.use === S.use && Q.w < _ctuSlot()) { _ctuEnd(R, S); break; }
    if (S.corn !== _flm.pop) { S.corn = _flm.pop; if (coLinked()) coSet('corn.b' + _ctuSlot(), Math.min(9, _flm.pop), { ttl: 5400 }); }
    const T = _tw.T, was = T && T.over; try { _twHud(R, S); } catch (e) { if (!_tw.bad) { _tw.bad = 1; console.error('[two]', e); } } const N = _tw.T;
    if (N && N.over && !was) { N.endAt = performance.now(); if (N.k === 'thread' && N.part === 'a' && !filmPos().on) { const P = filmPos(); filmPlay(P.idle ? filmLeft() : P.at); } } if (N && N.k === 'corn' && N.over && performance.now() - (N.endAt || 0) > 9000) _flcStop();   // (the word of how it went goes by itself: there is a film on)
  };
  { const f = _flmSpots; _flmSpots = function () { const S = _grm.S, out = f(), b = out.find(q => q.id === 'booth'); if (S && S.use) return []; if (b && S && S.P && !filmPos().on && filmCompany()) { const W = _twAtFirst(S, S.P.uses[0]); b.tip = W ? _CTU.thread2.does + ', with ' + _twName(W) : _CTU.thread.does; } return out; }; }
  const _flmAct1 = _flmAct; _flmAct = function (id) {
    if (id === 'booth' && !filmPos().on && filmCompany()) { const S = _grm.S, W = _twAtFirst(S, S.P.uses[0]); if (_hsTake(_grm.R, S, W ? ['fb2'] : ['fb1', 'fb2']) && !W) { const Q = [..._grm.m.values()].find(q => !q.off); _grmSay(`You have the film in your hands. ${Q ? _twName({ Q }) : 'Your friend'} can take the chart. Space runs it as it is.`, 7000); } return; }
    _flmAct1(id);
  };
  { const f = _flmHud; _flmHud = function () { f(); const el = _flm.el, bar = el && el.lastChild, Q = bar && _flcBeside(); if (!bar) return; el.classList.toggle('flm-two', !!(Q && _tw.T && _tw.T.k === 'corn')); let b = bar.querySelector('[data-corn]'); if (!Q || _tw.T && _tw.T.k === 'corn') { if (b) b.remove(); return; } const up = bar.querySelector('[data-flm="up"]'), w = `Throw popcorn at ${_twName({ Q })}`; if (!b && up) { b = document.createElement('button'); b.type = 'button'; b.className = 'flm-b'; b.dataset.corn = '1'; b.innerHTML = '<kbd>P</kbd><span></span>'; b.addEventListener('click', (ev) => { ev.stopPropagation(); _flcGo(); b.blur(); }); up.before(b); } if (b && b.lastChild.textContent !== w) b.lastChild.textContent = w; }; }
});
window.addEventListener('keydown', (ev) => { if (ev.key.toLowerCase() !== 'p' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || !_flmIn() || _flm.seat < 0 || _vnTyping(ev.target)) return; _flcGo(); ev.preventDefault(); ev.stopImmediatePropagation(); }, true);
