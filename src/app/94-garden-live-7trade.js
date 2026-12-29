/* ============================================================
   TRADING (docs/dev/GARDEN_TOGETHER.md section 16). Two people in one live garden, the host and a guest or two guests, offer things from their bags face to face. Both see both offers.
   Nothing moves until BOTH have confirmed the same terms, and then it moves once, whatever happens to a connection in between.

   THE HOST'S PAGE IS THE REFEREE. It keeps each open trade (who, both offers, who has confirmed, a version that goes up with every change), tells each of the two their own view (gl:tr st),
   and decides exactly once: both confirmed the current version -> GO. It writes the decision (`gl.t.<id>` in the ledger, and a durable post to each guest) in the same save as its own side,
   and only then says go. A guest never learns another guest's friend id: they speak to the host in slot numbers and the host answers each one.

   BOTH AGREE, THEN A MOMENT TO UNDO (2.75, the trading overhaul). When both have agreed, the referee waits GL_TRADE.sealMs before it decides, and either of you can still
   say "Wait, undo" (the same `no` as ever). Both pages count down from what they are told (c and d both true); nothing new goes on the wire, so an older app still trades.
   The panel reads like a swap: You give, You get, what you will have after, and one plain sentence of the whole deal. No one ever sees what is in the other's bag: only what they offer.

   HOLD, THEN SWAP. When you confirm, what you offer leaves your bag at once into a hold (`gl.x.<id>` in your ledger: the items, minus; and what you were shown they offer, `get`). A hold is
   released only by the referee: a state that says your confirmation is not in force (it has seen your last message: `an` >= the hold's `sq`, or the version has moved on), or `x`. On `go` the
   hold becomes the swap in one entry (what you gave minus, what you get plus): nothing is in flight, so nothing can be duplicated or lost on the way. A hold never times out by itself:
   the referee may have decided to go while you were away. It asks (chk, and the decision is also posted: gl:post why trade) until it hears; an id the host has no record of was never decided
   (the record is written before anything is sent), so that answer is x.

     gardenLiveTradeOpen(A)       the person menus: trade with this person (A is their figure)
     gardenLiveTradePost(p)       a decision posted to you (go or x), for a trade you held things for (94-garden-live-1core.js hands it over)
     _gltHostOn(ev) / _gltHostStart() / _gltHostStop() / _gltHostLeft(w, f)   the referee (94-garden-live-3host.js)
     _gltFromHost(ev) / _gltResume() / _gltLost()                             a guest (94-garden-live-2visit.js)
   ============================================================ */
const _glt = { over: new Set(), trades: new Map(), mine: null, panel: false, q: [], pumping: false, sweepT: 0, chkT: 0, keepT: 0, offerT: 0, sealT: 0 };
const _gltHoldKey = (t) => 'gl.x.' + t;   // my hold, then my swap
const _gltRecKey = (t) => 'gl.t.' + t;    // the host's record of its decision
/* ---------- a word that got lost ----------
   One word in ten may never arrive. So: my last word is said again until the referee's state shows it (each has a number, and the same number counts once); the referee says how things
   stand again while it is quiet; a guest who hears nothing at all asks. What is over is remembered, so a word that was late never opens it again. */
const GLT_AGAIN = { word: 2400, ask: 9000 };
function _gltOver(t) { _glt.over.add(t); if (_glt.over.size > 40) _glt.over.delete(_glt.over.values().next().value); }
function _gltWord(M, b) { M.last = b; M.lastAt = Date.now(); _gltSend(b); }   // clock-ok: spacing messages
function _gltSayAgain(M) {
  if (_gll.role === 'host' || M.end || M.done || !_glvLive()) return; const now = Date.now();   // clock-ok: spacing messages
  if (M.last && now - M.lastAt > GLT_AGAIN.word && (M.last.e === 'ask' ? !M.seen : M.last.n > M.an)) { _gltWord(M, M.last); return; }
  if (M.seen && now - Math.max(M.heard || 0, M.chkAt || 0) > GLT_AGAIN.ask) { M.chkAt = now; _gltSend({ t: M.t, e: 'chk' }); }
}
function _gltReady() { return typeof gardenReady === 'function' && gardenReady() && !!gardenEnsure(); }
function _gltLive() { return _gll.role === 'host' ? !!_glh.on : _gll.role === 'visit' ? _glvLive() : false; }
function _gltCanon(rows) { return (rows || []).map(r => [String(r[0]), r[1] | 0]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)); }
function _gltSplit(item) { const i = item.indexOf(':'); return [item.slice(0, i), item.slice(i + 1)]; }
function _gltItemName(item) { if (item === GL_TRADE_COIN) return 'coins'; const [k, id] = _gltSplit(item); return _gscItemName(k, id); }
function _gltSum(rows) {
  const parts = (rows || []).map(([item, n]) => (item === GL_TRADE_COIN ? (n === 1 ? '1 coin' : _gdpNum(n) + ' coins') : n > 1 ? n + ' × ' + _gltItemName(item) : _gscA(_gltItemName(item))));
  return !parts.length ? 'nothing' : parts.length === 1 ? parts[0] : parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
}
function _gltHave(item) { if (item === GL_TRADE_COIN) { const c = typeof gardenWallet === 'function' ? gardenWallet().coins : 0; return Number.isFinite(c) ? c : 1e9; } return typeof gardenHas === 'function' ? gardenHas(item) : 0; }
/** About what a thing is worth at the market or the shop, in coins (0: nobody sells it), so a trade can say whether it is a fair swap. */
function _gltWorth(item) {
  if (item === GL_TRADE_COIN) return 1;
  const [k, id] = _gltSplit(item);
  try {
    if (k === 'seed') { const p = gardenPlant(id); return p ? p.price || ({ rare: 40, epic: 60, legendary: 120 }[p.rarity] || 10) : 0; }
    if (k === 'decor') { const d = gardenDecor(id); return d ? d.price || 0 : 0; }
    if ((k === 'fish' || k === 'bug') && typeof gardenCatchEach === 'function') return gardenCatchEach(item) || 0;
  } catch (e) { /* unknown here */ }
  return 0;
}
function _gltWorthOf(rows) { let n = 0; for (const [item, q] of rows || []) { const w = _gltWorth(item); if (!w) return 0; n += w * q; } return n; }
function _gltHoldOf(t) { const e = _gdG().led[_gltHoldKey(t)]; return e && e.t === 'trade' ? e : null; }
function _gltOpenHolds() { return Object.entries(_gdG().led).filter(([k, e]) => k.startsWith('gl.x.') && e && e.t === 'trade' && !e.ok); }
/** Trades you have confirmed or finished today: what your own daily limit counts (the host counts the same for you from its record). */
function _gltMineToday() { const d = _gllToday(); let n = 0; for (const [k, e] of Object.entries(_gdG().led)) if (k.startsWith('gl.x.') && e && e.d === d) n++; return n; }
/** Trades the host's record shows this person finished today (the host's own friend id is 'host'). */
function _gltDoneToday(f) { const d = _gllToday(); let n = 0; for (const [k, e] of Object.entries(_gdG().led)) if (k.startsWith('gl.t.') && e && e.st === 'go' && e.d === d && (e.pa === f || e.pb === f)) n++; return n; }

