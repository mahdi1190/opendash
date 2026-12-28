/* ============================================================
   THE STALL AND THE BASKET, WITH FRIENDS (team GROW, Fleetwater 4.0). Whoever is in a garden runs its farm stall as if it were theirs, and
   baskets go from hand to hand. The garden's own page keeps everything; a friend's page asks and is told (messages: 94-garden-grow-0goods.js).
   WHOSE IS IT: every thing on a tray or in a basket remembers who brought it. What you brought pays you, what is theirs pays them; goods taken
   in go home to whoever they belong to. What is owed to a friend who is not here waits, and reaches them the next time you are in one garden.
     gcoDo(verb, ask, debit)     the one way to do anything (own garden: at once; a friend's: asked). Verbs: GCO_DO
     gcoStallRow(x, y)           a stall as this page sees it on a visit   gcoBaskets()   [{ id, x, y, h: 'me' | '' | slot, t: [[item, n, mine]] }]
     gcoMine()                   the basket on your arm                    gcoRows(px, py)   what E can do with baskets
     gcoPicked(fid, items)       a harvest goes into the picker's basket (94-garden-1core.js _gdHarvestOne)
   A BASKET is a tool of the ring ('basket'): choose it and it is on your arm, pick into it, choose something else and it stands on the ground.
   SAVED, in the owner's garden.wd: 'fs.<stall>' .o { item: { friend: n } } .f { friend: coins }; 'bk.<id>' = { x, y (tenths), h: '' | '@' the
   owner | friend, t: [[item, n]], o }; 'gco.d.<id>' what a friend is still to get. Friend ids never leave this page.
   ============================================================ */
const GCOB = Object.freeze({ kinds: 8, full: 60, most: 24, reach: 1.7, hand: 2.5 });
const _gco = { W: new Map(), on: false, hiFor: '', hiAt: 0, tries: 0, sent: new Map(), fl: 0, wait: new Map(), did: new Set(), seq: 0, asked: 0, mine: '', tick: 0, told: new Map() };
const _gcoRole = () => _usRole(), _gcoId = (p) => p + Date.now().toString(36) + (++_gco.seq % 1296).toString(36) + Math.random().toString(36).slice(2, 5);   // clock-ok random-ok: a name for one ask, never read as a time
const _gcoN = (t) => (t || []).reduce((a, q) => a + q[1], 0);
function gcoWords(t, most) { const L = (t || []).filter(q => q[1] > 0), m = most || 3; return L.slice(0, m).map(q => gardenStallWords(q[0], q[1])).join(', ') + (L.length > m ? ' and more' : ''); }
function _gcoFriend() { try { return typeof _gdvFirst === 'function' ? _gdvFirst() : 'your friend'; } catch (e) { return 'your friend'; } }

/* ---------- things with owners: r.t [[item, n]] and r.o { item: { friend: n } }; what no friend claims is the garden owner's ---------- */
function _gcoAdd(r, item, n, fid) { const had = r.t.find(q => q[0] === item); r.t = had ? r.t.map(q => q === had ? [item, q[1] + n] : q) : r.t.concat([[item, n]]); if (fid) { const o = Object.assign({}, r.o), w = Object.assign({}, o[item]); w[fid] = (w[fid] || 0) + n; o[item] = w; r.o = o; } }
/** n of a thing out: from whoever has most of it there, one by one. -> { friend | '': n } */
function _gcoOut(r, item, n) {
  const had = r.t.find(q => q[0] === item); if (!had) return {}; n = Math.min(n, had[1]); const w = Object.assign({}, (r.o || {})[item]), out = {}; let own = had[1]; for (const f in w) own -= w[f]; own = Math.max(0, own);
  for (let i = 0; i < n; i++) { let best = '', b = own; for (const f in w) if (w[f] > b) { b = w[f]; best = f; } if (best) w[best]--; else own--; out[best] = (out[best] || 0) + 1; }
  r.t = r.t.map(q => q === had ? [item, q[1] - n] : q).filter(q => q[1] > 0); const o = Object.assign({}, r.o); for (const f in w) if (w[f] < 1) delete w[f]; if (Object.keys(w).length && r.t.some(q => q[0] === item)) o[item] = w; else delete o[item]; if (Object.keys(o).length) r.o = o; else delete r.o; return out;
}
/** Everything out, sorted by owner: { friend | '': [[item, n]] }. */
function _gcoAll(r) { const by = {}; for (const [item, n] of r.t.slice()) for (const [f, k] of Object.entries(_gcoOut(r, item, n))) (by[f] = by[f] || []).push([item, k]); return by; }
/** Goods and coins to their owners: yours into your store at once, a friend's on their way. */
function _gcoHome(by, y) { for (const f in by) if (f) _gcoDue(f, by[f], 0, y || 'back'); else _gsoLed('fs.g', { i: Object.fromEntries(by[f].map(q => [q[0], q[1]])), n: 1 }); }

