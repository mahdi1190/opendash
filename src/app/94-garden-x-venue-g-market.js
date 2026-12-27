/* ============================================================
   THE CLOTH HALL (market): two stalls to haggle at, and an auction in the middle. What you haggle for you really take home, for what you talked them down to; what you win
   under the hammer you may take home too.
     vnGoods(seed, n, lo, hi) -> [decor rows]     things with a price between lo and hi, the same for the same seed
     HAGGLE   R.st { s (stall 1 or 2), it (which of the three, -1 none yet), ask, now (their price), off (your last), n (offers left), mood 0..100, ph 0 choosing 1 talking 2 shaken on 3 shut, last (what they just did), used (bits: tried 1 praise 2 fault 4 story) }
              vnKeeperOf(s) -> { id, t }          who keeps stall s today, and what they are like: vain proud soft sly
     AUCTION  R.st { n (lot), ph 0 on show 1 bidding 2 sold, at, price, who (leading, -1), k (bids so far), purse [per seat], got [lots won, as bits, per seat], paid [per lot] }
              vnLots(R) -> [{ d (the decor row), worth, lo, hi, start, step, crate }]
   ============================================================ */
const VMK = Object.freeze({ purse: 400, show: 4200, once: 2700, twice: 4300, gone: 5900, cold: 6500, sold: 5200, off: 3 });
const _vmkMemo = new Map();
function vnGoods(seed, n, lo, hi) { const k = seed + '|' + n + lo + hi; if (_vmkMemo.has(k)) return _vmkMemo.get(k); if (_vmkMemo.size > 40) _vmkMemo.clear(); const r = gardenRand('goods' + seed), L = GARDEN_DECOR.filter(d => d.price >= lo && d.price <= hi && !d.unlock && !d.craft && d.layer === 'object' && /ornament|light|seat|planter|wildlife|water/.test(d.cat) && (d.w || 1) < 3 && (d.h || 1) < 3), out = []; while (out.length < n && L.length) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); _vmkMemo.set(k, out); return out; }
/** It is yours, for so much: a purchase like any other, with an Undo. */
function vnTakeHome(d, cost, how) { const w = gardenWallet(); if (w.coins < cost) return false; const day = _gdToday(), lk = 'b.' + day + '.' + _gdUid(''), mark = _gdMark([['led', lk], ['disc', d.id]]), g = _gdG(); g.led[lk] = { d: day, k: 'b', c: _gdCost(cost), i: { ['decor:' + d.id]: 1 }, n: 1 }; if (!g.disc[d.id]) g.disc[d.id] = day; _gdEmit('buy', { item: 'decor:' + d.id, n: 1 }); _gdDone(`${d.name}, ${how} for ${cost} coins`, 'buying', mark, { icon: 'shopping-bag' }); return true; }

