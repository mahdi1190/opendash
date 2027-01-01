/* ============================================================
   THE PEOPLE OF THE CITY, 6b: THE THINGS THAT DO SOMETHING, FOR TWO. Alone a press does what it always did (94-garden-city-6gadget.js). With a friend
   in the room the same E takes your side of it, and theirs takes the other: what is heavy goes in turns, a game gets two players, an instrument four
   hands, and a tin on a string has somebody at the other end. By what a thing IS (TWO_GADGET), and a new thing needs one word there.
   Left alone: what is a surprise or a show (a cuckoo, a safe, a theatre). One press opens it and both of you see all of it; a second part would only
   be in its way.
   ============================================================ */
const TWO_GADGET = Object.freeze({
  heave: /-(hoist|pump|yardpump|bellows|press|printpress|winch|mincer|dough|loom|hoops|cradle|spinningwheel|toffee|grinder|horseshoe|pumpchair|lift|trolley|throw|netting)$/,
  toss: /-(darts|shove|skittles|marbles)$/, noughts: /-(noughts|blackboard)$/, stones: /-(chess|sugar)$/, ring: /-(chimebars|chimes|handbell|pianola)$/, talk: /-(tintelephone|tube|dumbwaiter|typewriter)$/,
});
const twoGadget = (id) => { for (const k in TWO_GADGET) if (TWO_GADGET[k].test(id)) return k; return ''; };
const _twGads = (S) => { const C3 = window.Vale3D && Vale3D.rooms3; return S && S.P && S.P.gadgets && C3 && C3.gadgetPlaces ? C3.gadgetPlaces(S.P, twoGadget) : []; };
/** The thing itself goes on by one: it moves, on both pages, with what the two of you do. */
function _twGadStep(T) { const q = (T.S.P.gadgets || []).find(o => 'g1-' + o.key === T.of), g = q && CITY_GADGETS[q.id]; if (!g) return; const c = _cgCtx(T.R, T.S, q), n = _cgState(T.R, q).n; let m; c.say = () => {}; c.voice = () => false; try { m = g.press ? g.press(n, c) : n + 1; } catch (e) { return; } if (Number.isFinite(m)) coSet(_cgKey(T.R, q), Math.max(0, Math.min(999, Math.round(m))), { ttl: g.ttl || 3600 }); }