/* ---------- what a friend is still to get ---------- */
function _gcoDue(fid, items, coins, y) { const g = _gdG(); for (let i = 0; i < Math.max(1, items.length); i += 10) { const id = _gcoId('d'); g.wd['gco.d.' + id] = { f: fid, i: items.slice(i, i + 10), c: i ? 0 : coins || 0, y, at: _gdNow() }; } _gcoDues(fid); }
function _gcoDues(fid) {
  const ops = []; for (const [k, v] of Object.entries(_gdG().wd)) if (v && k.startsWith('gco.d.') && v.f === fid) ops.push({ o: 'due', b: k.slice(6), t: JSON.stringify({ i: v.i || [], c: v.c || 0, y: v.y === 'sold' ? 'sold' : 'back' }) }); if (!ops.length) return;
  if (_gcoRole() === 'own') { if (_usGuests().some(q => q.f === fid)) _gcoSend((b) => _glhSend(fid, 'gr', b), ops); } else if (_gcoRole() === 'guest' && _glv.fid === fid) _gcoSend((b) => _glvSend('gr', b), ops);
}
function _gcoGot(c, send) {
  const g = _gdG(), key = 'gco.g.' + c.b, v = JSON.parse(c.t); if (!g.led[key]) { g.led[key] = { d: _gdToday(), k: 'fs', i: Object.fromEntries(v.i), c: v.c, x: v.c ? Math.min(20, 2 + Math.floor(v.c / 25)) : 0, n: 1 }; _gd.rev = (_gd.rev || 0) + 1; _gdSaveQuiet(); try { gardenTickSoon(); } catch (e) { /* later */ } if (v.c) { gardenSfx('stallcoins'); gardenToast(`${v.c} coin${v.c === 1 ? '' : 's'} from the stall, for what you brought.`, { icon: 'coins' }); } else if (v.i.length) gardenToast(`Back in your store: ${gcoWords(v.i)}.`, { icon: 'package' }); }
  _gcoSend(send, [{ o: 'got', b: c.b }]);
}