/* ---------- my wallet: hold, swap, release ---------- */
/** Release a hold: what you put on it is in your bag again. Never one that has been swapped. True when something came back. */
function _gltRelease(t) {
  const g = _gdG(), h = g.led[_gltHoldKey(t)];
  if (!h || h.t !== 'trade' || h.ok) return false;
  delete g.led[_gltHoldKey(t)];
  _gscSaveGarden();
  return true;
}
/** The referee said go: the hold becomes the swap, once (the entry says it is done). True the first time. */
function _gltSettle(t) {
  const g = _gdG(), h = g.led[_gltHoldKey(t)];
  if (!h || h.t !== 'trade' || h.ok || glTradeRowsOk(h.get)) return false;
  const net = Object.assign({}, h.i);
  let coin = Number(h.c) || 0;
  for (const [item, n] of h.get) { if (item === GL_TRADE_COIN) coin += n; else net[item] = (net[item] || 0) + n; }
  const gave = Object.entries(h.i || {}).map(([item, n]) => [item, -n]).concat(h.cg ? [[GL_TRADE_COIN, h.cg]] : []), got = h.get.map(r => [r[0], r[1]]);
  h.i = net; h.ok = 1; h.sat = _gdNow(); if (coin) h.c = coin; else delete h.c;   // (coins live in c: what you gave off, what you got on)
  for (const [item] of got) {
    if (item === GL_TRADE_COIN) continue;
    const [k, id] = _gltSplit(item), today = _gllToday();
    if (k === 'decor' && !g.disc[id]) g.disc[id] = today;
    if ((k === 'fish' || k === 'bug') && typeof gardenCatchReceived === 'function') gardenCatchReceived(k, id);
  }
  _gscSaveGarden();
  const M = _glt.mine, who = M && M.t === t && M.name ? ' with ' + M.name : '';
  const line = `You traded ${_gltSum(gave)} for ${_gltSum(got)}${who}.`;
  if (typeof _gllFeed === 'function' && typeof _gw !== 'undefined' && _gw.box) _gllFeed(line); else if (typeof toast === 'function') gardenToast(line, { icon: 'repeat', kind: 'ok' });
  if (typeof gameCheer === 'function') gameCheer(null, { text: '🤝', tone: 'gold' });
  return true;
}

/* ---------- what is said to the page: a decision, however it came ---------- */
function _gltOnGo(t) {
  const did = _gltSettle(t);
  const M = _glt.mine;
  if (M && M.t === t && !M.done) {
    M.done = true; M.end = null; M.c = true; M.sealAt = 0; _glt.panel = true; _gltPaint();
    // a little moment everyone there sees: you cheer (friends see the move), and the panel shows the swap
    try { if (typeof gartEmoteRun === 'function') gartEmoteRun('cheer', { quiet: true }); if (typeof gardenLiveEmoted === 'function') gardenLiveEmoted('cheer'); } catch (e) { /* only a flourish */ }
    setTimeout(() => { if (_glt.mine === M) _gltClearMine(); }, 4200);
  }
  return did;
}
/** While both have agreed, the panel counts down (the status line only, four times a second). */
function _gltSealTick() {
  clearTimeout(_glt.sealT); _glt.sealT = 0;
  const M = _glt.mine;
  if (!M || !M.sealAt || M.done || M.end) return;
  const st = typeof _gw !== 'undefined' && _gw.box ? _gw.box.querySelector('.gll-trade-st') : null;
  if (st) st.textContent = _gltStatus(M);
  _glt.sealT = setTimeout(_gltSealTick, 250);
}
function _gltSealLeft(M) { return Math.max(1, Math.ceil((GL_TRADE.sealMs - (Date.now() - M.sealAt)) / 1000)); }   // clock-ok: a countdown
function _gltOnX(t, why) {
  const back = _gltRelease(t);
  const M = _glt.mine;
  if (M && M.t === t && !M.done) { M.end = { why: why || 'cancel', back, me: !!M.ending }; _gltPaint(); }
  else if (back && typeof toast === 'function') gardenToast('The trade did not happen. What you had put on hold is back in your bag.', { icon: 'undo-2' });
}
/** A state for me: the whole picture of my trade. */
function _gltOnSt(ev) {
  let M = _glt.mine, hello = false;
  if (_glt.over.has(ev.t) || M && M.t === ev.t && M.end && M.end.me) { _gltSend({ t: ev.t, e: 'end' }); return; }   // (I called it off: they have not heard)
  if (M && M.t !== ev.t) {
    // two requests crossed (we each asked the other): the referee kept one, and so do we
    if (!M.r && !M.seen && M.w === ev.to) { M.t = ev.t; hello = true; }
    else { _gltSend({ t: ev.t, e: 'end' }); return; }
  }
  if (!M) {
    if (!_gltLive()) return;
    const A = _gll.actors.get(ev.to) || (ev.to === 0 ? { n: _gllMyName() } : null);
    M = _glt.mine = { t: ev.t, w: ev.to, name: A ? A.n : 'A friend', incoming: true, r: false, o: [], p: [], c: false, d: false, v: 0, n: ev.an, an: 0 };   // (after a reload my numbers go on from where they were)
    hello = true;
    _gltKeep();
    const feed = `${M.name} wants to trade`;
    if (typeof _gllFeed === 'function') _gllFeed(feed);
  }
  const was = M.sig; M.sig = JSON.stringify(ev); M.heard = Date.now(); if (hello) M.hi = true;   // clock-ok: how long since a word came
  M.seen = true;
  if (M.end && M.end.why === 'lost') M.end = null;   // (back in the garden, and the referee still has this trade)
  const synced = !_glt.offerT && ev.an >= M.n;
  Object.assign(M, { w: ev.to, v: ev.v, p: ev.p.map(r => [r[0], r[1]]), c: ev.c, d: ev.d, r: ev.r, an: ev.an });
  if (synced) M.o = ev.o.map(r => [r[0], r[1]]);
  if (M.c && M.d) { if (!M.sealAt) M.sealAt = Date.now(); } else M.sealAt = 0;   // clock-ok: the few seconds before the swap is final
  _gltSealTick();
  // a hold goes only when the referee has seen my last word and my confirmation is not in force, or the terms have moved on
  const h = _gltHoldOf(M.t);
  if (h && !h.ok && !(ev.c && h.v === ev.v) && (ev.v > h.v || ev.an >= h.sq)) {
    if (_gltRelease(M.t)) M.note = ev.v > h.v ? `${M.name} changed what they give, so your yes is off. Have a look, and agree again if you are happy.` : 'You took your yes back. What you offered is back in your bag.';
  }
  if (was !== M.sig || M.note !== M.noted) _gltPaint();   // (the same again: nothing to draw)
  M.noted = M.note;
  if (M.hi && (hello || !ev.r) && _gll.role !== 'host') _gltSend({ t: M.t, e: 'hi' });   // (last: the referee's answer to it can arrive inside this call, and must find this state already in place)
}
/** What guests hear from the host. Checked against the same tables as at the server, then the page. */
function _gltFromHost(ev) {
  const why = glTradeOk(ev, true);
  if (why) { if ((why === 'item' || why === 'rows') && ev.t && ev.e === 'st') { gardenToast(`${(_glt.mine && _glt.mine.name) || 'They'} offered something your Freeflo does not know yet. Update Freeflo to trade.`, { icon: 'repeat' }); _gltSend({ t: ev.t, e: 'end' }); } return; }
  if (ev.e === 'st') _gltOnSt(ev); else if (ev.e === 'go') _gltOnGo(ev.t); else _gltOnX(ev.t, ev.why);
}
/** A decision posted to me (94-garden-live-1core.js): only the host I hold things with may make it. */
function gardenLiveTradePost(p) {
  const h = _gltHoldOf(p.i);
  if (!h || h.to !== p.f) return;
  if (p.d === 'go') _gltOnGo(p.i); else _gltOnX(p.i, 'cancel');
}

