/* ============================================================
   THE SHOP, 4: two at one counter. You see what your friend looks at (their face on the shelf, and in a line over the plate), you can hand them something of yours or buy it for them. Nothing waits for anybody.
     shopTell(S)            I look at this (null: I have gone): 94-garden-shop-1screen.js calls it            shopMates(S)  who else stands at this counter now
     shopHeard(A, ev)       their word: gl:fx c 'hall' e 'shop' { i: the counter, p: 'look' | 'bye' | 'give' | 'got' | 'ok' | 'no', v: the thing, n: how many, tt: the gift's number }; of a gift, i says for whom ('w0' the host, 'w1'..: what a guest writes into `to` is taken out on the way, lib/friends/live.mjs onFx). An app that does not know it drops it.
     shopGiveTo(A, item, n) out of your bag and into theirs, once, whatever happens to the line in between. The giver decides, and decides once:
         give  (giver)     here is a plum             their page writes it down as coming, not yet in the bag
         got   (receiver)  I would have it            the giver's page writes 'given', for good
         ok    (giver)     it is yours                now it is in their bag
       No 'got' in time, or the friend gone: the giver writes 'kept', for good, and it is in the giver's bag again; a 'got' that comes late is answered 'no'. An 'ok' that was lost is asked for
       again (got) until it is heard, also when the two meet again another day. So it is never in both bags and never in neither for good.
       The ledger: vg.o.<number> mine going out { w: 1 still open | kp: 1 kept }, vg.i.<number> coming in { w: 1 not yet mine, t: the thing, q: how many | kp: 1 it stayed with them }
   The names of things only (a seed, a cake, a hat), never anything of the dashboard.
   ============================================================ */