/* ---------- doing ---------- */
function gcoDo(verb, ask, debit) {
  const r = _gcoRole(); if (r === 'look') { gardenToast(`Come when ${_gcoFriend()} is in, and do it together.`, { icon: 'message-circle' }); return false; }
  if (r === 'own') { const why = _gcoApply(verb, ask || {}, ''); if (why) gardenToast(why, { icon: 'message-circle' }); return !why; }
  if (!_gco.on) { gardenToast(`${_gcoFriend()}’s Freeflo needs an update before you can do that together.`, { icon: 'message-circle' }); return false; }
  const op = gcoOpClean({ o: 'do', k: verb, b: _gcoId('g'), t: JSON.stringify(ask || {}) }, true); if (!op) return false;
  if (debit) { const g = _gdG(); g.led['gco.o.' + op.b] = { d: _gdToday(), k: 'fs', i: { [debit[0]]: -debit[1] }, n: 1 }; _gd.rev = (_gd.rev || 0) + 1; _gdSaveQuiet(); }
  _gco.wait.set(op.b, { verb, debit, at: performance.now() }); _gcoSend((b) => _glvSend('gr', b), [op]); return true;
}
/** An ask was answered (or never was): what you gave stands, or is yours again. */
function _gcoAnswer(b, why) {
  const w = _gco.wait.get(b); if (!w) return; _gco.wait.delete(b); const g = _gdG(), key = 'gco.o.' + b; if (g.led[key]) { delete g.led[key]; if (why === '') _gsoLed('fs.g', { i: { [w.debit[0]]: -w.debit[1] }, n: 1 }); _gd.rev = (_gd.rev || 0) + 1; _gdSaveQuiet(); }
  if (why) { gardenToast(why, { icon: 'undo-2' }); if (w.verb === 'btake') _gco.asked = performance.now() + 6000; }
}
const _gcoHand = (fid) => fid || '@', _gcoHeld = (h) => { for (const [k, v] of Object.entries(_gdG().wd)) if (v && k.startsWith('bk.') && v.h === h) return { id: k.slice(3), r: v }; return null; };
function _gcoPut(id, r) { const g = _gdG(); if (r) g.wd['bk.' + id] = r; else delete g.wd['bk.' + id]; }
const _gcoCopy = (r) => Object.assign({}, r, { t: r.t.map(q => q.slice()) });
/** Do it in this garden, for the owner ('') or a friend. -> '' or why not. */
function _gcoApply(verb, a, fid) {
  const N = fid ? _glhByName(fid) : '', me = _gcoHand(fid), say = (t, i) => { if (fid) gardenToast(t, { icon: i || 'package' }); }, done = () => { _gdSaveQuiet(); _gst.at = 0; gardenStalls(); _gcoSoon(); return ''; };
  if (a.s) {
    _gst.at = 0; const s = gardenStalls().find(q => q.home.x + ',' + q.home.y === a.s); if (!s || s.visit) return 'That stall is gone.';
    if (verb === 'talk') { const c = gardenStallCalls(s, _gdNow()).find(q => q.k === a.k && q.deal); if (!c) return ''; _gstTalked(s, c); return ''; }
    const r = _gstNew(s.uid);
    if (verb === 'price') { r.p = ((r.p == null ? 1 : r.p) + 1) % 3; say(`${N} changed your stall to ${['a friend’s price', 'a fair price', 'a cheeky price'][r.p]}.`, 'coins'); return done(); }
    if (verb === 'notes') { r.l = []; return done(); }
    if (verb === 'put') {
      if (!_gstBase(a.i)) return 'Nobody would buy that.'; const had = r.t.find(q => q[0] === a.i), room = GST.full - (had ? had[1] : 0); if (room < 1) return 'That tray is as full as it gets.'; if (!had && r.t.length >= GST.trays) return 'All six trays are in use.';
      const n = Math.min(a.n, room, fid ? 99 : gardenHas(a.i)); if (n < 1) return 'You have none left.'; if (fid) { _gcoAdd(r, a.i, n, fid); if (a.n > n) _gcoDue(fid, [[a.i, a.n - n]], 0, 'back'); } else { _gcoAdd(r, a.i, n, ''); _gsoLed('fs.g', { i: { [a.i]: -n }, n: 1 }); }
      r.a = _gdNow(); say(`${N} put ${gardenStallWords(a.i, n)} on your stall.`); return done();
    }
    if (verb === 'in') { if (!r.t.length) return ''; const by = _gcoAll(r); _gcoHome(by); say(by[''] ? `${N} took your stall in: ${gcoWords(by[''])}, back in your store.` : `${N} took their things off your stall.`); return done(); }
    if (verb === 'box') {
      const c = r.c || 0, F = r.f || {}; r.c = 0; delete r.f; if (c) _gsoLed('fs.c', { c, x: Math.min(20, 2 + Math.floor(c / 25)), n: 1 }); const L = []; for (const f in F) if (F[f] > 0) { _gcoDue(f, [], F[f], 'sold'); if (f !== fid) L.push(`${_glhByName(f)}’s ${F[f]} go to ${_glhByName(f)}.`); }
      const t = (c ? `${c} coin${c === 1 ? '' : 's'} from the box.` : 'Nothing of yours was sold yet.') + (L.length ? ' ' + L.join(' ') : ''); if (!fid) gardenToast(t, { icon: 'coins' }); else if (c) { say(`${N} emptied your stall’s box: ${c} coin${c === 1 ? '' : 's'} for you.`, 'coins'); gardenSfx('stallcoins'); } return done();
    }
  }
  /* baskets */
  if (verb === 'btake') { if (_gcoHeld(me)) return done(); if (Object.keys(_gdG().wd).filter(k => k.startsWith('bk.')).length >= GCOB.most) return 'Every basket is standing about somewhere. Empty one first.'; const p = _gcoWhere(fid) || [0, 0]; _gcoPut(_gcoId('b'), { x: p[0], y: p[1], h: me, t: [] }); return done(); }
  const r0 = _gdG().wd['bk.' + a.id]; if (!r0) return 'That basket is gone.'; const r = _gcoCopy(r0);
  if (verb === 'bdrop') { if (r.h !== me) return ''; if (r.t.length) { r.h = ''; _gcoPut(a.id, r); } else _gcoPut(a.id, null); return done(); }
  if (verb === 'bset') { if (r.h !== me) return ''; r.h = ''; r.x = a.x; r.y = a.y; _gcoPut(a.id, r.t.length ? r : null); return done(); }
  if (verb === 'bgrab') { if (r.h && r.h !== me) return 'Somebody has it already.'; const o = _gcoHeld(me); if (o && o.id !== a.id) { if (o.r.t.length) return 'You have a full basket on your arm. Set it down first.'; _gcoPut(o.id, null); } r.h = me; _gcoPut(a.id, r); return done(); }
  if (verb === 'bgive') {
    if (r.h !== me) return 'You are not holding it.'; const G = a.w === 0 ? null : _usGuests().find(q => q.w === a.w); if (a.w !== 0 && !G) return 'They have just left.'; const to = _gcoHand(G ? G.f : ''), o = _gcoHeld(to), who = G ? _glhByName(G.f) : ''; if (to === me) return ''; if (o) { if (o.r.t.length) return `${who || 'Your friend'} has a full basket already.`; _gcoPut(o.id, null); }
    r.h = to; _gcoPut(a.id, r); const t = `hands you a basket: ${gcoWords(r.t)}.`; if (G) _gcoSend((b) => _glhSend(G.f, 'gr', b), [{ o: 'said', t, n: fid ? (_usGuests().find(q => q.f === fid) || { w: 0 }).w : 0 }]); else gardenToast(`${N} ${t}`, { icon: 'shopping-basket' }); return done();
  }
  if (verb === 'bput') { const room = GCOB.full - _gcoN(r.t), had = r.t.some(q => q[0] === a.i); if (room < 1 || !had && r.t.length >= GCOB.kinds) return 'The basket is full.'; const n = Math.min(a.n, room, fid ? 99 : gardenHas(a.i)); if (n < 1) return 'You have none left.'; _gcoAdd(r, a.i, n, fid); if (!fid) _gsoLed('fs.g', { i: { [a.i]: -n }, n: 1 }); else if (a.n > n) _gcoDue(fid, [[a.i, a.n - n]], 0, 'back'); _gcoPut(a.id, r); return done(); }
  if (verb === 'bhome') { const by = _gcoAll(r); _gcoHome(by); _gcoPut(a.id, r.h ? r : null); if (by['']) (fid ? say : (t) => gardenToast(t, { icon: 'package' }))(fid ? `${N} emptied a basket into your store: ${gcoWords(by[''])}.` : `In your store: ${gcoWords(by[''])}.`); return done(); }
  if (verb === 'btip') {
    const s = gardenStalls().find(q => q.home.x + ',' + q.home.y === a.s); if (!s) return 'That stall is gone.'; const q = _gstNew(s.uid), was = _gcoN(r.t); let left = 0;
    for (const [item, n] of r.t.slice()) { const had = q.t.find(z => z[0] === item); if (!_gstBase(item) || !had && q.t.length >= GST.trays) { left += n; continue; } const k = Math.min(n, GST.full - (had ? had[1] : 0)); if (k < n) left += n - k; if (k < 1) continue; for (const [f, m] of Object.entries(_gcoOut(r, item, k))) _gcoAdd(q, item, m, f); }
    if (_gcoN(r.t) === was) return 'No room on the trays.'; q.a = _gdNow(); _gcoPut(a.id, r); const t = left ? 'What did not fit is still in the basket.' : ''; if (t && !fid) gardenToast(t, { icon: 'shopping-basket' }); say(`${N} tipped a basket out on your stall.`, 'shopping-basket'); return done();
  }
  return 'That did not work.';
}
/** Where somebody stands, tenths of a cell. */
function _gcoWhere(fid) { let x = _gw.px, y = _gw.py; if (fid) for (const A of _gll.actors.values()) if (A.f === fid && Number.isFinite(A.x)) { x = A.x; y = A.y; } if (!(x < GARDEN_ROOM_X)) return null; return [Math.max(0, Math.round(x * 10)), Math.max(0, Math.round(y * 10))]; }