/* ---------- the guest's link ---------- */
/** One at a time and in order: a trade is a conversation (offer, then confirm), and requests from one page can overtake each other. */
function _gltSend(body) {
  if (_gll.role === 'host') { _gltCoord(0, body); return; }
  if (!_glvLive()) return;
  _glt.q.push(body); _gltPump();
}
function _gltPump() {
  if (_glt.pumping || !_glt.q.length) return;
  _glt.pumping = true;
  const b = _glt.q.shift();
  Promise.resolve(glTradeOk(b, false) ? null : _glvSend('tr', b)).finally(() => { _glt.pumping = false; _gltPump(); });
}
/** A guest is live in the garden (again): ask what became of anything held for this host. The referee answers from its record (go, or x for an id it never decided). Until it answers, nothing is released. */
function _gltResume() {
  clearInterval(_glt.chkT); _glt.chkT = 0;
  const mineHere = () => _gltOpenHolds().filter(([, h]) => h.to === _glv.fid);
  if (!mineHere().length) return;
  const ask = () => { if (!_glvLive()) return; const hs = mineHere(); if (!hs.length) { clearInterval(_glt.chkT); _glt.chkT = 0; return; } for (const [k] of hs.slice(0, 6)) _gltSend({ t: k.slice(5), e: 'chk' }); };
  setTimeout(ask, 1500); _glt.chkT = setInterval(ask, 20000);
}
function _gltLost() {
  clearInterval(_glt.chkT); _glt.chkT = 0; _glt.q.length = 0;
  const M = _glt.mine;
  if (M && !M.done && !M.end) { M.end = { why: 'lost', held: !!_gltHoldOf(M.t) }; _gltPaint(); }
}

/* ============================================================
   THE REFEREE (the host's page)
   T: {t, a, b (slots), fa, fb (friend ids; 'host' for the host), oa, ob (offers), ca, cb (confirmed), v (version: up with every offer), an {slot: highest n seen},
       open (the other app said hi), any (someone has confirmed: a record and posts exist), at (last word), born}
   ============================================================ */