/* ---------- haggling ---------- */
const VMK_KEEP = Object.freeze([['tuck', 'proud'], ['marigold', 'vain'], ['clem', 'soft'], ['fennick', 'sly'], ['perpetua', 'vain'], ['len', 'soft'], ['hollin', 'proud'], ['nib', 'sly']]);
const vnKeeperOf = (s) => { const [id, t] = VMK_KEEP[(gardenHash('stall' + _gdToday()) + s * 3) % VMK_KEEP.length]; return { id, t }; };
const vnStallGoods = (s) => vnGoods(_gdToday() + 's' + s, 3, 18, 140);
const _vhgFloor = (s, it, ask) => Math.round(ask * (.68 + (gardenHash('floor' + _gdToday() + s + '.' + it) % 13) / 100));
const _vhgW = () => _wdG(), _vhgShut = (s) => _vhgW()['vh.' + s] === _gdToday(), _vhgGone = (s) => { const v = String(_vhgW()['vhs.' + s] || '').split('|'); return v[0] === _gdToday() ? Number(v[1]) || 0 : 0; };
/** What each sort makes of praise, a fault pointed out, and a sad story: [their temper by so much, the price by so much of a hundred, what they say]. */
const VHG_TRY = Object.freeze({
  vain: [[24, 3, 'Well. You have an eye. Not everybody has an eye.'], [-14, 1, 'A scratch! That is patina, that is.'], [2, 0, 'How very sad for you. Is it a long story?']],
  proud: [[9, 0, 'I know what it is worth. I made half of it.'], [-30, 0, 'You will find no fault in my work. Look again. Go on.'], [14, 3, 'Hm. My mother did the same. Hm.']],
  soft: [[12, 1, 'Oh, do you think so? I thought it was only me.'], [-6, 5, 'Oh. Oh, you are right. I had hoped nobody would see.'], [16, 7, 'Stop, stop. I have only the one handkerchief.']],
  sly: [[-8, 0, 'Flattery. Keep it, I have a drawer full.'], [10, 5, 'Sharp eyes. All right. We both saw it.'], [-12, 0, 'Lovely. I tell that one too, on Thursdays.']],
});
const VHG_WORDS = Object.freeze({ start: ['Everything has a price. That is it, on the slate.', 'You may touch it. Touching is free.', 'I will not go lower. Now, what were you going to say?'], no: ['You are getting warmer. I am not.', 'I have children to feed. Not mine, but still.', 'For that I would sell you the shadow of it.', 'Come up a little, and I shall come down a little.'], hurt: ['Did you say that out loud?', 'I shall pretend I had a cough and missed that.', 'My grandfather would have hit you with it.'], last: ['That is my last word. I have others, but not about this.', 'Final. Look at my face. Final.'], back: ['Wait. Wait! Come back here. All right.', 'And I suppose you would just walk away? Listen.'], yes: ['Done. You are a terrible person. Come again.', 'Done, and I have been robbed in my own stall.', 'Shake on it before I think.'], shut: ['Shutters down. Come back tomorrow with manners.'], bye: ['Then go. It will be here. It will be dearer.'] });
const VHG_SAY = ['', 'start', 'no', 'hurt', 'last', 'back', 'yes', 'shut', 'bye'];
const _vhgNew = (R) => { const s = R && R.i.endsWith(':3') ? 2 : 1; return { s, it: -1, ask: 0, now: 0, off: 0, n: VMK.off, mood: 62, ph: _vhgShut(s) ? 3 : 0, last: _vhgShut(s) ? 7 : 0, used: 0, k: 0, tr: 0 }; };
vnAdd('haggle', {
  setup(R) { R.st = _vhgNew(R); }, blank: _vhgNew,
  state(R) { const S = R.st; return [S.s, S.it, S.ask, S.now, S.off, S.n, S.mood, S.ph, S.last, S.used, S.k, S.tr]; }, read(R, b) { R.st = { s: b[0], it: b[1], ask: b[2], now: b[3], off: b[4], n: b[5], mood: b[6], ph: b[7], last: b[8], used: b[9], k: b[10], tr: b[11] }; },
  think: () => null,
  act(R, s, k, a) {
    const S = R.st, T = vnKeeperOf(S.s).t; if (k === 'pick' && S.ph === 0) { const it = clamp0(a[0], 0, 2), d = vnStallGoods(S.s)[it]; if (!d || _vhgGone(S.s) >> it & 1) return null; return { a: [it], now: 1, z: 0, ...(_vhgSet(R, () => { S.it = it; S.ask = S.now = d.price; S.ph = 1; S.last = 1; })) }; }
    if (S.ph !== 1) return null; const floor = _vhgFloor(S.s, S.it, S.ask);
    if (k === 'try') { const i = clamp0(a[0], 0, 2), q = VHG_TRY[T][i]; if (S.used >> i & 1) return null; return { a: [i], now: 1, ...(_vhgSet(R, () => { S.used |= 1 << i; S.mood = clamp0(S.mood + q[0], 0, 100); S.now = Math.max(floor, S.now - Math.round(S.ask * q[1] / 100)); S.last = 20 + i; if (S.mood <= 0) _vhgEnd(R, 3, 7); })) }; }
    if (k === 'say') { const v = clamp0(Math.round(a[0]), 1, S.now); return { a: [v], now: 1, ...(_vhgSet(R, () => {
      S.off = v; if (v >= S.now) { _vhgEnd(R, 2, 6); return; } if (v < floor * .84) { S.mood = Math.max(0, S.mood - 30); S.last = 3; } else { const g = S.now - Math.max(floor, v); S.now = Math.max(floor, v, Math.round(S.now - g * (.3 + S.mood / 100 * .42))); S.mood = Math.max(0, S.mood - 7); S.last = 2; if (S.now - v <= Math.max(1, S.ask * .012)) { S.now = v; _vhgEnd(R, 2, 6); return; } }
      S.n--; if (S.mood <= 0) _vhgEnd(R, 3, 7); else if (S.n <= 0) S.last = 4; })) }; }
    if (k === 'walk') return { a: [], now: 1, ...(_vhgSet(R, () => { if (S.mood >= 40 && !(S.used & 8) && S.now > floor * 1.03) { S.used |= 8; S.now = Math.round(S.now - (S.now - floor) * .55); S.n = Math.max(1, S.n); S.last = 5; } else _vhgEnd(R, 3, 8); })) }; return null;
  },
  stars: (R) => (R.st.ph !== 2 ? 0 : R.seats[0].sc >= 24 ? 3 : R.seats[0].sc >= 14 ? 2 : 1), over: (R) => { const S = R.st, d = vnStallGoods(S.s)[S.it]; return S.ph === 2 && d ? `${d.name} for ${S.now}. That is ${R.seats[0].sc}% off.` : S.last === 7 ? 'The shutters come down.' : 'No sale today.'; },
  chip: (R) => (R.st.it < 0 ? '' : `offers left ${R.st.n}`),
  hud(R, me) {
    const S = R.st, L = vnStallGoods(S.s), w = gardenWallet().coins, U = R.ui || (R.ui = {}); if (S.ph > 1) return { say: _vhgLine(S) }; if (S.ph === 0) return { say: 'What will it be? The price on the ticket is only an opinion.', btns: L.map((d, i) => ({ n: i, key: String(i + 1), words: _vhgGone(S.s) >> i & 1 ? 'Sold' : `${d.name}, ${d.price}`, off: _vhgGone(S.s) >> i & 1 })) };
    if (U.k !== S.k) { U.k = S.k; U.off = U.off == null ? Math.round(S.ask * .8) : clamp0(U.off, 1, S.now); } const last = S.n <= 0; return { say: _vhgLine(S), btns: [['Praise it', 0], ['Find a fault', 1], ['Tell a sad story', 2]].map(([q, i]) => ({ n: 10 + i, key: String(i + 1), words: q, off: !!(S.used >> i & 1) })).concat([{ n: 3, key: 'E', words: last ? `Take it for ${S.now}` : U.off >= S.now ? `Pay ${S.now}` : `Offer ${U.off}`, on: 1, off: S.now > w && (last || U.off >= S.now) }, { n: 4, key: 'Q', words: 'Walk away' }]), keys: last ? [] : [['← →', 'your price']] };
  },
  btn(R, me, n) { const S = R.st, U = R.ui || {}; if (n < 3) vnAct(R.i, 'pick', [n]); else if (n >= 10) vnAct(R.i, 'try', [n - 10]); else if (n === 4) vnAct(R.i, 'walk', []); else if (S.ph === 1) { const v = S.n <= 0 ? S.now : U.off; if (v >= S.now && gardenWallet().coins < S.now) return; vnAct(R.i, 'say', [v]); } },
  key(R, me, k, down, rep) { const S = R.st, d = k === 'ArrowLeft' || k === 'a' ? -1 : k === 'ArrowRight' || k === 'd' ? 1 : 0; if (!d) return false; if (down && S.ph === 1 && S.n > 0) { const U = R.ui || (R.ui = {}); U.rep = rep ? (U.rep || 0) + 1 : 0; U.off = clamp0((U.off || S.now) + d * (U.rep > 14 ? 4 : U.rep > 5 ? 2 : 1), 1, S.now); if (!rep || U.rep % 3 === 0) gardenSfx('vntick', { k: .4 }); vnHud(); } return true; },
});
function _vhgSet(R, f) { f(); R.st.k++; if (R.st.ph === 1) R.s = 0; vnDirty(R); _vhgHeard(R); return {}; }
function _vhgEnd(R, ph, last) {
  const S = R.st; S.ph = ph; S.last = last; const W = _vhgW(); if (ph === 2) { R.seats[0].sc = Math.round((1 - S.now / S.ask) * 100); } if (last === 7 && R.seats[0].w === vnSlot()) W['vh.' + S.s] = _gdToday();
  if (ph === 2 && R.seats[0].w === vnSlot()) { const d = vnStallGoods(S.s)[S.it]; if (vnTakeHome(d, S.now, 'talked down')) W['vhs.' + S.s] = _gdToday() + '|' + (_vhgGone(S.s) | 1 << S.it); } _wdSave(); R.then = { at: _vnNow() + 3000, f: () => vnEnd(R) };
}
function _vhgLine(S) { if (S.last >= 20) return '“' + VHG_TRY[vnKeeperOf(S.s).t][S.last - 20][2] + '”'; const L = VHG_WORDS[VHG_SAY[S.last]]; return L ? '“' + L[(S.k + S.s + S.it) % L.length] + '”' : ''; }
function _vhgHeard(R) { if (!vnHere(R)) return; const S = R.st; gardenSfx(S.last === 6 ? 'vntill' : S.last === 3 || S.last === 7 ? 'vnbump' : S.last === 5 ? 'vncue' : 'vnwood', { k: .7 }); if (S.last === 7) gardenSfx('vntrap', { at: .3, k: .5 }); }
_gsSfx.vntick = _gsSfx.vntick || ((c, o, t, R, x) => _gsTone(c, o, t, { type: 'triangle', f: 900, f2: 700, a: .001, d: .03, peak: .05 * ((x && x.k) || 1) }));
_gsSfx.vnbump = _gsSfx.vnbump || ((c, o, t) => { _gsTone(c, o, t, { type: 'sine', f: 120, f2: 60, a: .002, d: .16, peak: .22 }); _gsHiss(c, o, t, { type: 'lowpass', f: 500, q: .6, a: .001, d: .07, peak: .1 }); });
_gsSfx.vngavel = (c, o, t, R, x) => { for (let i = 0; i < ((x && x.n) || 1); i++) { _gsTone(c, o, t + i * .19, { type: 'triangle', f: 420, f2: 210, a: .001, d: .09, peak: .28, lp: 2400 }); _gsHiss(c, o, t + i * .19, { f: 1500, q: .8, a: .001, d: .03, peak: .16 }); } };