/* ---------- in turns, the heavy ones ---------- */
{ const B = _twBeatPlay('With two', 'In turns: your pull, then theirs.', 'In turns: their pull, then yours.', ['Pull', 'Pull'], [[147, 220], [165, 247]]), key0 = B.key; B.key = function (T, k) { const was = _twHits(T.mine).H.size, v = key0.call(this, T, k); if (v != null && _twHits(v).H.size > was) _twGadStep(T); return v; }; TWO_PLAY.heave = B; }
TWO_END.heave = ['It moved, and then it moved back.', 'Up it goes. One of you alone would still be standing there.', 'As if it weighed nothing.'];
/* ---------- a throw each: darts, coins, the ball, a marble ---------- */
const _twAim = (T, n, t) => { const w = 1.5 + T.rnd('aim' + n) * .9; return Math.abs(((t * w + T.rnd('off' + n) * 2) % 2) - 1); }, _twShots = (v) => { const L = []; for (let i = 0; i + 1 < v.length; i += 2) L.push(parseInt(v.slice(i, i + 2), 36)); return L.slice(0, 5); }, _twSum = (v) => _twShots(v).reduce((a, b) => a + b, 0);
TWO_PLAY.toss = {
  name: 'Five each', a: 'Five each, in turns. Let go when the mark is in the middle.', b: 'Five each, in turns. Let go when the mark is in the middle.', against: 1,
  turn: (T) => T.a.length <= T.b.length ? 'a' : 'b',
  view(T) { const on = this.turn(T) === T.part, o = T.part === 'a' ? T.b : T.a, row = (w, v) => `<p class="tw-p"><b>${esc(w)}</b> ${_twShots(v).map(n => `<span class="tw-n">${n}</span>`).join('')} <span class="tw-sum">${_twSum(v)}</span></p>`; return row('You', T.mine) + row(T.who, o) + '<div class="tw-aim"><b></b><i></i></div>' + _twRow([_twB(' ', on ? 'Now' : T.who + ' throws', { main: 1, off: !on })]); },
  tick(T, el) { const i = el.querySelector('.tw-aim i'); if (i) i.style.left = (_twAim(T, T.a.length + T.b.length, T.t) * 100).toFixed(1) + '%'; },
  key(T, k) { if (k !== ' ' || this.turn(T) !== T.part || T.mine.length >= 10) return null; const d = Math.abs(_twAim(T, T.a.length + T.b.length, T.t) - .5) * 2, n = d < .06 ? 50 : Math.max(1, Math.round(25 * (1 - d))); _twTone(n === 50 ? [659, 880] : [180 + n * 9], { gap: .08, type: 'triangle' }); _twGadStep(T); return T.mine + n.toString(36).padStart(2, '0'); },
  done(T) { if (T.a.length < 10 || T.b.length < 10) return null; return Math.min(100, Math.round((_twSum(T.a) + _twSum(T.b)) / 3.2)); }, win: (T) => Math.sign(_twSum(T.mine) - _twSum(T.part === 'a' ? T.b : T.a)),
};
/* ---------- noughts and crosses: three rounds, whoever lost begins ---------- */
const _TW_L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
/** The board from both lists of squares: 'ab' taken in turns; a round is over with three in a row or a full board. */
function _twBoard(T) { let r = 0, ia = 0, ib = 0, B = Array(9).fill(''), turn = 'a', n = 0, last = null; const W = { a: 0, b: 0 }; for (;;) { const v = turn === 'a' ? T.a[ia] : T.b[ib]; if (v == null || r >= 3) return { B, turn, r, W, last }; if (turn === 'a') ia++; else ib++; if (B[+v]) return { B, turn, r, W, last }; B[+v] = turn; n++; const won = _TW_L.some(l => l.every(i => B[i] === turn)); if (won || n === 9) { if (won) W[turn]++; last = { who: won ? turn : '', B }; r++; B = Array(9).fill(''); n = 0; turn = r % 2 ? 'b' : 'a'; } else turn = turn === 'a' ? 'b' : 'a'; } }
TWO_PLAY.noughts = {
  name: 'Three in a row', a: 'Three rounds, in turns. You have the crosses.', b: 'Three rounds, in turns. You have the noughts.', against: 1,
  view(T) { const Q = _twBoard(T), on = Q.turn === T.part && Q.r < 3, me = Q.W[T.part], they = Q.W[T.part === 'a' ? 'b' : 'a']; return _twP(`Round ${Math.min(3, Q.r + 1)} of 3. You ${me}, ${T.who} ${they}.` + (Q.last ? (Q.last.who === T.part ? ' That one was yours.' : Q.last.who ? ` That one was ${T.who}’s.` : ' That one was nobody’s.') : ''), 'is-soft') + `<div class="tw-board">${Q.B.map((c, i) => `<button type="button" class="tw-sq" data-k="${i + 1}" aria-label="Square ${i + 1}"${c || !on ? ' disabled' : ''}>${c === 'a' ? '×' : c === 'b' ? '○' : `<kbd>${i + 1}</kbd>`}</button>`).join('')}</div>` + _twP(on ? 'Your turn.' : T.who + ' is thinking.', 'is-soft'); },
  key(T, k) { const i = Number(k) - 1, Q = _twBoard(T); if (!(i >= 0 && i < 9) || Q.turn !== T.part || Q.B[i] || Q.r >= 3) return null; _twTone([T.part === 'a' ? 900 : 700], { len: .06, vol: .03 }); _twGadStep(T); return T.mine + i; },
  done(T) { const Q = _twBoard(T); return Q.r >= 3 ? 70 + Math.min(30, (3 - Math.abs(Q.W.a - Q.W.b)) * 10) : null; }, win(T) { const Q = _twBoard(T); return Math.sign(Q.W[T.part] - Q.W[T.part === 'a' ? 'b' : 'a']); },
};
/* ---------- take one, two or three: whoever has to take the last one has lost ---------- */
const _twHeap = (T) => { let n = 17 + Math.floor(T.rnd('heap') * 5), i = 0, turn = 'a', last = ''; for (;;) { const v = turn === 'a' ? T.a[i >> 1] : T.b[i >> 1]; if (v == null || n <= 0) return { n, turn, last }; n = Math.max(0, n - +v); last = turn; i++; turn = turn === 'a' ? 'b' : 'a'; } };
TWO_PLAY.stones = {
  name: 'The last one', a: 'In turns you take one, two or three. Whoever has to take the last one has lost.', b: 'In turns you take one, two or three. Whoever has to take the last one has lost.', against: 1,
  view(T) { const H = _twHeap(T), on = H.turn === T.part; return `<div class="tw-heap" aria-label="${H.n} left">${'<i></i>'.repeat(Math.max(0, H.n))}</div>` + _twP(`${H.n} left. ` + (on ? 'You take:' : T.who + ' is counting.')) + _twRow([1, 2, 3].map(i => _twB(i, String(i), { off: !on || i > H.n }))); },
  key(T, k) { const n = Number(k), H = _twHeap(T); if (!(n >= 1 && n <= 3) || H.turn !== T.part || n > H.n) return null; _twTone(Array.from({ length: n }, (_, i) => 420 + i * 60), { gap: .09, len: .07 }); _twGadStep(T); return T.mine + n; },
  done: (T) => _twHeap(T).n <= 0 ? 80 : null, win: (T) => _twHeap(T).last === T.part ? -1 : 1,
};
/* ---------- bars, bells and chimes: the four hands of the piano ---------- */
TWO_PLAY.ring = Object.assign({}, TWO_PLAY.play, { name: 'In two voices', a: 'You have the low ones.', b: 'You have the high ones.' });
/* ---------- two ends of one line ---------- */
const TWO_WORDS = [['goose', 'geese', 'loose', 'moose'], ['bell', 'bill', 'bull', 'ball'], ['ship', 'sheep', 'chip', 'shop'], ['light', 'night', 'right', 'kite'], ['bread', 'bed', 'red', 'thread'], ['cheese', 'keys', 'trees', 'bees'], ['hat', 'cat', 'bat', 'mat'], ['moon', 'spoon', 'tune', 'June'], ['stone', 'phone', 'bone', 'throne'], ['snail', 'nail', 'whale', 'mail'], ['pear', 'bear', 'chair', 'stair'], ['soup', 'soap', 'soot', 'hoop']];
const _twMuffle = (T, r, w) => { const L = [...w], n = Math.max(1, Math.round(L.length * .5)), hide = new Set(_twPickN(T, 'hiss' + r, n, L.length)); return L.map((c, i) => hide.has(i) ? '·' : c).join(' '); };
TWO_PLAY.talk = {
  name: 'Are you there?', a: 'In turns one says a word into it. The line is bad.', b: 'In turns one says a word into it. The line is bad.', rounds: 6,
  at: (T) => Math.min(T.a.length, T.b.length), words: (T, r) => { const W = TWO_WORDS[_twPickN(T, 'words', 6, TWO_WORDS.length)[r]]; return _twPickN(T, 'order' + r, 4, 4).map(i => W[i]); },
  view(T) {
    const r = this.at(T), say = (n) => (n % 2 ? 'b' : 'a') === T.part; let h = ''; if (r) { const W = this.words(T, r - 1), s = W[+(say(r - 1) ? T.mine : T.theirs)[r - 1]], o = W[+(say(r - 1) ? T.theirs : T.mine)[r - 1]]; h += _twP(s === o ? `“${s}”. Loud and clear.` : `It was “${s}”. What came out was “${o}”.`, 'is-soft'); } if (r >= this.rounds) return h;
    const W = this.words(T, r), me = T.mine[r], you = T.theirs[r]; if (say(r)) return h + _twP(me == null ? `${r + 1} of ${this.rounds}. Choose a word and say it.` : `You say “${W[+me]}”. ${T.who} holds it closer to their ear.`) + _twRow(W.map((w, i) => _twB(i + 1, w, { off: me != null, cls: me != null && +me === i ? 'is-on' : '' })));
    return h + (you == null ? _twP(`${r + 1} of ${this.rounds}. It crackles. ${T.who} is about to say something.`) : _twP(`${r + 1} of ${this.rounds}. You hear:`) + `<p class="tw-hear">${esc(_twMuffle(T, r, W[+you]))}</p>` + _twRow(W.map((w, i) => _twB(i + 1, w))));
  },
  key(T, k) { const n = Number(k) - 1, r = this.at(T); if (!(n >= 0 && n < 4) || r >= this.rounds || T.mine.length > r) return null; if ((r % 2 ? 'b' : 'a') !== T.part && T.theirs[r] == null) return null; _twTone([330 + n * 40, 300], { gap: .06, type: 'square', len: .06, vol: .018 }); if (r % 2 === 0 && T.part === 'a') _twGadStep(T); return T.mine + n; },
  done(T) { if (this.at(T) < this.rounds) return null; let n = 0; for (let r = 0; r < this.rounds; r++) if (T.a[r] === T.b[r]) n++; return Math.round(n / this.rounds * 100); },
};
Object.assign(TWO_END, { toss: ['Nobody was hurt.', 'Good hands, the two of you.', 'People have stopped to watch.'], noughts: ['', 'Three rounds.', 'Three rounds, and hardly a hair between you.'], stones: ['', 'That was the last one.', 'That was the last one.'], ring: ['It rang.', 'Almost a tune, and quite a nice one.', 'Somebody outside has taken off their hat.'], talk: ['You could also have walked over.', 'Most of it arrived.', 'Every word, as if you stood side by side.'] });
for (const k of Object.keys(TWO_GADGET)) { _CTU[k] = { does: 'Take a side', up: 'Leave it' }; _CTU[k + '2'] = { does: 'Take the other side', up: 'Leave it' }; }
/* eslint-disable no-func-assign */
Promise.resolve().then(function gadgetsForTwo() {
  if (typeof CITY_PLAY === 'undefined') return; const P0 = CITY_PLAY, spots0 = P0.spots, act0 = P0.act, begin0 = P0.begin;
  // nobody at the other side yet: Space does what the thing does, as often as you like; Esc or a step is leaving it
  { const key0 = P0.key; P0.key = function (R, S, k) { if (k === ' ' && /^g[12]-/.test(S.use || '') && !_twPair(S)) { const q = (S.P.gadgets || []).find(o => o.key === S.use.slice(3)); if (q) { _cgPress(R, S, 'gadget:' + q.key); return true; } } return key0.call(this, R, S, k); }; }
  P0.begin = function (R, S) { begin0.call(this, R, S); _twGads(S); };
  P0.spots = function (R, S) { const out = spots0.call(this, R, S); if (S.use) return out; for (const q of out) { const m = /^gadget:(.+)$/.exec(String(q.id)), L = m && _twGads(S).filter(t => t.gadget === m[1]); if (!L || !L.length) continue; for (const Q of _grm.m.values()) if (!Q.off && L.some(t => t.id === Q.use)) { q.tip += ', with ' + _twName({ Q }); if (L.some(t => t.id !== Q.use && _twNearMe(t) && _ctuFree(R, S, t))) q.lead = 200; break; } } return out; };
  P0.act = function (R, S, id) {
    const m = /^gadget:(.+)$/.exec(String(id)), L = m ? _twGads(S).filter(t => t.gadget === m[1]) : []; if (!L.length || ![..._grm.m.values()].some(Q => !Q.off && (L.some(t => t.id === Q.use) || Math.hypot(Q.x - L[0].x, Q.y - L[0].y) < 260))) return act0.call(this, R, S, id);
    const held = L.some(t => !_ctuFree(R, S, t)), r = held ? undefined : act0.call(this, R, S, id), f = L.find(t => _ctuFree(R, S, t)); if (f) _ctuStart(R, S, f.id); return r;
  };
});