function _gltWho(w) {
  if (w === 0) return { w: 0, f: 'host', n: _gllMyName(), lv: 'play' };
  const A = _gll.actors.get(w);
  return A && A.f ? { w, f: A.f, n: A.n, lv: A.lv } : null;
}
function _gltSt(T, w) {
  const first = w === T.a;
  return { t: T.t, e: 'st', to: first ? T.b : T.a, v: T.v, o: first ? T.oa : T.ob, p: first ? T.ob : T.oa, c: first ? T.ca : T.cb, d: first ? T.cb : T.ca, r: T.open, an: T.an[w] || 0 };
}
function _gltDeliver(w, body) {
  if (w === 0) { _gltOnHostSays(body); return; }
  const A = _gll.actors.get(w);
  if (A && A.f) _glhSend(A.f, 'tr', body);
}
/** The host's own seat at the table hears the referee the way a guest does (without the wire). */
function _gltOnHostSays(body) { if (body.e === 'st') _gltOnSt(body); else if (body.e === 'go') _gltOnGo(body.t); else _gltOnX(body.t, body.why); }
function _gltTell(T) { for (const w of [T.a, T.b]) _gltDeliver(w, _gltSt(T, w)); }
function _gltHostOn(ev) {
  const A = _gll.actors.get(ev.w);
  if (!A || glTradeOk(ev, false)) return;   // (the server checked these tables too; the page checks them again, as for every intent)
  if (ev.lv) A.lv = ev.lv;
  _gltCoord(ev.w, ev);
}
/** Someone's word about a trade, from slot `from` (0 is the host's own seat). */
function _gltCoord(from, b) {
  if (!_glh.on || !_gltReady()) return;   // (no answer at all while the garden is not loaded: an answer of x would be a guess)
  if (b.e === 'ask') { _gltAsk(from, b); return; }
  if (b.e === 'chk') { _gltChk(from, b.t); return; }
  const T = _glt.trades.get(b.t);
  if (!T || (T.a !== from && T.b !== from)) { if (b.e !== 'hi') _gltChk(from, b.t); return; }   // not open (any more): what became of it?
  T.at = Date.now();   // clock-ok: when it was last touched
  if (b.e === 'hi') { if (from === T.b && !T.open) { T.open = true; _gltTell(T); } return; }
  if (b.e === 'end') { _gltAbort(T, 'cancel'); return; }
  if (b.n && b.n === T.an[from]) { _gltDeliver(from, _gltSt(T, from)); return; }   // (said twice: it counts once)
  if (b.n > (T.an[from] || 0)) T.an[from] = b.n;
  if (b.e === 'offer' || b.e === 'no') _gltUnseal(T);
  if (b.e === 'offer') {
    if (from === T.a) T.oa = _gltCanon(b.o); else T.ob = _gltCanon(b.o);
    T.v++; T.ca = false; T.cb = false;
    _gltTell(T);
  } else if (b.e === 'ok') {
    if (b.v !== T.v || !T.open || !T.oa.length || !T.ob.length) { _gltTell(T); return; }   // (stale: they will release their hold when they see this)
    if (from === T.a) T.ca = true; else T.cb = true;
    T.any = true; _gltRecOpen(T);
    if (T.ca && T.cb) _gltSeal(T); else _gltTell(T);
  } else if (b.e === 'no') {
    if (from === T.a) T.ca = false; else T.cb = false;
    _gltTell(T);
  }
}
function _gltAsk(from, b) {
  const A = _gltWho(from), B = _gltWho(b.to), no = (why) => _gltDeliver(from, { t: b.t, e: 'x', why });
  if (!A || !B || from === b.to) { no('gone'); return; }
  if (_glt.trades.has(b.t)) { if (from === _glt.trades.get(b.t).a) _gltDeliver(from, _gltSt(_glt.trades.get(b.t), from)); return; }
  if (_glt.over.has(b.t)) { no('gone'); return; }
  if (!glAtLeast(A.lv, GL_TRADE.lv) || !glAtLeast(B.lv, GL_TRADE.lv)) { no('level'); return; }
  const busy = [..._glt.trades.values()].find(X => [X.a, X.b].some(w => w === from || w === b.to));
  if (busy) { if ((busy.a === from && busy.b === b.to) || (busy.a === b.to && busy.b === from)) _gltDeliver(from, _gltSt(busy, from)); else no('busy'); return; }
  if (_gltDoneToday(A.f) >= GL_TRADE.perDay || _gltDoneToday(B.f) >= GL_TRADE.perDay) { no('cap'); return; }
  const now = Date.now();   // clock-ok: when it was asked
  const T = { t: b.t, a: from, b: b.to, fa: A.f, fb: B.f, oa: [], ob: [], ca: false, cb: false, v: 1, an: {}, open: b.to === 0, any: false, at: now, born: now };
  _glt.trades.set(T.t, T);
  if (!_glt.sweepT) _glt.sweepT = setInterval(_gltSweep, 5000);
  _gltTell(T);
}
/** The first confirmation writes the open record: if this page goes away, the next start knows who may be holding things and tells them. (The host's own hold is written with it.) */
function _gltRecOpen(T) {
  const g = _gdG(), k = _gltRecKey(T.t);
  if (g.led[k]) return;
  g.led[k] = { d: _gllToday(), k: 'gl', n: 0, st: 'open', pa: T.fa, pb: T.fb, at: _gdNow() };
  _gscSaveGarden();
}
/** Both agreed: a few seconds in which either can still undo, then the decision. Only the same trade, still agreed by both, goes. */
function _gltSeal(T) {
  _gltUnseal(T);
  T.sealT = setTimeout(() => { T.sealT = 0; if (_glt.trades.get(T.t) === T && T.ca && T.cb) _gltDecide(T); }, GL_TRADE.sealMs);
  _gltTell(T);
}
function _gltUnseal(T) { if (T.sealT) { clearTimeout(T.sealT); T.sealT = 0; } }
/** Both confirmed this version. The decision, my own side of it, and what tells the guests are written in ONE save; only then is anyone told. */
function _gltDecide(T) {
  _gltUnseal(T);
  const A = _gltWho(T.a), B = _gltWho(T.b);
  if (!A || !B) { _gltAbort(T, 'left'); return; }
  if (!glAtLeast(A.lv, GL_TRADE.lv) || !glAtLeast(B.lv, GL_TRADE.lv)) { _gltAbort(T, 'level'); return; }
  if (_gltDoneToday(T.fa) >= GL_TRADE.perDay || _gltDoneToday(T.fb) >= GL_TRADE.perDay) { _gltAbort(T, 'cap'); return; }
  const g = _gdG(), today = _gllToday(), at = _gdNow();
  g.led[_gltRecKey(T.t)] = { d: today, k: 'gl', n: 0, st: 'go', pa: T.fa, pb: T.fb, v: T.v, at };
  for (const [w, f, side] of [[T.a, T.fa, 'a'], [T.b, T.fb, 'b']]) if (w !== 0) g.gq['t' + T.t + side + 'g'] = { to: f, why: 'trade', i: T.t, d: 'go', at };
  const guests = [[T.a, T.fa], [T.b, T.fb]].filter(x => x[0] !== 0).map(x => x[1]);
  g.gl['t.' + T.t] = { f: guests[0] || '', f2: guests[1] || '', t: 'trade', d: today, at, noUndo: true };
  _glhPrune();
  _glt.trades.delete(T.t); _gltOver(T.t);
  if (T.a === 0 || T.b === 0) _gltSettle(T.t); else _gdSave();   // (the host's side is part of this save)
  for (const w of [T.a, T.b]) _gltDeliver(w, { t: T.t, e: 'go', v: T.v });
  _glhFlushPosts();
  _glhHud();
}
/** It did not happen. Everyone is told; whoever may be holding things (anyone who has confirmed) is told by post as well, in case they are not here to hear it. */
function _gltAbort(T, why) {
  _gltUnseal(T);
  if (!_glt.trades.delete(T.t)) return;
  _gltOver(T.t);
  if (T.any) {
    const g = _gdG(), rec = g.led[_gltRecKey(T.t)];
    if (rec && rec.st === 'open') rec.st = 'x';
    for (const [w, f, side] of [[T.a, T.fa, 'a'], [T.b, T.fb, 'b']]) if (w !== 0) g.gq['t' + T.t + side + 'x'] = { to: f, why: 'trade', i: T.t, d: 'x', at: _gdNow() };
    _gdSave();
  }
  for (const w of [T.a, T.b]) _gltDeliver(w, { t: T.t, e: 'x', why });
  if (T.any) _glhFlushPosts();
}
/** What became of this trade, for someone who asks (or whose word came for a trade that is not open): open -> its state; decided go -> go; anything else was never decided -> x. */
function _gltChk(from, t) {
  const T = _glt.trades.get(t), W = _gltWho(from);
  if (!W) return;
  if (T && (T.a === from || T.b === from)) { _gltDeliver(from, _gltSt(T, from)); return; }
  const rec = _gdG().led[_gltRecKey(t)];
  if (rec && rec.st === 'go' && (rec.pa === W.f || rec.pb === W.f)) _gltDeliver(from, { t, e: 'go', v: rec.v || 0 });
  else _gltDeliver(from, { t, e: 'x', why: 'gone' });
}
function _gltHostLeft(w) { for (const T of [..._glt.trades.values()]) if (T.a === w || T.b === w) _gltAbort(T, 'left'); }
function _gltSweep() {
  const now = Date.now();   // clock-ok: how long it has been quiet
  for (const T of [..._glt.trades.values()]) {
    if (!T.open && now - T.born > GL_TRADE.askMs) _gltAbort(T, 'old');
    else if (now - T.at > GL_TRADE.idleMs) _gltAbort(T, 'idle');
    else if (now - T.at > 4000) for (const w of [T.a, T.b]) if (w !== 0) _gltDeliver(w, _gltSt(T, w));   // (quiet: how it stands, said again)
  }
  if (!_glt.trades.size) { clearInterval(_glt.sweepT); _glt.sweepT = 0; }
}
/** This page hosts: whatever a page that went away left open is called off (the record was written before anything was sent), and whatever I held myself comes back or lands. */
function _gltHostStart() {
  if (!_gltReady()) { setTimeout(() => { if (_glh.on) _gltHostStart(); }, 2000); return; }
  const g = _gdG(); let changed = false;
  for (const [k, e] of Object.entries(g.led)) {
    if (!k.startsWith('gl.t.') || !e || e.st !== 'open') continue;
    const t = k.slice(5);
    e.st = 'x'; changed = true;
    for (const [f, side] of [[e.pa, 'a'], [e.pb, 'b']]) if (f && f !== 'host') g.gq['t' + t + side + 'x'] = { to: f, why: 'trade', i: t, d: 'x', at: _gdNow() };
  }
  for (const [k, h] of Object.entries(g.led)) {
    if (!k.startsWith('gl.x.') || !h || h.t !== 'trade' || h.ok || h.to !== 'self') continue;
    const rec = g.led[_gltRecKey(k.slice(5))];
    if (rec && rec.st === 'go') _gltSettle(k.slice(5)); else { delete g.led[k]; changed = true; }
  }
  if (changed) { _gdSave(); _glhFlushPosts(); }
}
function _gltHostStop() {
  for (const T of [..._glt.trades.values()]) _gltAbort(T, 'host');
  clearInterval(_glt.sweepT); _glt.sweepT = 0;
  const M = _glt.mine; if (M && _gll.role === 'host') _gltClearMine();
}