const _vsb = { at: new Map(), last: '', sentAt: 0, T: 0, beat: 0, out: new Map(), in: new Map(), inT: 0 };
const SHOP_BOTH = Object.freeze({ beat: 4000, gone: 10500, space: 260, again: 1500, tries: 9, open: 25000, later: 7000 });
const _vsbKey = (k) => String(k).replace(/\./g, '__').replace(/:/g, '_'), _vsbUn = (v) => String(v).replace(/__/g, '.').replace(/_/g, ':');
const _vsbMe = () => (_gll.role === 'host' ? 0 : _gll.role === 'visit' ? _glv.w : -1), _vsbNow = () => performance.now();
/** Which counter: the room you are in, or the stall. */
function _vsbPlace(S) { return _grm.on && _grm.R ? String(_grm.R.id) : S.shop.stall ? S.shop.id : 'stall-' + S.shop.kind; }
const _vsbAny = () => _vsbMe() >= 0 && _gll.actors && _gll.actors.size > 0;
const SHOP_GIFT_RE = /^(seed|decor|dish|crop|fish|bug|jar|bq|craft|wear|egg|flour|honey|fertiliser)(:[a-z0-9.-]{1,60})?$/;
function _vsbSend(p, o) { gardenLiveFx('hall', 'shop', Object.assign({ p }, o)); }
function shopTell(S) {
  if (S && S.shop.bag) return;   // (your own bag is nobody's counter)
  if (!S) { clearTimeout(_vsb.T); clearInterval(_vsb.beat); _vsb.beat = _vsb.T = 0; if (_vsb.last && _vsbAny()) _vsbSend('bye', { i: _vsb.place }); _vsb.last = ''; return; }
  _vsb.place = _vsbPlace(S); if (!_vsb.beat) _vsb.beat = setInterval(() => { if (_vs.on) _vsbLook(true); else { clearInterval(_vsb.beat); _vsb.beat = 0; } }, SHOP_BOTH.beat);
  if (!_vsb.T) _vsb.T = setTimeout(() => { _vsb.T = 0; _vsbLook(false); }, Math.max(0, SHOP_BOTH.space - (_vsbNow() - _vsb.sentAt))); _vsbShow(S);
}
function _vsbLook(beat) { const S = _vs.on, L = S && S.look; if (!L || !_vsbAny()) return; const v = _vsbKey(L.key), sig = L.side + v; if (!beat && sig === _vsb.last) return; _vsb.last = sig; _vsb.sentAt = _vsbNow(); if (v.length <= 64) _vsbSend('look', { i: _vsb.place, v, n: L.side === 'bag' ? 1 : 0 }); if (beat) _vsbShow(S); }
function shopMates(S) { const now = _vsbNow(), pl = _vsbPlace(S), out = []; for (const [w, q] of _vsb.at) { const A = _gll.actors && _gll.actors.get(w); if (!A || A.away || now - q.t > SHOP_BOTH.gone) { _vsb.at.delete(w); continue; } if (q.i === pl) out.push(Object.assign({ A, w }, q)); } return out.sort((a, b) => a.w - b.w); }
const _vsbName = (A) => String(A.n || 'Your friend').trim().split(/\s+/)[0].slice(0, 16);
function shopHeard(A, ev) {
  if (!A || A.me) return; const p = String(ev.p || ''), S = _vs.on;
  if (p === 'bye') { _vsb.at.delete(A.w); if (S) _vsbShow(S, true); return; }
  if (p === 'look') { const old = _vsb.at.get(A.w); _vsb.at.set(A.w, { i: String(ev.i || ''), key: _vsbUn(ev.v || ''), bag: ev.n === 1, t: _vsbNow() }); if (S) { _vsbShow(S); if (!old || old.i !== String(ev.i || '')) _vsbLook(true); } return; }   // (somebody who has just come hears at once what I look at)
  if (ev.i !== 'w' + _vsbMe() || !Number.isInteger(ev.tt)) return; if (p === 'got') _vsbGot(A, ev.tt); else if (p === 'give') _vsbTake(A, ev); else if (p === 'ok' || p === 'no') _vsbMine(A, ev.tt, p === 'ok');
}
/* ---------- a thing from me to you ---------- */
function shopCanGive(item, n) { const q = shopOwn(item); return SHOP_GIFT_RE.test(item) && _vsbKey(item).length <= 64 && q >= (n || 1); }
function shopGiveTo(A, item, n) {
  n = Math.max(1, Math.min(20, n || 1)); if (!shopCanGive(item, n)) return _gdNo('You have none of your own to give'); let tt = 0; do tt = 1 + Math.floor(Math.random() * 99999998); while (_gdG().led['vg.o.' + tt]); const lk = 'vg.o.' + tt, name = _vsbWords(item);
  _gdG().led[lk] = { d: _gdToday(), k: 'gl', i: { [item]: -n }, n: 0, w: 1, at: _gdNow() }; _gdSave(); _gd.undo.length = 0;   // (given is given: an Undo of the buying would take it out of their hands)
  const G = { tt, lk, item, n, name, w: A.w, who: _vsbName(A), left: SHOP_BOTH.tries, T: 0 }; _vsb.out.set(tt, G); const say = () => { if (!_vsb.out.has(tt)) return; if (G.left-- <= 0 || !_gll.actors.get(G.w)) { _vsbBack(G); return; } _vsbSend('give', { i: 'w' + G.w, v: _vsbKey(item), n, tt }); G.T = setTimeout(say, SHOP_BOTH.again); }; say(); return { ok: true, msg: '' };
}
/** They would have it: given, for good, if it is still open; 'no' if it has come home meanwhile. A number that is not mine gets no answer. */
function _vsbGot(A, tt) {
  const e = _gdG().led['vg.o.' + tt]; if (!e) return; if (e.kp) { _vsbSend('no', { i: 'w' + A.w, tt }); return; }
  const G = _vsb.out.get(tt); if (e.w) { delete e.w; delete e.at; _gdSave(); } _vsbSend('ok', { i: 'w' + A.w, tt }); if (!G) return; clearTimeout(G.T); _vsb.out.delete(tt); _vsbSay(`${G.who} has ${G.n > 1 ? G.n + ' × ' : 'the '}${G.name.toLowerCase()}.`); gardenSfx('vfbrass');
}
const _vsbKept = (g, lk) => { g.led[lk] = { d: g.led[lk] && g.led[lk].d || _gdToday(), k: 'gl', n: 0, kp: 1 }; };
function _vsbBack(G) { clearTimeout(G.T); _vsb.out.delete(G.tt); _vsbKept(_gdG(), G.lk); _gdSave(); _vsbFresh(); _vsbSay(`It did not reach ${G.who}. It is in your bag again.`); }
function _vsbTake(A, ev) {
  const item = _vsbUn(ev.v || ''), n = Math.max(1, Math.min(20, ev.n || 1)), lk = 'vg.i.' + ev.tt, g = _gdG(); if (!SHOP_GIFT_RE.test(item)) return; let known = false; try { known = item.startsWith('wear:') ? !!shopWear(item.slice(5)) : !!gardenB2Class(item) && !!gardenB2Name(item); } catch (e) { known = false; } if (!known) return;   // (a thing of a newer app: not taken, so it stays with them)
  if (!g.led[lk]) { g.led[lk] = { d: _gdToday(), k: 'gl', n: 0, w: 1, t: item, q: n }; _gdSave(); } if (!g.led[lk].w) return; _vsb.in.set(ev.tt, { left: SHOP_BOTH.tries, next: 0 }); _vsbAsk();
}
/** What is coming and not yet mine: asked for until the giver has said which. */
function _vsbAsk() {
  clearTimeout(_vsb.inT); _vsb.inT = 0; const g = _gdG(), now = _vsbNow(); let next = 0; for (const [tt, q] of _vsb.in) { const e = g.led['vg.i.' + tt]; if (!e || !e.w) { _vsb.in.delete(tt); continue; }
    if (now >= q.next && _vsbAny()) { for (const A of _gll.actors.values()) if (!A.me) _vsbSend('got', { i: 'w' + A.w, tt }); q.next = now + (q.left-- > 0 ? SHOP_BOTH.again : SHOP_BOTH.later) - 20; } const w = Math.max(200, q.next - now); next = next ? Math.min(next, w) : w; }
  if (_vsb.in.size) _vsb.inT = setTimeout(_vsbAsk, _vsbAny() ? next || SHOP_BOTH.again : SHOP_BOTH.later);
}
function _vsbMine(A, tt, yes) {
  const g = _gdG(), lk = 'vg.i.' + tt, e = g.led[lk]; _vsb.in.delete(tt); if (!e || !e.w) return; if (!yes) { _vsbKept(g, lk); _gdSave(); return; }
  const item = e.t, n = e.q, id = item.split(':')[1]; g.led[lk] = { d: _gdToday(), k: 'gl', i: { [item]: n }, n: 0 }; if (item.startsWith('decor:') && !g.disc[id]) g.disc[id] = _gdToday(); _gdSave(); _vsbFresh(); _vsbArrive(A, item, n);
}
/** After the page was closed: what was still open stays with me, and what was coming is asked for when we meet. (Younger than a try lasts: perhaps my other page is giving it this moment.) */
function _vsbHome() {
  let g = null; try { g = _gdG(); } catch (e) { return; } let any = 0, again = 0; for (const k in g.led) { const e = g.led[k]; if (!e || !e.w || !k.startsWith('vg.')) continue; const tt = Number(k.slice(5)); if (k.startsWith('vg.i.')) { if (!_vsb.in.has(tt)) _vsb.in.set(tt, { left: 2, next: 0 }); continue; } if (_vsb.out.has(tt)) continue; if (_gdNow() - (e.at || 0) < SHOP_BOTH.open) { again = 1; continue; } _vsbKept(g, k); any = 1; }
  if (any) { _gdSave(); _vsbFresh(); } if (again) setTimeout(_vsbHome, SHOP_BOTH.open); if (_vsb.in.size && !_vsb.inT) _vsbAsk();
}
function _vsbFresh() { const S = _vs.on; if (!S) return; S.m = gardenModel(); _vsBag(); _vsTags(S); if (S.look) { S.look = { side: S.look.side, key: S.look.key }; _vsCard(S); } }
function _vsbWords(item) { if (!item.startsWith('wear:')) return gardenB2Name(item); const W = shopWear(item.slice(5)); return W ? W.name : 'Something to wear'; }
function _vsbArrive(A, item, n) {
  const S = _vs.on, name = _vsbWords(item), t = `${_vsbName(A)} gives you ${n > 1 ? n + ' × ' : ''}${name.toLowerCase()}.`; gardenSfx('vfcoins', { n: 2 }); if (!S) { gardenToast(t, { icon: 'gift' }); return; }
  const at = S.mate && !S.mate.hidden ? S.mate.getBoundingClientRect() : S.stand.getBoundingClientRect(), b = S.tiles.bag.get(item), to = b && b.isConnected ? b.getBoundingClientRect() : S.mine.getBoundingClientRect(), pic = facePic(shopPic(item), _shpSvg(item)); setTimeout(() => { if (S.el.isConnected) faceFly(pic, at, to, { end: .9, ms: 620 }); }, 240); _vsbSay(t);
}
/** A word of its own over the plate; the keeper's stays theirs. */
function _vsbSay(t) { const S = _vs.on; if (!S) { gardenToast(t, { icon: 'gift' }); return; } const e = _vsbLine(S); S.mateSay = { t, to: _vsbNow() + 4200 }; clearTimeout(S.mateT); S.mateT = setTimeout(() => { S.mateSay = null; if (_vs.on === S) _vsbShow(S, true); }, 4300); void e; _vsbShow(S, true); }
function _vsbLine(S) { if (!S.mate) { S.mate = faceEl('div', 'vs-mate vf-enamel'); S.mate.hidden = true; S.mate.setAttribute('aria-live', 'polite'); S.mid.insertBefore(S.mate, S.card); } return S.mate; }
const _vsbFace = (A, px) => { const e = faceEl('i', 'vs-face'); try { e.innerHTML = A.a ? profileAvatarSvg(profileAvatarNormalize(A.a), { size: px, uid: 'vsb' + A.w + px, crop: 'head' }) : ''; } catch (x) { /* a plain disc */ } return e; };
/** Their face on what they look at, and the line: who is here, and what they have in mind. */
function _vsbShow(S, hard) {
  const M = S.shop.bag ? [] : shopMates(S), sig = M.map(q => q.w + q.key + q.bag).join('|') + (S.mateSay ? S.mateSay.t : ''); if (sig === S.mateSig && !hard) { _vsbMarks(S, M); return; } const came = M.map(q => q.w).join() !== (S.mateWho || ''); S.mateSig = sig; S.mateWho = M.map(q => q.w).join(); _vsbMarks(S, M);
  const q = M[0], el = _vsbLine(S); S.at = null; if (!q && !S.mateSay) { el.hidden = true; if (came) _vsCard(S); return; } el.hidden = false; el.textContent = ''; if (q) el.appendChild(_vsbFace(q.A, 44));
  if (S.mateSay) el.appendChild(faceEl('span', '', S.mateSay.t)); else { const w = q.bag ? null : shopWare(q.key, S.m), name = w ? w.name : _vsbWords(q.key); el.append(faceEl('span', '', `${_vsbName(q.A)} ${q.bag ? 'has' : 'looks at'} ${name.toLowerCase()}`)); const pic = w ? w.pic : shopPic(q.key); el.appendChild(facePic(pic, w ? w.svg : _shpSvg(q.key))); } if (came) _vsCard(S);
}
function _vsbMarks(S, M) { const on = new Map(); for (const q of M) if (!q.bag) { const b = S.tiles.shelf.get(q.key); if (b) on.set(b, q); } for (const b of S.tiles.shelf.values()) if (b._mate && !on.has(b)) { b._mate.remove(); b._mate = null; } for (const [b, q] of on) if (!b._mate) { b._mate = _vsbFace(q.A, 30); b.appendChild(b._mate); } }
/** The second button of the plate, with a friend at the counter: give them one of mine, or pay for what is on the shelf. */
function shopMateButton(S) {
  const q = S.shop.bag ? S.shop.solo && bagMates()[0] : shopMates(S)[0], L = S.look; if (!q || !L) return null; const who = _vsbName(q.A);
  if (L.side === 'bag') return shopCanGive(L.key) ? faceButton(`Give ${who} one`, { plain: true, key: 'G', run: () => _vsbHand(S, q.A, L.key, L.key) }) : null;
  const w = L.w, item = w && w.price > 0 && !w.why && S.m.wallet.coins >= w.price ? w.key : ''; return item && SHOP_GIFT_RE.test(item) ? faceButton(`For ${who}`, { plain: true, key: 'G', run: () => _vsbHand(S, q.A, item, '') }) : null;
}
function _vsbHand(S, A, item, mine) {
  const b = S.tiles[mine ? 'bag' : 'shelf'].get(item), r0 = (b && b.isConnected ? b : S.stand).getBoundingClientRect();
  if (!mine) { const w = shopWare(item, S.m), W = w && w.wear ? shopWear(item.slice(5)) : null, r = !w ? null : W ? shopWearBuy(W.part, W.opt) : w.run(1); if (!r || r.ok === false) { _vsSay(S, r && r.msg || 'Not today.'); _vsNo(S, b); return; } gardenSfx('vfcoins', { n: 3 }); }
  const r = shopGiveTo(A, item, 1); if (r.ok === false) { _vsNo(S, b); return; } S.undo.length = 0; const to = S.shop.bag && _bagMateRect(A) || (S.mate && !S.mate.hidden ? S.mate : S.stand).getBoundingClientRect(); faceFly(facePic(shopPic(item), _shpSvg(item)), r0, to, { end: .5, ms: 560 }); _vsbFresh(); S.purse.set(S.m.wallet.coins); _vsbSay(`For ${_vsbName(A)}: ${_vsbWords(item).toLowerCase()}.`);
}
setTimeout(() => { const go = () => { if (typeof gardenReady === 'function' && gardenReady()) _vsbHome(); else setTimeout(go, 4000); }; go(); }, 6000);