/* ---------- the auction ---------- */
function vnLots(R) {
  const k = 'lots' + R.i + R.r + R.u; if (_vmkMemo.has(k)) return _vmkMemo.get(k); const r = gardenRand(k), G = vnGoods(k, R.u, 25, 170), crate = Math.floor(r() * R.u), out = G.map((d, i) => { const c = i === crate, worth = Math.round(c ? 25 + Math.pow(r(), 1.7) * 190 : d.price * (.8 + r() * .45)), sp = c ? 0 : .16 + r() * .16, sh = r() * .7 + .15, lo = c ? 10 : Math.max(5, Math.round(worth * (1 - sp * 2 * sh) / 5) * 5), hi = c ? 220 : Math.round(worth * (1 + sp * 2 * (1 - sh)) / 5) * 5, start = Math.max(5, Math.round((c ? 60 : worth) * .3 / 5) * 5); return { d, worth, lo, hi, start, step: worth > 110 && !c ? 10 : 5, crate: c }; }); _vmkMemo.set(k, out); return out;
}
const _vauNew = (R) => ({ n: 0, ph: 0, at: _vnNow() + 1200, price: 0, who: -1, k: 0, purse: R.seats.map(() => VMK.purse), got: R.seats.map(() => 0), paid: Array(R.u || 4).fill(0) });
const vnNextBid = (R) => { const S = R.st, L = vnLots(R)[S.n]; return S.who < 0 ? L.start : S.price + L.step; };
function _vauGo(R, ph) { const S = R.st; S.ph = ph; S.at = _vnNow(); vnDirty(R); _vauHeard(R); }
vnAdd('auction', {
  setup(R) { R.st = _vauNew(R); R.th = []; }, blank: _vauNew, late: false,
  state(R) { const S = R.st; return [S.n, S.ph, Math.min(32000, (_vnNow() - S.at) / 4), S.price, S.who, S.k, ...S.paid, ...S.purse.flatMap((p, i) => [p, S.got[i]])]; },
  read(R, b) { const S = R.st, was = S.n * 4 + S.ph, k = S.k, at = _vnNow() - b[2] * 4; S.n = b[0]; S.ph = b[1]; if (was !== S.n * 4 + S.ph || k !== b[5] || Math.abs(at - S.at) > 250) S.at = at; S.price = b[3]; S.who = b[4]; S.k = b[5]; S.paid = b.slice(6, 6 + R.u); R.seats.forEach((q, i) => { S.purse[i] = b[6 + R.u + i * 2]; S.got[i] = b[7 + R.u + i * 2]; }); if (was !== S.n * 4 + S.ph) _vauHeard(R); else if (k !== S.k) _vauBid(R); },
  act(R, s, k) { const S = R.st; if (k !== 'bid' || S.ph !== 1 || S.who === s) return null; const p = vnNextBid(R); if (S.purse[s] < p) return null; S.price = p; S.who = s; S.k++; S.at = _vnNow(); vnDirty(R); _vauBid(R); return { now: 1, quiet: 1 }; },
  tick(R) {
    const S = R.st, now = _vnNow(), t = now - S.at, Lt = vnLots(R)[S.n]; if (S.ph === 0) { if (t > VMK.show) { R.th = R.seats.map((q, n) => { if (q.w >= 0) return null; const id = vnFolkId(R, n), h = (gardenHash(id + Lt.d.id) % 100) / 100; return { max: (Lt.crate ? 60 + 90 * h : Lt.worth * (.58 + .52 * h)), at: 0 }; }); _vauGo(R, 1); } return; }
    if (S.ph === 1) {
      const p = vnNextBid(R); R.seats.forEach((q, n) => { const T = R.th[n]; if (!T || S.who === n || p > T.max || p > S.purse[n]) return; if (T.k !== S.k) { T.k = S.k; const tight = p / T.max; T.at = now + (tight > .82 ? 1900 + Math.random() * 3400 : 700 + Math.random() * 2200); } if (now >= T.at) _vnHostAct(R, n, 'bid', []); });
      if (S.who < 0 ? t > VMK.cold : now - S.at > VMK.gone) { if (S.who >= 0) { S.purse[S.who] -= S.price; S.got[S.who] |= 1 << S.n; S.paid[S.n] = S.price; R.seats[S.who].sc += Lt.worth - S.price; } _vauGo(R, 2); } return;
    }
    if (t > VMK.sold) { if (S.n + 1 >= R.u) { vnEnd(R); return; } S.n++; S.price = 0; S.who = -1; S.k = 0; _vauGo(R, 0); }
  },
  robot(R, s, now) { const S = R.st; if (!S || S.ph !== 1 || S.who === s) return; const L = vnLots(R)[S.n]; if (vnNextBid(R) < L.worth * .8 && now - S.at > 900) vnAct(R.i, 'bid', []); },
  chip(R, n) { const S = R.st, s = R.seats[n].sc; return S ? `${S.purse[n]} left${S.got[n] ? (s < 0 ? ', ' : ', +') + s : ''}` : ''; }, note: (R, s) => R.seats[s].sc,
  hud(R, me) {
    const S = R.st, L = vnLots(R)[S.n], t = _vnNow() - S.at, p = vnNextBid(R); if (S.ph === 0) return { say: `Lot ${S.n + 1}. ${L.crate ? 'A crate. Nobody has the key, and nobody will say why.' : L.d.name + `. Worth somewhere from ${L.lo} to ${L.hi}, says the card.`}` };
    if (S.ph === 1) { const mine = S.who === me, poor = S.purse[me] < p; return { say: S.who < 0 ? `Who will start me at ${p}?` : t > VMK.twice ? `${S.price}, going twice…` : t > VMK.once ? `${S.price}, going once…` : `${mine ? 'You have' : vnName(R, S.who) + ' has'} it at ${S.price}.`, btns: [{ n: 0, key: 'Space', words: mine ? 'Yours, so far' : poor ? 'Your purse says no' : `Bid ${p}`, on: !mine && !poor, off: mine || poor }] }; }
    const own = S.who === me, w = own && !(R.took >> S.n & 1) && gardenWallet().coins >= S.price; if (S.who < 0) return { say: 'No takers. It goes back to the cellar, with the others.' }; const d = L.worth - S.price, U = `${own ? 'You' : vnName(R, S.who)} paid ${S.price} for ${L.crate ? 'a crate with ' + _vauIn(L) : 'something'} worth ${L.worth}.`; return { say: U + (d < 0 ? ' Oh dear.' : d > 45 ? ' Robbery.' : ''), btns: w ? [{ n: 1, key: 'T', words: `Take it home for ${S.price} coins` }] : [] };
  },
  btn(R, me, n) { const S = R.st; if (n === 0) vnAct(R.i, 'bid', []); else if (n === 1 && S.ph === 2 && S.who === me && !(R.took >> S.n & 1)) { if (vnTakeHome(vnLots(R)[S.n].d, S.price, 'under the hammer')) { R.took |= 1 << S.n; gardenSfx('vntill', {}); vnHud(); } } },
  mouse(R, me, t) { if (t !== 'down' || R.st.ph !== 1) return false; vnAct(R.i, 'bid', []); return true; },
  key(R, me, k, down, rep) { if (k !== ' ' && k !== 'Space') return false; if (down && !rep && R.st.ph === 1) vnAct(R.i, 'bid', []); return true; },
});
const _vauIn = (L) => (L.worth > 150 ? 'the good silver' : L.worth > 95 ? 'a clock that runs' : L.worth > 55 ? 'some decent china' : 'old newspapers');
function _vauHeard(R) { if (!vnHere(R)) return; const S = R.st; if (S.ph === 0) gardenSfx('vncue'); else if (S.ph === 1) gardenSfx('vngavel', {}); else { gardenSfx('vngavel', { n: 2 }); if (S.who >= 0) gardenSfx('vnclaps', { at: .5, k: .4 }); } }
function _vauBid(R) { if (vnHere(R)) gardenSfx('vntick', { k: 2.2 }); }
vnHall('market', { name: 'The Cloth Hall', w: 17, bg: '#17110c', walk: { x0: -7.6, x1: 7.6, z0: -4.2, z1: -.3 }, units: [{ n: 1, g: 'auction', x: 0, z: -1.05, tip: 'Take a paddle' }, { n: 2, g: 'haggle', x: 6.0, z: -3.35, tip: 'See what they want for it' }, { n: 3, g: 'haggle', x: -5.4, z: -3.35, tip: 'See what they want for it' }], blocks: [[0, -2.55, 2.7, .75]], say: 'The Cloth Hall. No cloth since the flood, but the name was painted already.', how: 'Stalls at both ends, the auction in the middle. Press E.' });