/* ============================================================
   MY SEAT AT THE TABLE (host or guest): the panel
   M: {t, w (their slot), name, incoming, r (they can trade), o (mine), p (theirs), c (I confirmed), d (they did), v, n (my counter), an (the referee has seen up to), note, end, done}
   ============================================================ */
function gardenLiveTradeOpen(A) {
  if (!A || !_gltLive()) return;
  const M = _glt.mine;
  if (M) { if (M.w === A.w && !M.end) { _glt.panel = true; _gltPaint(); } else if (typeof toast === 'function') gardenToast(M.end || M.done ? 'Close the other trade first.' : `Finish your trade with ${M.name} first.`, { icon: 'repeat' }); return; }
  if (!glAtLeast(A.lv, GL_TRADE.lv)) { if (typeof toast === 'function') gardenToast(`${A.n} can only look or help here, so they cannot trade yet.`, { icon: 'repeat' }); return; }
  if (_gltMineToday() >= GL_TRADE.perDay) { if (typeof toast === 'function') gardenToast('That is all the trades for today.', { icon: 'repeat' }); return; }
  const t = _gllNewId();
  _glt.mine = { t, w: A.w, name: A.n, incoming: false, r: false, o: [], p: [], c: false, d: false, v: 0, n: 0, an: 0, asked: Date.now() };   // clock-ok: how long we have waited
  _glt.panel = true;
  _gltKeep();
  _gltPaint();
  _gltWord(_glt.mine, { t, e: 'ask', to: A.w });
}
/** The page keeps the panel on the stage while a trade is open (a repaint of the garden makes a new stage), and calls off a request nobody answered. */
function _gltKeep() {
  if (_glt.keepT) return;
  _glt.keepT = setInterval(() => {
    const M = _glt.mine;
    if (!M) { clearInterval(_glt.keepT); _glt.keepT = 0; return; }
    if (!M.r && !M.end && !M.done && !M.incoming && Date.now() - M.asked > GL_TRADE.askMs + 3000) { M.end = { why: 'old' }; _gltPaint(); return; }   // clock-ok: how long we have waited
    if (!_gltLive() && !M.end && !M.done) { _gltLost(); return; }
    _gltSayAgain(M);
    const box = typeof _gw !== 'undefined' ? _gw.box : null;
    if (box && box.isConnected && !box.querySelector(':scope > .gll-trade-wrap')) _gltPaint();   // (a repaint of the garden made a new stage)
  }, 1500);
}
function _gltClearMine() { clearTimeout(_glt.offerT); _glt.offerT = 0; clearTimeout(_glt.sealT); _glt.sealT = 0; _glt.mine = null; _glt.panel = false; _gltPaint(); }
/** The trade is over for this seat: the panel says so, and closing it clears the seat. */
function _gltClose() {
  const M = _glt.mine; if (!M) return;
  if (M.end || M.done) { _gltClearMine(); return; }
  _glt.panel = false; _gltPaint();
}
function _gltCancel() {
  const M = _glt.mine; if (!M) return;
  if (M.end || M.done) { _gltClearMine(); return; }
  M.ending = true; M.note = 'Calling it off…'; if (_gll.role !== 'host') _gltOver(M.t);
  _gltSend({ t: M.t, e: 'end' });
  _gltPaint();
  setTimeout(() => { if (_glt.mine === M && M.ending && !M.done) { M.end = { why: 'cancel', me: true }; _gltPaint(); } }, 4000);
}
function _gltEdit(fn) {
  const M = _glt.mine; if (!M || M.c || M.end || M.done) return;
  const rows = fn(M.o.map(r => [r[0], r[1]])); if (!rows) return;
  M.o = _gltCanon(rows); M.note = '';
  clearTimeout(_glt.offerT);
  _glt.offerT = setTimeout(() => { _glt.offerT = 0; const m = _glt.mine; if (!m || m.c || m.end) return; m.n++; _gltWord(m, { t: m.t, e: 'offer', n: m.n, o: m.o }); _gltPaint(); }, 220);
  _gltPaint();
}
const _gltSynced = (M) => !_glt.offerT && M.an >= M.n;
/** Why you cannot confirm yet, or ''. The bag is checked here, on your own computer: it is the only place that knows. */
function _gltWhyNot(M) {
  if (!M.r) return 'Waiting for them to say they can trade.';
  if (!M.o.length || !M.p.length) return 'You each need to offer something.';
  if (JSON.stringify(_gltCanon(M.o)) === JSON.stringify(_gltCanon(M.p))) return 'You are both offering the same thing: change one side.';
  if (!_gltSynced(M)) return 'One moment…';
  if (_gltMineToday() >= GL_TRADE.perDay) return 'That is all the trades for today.';
  if (_gltHoldOf(M.t)) return 'One moment…';
  for (const [item, n] of M.o) if (_gltHave(item) < n) return `You do not have ${n > 1 ? n + ' ' : 'any '}${_gltItemName(item)}${_gltHave(item) > 0 ? ' (you have ' + _gltHave(item) + ')' : ''}.`;
  return '';
}
function _gltConfirm() {
  const M = _glt.mine; if (!M || M.c || M.end || M.done) return;
  const why = _gltWhyNot(M);
  if (why) { if (typeof toast === 'function') gardenToast(why, { icon: 'repeat' }); return; }
  if (!_gltReady()) return;
  // the hold first (your things leave your bag now, and are saved), then the word
  const g = _gdG(), i = {};
  let coin = 0;
  for (const [item, n] of M.o) { if (item === GL_TRADE_COIN) coin += n; else i[item] = -n; }
  M.n++;
  g.led[_gltHoldKey(M.t)] = { d: _gllToday(), k: 'gl', n: 0, i, ...(coin ? { c: -coin, cg: coin } : {}), t: 'trade', to: _gll.role === 'host' ? 'self' : _glv.fid, v: M.v, sq: M.n, get: M.p.map(r => [r[0], r[1]]), at: _gdNow() };
  if (_gll.role === 'host') { const T = _glt.trades.get(M.t); if (T) { T.any = true; _gltRecOpen(T); } }
  _gscSaveGarden();
  M.c = true; M.note = '';
  _gltWord(M, { t: M.t, e: 'ok', v: M.v, n: M.n });
  if (M.d && !M.sealAt) { M.sealAt = Date.now(); _gltSealTick(); }   // clock-ok: (they had agreed already: the countdown starts now; the referee's state follows)
  _gltPaint();
}
function _gltUnconfirm() {
  const M = _glt.mine; if (!M || !M.c || M.end || M.done) return;
  M.n++;
  const h = _gltHoldOf(M.t); if (h) { h.sq = M.n; _gscSaveGarden(); }
  M.note = 'Taking your yes back…'; M.sealAt = 0;
  _gltWord(M, { t: M.t, e: 'no', n: M.n });
  _gltPaint();
}

