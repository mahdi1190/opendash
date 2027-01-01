/* ============================================================
   THE HIDDEN ROOMS, FOR TWO (what is one game for everybody in a room: 94-garden-world-4rooms5both.js). By the kind of play a room has:
     quiz      whoever asks (the owl) asks two people five questions. Each of you knows for certain one answer that is wrong, and not the same one. What you
               lean to the other sees; the answer is given when you both lean the same way. Alone it is one question, as ever.
     mistway   one mist, one book: when one of you finds it, it is found for both, and the other is called
     net       a bug with one of you on each side of it does not know where to go
   ============================================================ */
const TWO_OWL = Object.freeze({ n: 5, good: 60 });
TWO_PLAY.quiz = {
  name: 'Two heads', a: 'You each know one answer that is wrong, and not the same one. It counts when you both lean the same way.', b: 'You each know one answer that is wrong, and not the same one. It counts when you both lean the same way.', rounds: TWO_OWL.n,
  deal(T, r) { T.deals = T.deals || []; if (T.deals[r]) return T.deals[r]; const qs = T.R.qs, L = T.order || (T.order = _twPickN(T, 'q', Math.min(TWO_OWL.n, qs.length), qs.length)), Q = qs[L[r % L.length]], o = _twPickN(T, 'mix' + r, 3, 3), f = T.rnd('who' + r) < .5 ? 1 : 2; return (T.deals[r] = { q: Q.q, a: o.map(i => Q.a[i]), n: o.indexOf(0), no: { a: o.indexOf(f), b: o.indexOf(3 - f) } }); },
  lean(v, r) { let n = -1; for (let i = 0; i + 1 < v.length; i += 2) if (+v[i] === r) n = +v[i + 1]; return n; },
  at(T) { let r = 0; while (r < this.rounds && this.lean(T.a, r) >= 0 && this.lean(T.a, r) === this.lean(T.b, r)) r++; return r; },
  view(T) {
    const r = this.at(T); let h = ''; if (r) { const q = this.deal(T, r - 1), v = this.lean(T.a, r - 1); h += _twP(v === q.n ? '“Hm.” That was right.' : `“No.” It was: ${q.a[q.n]}.`, 'is-soft'); } if (r >= this.rounds) return h;
    const q = this.deal(T, r), me = this.lean(T.mine, r), you = this.lean(T.theirs, r), no = q.no[T.part]; return h + _twP(`${r + 1} of ${this.rounds}. ${q.q}`) + _twRow(q.a.map((w, i) => _twB(i + 1, w, { off: i === no, cls: i === me ? 'is-on' : '' }))) + _twP(`You are sure it is not “${q.a[no]}”. ` + (you < 0 ? `${T.who} has not said anything yet.` : `${T.who} leans to “${q.a[you]}”.`));
  },
  key(T, k) { const n = Number(k) - 1, r = this.at(T); if (r >= this.rounds || !(n >= 0 && n < 3) || n === this.deal(T, r).no[T.part] || n === this.lean(T.mine, r) || T.mine.length > 76) return null; _twTone([392], { len: .1 }); return T.mine + r + n; },
  done(T) { if (this.at(T) < this.rounds) return null; let n = 0; for (let r = 0; r < this.rounds; r++) if (this.lean(T.a, r) === this.deal(T, r).n) n++; return Math.round(n / this.rounds * 100); },
};
TWO_END.quiz = ['“Two heads,” says the owl, “and a draught between them.”', '“Hm,” says the owl. That is high praise.', 'The owl shuts its book on a feather, and bows, a very little.'];
Object.assign(_CTU, { quiz: { does: 'Step up to it', up: 'Step back' }, quiz2: { does: 'Step up beside them', up: 'Step back' } });
/** On each side of whoever asks, on the floor before them. */
function _w3Places(R) { const F = R.floor || GRM.floor, y = Math.min(F.y1 - 30, F.y0 + 48), at = (id, k, s, o) => { const p = _grmHold(R.who.x + s * 62, y); return Object.assign({ id, k, stand: id, x: p.x, y: p.y, yaw: Math.PI - s * .35 }, o); }; return { uses: [at('q1', 'quiz', -1)], twos: [at('q2', 'quiz2', 1, { of: 'q1' })], stands: {} }; }
const _w3Friend = () => { for (const Q of _grm.m.values()) if (!Q.off) return Q; return null; };