/** A harvest: what the picker's basket takes goes out of `items`. -> rows for the Undo mark. */
function gcoPicked(fid, items) {
  const h = _gcoHeld(_gcoHand(fid)); if (!h) return []; const r = _gcoCopy(h.r), mark = _gdMark([['wd', 'bk.' + h.id]]); let got = 0, full = 0;
  for (const k of Object.keys(items)) { if (!k.startsWith('crop:')) continue; const room = GCOB.full - _gcoN(r.t), n = !r.t.some(q => q[0] === k) && r.t.length >= GCOB.kinds ? 0 : Math.min(items[k], room); if (n < items[k]) full = 1; if (n < 1) continue; _gcoAdd(r, k, n, ''); got += n; if (items[k] - n > 0) items[k] -= n; else delete items[k]; }
  if (full && !fid) { const now = performance.now(); if (now - (_gco.told.get('full') || -1e9) > 20000) { _gco.told.set('full', now); gardenToast('The basket is full. The rest goes into your store.', { icon: 'shopping-basket' }); } } if (!got) return []; _gcoPut(h.id, r); _gcoSoon(); return mark;
}

/* ---------- what this page sees ---------- */
function gcoStallRow(x, y) { return _gco.on ? _gco.W.get('s.' + x + ',' + y) || { t: [], p: 1, c: 0, m: 0, l: [], e: 0 } : null; }
function gcoBaskets() {
  const r = _gcoRole(), out = []; if (r === 'own') { const G = _usGuests(); for (const [k, v] of Object.entries(_gdG().wd)) if (v && v.t && k.startsWith('bk.')) { const w = v.h && v.h !== '@' ? (G.find(q => q.f === v.h) || {}).w : 0; out.push({ id: k.slice(3), x: v.x / 10, y: v.y / 10, h: v.h === '@' ? 'me' : v.h && w ? w : '', t: v.t }); } return out; }
  if (r === 'guest') for (const [k, v] of _gco.W) if (k[0] === 'b') out.push({ id: k.slice(2), x: v.x / 10, y: v.y / 10, h: v.h < 0 ? '' : v.h === _glv.w ? 'me' : v.h, t: v.t }); return out;
}
function gcoMine() { return gcoBaskets().find(b => b.h === 'me') || null; }

