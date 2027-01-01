/* ============================================================
   THE MUSEUM, FOR TWO. The long bench seats two, and whoever sits there beside you can be asked things (TWO_PLAY.sit, 94-garden-city-2uses2.js). On the front
   desk stands the box with the keepers' cards: one of you draws a card and may give away one thing about it, the other says which piece it is. It is for
   learning what is in the cases: after each card you hear what the keeper has to say about it. Alone you can leaf through the box.
     _p1twPlaces(R)    S.P = { uses, twos } as in a room of the city: the places of this room of the museum, by what stands in it
     TWO_PLAY.cards    the game with the cards: moves '0' | '1' (which hint is given) and '0'..'3' (which piece it is), in turns
   In a wing its keeper sends the two of you round the room (TWO_PLAY.find): each has half of what is known of a piece, and you both have to stand at the same case.
   Nobody is held to a place for it: you walk about, and the card at the lower edge goes with you.
   The cards are of the book, not of this museum's own collection, so both pages hold the same box, and a name on a card gives no find away.
   ============================================================ */
function _p1twPlaces(R) {
  if (!R || !R.G || R.G.kind !== 'hall') return { uses: [], twos: [], stands: {} }; const N = P1MU.bench, D = P1MU.desk, sit = (i) => ({ id: 'mb' + i, k: 'sit', stand: 'mb' + i, x: N.x + (i === 1 ? -38 : 14), y: N.y + 12, seatAt: [N.x + (i === 1 ? -38 : 14), N.y], high: .49, yaw: 0 });
  return { uses: [sit(1), sit(2), { id: 'mc1', k: 'cards', stand: 'mc1', x: D.x - 40, y: D.y - 36, yaw: .25 }], twos: [{ id: 'mc2', of: 'mc1', k: 'cards2', stand: 'mc2', x: D.x + 34, y: D.y - 36, yaw: -.25 }], stands: {} };
}
/** What the 3D room has to know of whoever is at one of these. */
function _p1twRow(S, id) { const u = id && S && S.P ? _ctuOf(S, id) : null; return u ? { seatAt: u.seatAt || null, high: u.high || 0, pose: u.k === 'sit' ? 'chair' : 'think', yaw: u.yaw } : null; }