/* eslint-disable no-func-assign */
Promise.resolve().then(function hiddenForTwo() {
  const P = GRM_PLAY, room = (R) => !!(R && R.qs && R.who && !R.city && !R.house);
  /* ---------- whoever asks ---------- */
  {
    const P0 = P.quiz, begin0 = P0.begin, spots0 = P0.spots, act0 = P0.act, key0 = P0.key, esc0 = P0.esc, lock0 = P0.lock, tap0 = P0.tap, frame0 = P0.frame;
    for (const R of GRM_ROOMS) if (R.play === 'quiz' && Object.isExtensible(R)) R.two = true;
    P0.begin = function (R, S) { S.use = ''; S.folk = []; begin0.call(this, R, S); if (!room(R)) return; S.P = _w3Places(R); const leave0 = S.leave; S.leave = () => { _ctuEnd(R, S, true); _tw.T = null; if (_tw.el) { _tw.el.remove(); _tw.el = null; _tw.sig = ''; } if (leave0) leave0(); }; };
    P0.spots = function (R, S) { const out = spots0.call(this, R, S); if (S.use) return []; if (S.P && _w3Friend()) { const W = _twAtFirst(S, S.P.uses[0]); out[0].tip = W ? 'Step up beside ' + _twName(W) : R.tip + ', the two of you'; } return out; };
    P0.act = function (R, S, id) {
      const Q = S.P && _w3Friend(); if (!Q || S.use) { if (!S.use) act0.call(this, R, S, id); return; } const W = _twAtFirst(S, S.P.uses[0]);
      if (_hsTake(R, S, W ? ['q2'] : ['q1', 'q2']) && !W) _grmSay(`It looks at you, and then at ${_twName({ Q })}. It would like to hear both of you.` + (S.won ? '' : ' Space: you answer alone.'), 7000);
    };
    P0.lock = function (R, S) { if (!S.use) return lock0 ? lock0.call(this, R, S) : false; const K = _grm.keys; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].some(k => K.has(k)) && performance.now() - S.useAt > 250) { _ctuEnd(R, S); return false; } return true; };
    P0.key = function (R, S, k) { if (!S.use) return key0 ? key0.call(this, R, S, k) : false; if (_twPress(k)) return true; if (k === 'e' || k === 'Enter' || k === ' ') { _ctuEnd(R, S); if (k === ' ' && !S.won) act0.call(this, R, S, 0); return true; } return false; };
    P0.esc = function (R, S) { if (S.use) { _ctuEnd(R, S); return true; } return esc0 ? esc0.call(this, R, S) : false; };
    P0.tap = function (R, S, p) { if (S.use) _ctuEnd(R, S); return tap0 ? tap0.call(this, R, S, p) : false; };
    P0.frame = function (R, S, dt) {
      if (frame0) frame0.call(this, R, S, dt); if (!S.P) return; const was = _tw.T && _tw.T.over; if (S.use) for (const Q of _grm.m.values()) if (!Q.off && Q.use === S.use && Q.w < _ctuSlot()) { _ctuEnd(R, S); break; } try { _twHud(R, S); } catch (e) { if (!_tw.bad) { _tw.bad = 1; console.error('[two]', e); } }
      const N = _tw.T; if (N && N.k === 'quiz' && N.over && !was && N.part === 'a' && !S.won) { if (N.score >= TWO_OWL.good) { _grmPay(R, R.gotLine); _grmPaint(); } else { _grmP(R, 'p', gardenDay()); S.won = true; _grmPaint(); _grmSay(R.missLine, 8000); } }   // (one of you says so, and both are paid: 94-garden-world-4rooms5both.js)
    };
  }
  /* ---------- the mist ---------- */
  GRM_BOTH.mistway = { w: (S) => S.found ? '1' : '0', r: (R, S, v, first) => { if (v !== '1' || S.found) return; S.found = true; if (first) return; _grmTone([523, 784], { gap: .12 }); const Q = _w3Friend(); _grmSay((Q ? _twName({ Q }) + ' has found it. ' : '') + 'The book is standing there, as if it had been waiting for two.', 6000); } };
  { const P0 = P.mistway, frame0 = P0.frame; P0.frame = function (R, S, dt) { const was = S.found; frame0.call(this, R, S, dt); if (S.found && !was) _grmDid(); }; }
  /* ---------- the net ---------- */
  {
    const between = (b) => { const M = _grm.me; if (!M) return null; for (const Q of _grm.m.values()) { if (Q.off) continue; const ax = M.x - b.x, ay = (M.y - b.y) * 1.3, bx = Q.x - b.x, by = (Q.y - b.y) * 1.3, l = Math.hypot(ax, ay) || 1, m = Math.hypot(bx, by) || 1; if (m < 260 && (ax * bx + ay * by) / l / m < -.2) return Q; } return null; };
    const odds0 = gardenNetOdds; gardenNetOdds = function (b, d, creeping) { const p = odds0(b, d, creeping); if (!_grm.on || !_grm.S || !(_grm.S.bugs || []).includes(b) || p <= .06) return p; const Q = between(b); if (!Q) return p; b.penned = _twName({ Q }); return 1 - (1 - p) * .25; };
    const take0 = _grbTake; _grbTake = function (b) { take0(b); if (b.penned) _grmLater(_grm.R, _grm.S, () => _grmSay(`It turned round, and there stood ${b.penned}.`, 4000), 2600); };
    const P0 = P.net, begin0 = P0.begin; P0.begin = function (R, S) { begin0.call(this, R, S); if (S.bugs.length) _grmLater(R, S, () => { const Q = _w3Friend(); if (Q) _grmSay(`Two of you: if ${_twName({ Q })} stands behind it, it does not know where to go.`, 7000); }, 9000); };
  }
});