/* ---------- the panel ---------- */
const _GLT_ENDS = {
  busy: (n) => `${n} is in another trade just now.`, gone: () => 'That trade is over.', level: () => 'You both need Play to trade here.', cap: () => 'That is all the trades for today.',
  left: (n) => `${n} left the garden.`, cancel: (n, e) => (e.me ? 'You called the trade off.' : `${n} called the trade off.`), idle: () => 'Nobody did anything for a while, so the trade was called off.',
  old: (n) => `${n} did not answer. Their Freeflo may be older and cannot trade yet.`, item: () => 'One of those things is not known to both Freeflos. Update Freeflo to trade it.',
  host: () => 'The garden\'s host left.', lost: (n, e) => (e.held ? 'The connection dropped. What you put on hold comes back, or the swap finishes, as soon as the host\'s computer says which.' : 'The connection dropped.'),
};
function _gltStatus(M) {
  if (M.done) return 'Traded! It is all in your bag now.';
  if (M.end) return (_GLT_ENDS[M.end.why] || _GLT_ENDS.gone)(M.name, M.end) + (M.end.back ? ' Everything you had put forward is back in your bag.' : '');
  if (M.sealAt && M.c && M.d) return `You both agreed! Swapping in ${_gltSealLeft(M)}… You can still undo.`;
  if (M.note) return M.note;
  if (!M.r) return M.incoming ? 'Connecting…' : `Asking ${M.name}…`;
  if (M.c) return `You agreed. Waiting for ${M.name} to agree too.`;
  if (M.d) return `${M.name} agreed to this. Look it over, then agree if you are happy.`;
  if (!M.o.length && !M.p.length) return `Pick something to give. ${M.name} picks what they give. You both see it here.`;
  if (!M.o.length) return 'Pick something of yours to give.';
  if (!M.p.length) return `Waiting for ${M.name} to pick something to give.`;
  return 'Happy with it? Agree, and so must they. Nothing moves until you both agree.';
}
/** Which of the three steps you are on: 1 choose, 2 agree, 3 swap. */
function _gltStage(M) { return M.done ? 3 : M.sealAt && M.c && M.d ? 3 : M.c || M.d ? 2 : M.o.length && M.p.length ? 2 : 1; }
function _gltSteps(M) {
  const n = _gltStage(M), ol = _gsvEl('ol', 'gll-trade-steps');
  ['Choose', 'Both agree', 'Swap'].forEach((t, i) => { const li = _gsvEl('li', 'gll-trade-stp' + (i + 1 < n ? ' is-past' : i + 1 === n ? ' is-now' : ''), t); if (i + 1 === n) li.setAttribute('aria-current', 'step'); ol.appendChild(li); });
  return ol;
}
/** The whole deal in one plain sentence. */
function _gltDeal(M) {
  if (!M.o.length && !M.p.length) return '';
  return `You give ${_gltSum(M.o)}. You get ${_gltSum(M.p)}.` + (M.o.length && M.p.length ? ' ' + _gltFair(M) : '');
}
/** A friendly word on whether it is a fair swap, by what the shop and the market would say (nothing when something in it has no price). */
function _gltFair(M) {
  const a = _gltWorthOf(M.o), b = _gltWorthOf(M.p);
  if (!a || !b) return '';
  const r = b / a;
  return r >= 0.8 && r <= 1.25 ? 'A fair swap.' : r > 1.25 ? 'A good deal for you!' : 'You give more than you get: kind of you!';
}
function _gltIcon(item, px) {
  const [k, id] = _gltSplit(item), s = _gsvEl('span', 'gll-trade-ic');
  if (item === GL_TRADE_COIN) { s.innerHTML = `<svg viewBox="-10 -10 20 20" width="${px}" height="${px}" aria-hidden="true"><circle r="8" fill="#e8b830" stroke="#a87a10" stroke-width="1.4"/><circle r="5" fill="none" stroke="#fbe08a" stroke-width="1.2"/></svg>`; return s; }
  try {
    if (k === 'fish' || k === 'bug') { const m = k === 'fish' ? /^([a-z0-9-]+)-([0-3])$/.exec(id) : null; s.innerHTML = gardenCatchSvg(k, m ? m[1] : id, px, { uid: 'tr' + k + id }); }
    else s.innerHTML = gardenIconSvg(id, { kind: k === 'seed' ? 'seed' : 'decor', px });   // (drawings from the catalogue, for ids that passed the tables)
  } catch (e) { /* no picture */ }
  return s;
}
/** A button with a name the panel can find again after it is repainted (so the keyboard stays where it was). */
function _gltBtn(key, label, o) { const b = _gsvBtn(label, o); b.setAttribute('data-k', key); return b; }
function _gltCol(M, mine) {
  const col = _gsvEl('section', 'gll-trade-col' + (mine ? ' is-mine' : ''));
  const rows = mine ? M.o : M.p, can = mine && !M.c && !M.end && !M.done && M.r;
  const head = _gsvEl('div', 'gll-trade-ch');
  head.appendChild(_gsvEl('b', null, mine ? 'You give' : 'You get'));
  if (!mine && !(M.d)) head.appendChild(_gsvEl('span', 'muted gll-trade-from', `from ${M.name}`));
  if (mine ? M.c : M.d) head.appendChild(_gsvEl('span', 'gll-trade-ok', mine ? 'You agreed' : `${M.name} agreed`));
  col.appendChild(head);
  const ul = _gsvEl('ul', 'gll-trade-rows');
  for (const [item, n] of rows) {
    const li = _gsvEl('li', 'gll-trade-row' + (can ? ' is-edit' : ''));
    li.appendChild(_gltIcon(item, 30));
    const nm = _gsvEl('span', 'gll-trade-nm'); nm.appendChild(_gsvEl('span', 'gll-trade-nm-t', _gltItemName(item)));
    { const held = _gltHoldOf(M.t), heldN = held && !held.ok ? (item === GL_TRADE_COIN ? Number(held.cg) || 0 : -((held.i || {})[item] || 0)) : 0, now = _gltHave(item) + heldN, mineN = (M.o.find(r => r[0] === item) || [0, 0])[1], theirN = (M.p.find(r => r[0] === item) || [0, 0])[1], after = now - mineN + theirN;   // (what is on hold is still yours until the swap; the same thing can be on both sides)
      nm.appendChild(_gsvEl('small', 'gll-trade-after' + (!mine && now === 0 ? ' is-new' : ''), M.done ? '' : !mine && now === 0 ? 'New for you!' : item === GL_TRADE_COIN ? `${_gdpNum(now)} → ${_gdpNum(Math.max(0, after))}` : `You have ${_gdpNum(now)}, then ${_gdpNum(Math.max(0, after))}`)); }
    li.appendChild(nm);
    if (can) {
      const have = _gltHave(item), ctl = _gsvEl('span', 'gll-trade-ctl');
      const st = _gsvEl('span', 'gll-trade-step');
      const coin = item === GL_TRADE_COIN, step = coin ? 10 : 1, top = Math.min(have, coin ? GL_TRADE.coins : GL_TRADE.qty);   // (coins go ten at a time)
      st.appendChild(_gltBtn('-' + item, '', { icon: 'minus', kind: 'btn-ghost', aria: coin ? 'Ten coins fewer' : `One fewer ${_gltItemName(item)}`, run: () => _gltEdit(r => r.map(x => (x[0] === item ? [item, x[1] - step] : x)).filter(x => x[1] > 0)) }));
      st.appendChild(_gsvEl('span', 'gll-trade-q', coin ? _gdpNum(n) : '×' + n));
      st.appendChild(_gltBtn('+' + item, '', { icon: 'plus', kind: 'btn-ghost', aria: coin ? 'Ten coins more' : `One more ${_gltItemName(item)}`, disabled: n >= top, run: () => _gltEdit(r => r.map(x => (x[0] === item ? [item, Math.min(x[1] + step, top)] : x))) }));
      ctl.appendChild(st);
      ctl.appendChild(_gltBtn('x' + item, '', { icon: 'x', kind: 'btn-ghost', aria: `Take ${_gltItemName(item)} out`, run: () => _gltEdit(r => r.filter(x => x[0] !== item)) }));
      li.appendChild(ctl);
      if (coin) {   // (500 coins was fifty taps of +: big steps in one tap, and one that makes it a fair swap: critic, 21 Nov)
        const quick = _gsvEl('span', 'gll-trade-quick'), set = (v) => _gltEdit(r => r.map(x => (x[0] === item ? [item, Math.max(10, Math.min(top, v))] : x)));
        for (const add of [50, 100, 500]) if (n + add <= top) quick.appendChild(_gltBtn('q' + add, '+' + _gdpNum(add), { kind: 'btn-ghost', cls: 'gll-trade-qb', aria: `${_gdpNum(add)} coins more`, run: () => set(n + add) }));
        const theirW = M.p.length ? _gltWorthOf(M.p) : 0, myOther = _gltWorthOf(M.o.filter(x => x[0] !== item)) || 0, fair = Math.round(Math.max(0, theirW - myOther) / 10) * 10;
        if (fair >= 10 && fair !== n && fair <= top) quick.appendChild(_gltBtn('qfair', 'Fair price', { kind: 'btn-ghost', cls: 'gll-trade-qb is-fair', tip: `${_gdpNum(fair)} coins: about what you get is worth`, run: () => set(fair) }));
        if (quick.childNodes.length) li.appendChild(quick);
      }
    } else li.appendChild(_gsvEl('span', 'gll-trade-q', item === GL_TRADE_COIN ? _gdpNum(n) : '×' + n));
    ul.appendChild(li);
  }
  if (!rows.length) ul.appendChild(_gsvEl('li', 'gll-trade-empty', mine ? 'Nothing yet: add something' : `Nothing yet: ${M.name} is choosing`));
  col.appendChild(ul);
  if (can) {
    const adds = _gsvEl('div', 'gll-trade-adds');
    adds.appendChild(_gltBtn('add', rows.length ? 'Add more' : 'Add something', { icon: 'plus', kind: rows.length ? 'btn-ghost' : 'btn-secondary', run: (e, b) => _gltPicker(b) }));
    if (!rows.some(r => r[0] === GL_TRADE_COIN) && _gltHave(GL_TRADE_COIN) >= 10) adds.appendChild(_gltBtn('addc', 'Add coins', { icon: 'coins', kind: 'btn-ghost', tip: 'Pay with coins: ten at a time', run: () => _gltEdit(r => { if (r.length >= GL_TRADE.rows) { gardenToast(`${GL_TRADE.rows} different things at most.`, { icon: 'repeat' }); return null; } r.push([GL_TRADE_COIN, 10]); return r; }) }));
    col.appendChild(adds);
  }
  { const w = rows.length ? _gltWorthOf(rows) : 0; if (w) col.appendChild(_gsvEl('small', 'gll-trade-worth', `Worth about ${_gdpNum(w)} coins`)); }
  return col;
}
/** What you could add: your bag's seeds, decorations, fish and bugs that can be given (the same list gifts use), less what is already in. */
function _gltPicker(anchor) {
  const M = _glt.mine; if (!M) return;
  const list = _gsvGiftables();
  openPopover(anchor, (el, close) => {
    el.classList.add('gsv-pop', 'gsv-gifts');
    el.appendChild(_gsvEl('div', 'pop-label', 'Add to what you give'));
    const box = _gsvEl('div', 'gsv-gift-list'); let any = false;
    for (const k of ['seed', 'decor', 'fish', 'bug']) for (const it of list[k].slice(0, 40)) {
      const item = k + ':' + (k === 'fish' ? it.def.id + '-' + it.q : it.id), inOffer = (M.o.find(r => r[0] === item) || [0, 0])[1];
      if (inOffer >= it.n) continue;
      any = true;
      const b = _gsvEl('button', 'gsv-gift'); b.type = 'button';
      b.appendChild(_gltIcon(item, 34));
      const t = _gsvEl('span', 'gsv-gift-t'); t.appendChild(_gsvEl('b', null, it.def.name + (it.q ? ' ' + gardenQuality(it.q).stars : ''))); t.appendChild(_gsvEl('span', 'muted', k)); b.appendChild(t);
      b.appendChild(_gsvEl('span', 'gsv-gift-n', '×' + (it.n - inOffer)));
      b.onclick = () => {
        close();
        _gltEdit(r => {
          const at = r.find(x => x[0] === item);
          if (at) { at[1] = Math.min(at[1] + 1, it.n, GL_TRADE.qty); return r; }
          if (r.length >= GL_TRADE.rows) { gardenToast(`${GL_TRADE.rows} different things at most.`, { icon: 'repeat' }); return null; }
          r.push([item, 1]); return r;
        });
      };
      box.appendChild(b);
    }
    if (!any) box.appendChild(_gsvEl('p', 'muted gsv-small', 'Nothing more in your bag can be traded.'));
    el.appendChild(box);
  }, { align: 'center', width: 300 });
}
function _gltPanel(M) {
  const p = _gsvEl('aside', 'gll-trade'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', `Trade with ${M.name}`);
  const head = _gsvEl('div', 'gll-trade-top');
  head.appendChild(_gsvEl('h3', 'gll-trade-h', `Trade with ${M.name}`));
  head.appendChild(_gltBtn('close', '', { icon: 'x', kind: 'btn-ghost', aria: M.end || M.done ? 'Close' : 'Hide (the trade stays open)', tip: M.end || M.done ? 'Close' : 'Hide: the trade stays open', run: () => _gltClose() }));
  p.appendChild(head);
  if (!M.end) p.appendChild(_gltSteps(M));
  const sealing = !!(M.sealAt && M.c && M.d && !M.done && !M.end);
  const st = _gsvEl('p', 'gll-trade-st' + (M.end ? ' is-end' : M.done ? ' is-done' : sealing ? ' is-seal' : ''), _gltStatus(M)); st.setAttribute('role', 'status'); st.setAttribute('aria-live', 'polite');
  p.appendChild(st);
  const cols = _gsvEl('div', 'gll-trade-cols' + (M.done ? ' is-swapped' : ''));
  cols.appendChild(_gltCol(M, true));
  { const mid = _gsvEl('div', 'gll-trade-mid'); mid.setAttribute('aria-hidden', 'true'); mid.textContent = '⇄'; cols.appendChild(mid); }
  cols.appendChild(_gltCol(M, false));
  p.appendChild(cols);
  { const deal = _gltDeal(M); if (deal && !M.end && !M.done) p.appendChild(_gsvEl('p', 'gll-trade-deal', deal)); }
  const foot = _gsvEl('div', 'gll-trade-foot');
  if (M.end || M.done) foot.appendChild(_gltBtn('done', 'Close', { kind: 'btn-primary', run: () => _gltClearMine() }));
  else {
    if (M.c) foot.appendChild(_gltBtn('unok', sealing ? 'Wait, undo' : 'Change my mind', { icon: 'undo-2', kind: sealing ? 'btn-primary' : 'btn-secondary', tip: 'Take your yes back: your things come back to your bag', run: () => _gltUnconfirm() }));
    else { const why = _gltWhyNot(M); foot.appendChild(_gltBtn('ok', 'I agree', { icon: 'handshake', kind: 'btn-primary', disabled: !!why, tip: why || 'Your things are kept safe until you both agree, and you can still undo', run: () => _gltConfirm() })); }
    foot.appendChild(_gltBtn('cancel', 'Stop trading', { kind: 'btn-ghost', run: () => _gltCancel() }));
  }
  p.appendChild(foot);
  p.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); _gltClose(); } });
  return p;
}
function _gltChip(M) {
  const c = _gsvEl('div', 'gll-trade-chip');
  c.appendChild(_gsvEl('span', null, M.end ? 'The trade ended' : M.done ? 'Traded!' : M.sealAt && M.c && M.d ? `Swapping with ${M.name}…` : M.incoming && !M.seenPanel ? `${M.name} wants to trade` : `Trade with ${M.name}`));
  c.appendChild(_gsvBtn(M.incoming && !M.seenPanel ? 'Have a look' : 'Open', { icon: 'repeat', kind: 'btn-ghost', run: () => { M.seenPanel = true; _glt.panel = true; _gltPaint(); } }));
  if (M.incoming && !M.seenPanel && !M.end && !M.done) c.appendChild(_gsvBtn('No thanks', { kind: 'btn-ghost', run: () => _gltCancel() }));
  return c;
}
function _gltPaint() {
  const box = typeof _gw !== 'undefined' ? _gw.box : null, M = _glt.mine;
  const old = box ? box.querySelector(':scope > .gll-trade-wrap') : null;
  if (!M || !box || !box.isConnected) { if (old) old.remove(); return; }
  if (_glt.panel) M.seenPanel = true;
  const keep = old && old.querySelector('.gll-trade') ? old.querySelector('.gll-trade').scrollTop : 0, fk = old && old.contains(document.activeElement) ? document.activeElement.getAttribute('data-k') : null;
  const wrap = _gsvEl('div', 'gll-trade-wrap');
  wrap.appendChild(_glt.panel ? _gltPanel(M) : _gltChip(M));
  if (old) old.replaceWith(wrap); else box.appendChild(wrap);
  const p = wrap.querySelector('.gll-trade'); if (p && keep) p.scrollTop = keep;
  if (fk) { const b = [...wrap.querySelectorAll('[data-k]')].find(x => x.getAttribute('data-k') === fk && !x.disabled); if (b) b.focus({ preventScroll: true }); }   // (the same control, in the repainted panel)
}

/* ---------- a hold that never resolved ---------- */
/** Holds older than three days: the referee never answered. Never undone by itself (the host may have decided to go while you were away); this is the person's own choice. */
function gardenLiveTradeGiveUp(t) { return _gltRelease(t); }
setTimeout(function _gltBoot() {
  try {
    if (typeof gardenReady !== 'function' || !gardenReady() || !state.garden || !state.garden.since) { setTimeout(_gltBoot, 30000); return; }
    const old = _gltOpenHolds().filter(([, h]) => h.at && _gdNow() - h.at > 3 * 86400000).sort((a, b) => a[1].at - b[1].at)[0];
    if (!old) return;
    const [k, h] = old, rows = Object.entries(h.i || {}).map(([item, n]) => [item, -n]);
    gardenToast(`A trade never finished: ${_gltSum(rows)} is still on hold. If their computer is only away, wait: it will finish by itself. If it is gone for good, you can take it back.`, { icon: 'repeat', timeout: 20000, action: { label: 'Take it back', run: () => { if (gardenLiveTradeGiveUp(k.slice(5))) gardenToast('It is back in your bag.', { icon: 'undo-2', kind: 'ok' }); } } });
  } catch (e) { /* the next start */ }
}, 14000);