/* ---------- the box of cards ---------- */
let _p1twBox = null;
/** Every card: { w, id, name, room, fact }. Nothing of legend: those stay a rumour. */
function _p1twCards() {
  if (_p1twBox) return _p1twBox; const L = [], rooms = _p1muRooms(); for (const W of GB2_WINGS) for (const id of gardenMuseumIds(W.id)) { const d = _gb2mDef(W.id, id); if (d && d.legend) continue; const name = gardenMuseumName(W.id, id), fact = _gb2mFact(W.id, id), G = rooms.find(r => r.wing === (W.inRoom || W.id) && (W.inRoom || r.ids.includes(id))); if (!G || fact.length < 24 || name === 'Something old' || L.some(q => q.name === name)) continue; L.push({ w: W.id, id, name, room: G.name, fact }); }
  return (_p1twBox = L);
}
const _p1twLow = (s) => s.charAt(0).toLowerCase() + s.slice(1), _p1twLetters = (s) => s.replace(/[^A-Za-zÀ-ÿ]/g, '').length;
/** What the keeper says of it, with its own name left out. */
function _p1twHush(c) { let s = c.fact; for (const w of c.name.split(/[^A-Za-zÀ-ÿ’']+/)) if (w.length > 2) s = s.replace(new RegExp('\\b' + w.replace(/(y|ies|s)$/i, '') + '[a-z]*', 'gi'), '…'); return s.replace(/…(?:[ -]…)+/g, '…'); }
const _P1TW_HINTS = [(c) => 'It is shown in ' + _p1twLow(c.room) + '.', (c) => `Its name begins with “${c.name.replace(/^(The|A|An) /, '').charAt(0).toUpperCase()}”.`, (c) => `Its name has ${_p1twLetters(c.name)} letters.`, (c) => 'The keeper says: ' + _p1twHush(c)];
TWO_PLAY.cards = {
  name: 'The keepers’ cards', a: 'In turns: one draws a card and gives one hint, the other says which piece it is.', b: 'In turns: one draws a card and gives one hint, the other says which piece it is.', rounds: 6,
  at: (T) => Math.min(T.a.length, T.b.length), gives: (r) => r % 2 ? 'b' : 'a',
  /** A round: four cards, which one it is, and the two hints there are for it. Two of the others hang in the same room, one begins with the same letter: no hint says it all, one says more. */
  deal(T, r) {
    T.deals = T.deals || []; if (T.deals[r]) return T.deals[r]; const B = _p1twCards(), pick = (key, ok) => { const L = B.filter(ok); return L.length ? L[Math.floor(T.rnd(key + r) * L.length)] : null; }, was = T.deals.slice(0, r).map(q => q.it), it = pick('it', q => !was.includes(q)), L = [it], first = (q) => q.name.replace(/^(The|A|An) /, '').charAt(0);
    const more = (key, ok) => { const q = pick(key, o => !L.includes(o) && ok(o)) || pick(key + 'x', o => !L.includes(o)); if (q) L.push(q); }; more('r1', q => q.room === it.room); more('r2', q => q.room === it.room); more('l', q => first(q) === first(it) && q.room !== it.room);
    const S = L.map((q, i) => [T.rnd('mix' + r + i), q]).sort((p, q) => p[0] - q[0]).map(q => q[1]), h = _twPickN(T, 'hint' + r, 2, _P1TW_HINTS.length); return (T.deals[r] = { it, L: S, n: S.indexOf(it), h: h.map(i => _P1TW_HINTS[i](it)) });
  },
  view(T) {
    const r = this.at(T); let h = ''; for (let i = 0; i < r; i++) this.deal(T, i);
    if (r) { const q = this.deal(T, r - 1), v = +(this.gives(r - 1) === 'a' ? T.b : T.a)[r - 1]; h += _twP((v === q.n ? 'Yes, ' : `No, not ${_p1twLow(q.L[v] ? q.L[v].name : 'that')}: `) + _p1twLow(q.it.name) + '. ' + q.it.fact, 'is-soft'); } if (r >= this.rounds) return h;
    const q = this.deal(T, r), gives = this.gives(r) === T.part, said = (this.gives(r) === 'a' ? T.a : T.b)[r], no = `${r + 1} of ${this.rounds}. `;
    if (gives) return h + _twP(no + `Your card: ${_p1twLow(q.it.name)}. ${T.who} has to choose between ${q.L.map(c => _p1twLow(c.name)).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`) + (said == null ? `<div class="tw-pages">${q.h.map((w, i) => _twB(i + 1, w, { cls: 'is-page' })).join('')}</div>` : _twP(`You said: ${q.h[+said]} ${T.who} is thinking.`));
    return h + _twP(said == null ? no + `${T.who} has drawn a card, and looks for a hint.` : no + q.h[+said]) + _twRow(q.L.map((c, i) => _twB(i + 1, c.name, { off: said == null })));
  },
  key(T, k) { const n = Number(k) - 1, r = this.at(T); if (r >= this.rounds || T.mine.length > r || !(n >= 0)) return null; if (this.gives(r) === T.part) { if (n > 1) return null; _twTone([494], { len: .1 }); return T.mine + n; } if (n > 3 || T.theirs[r] == null) return null; for (let i = 0; i < r; i++) this.deal(T, i); _twTone(n === this.deal(T, r).n ? [523, 659] : [233, 208], { gap: .08 }); return T.mine + n; },
  done(T) { if (this.at(T) < this.rounds) return null; let n = 0; for (let r = 0; r < this.rounds; r++) if (+(this.gives(r) === 'a' ? T.b : T.a)[r] === this.deal(T, r).n) n++; return Math.round(n / this.rounds * 100); },
};
TWO_END.cards = ['The keepers will be too polite to mention it.', 'You two could mind the desk for an afternoon.', 'The keepers have begun to ask you things.'];
Object.assign(_CTU, { cards: { does: 'Look through the keepers’ cards', up: 'Put them back' }, cards2: { does: 'Guess at the keepers’ cards', up: 'Put them back' } });
/** One card, for somebody who is alone with the box. */
function _p1twLeaf(S) { const B = _p1twCards(); if (!B.length) return; S.leaf = S.leaf == null ? p1Hash(_gdToday()) % B.length : (S.leaf + 7) % B.length; const c = B[S.leaf]; _grmSay(`A card: “${c.name}. ${c.fact}” It is shown in ${_p1twLow(c.room)}.`, 12000); }

/* ---------- a round with the keeper: both at the same case ---------- */
const P1TW_FIND = Object.freeze({ rounds: 5, least: 4, secs: 180 });
/** What is on show in this room, by its places (the same order for both of you). */
function _p1twShown(R, S) { const here = _p1muState(R, S); return S.lay.slots.map((s, i) => ({ s, i })).filter(q => here.rows.has(q.s.key)); }
const _p1twAt = (R, S) => { const M = _grm.me, c = S.chose; if (c && M && Math.hypot(M.x - c.s.sx, M.y - c.s.sy) < 40) return c.i; S.chose = null; const t = M && _p1muNearest(R, S); return t && t.kind === 'slot' && t.on ? S.lay.slots.indexOf(t.slot) : -1; };
const _p1twNow = (v, r) => { let n = -1; for (let i = 0; i + 2 < v.length; i += 3) if (+v[i] === r) n = parseInt(v.slice(i + 1, i + 3), 36); return n; };
TWO_PLAY.find = {
  name: 'A round with the keeper', a: 'You each know half of what there is to know of a piece. Find it, and stand at the same case, both of you.', b: 'You each know half of what there is to know of a piece. Find it, and stand at the same case, both of you.', rounds: P1TW_FIND.rounds, cap: 'Space', free: 1,
  /** The piece, and the two halves: where it is, and what it is. Who gets which half changes about. */
  deal(T, r) {
    T.deals = T.deals || []; if (T.deals[r]) return T.deals[r]; const L = T.pool || (T.pool = _p1twShown(T.R, T.S)), was = T.deals.slice(0, r).filter(Boolean).map(q => q.i), F = L.filter(q => !was.includes(q.i)), q = (F.length ? F : L)[Math.floor(T.rnd('piece' + r) * (F.length || L.length))]; if (!q) return null;
    const s = q.s, name = gardenMuseumName(s.w, s.id), c = { name, fact: _gb2mFact(s.w, s.id), room: '' }, x = s.px, third = x < 360 ? 'on the left' : x > 600 ? 'on the right' : 'in the middle', what = c.fact.length > 24 && T.rnd('kind' + r) < .6 ? 'The keeper says: ' + _p1twHush(c) : _P1TW_HINTS[T.rnd('kind' + r) < .8 ? 1 : 2](c), where = `It is ${third} of the room.`, flip = T.rnd('half' + r) < .5;
    return (T.deals[r] = { i: q.i, name, a: flip ? what : where, b: flip ? where : what });
  },
  at(T) { let r = 0; while (r < this.rounds && _p1twNow(T.a, r) >= 0 && _p1twNow(T.a, r) === _p1twNow(T.b, r)) r++; return r; },
  steady: 1,
  view() { return '<p class="tw-p is-soft" data-was></p><p class="tw-p" data-hint></p><p class="tw-p is-soft" data-you></p>' + _twRow([_twB(' ', 'This one', { main: 1 }), _twB('up', 'Enough', { cap: '', cls: 'is-up' })]); },
  tick(T, el) {
    const r = this.at(T), set = (k, w) => { const n = el.querySelector(`[data-${k}]`); if (n && n.textContent !== w) { n.textContent = w; n.hidden = !w; } }, nameOf = (i) => { const s = T.S.lay.slots[i]; return s ? _p1twLow(gardenMuseumName(s.w, s.id)) : ''; }; for (let i = 0; i < r; i++) this.deal(T, i);
    if (r) { const q = this.deal(T, r - 1), v = _p1twNow(T.a, r - 1); set('was', q ? (v === q.i ? `Yes, ${_p1twLow(q.name)}.` : `No. It was ${_p1twLow(q.name)}.`) : ''); } else set('was', ''); if (r >= this.rounds) return; const q = this.deal(T, r); if (!q) return;
    const mine = _p1twNow(T.mine, r), you = _p1twNow(T.theirs, r), at = _p1twAt(T.R, T.S), b = el.querySelector('.is-main'); set('hint', `${r + 1} of ${this.rounds}. ${q[T.part]}`); set('you', (mine >= 0 ? `You say: ${nameOf(mine)}. ` : '') + (you >= 0 ? `${T.who} says: ${nameOf(you)}.` : `${T.who} knows something else about it.`)); if (b) { b.disabled = at < 0; const w = at < 0 ? 'Go up to a case' : at === mine ? 'Look at the next one' : `This one: ${nameOf(at)}`; if (b.lastChild.textContent !== w) b.lastChild.textContent = w; }
  },
  key(T, k) { const r = this.at(T); if (k !== ' ' || r >= this.rounds || T.mine.length > 74) return null; const i = _p1twAt(T.R, T.S); if (i < 0) return null; if (i === _p1twNow(T.mine, r)) { const s = T.S.lay.slots[i], c = Math.round(s.sx); T.S.chose = null; T.S.cycle.set(c, (T.S.cycle.get(c) || 0) + 1); return null; }   // (said already: the next one on this shelf)
    for (let j = 0; j < r; j++) this.deal(T, j); _twTone([440, 554], { gap: .07, len: .1 }); return T.mine + r + i.toString(36).padStart(2, '0'); },
  done(T) { if (this.at(T) < this.rounds) return T.t > P1TW_FIND.secs ? this.sum(T) : null; return this.sum(T); },
  sum(T) { let n = 0; const e = this.at(T); for (let r = 0; r < e; r++) { const q = this.deal(T, r); if (q && _p1twNow(T.a, r) === q.i) n++; } return Math.round(n / this.rounds * 100); },
};
TWO_END.find = ['The keeper says it is a large room.', 'The keeper would let you two dust.', 'The keeper takes off their cap to both of you.'];
const _p1twAsk = { on: false, no: 0, seen: 0 };
/** In a wing, on foot: the round that one of you has asked the keeper for. */
function _p1twPair(R, S) {
  if (!R || !R.museum || !S || S.use || !S.lay) return null; let Q = null; for (const q of _grm.m.values()) if (!q.off && (!Q || q.w < Q.w)) Q = q; if (!Q) { _p1twAsk.on = false; return null; } const r = coGet(_twKey(R, 'find')), n = r && r.n > 0 ? r.n : 0; if (n ? _p1twAsk.no === n : !_p1twAsk.on) return null;
  if (n && !_p1twAsk.on && _p1twAsk.seen !== n) { const s = Math.floor(_twNow()) % 1e8; if (s - n > P1TW_FIND.secs || s < n - 5) { _p1twAsk.no = n; return null; } _p1twAsk.seen = n; } return { of: 'find', k: 'find', part: _ctuSlot() < Q.w ? 'a' : 'b', W: { Q } };
}
function _p1twStop(R) { const r = coGet(_twKey(R, 'find')); _p1twAsk.on = false; _p1twAsk.no = r ? r.n : 0; }

/* eslint-disable no-func-assign */
Promise.resolve().then(function museumForTwo() {
  if (typeof P1MU_PLAY === 'undefined' || typeof _twHud !== 'function') return; const P0 = P1MU_PLAY, begin0 = P0.begin, key0 = P0.key, esc0 = P0.esc, tap0 = P0.tap, frame0 = P0.frame;
  const twice = (S, u) => { const t = S.P.twos.find(q => q.of === u), W = t && _twAtFirst(S, _ctuOf(S, u)); return W ? { t, W } : null; }, beside = (S) => { for (const Q of _grm.m.values()) if (!Q.off && /^mb/.test(Q.use || '')) return Q; return null; };
  P0.begin = function (R, S) { S.use = ''; S.folk = []; S.P = _p1twPlaces(R); begin0.call(this, R, S); const leave0 = S.leave; S.leave = () => { _ctuEnd(R, S, true); _p1twAsk.on = false; _tw.T = null; if (_tw.el) { _tw.el.remove(); _tw.el = null; _tw.sig = ''; } if (leave0) leave0(); }; };
  P0.lock = function (R, S) { if (!S.use) return false; const K = _grm.keys; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].some(k => K.has(k)) && performance.now() - S.useAt > 250) { _ctuEnd(R, S); return false; } return true; };
  { const f = _twPair; _twPair = function (S) { return S && !S.use && _grm.on && _grm.R && _grm.R.museum ? _p1twPair(_grm.R, S) : f(S); }; }
  { const f = _twTap; _twTap = function (k) { if (k === 'up' && _tw.T && _tw.T.k === 'find') { _p1twStop(_grm.R); return; } f(k); }; }
  P0.key = function (R, S, k) { if (!S.use) { const T = _tw.T; if (k === ' ' && T && T.k === 'find' && (T.over || _p1twAt(R, S) >= 0) && _twPress(k)) return true; return key0.call(this, R, S, k); } if (_twPress(k)) return true; if (k === ' ' && /^mc/.test(S.use)) { _p1twLeaf(S); return true; } if (k === 'e' || k === 'Enter' || k === ' ') { _ctuEnd(R, S); return true; } return false; };
  P0.esc = function (R, S) { if (S.use) { _ctuEnd(R, S); return true; } return esc0.call(this, R, S); };
  P0.tap = function (R, S, p) { if (S.use) _ctuEnd(R, S); return tap0.call(this, R, S, p); };
  P0.frame = function (R, S, dt) { frame0.call(this, R, S, dt); if (S.use) { const me = _ctuSlot(); for (const Q of _grm.m.values()) if (!Q.off && Q.use === S.use && Q.w < me) { _ctuEnd(R, S); _grmSay('You were both going to take that place. They were quicker.'); break; } } try { _twHud(R, S); } catch (e) { if (!_tw.bad) { _tw.bad = 1; console.error('[two]', e); } } };
  { const f = _p1muThings; _p1muThings = function (R, S) { const out = f(R, S), K = out.find(t => t.kind === 'keeper'); if (K && !(_tw.T && _tw.T.k === 'find') && [..._grm.m.values()].some(q => !q.off) && _p1twShown(R, S).length >= P1TW_FIND.least) { K.words = `A round with ${_gb2mWho(R.G.keeper)}, for two`; K.round = true; } if (!S.P || !S.P.uses.length) return out; const D = P1MU.desk, b = out.find(t => t.kind === 'bench'), W = twice(S, 'mc1'), Q = beside(S); if (b && Q) b.words = 'Sit down beside ' + _twName({ Q }); out.push({ id: 'cards', kind: 'cards', x: D.x - 27, y: D.y - 84, sx: D.x - D.w / 2 - 30, sy: D.y - 6, words: W ? _CTU.cards2.does + ', with ' + _twName(W.W) : _CTU.cards.does, box: { x0: D.x - 48, x1: D.x + (W ? 48 : -6), y0: D.y - 92, y1: D.y - 50 } }); return out; }; }
  { const f = _p1muNearest; _p1muNearest = function (R, S) { if (!S.use) { const W = _grm.me && S.P && S.P.uses.length && twice(S, 'mc1'); return W && _ctuFree(R, S, W.t) && Math.hypot(_grm.me.x - W.t.x, (_grm.me.y - W.t.y) * 1.25) < 90 ? _p1muThings(R, S).find(t => t.kind === 'cards') : f(R, S); }   /* (a friend at the cards: their other half before the book on the same desk) */ const M = _grm.me, u = _ctuOf(S, S.use), w = u && _CTU[u.k]; return M && w && !_tw.el ? { id: 'up', kind: 'up', x: M.x, y: M.y - 120, sx: M.x, sy: M.y, words: w.up } : null; }; }
  { const f = _p1muDo; _p1muDo = function (R, S, t) {
    if (t.kind === 'up') { _ctuEnd(R, S); return; }
    if (t.round) { _p1twAsk.on = true; _p1twAsk.no = 0; const N = _twRead(R, S); if (N && (!N.live || N.over || N.t > P1TW_FIND.secs)) { N.over = N.over || N.live; _twBegin(N); } return; }
    if (t.kind === 'slot' && t.on && _tw.T && _tw.T.k === 'find' && _tw.T.live && !_tw.T.over) { S.chose = { s: t.slot, i: S.lay.slots.indexOf(t.slot) }; _twPress(' '); return; }
    if (t.kind === 'cards') { const two = twice(S, 'mc1'), had = _hsTake(R, S, two ? ['mc2'] : ['mc1', 'mc2']); if (had && !_twPair(S)) _p1twLeaf(S); return; }
    if (t.kind === 'bench' && S.P.uses.length) { const near = beside(S), had = _hsTake(R, S, ['mb1', 'mb2']); if (had && !near) f(R, S, t); return; }
    return f(R, S, t);
  }; }
});