/* ---------- between the pages ---------- */
function _gcoSend(send, ops) { let i = 0; const go = () => { if (i >= ops.length) return; const part = []; let n = 0; while (i < ops.length && part.length < GCO_OPS_MAX) { const l = JSON.stringify(ops[i]).length + 2; if (part.length && n + l > 3200) break; n += l; part.push(ops[i++]); } try { const r = send({ ops: part }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* gone home */ } if (i < ops.length) setTimeout(go, 220); }; go(); }
/** Every row, as friend f may read it. */
function _gcoRowsFor(f) {
  const R = new Map(), G = _usGuests(), own = (o, item, n) => Math.min(n, (o && o[item] && o[item][f]) || 0);
  for (const s of gardenStalls()) { if (s.visit) continue; const r = s.rec || {}, F = r.f || {}, m = Math.min(99999, F[f] || 0); let c = r.c || 0; for (const k in F) c += F[k]; R.set('s.' + s.home.x + ',' + s.home.y, { t: (r.t || []).slice(0, 6).map(q => [q[0], q[1], own(r.o, q[0], q[1])]), p: r.p == null ? 1 : r.p, c: Math.min(199999, c), m, l: (r.l || []).slice(-6), e: typeof gardenSetOn === 'function' && gardenSetOn('fishday') ? 1 : 0 }); }
  for (const [k, v] of Object.entries(_gdG().wd)) if (v && v.t && k.startsWith('bk.')) { const w = v.h === '@' ? 0 : v.h ? (G.find(q => q.f === v.h) || { w: -1 }).w : -1; R.set('b.' + k.slice(3), { t: v.t.slice(0, 8).map(q => [q[0], q[1], own(v.o, q[0], q[1])]), x: v.h ? 0 : v.x, y: v.h ? 0 : v.y, h: w }); }
  return R;
}
function _gcoSoon() { if (!_gco.fl) _gco.fl = setTimeout(_gcoSync, 90); }
/** Tell every friend here what changed since they were last told. */
function _gcoSync() {
  clearTimeout(_gco.fl); _gco.fl = 0; if (_gcoRole() !== 'own' || typeof _glhSend !== 'function') return; for (const g of _usGuests()) { const S = _gco.sent.get(g.f); if (!S) continue; const R = _gcoRowsFor(g.f), ops = []; for (const [k, v] of R) { const t = JSON.stringify(v); if (S.get(k) !== t && gcoRowClean(k, v)) { S.set(k, t); ops.push({ o: 'row', k, t }); } } for (const k of [...S.keys()]) if (!R.has(k)) { S.delete(k); ops.push({ o: 'del', k }); } if (ops.length) _gcoSend((b) => _glhSend(g.f, 'gr', b), ops); }
}
function _gcoTellAll(ops) { if (_gcoRole() !== 'own' || typeof _glhSend !== 'function') return; for (const g of _usGuests()) if (_gco.sent.has(g.f)) _gcoSend((b) => _glhSend(g.f, 'gr', b), ops); }
/** (the garden's page) what a caller makes of the stall: everybody hears the same. */
function gcoDeal(s, k, d) { if (!_gco.sent.size) return; const v = { verdict: d.verdict, say: d.say, won: !!d.won }; if (d.item) Object.assign(v, { item: d.item, n: d.n || 1, price: d.price || 0 }); _gcoTellAll([{ o: 'deal', k: 's.' + s.home.x + ',' + s.home.y, n: k, t: JSON.stringify(v) }]); }
function gcoTalked(s, k) { if (_gco.sent.size) _gcoTellAll([{ o: 'talked', k: 's.' + s.home.x + ',' + s.home.y, n: k }]); }
function _gcoHostIn(ev) {
  for (const q of Array.isArray(ev.ops) ? ev.ops.slice(0, GCO_OPS_MAX) : []) {
    const c = gcoOpClean(q, true), send = (b) => _glhSend(ev.f, 'gr', b); if (!c) continue; if (c.o === 'hi') { const S = new Map(), ops = [{ o: 'fresh' }]; _gst.at = 0; for (const [k, v] of _gcoRowsFor(ev.f)) if (gcoRowClean(k, v)) { const t = JSON.stringify(v); S.set(k, t); ops.push({ o: 'row', k, t }); } ops.push({ o: 'ready' }); _gco.sent.set(ev.f, S); _gcoSend(send, ops); setTimeout(() => _gcoDues(ev.f), 900); continue; }
    if (c.o === 'got') { const k = 'gco.d.' + c.b, v = _gdG().wd[k]; if (v && v.f === ev.f) { delete _gdG().wd[k]; _gdSaveQuiet(); } continue; } if (c.o === 'due') { _gcoGot(c, send); continue; }
    if (_gco.did.has(c.b)) { _gcoSend(send, [{ o: 'ok', b: c.b }]); continue; } let why = ''; try { why = _gcoApply(c.k, JSON.parse(c.t), ev.f); } catch (e) { why = 'That did not work.'; console.error('[garden goods]', e); } if (!why) { _gco.did.add(c.b); if (_gco.did.size > 400) _gco.did.delete(_gco.did.values().next().value); _gcoSync(); } _gcoSend(send, [why ? { o: 'no', b: c.b, t: why.slice(0, 160) } : { o: 'ok', b: c.b }]);
  }
}
function _gcoGuestIn(ev) {
  if (_gcoRole() !== 'guest') return; const send = (b) => _glvSend('gr', b);
  for (const q of Array.isArray(ev.ops) ? ev.ops.slice(0, GCO_OPS_MAX) : []) {
    const c = gcoOpClean(q, false); if (!c) continue; if (c.o === 'fresh') { if (_gco.W.size) _gco.W2 = new Map(); /* (told again: the old stands till the new is whole, or the towns were gone for a moment) */ } else if (c.o === 'row') { (_gco.W2 || _gco.W).set(c.k, JSON.parse(c.t)); if (!_gco.W2) _gst.at = 0; } else if (c.o === 'del') { (_gco.W2 || _gco.W).delete(c.k); _gst.at = 0; } else if (c.o === 'ready') { if (_gco.W2) { _gco.W = _gco.W2; _gco.W2 = null; } _gco.on = true; _gst.at = 0; _gcoDues(_glv.fid); }
    else if (c.o === 'ok' || c.o === 'no') _gcoAnswer(c.b, c.o === 'no' ? c.t || 'That did not work.' : ''); else if (c.o === 'said') { const A = c.n ? _gll.actors.get(c.n) : null; gardenToast(`${A && A.n ? String(A.n).split(/\s+/)[0] : _gcoFriend()} ${c.t}`, { icon: 'shopping-basket' }); } else if (c.o === 'due') _gcoGot(c, send); else if (c.o === 'got') { const k = 'gco.d.' + c.b, v = _gdG().wd[k]; if (v && v.f === _glv.fid) { delete _gdG().wd[k]; _gdSaveQuiet(); } }
    else if (c.o === 'deal' || c.o === 'talked') { const s = gardenStalls().find(z => 's.' + z.home.x + ',' + z.home.y === c.k), key = s && s.sid + '|' + c.n; if (!s) continue; const old = _gst.deal.get(key); if (c.o === 'deal') { const d = JSON.parse(c.t); if (old) Object.assign(d, { told: old.told, paid: old.paid, talked: old.talked, end: old.end, after: old.after }); d.t = _gdNow(); _gst.deal.set(key, d); } else if (old) { const w = gardenStallCalls(s, _gdNow()).find(z => z.k === c.n); if (w) _gstTalked(s, w); } }
  }
  _gcoHands();
}

/* ---------- the basket on your arm: the ring's tool and the garden's record say the same ---------- */
function _gcoHands() {
  if (typeof gardenB2RingTool !== 'function' || typeof _gw === 'undefined' || !_gw.on || !(_gw.px < GARDEN_ROOM_X)) return; const role = _gcoRole(), now = performance.now(), B = role === 'look' ? null : gcoMine(), t = gardenB2RingTool();
  if (B && B.id !== _gco.mine) { _gco.mine = B.id; _gco.asked = now; if (t !== 'basket') gardenB2PickTool('basket'); return; } if (!B) _gco.mine = '';   // (handed to you, or picked up)
  if (now < _gco.asked + (role === 'guest' ? 1500 : 250)) return; if (t === 'basket' && !B && (role === 'own' || role === 'guest' && _gco.on)) { _gco.asked = now; const q = gcoBaskets().filter(b => b.h === '').map(b => [Math.hypot(b.x - _gw.px, (b.y - _gw.py) * .8), b]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < GCOB.reach) { gardenGrowDo('basketup', 700, { x: q[1].x, y: q[1].y }); gcoDo('bgrab', { id: q[1].id }); } else gcoDo('btake', {}); } else if (t !== 'basket' && B) { _gco.asked = now; if (B.t.length) gcoSet(B); else gcoDo('bdrop', { id: B.id }); }
}
/** A step in front of you, or where you stand if that is no ground. */
function _gcoFeet() { const [c, s] = _gfmFacing(); for (const d of [.75, .45, 0]) { const x = _gw.px + c * d, y = _gw.py + s * d; if (!d || gardenWalkable(Math.floor(x), Math.floor(y))) return [Math.round(x * 10), Math.round(y * 10)]; } return [0, 0]; }
function gcoSet(B) { const [x, y] = _gcoFeet(); _gco.asked = performance.now(); if (gardenB2RingTool() === 'basket') gardenB2PickTool('hands'); gardenGrowDo('basketdown', 700, { x: x / 10, y: y / 10 }); gardenSfx('crate'); return gcoDo('bset', { id: B.id, x, y }); }
function _gcoFill(B) { return _gstChoose({ x: B.x, y: B.y }, 'What shall go in?', 'Five at a time. It stays yours, whoever carries it.', (it) => gardenStallName(it), (it) => { const n = Math.min(5, gardenHas(it)); return n > 0 && gcoDo('bput', { id: B.id, i: it, n }, [it, n]) ? n : 0; }); }
/** What E can do with baskets. */
function gcoRows(px, py) {
  if (typeof _gw === 'undefined' || !_gw.on || _gw.px >= GARDEN_ROOM_X || typeof gardenLayer === 'function' && gardenLayer()) return []; const role = _gcoRole(); if (role === 'look' || role === 'guest' && !_gco.on) return []; const L = gcoBaskets(), B = L.find(b => b.h === 'me'), out = [], row = (key, words, x, y, pri, run, o) => out.push(Object.assign({ key: 'gco:' + key, act: 'basket', words, icon: 'shopping-basket', src: 'gco:' + key, x, y, promptY: y - 1.7, pri, run }, o || {}));
  if (B && B.t.length) {
    for (const A of _gll.actors.values()) { if (A.me || A.away || A.rm || !Number.isFinite(A.x)) continue; if (Math.hypot(A.x - px, (A.y - py) * .8) < GCOB.hand) row('give' + A.w, `Hand ${String(A.n || 'your friend').split(/\s+/)[0]} the basket`, A.x, A.y, 2.4, () => { _gco.asked = performance.now() + 1500; gardenGrowDo('baskethand', 900, { x: A.x, y: A.y }); const ok = gcoDo('bgive', { id: B.id, w: A.w | 0 }); if (ok) gardenB2PickTool('hands'); return true; }, { promptY: A.y - 2.3 }); }
    for (const s of gardenStalls()) { if (_gstFar(s, px, py) > 1.25 || s.visit && !s.co) continue; row('tip', 'Tip the basket out on the stall', Math.max(s.x - .8, Math.min(s.x + .8, px)), s.y, 3.6, () => { gardenGrowDo('baskettip', 900, { x: s.x, y: s.y, id: B.t[0][0] }); gardenSfx('crate'); return gcoDo('btip', { id: B.id, s: s.home.x + ',' + s.home.y }); }, { promptY: s.y - 2 }); }
    const [c, z] = _gfmFacing(); row('set', 'Set the basket down', px + c * .7, py + z * .7, -.5, () => gcoSet(B)); row('home', 'Empty it into the store', px + c * .7, py + z * .7, -.9, () => { gardenSfx('crate'); return gcoDo('bhome', { id: B.id }); });
  }
  for (const b of L) { if (b.h || Math.hypot(b.x - px, (b.y - py) * .8) > GCOB.reach) continue; const at = { promptY: b.y - 1.2 }; row('grab' + b.id, `Pick up the basket: ${gcoWords(b.t)}`, b.x, b.y, .9, () => { _gco.asked = performance.now(); gardenGrowDo('basketup', 700, { x: b.x, y: b.y }); return gcoDo('bgrab', { id: b.id }); }, at); row('fill' + b.id, 'Put something in', b.x, b.y, .5, () => _gcoFill(b), at); row('empty' + b.id, 'Empty it into the store', b.x, b.y, .3, () => { gardenSfx('crate'); return gcoDo('bhome', { id: b.id }); }, at); }
  return out;
}

/* ---------- now and then ---------- */
function _gcoTick() {
  const r = _gcoRole(), key = r === 'guest' ? String(_glv.fid || 'x') + '|' + (_glv.gen || 0) : r, now = performance.now(); if (key !== _gco.hiFor) { const same = r === 'guest' && String(_gco.hiFor).startsWith(_glv.fid + '|'); /* (back in the same garden: what is built stands till it is told again) */ _gco.hiFor = key; if (!same) _gco.W = new Map(); _gco.W2 = null; _gco.on = false; _gco.hiAt = 0; _gco.tries = 0; _gco.mine = ''; _gst.at = 0; if (r !== 'guest') for (const b of [..._gco.wait.keys()]) _gcoAnswer(b, null); }
  for (const [b, w] of _gco.wait) if (now - w.at > 40000) _gcoAnswer(b, null);   // (nobody ever answered: what you gave is yours again)
  if (r === 'guest' && !_gco.on && _gco.tries < 5 && now - _gco.hiAt > 6000) { _gco.hiAt = now; _gco.tries++; _gcoSend((b) => _glvSend('gr', b), [{ o: 'hi' }]); }
  if (r === 'own') { const G = _usGuests(); for (const f of [..._gco.sent.keys()]) if (!G.some(q => q.f === f)) _gco.sent.delete(f); for (const v of Object.values(_gdG().wd)) if (v && v.h && v.t && v.x != null) { const here = v.h === '@' || G.some(q => q.f === v.h), p = here && _gcoWhere(v.h === '@' ? '' : v.h); if (p) [v.x, v.y] = p; if (!here) { v.h = ''; _gdSaveQuiet(); } }   // (whoever carried it has gone home: it stands where they stood)
    if (G.length) { gardenStallFrame(); _gcoSync(); } }
  _gcoHands();
}
{
  let on = false; const start = () => {
    if (on || typeof _glhEvent !== 'function') return; on = true;
    /* eslint-disable no-func-assign */
    { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'gr') { _gcoHostIn(ev); return; } return f.apply(this, arguments); }; }
    if (typeof _glvEvent === 'function') { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'gr') { _gcoGuestIn(ev); return; } return f.apply(this, arguments); }; }
    /* eslint-enable no-func-assign */
    setInterval(() => { if (typeof _gw !== 'undefined' && _gw.on) { try { _gcoTick(); } catch (e) { if (!_gco.err) { _gco.err = 1; console.error('[garden goods]', e); } } } }, 1000);
    document.addEventListener('opendash:garden', (ev) => { if (ev.detail && ev.detail.kind === 'tool') setTimeout(() => { try { _gco.asked = Math.min(_gco.asked, performance.now()); _gcoHands(); } catch (e) { /* the next tick */ } }, 30); });
  }; if (typeof document !== 'undefined') setTimeout(start, 0);
}
