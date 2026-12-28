/* ============================================================
   LAND, BUILDING AND TOWNS OF YOUR OWN, 1: STATE. One flat map of rows (94-garden-found-0rules.js) in garden.wd under 'fo.<map version>.'; saved, synced between
   your devices key by key, and shared with whoever is in the garden: the host's page keeps the rows, a visitor's page asks, shows its own change at once and is put right if it was wrong.
     foGet(k) foKeys('t.') foRows()           reading, the same at home and on a visit
     foEdit([[key, row | null], ...], {label, cost, quiet, noUndo}) -> {ok, msg}      the ONE way to change anything; undo and redo come by themselves
     o.stock = {item: n}: what comes out of your bag (n under 0) or goes into it with the change, undone and done again with it
     foUndo() foRedo() foOn(fn(keys)) foUid(p)      foDo(verb, {...})  an ask only the host can answer (FO_DO)
     foCost(full price) -> what it costs today          foCan(rows) -> '' | why not   (the world's own rules: 94-garden-found-2ground.js)
   Friends are trusted: anybody here may build, move and take away anything. Nothing here reads tasks, calendar, mail, money or anybody's real name.
   ============================================================ */
const _fo = { R: null, W: null, keys: new Map(), on: new Set(), ch: new Set(), chT: 0, out: new Map(), outT: 0, un: [], re: [], seq: 0, wait: new Map(), at: 0, moved: false, sess: Math.random().toString(36).slice(2, 7), hiFor: '', verbs: {} };   // random-ok: which open page bought it, so two devices never write one ledger line
const _foPre = () => 'fo.' + GARDEN_WORLD.v + '.', _foRole = () => _usRole(), _foAlpha = () => (typeof ALPHA_ALL === 'undefined' ? true : !!ALPHA_ALL);
/** What a thing costs today. While everything is open from the start, a tenth of the full price. */
function foCost(n) { return n <= 0 || _gdG().inf === 1 ? 0 : _foAlpha() ? Math.max(1, Math.round(n / 10)) : Math.round(n); }
function foUid(p) { return p + Date.now().toString(36).slice(-6) + _fo.sess.slice(0, 2) + (++_fo.seq % 1296).toString(36); }   // clock-ok: a name, not a time
function foMe() { return _foRole() === 'own' ? 'host' : typeof civicMe === 'function' ? civicMe() : 'me'; }

/* ---------- reading ---------- */
function _foIndex() {   // your own rows, read again now and then: another device's work arrives through the save
  const G = _usG(), pre = _foPre(), R = new Map(); if (!_fo.moved) { _fo.moved = true; if (Object.keys(G).some(k => /^fo\.\d+\./.test(k) && +k.split('.')[1] < GARDEN_WORLD.v) && foMoveAll(G, GARDEN_WORLD.v)) _wdSave(); }
  for (const k in G) if (G[k] != null && k.startsWith(pre)) R.set(k.slice(pre.length), G[k]); else if (k.startsWith('fo.') && !k.startsWith(pre)) _fo.moved = false; return R;
}
/** The rows. Asked thousands of times in one stretch of work, so the answer is kept until that stretch ends. */
function foRows() { if (_fo.hot) return _fo.hot; const R = _foRowsNow(); _fo.hot = R; queueMicrotask(_foCool); return R; }
const _foCool = () => { _fo.hot = null; };
function _foRowsNow() {
  if (_foRole() !== 'own') return _fo.W || (_fo.W = new Map()); const now = performance.now(), G = _usG(); if (_fo.R && _fo.G === G && now - _fo.at < 3000) return _fo.R;
  const was = _fo.G === G ? _fo.R : null, R = _foIndex(); _fo.R = R; _fo.G = G; _fo.at = now; if (!was) { _foChanged('*'); return R; }
  const ks = []; for (const [k, v] of R) { const o = was.get(k); if (o !== v && (typeof v === 'string' || JSON.stringify(o) !== JSON.stringify(v))) ks.push(k); } for (const k of was.keys()) if (!R.has(k)) ks.push(k); if (ks.length) { _foChanged(ks); for (const k of ks) _foTell(k); } else _fo.R = was; return _fo.R;
}
function foGet(k) { return foRows().get(k); }
function foKeys(p) { const R = foRows(); if (_fo.kxR !== R || !_fo.kx) { _fo.kxR = R; _fo.kx = new Map(); } let L = _fo.kx.get(p); if (!L) { L = []; for (const k of R.keys()) if (k.startsWith(p)) L.push(k); _fo.kx.set(p, L); } return L.slice(); }
function foOn(fn) { _fo.on.add(fn); return () => _fo.on.delete(fn); }
function _foChanged(ks) { _fo.kx = null; if (ks === '*') _fo.ch.add('*'); else for (const k of ks) _fo.ch.add(k); if (_fo.chT) return; _fo.chT = setTimeout(_foSayChanged, 0); }
function _foSayChanged() { clearTimeout(_fo.chT); _fo.chT = 0; if (!_fo.ch.size) return; const S = new Set(_fo.ch); _fo.ch.clear(); for (const f of _fo.on) { try { f(S); } catch (e) { console.error('[found]', e); } } }

/* ---------- writing ---------- */
function _foRaw(k, v) {   // one row into whichever map is ours
  if (_foRole() === 'own') { const G = _usG(), key = _foPre() + k; foRows(); if (v == null) { delete G[key]; _fo.R.delete(k); } else { G[key] = v; _fo.R.set(k, v); } _fo.kx = null; } else { if (!_fo.W) _fo.W = new Map(); if (v == null) _fo.W.delete(k); else _fo.W.set(k, v); _fo.kx = null; }
  if ((k[0] === 'l' || k[0] === 'e') && typeof _fog !== 'undefined') _fog.land = _fog.est = null;   // (whose land it is: asked again at once)
}
function _foPutAll(list) { for (const [k, v] of list) _foRaw(k, v); _foChanged(list.map(q => q[0])); if (_foRole() === 'own') { _wdSave(); for (const [k] of list) _foTell(k); } }
function _foClean(list) { const out = []; for (const [k, v] of list) { if (v == null) { if (FO_KEY.test(k)) out.push([k, null]); continue; } const c = foRowClean(k, v); if (c == null) { console.warn('[found] not a row:', k, JSON.stringify(v)); return null; } out.push([k, c]); } return out; }
function foEdit(list, o) {
  o = o || {}; const r = _foRole(); if (r === 'look') return { ok: false, msg: 'You are only looking. Come back when your friend is in.' }; const L = _foClean(list); if (!L || !L.length) return { ok: false, msg: 'That did not work.' };
  const why = o.sure ? '' : foCan(L); if (why) return { ok: false, msg: why }; const cost = o.cost || 0; if (cost > 0 && gardenWallet().coins < cost) return { ok: false, msg: `You have ${gardenWallet().coins} coins, and this costs ${cost}.` };
  const back = L.map(([k]) => [k, foGet(k) === undefined ? null : foGet(k)]); if (cost || o.stock) _foPurse(-cost, o.stock); _foPutAll(L); const ask = { back, cost, stock: o.stock || null, step: null }; if (r === 'guest') _foAsk(L, ask);
  if (!o.noUndo) { const top = _fo.un[_fo.un.length - 1]; if (o.join && top && top.join === o.join) { for (let i = 0; i < L.length; i++) { const j = top.fwd.findIndex(q => q[0] === L[i][0]); if (j < 0) { top.fwd.push(L[i]); top.back.push(back[i]); } else top.fwd[j] = L[i]; } top.cost += cost; top.at = _gdNow(); } else { _fo.un.push({ back, fwd: L.slice(), cost, stock: o.stock || null, at: _gdNow(), label: o.label || 'that', join: o.join || '' }); if (_fo.un.length > 80) _fo.un.shift(); } _fo.re.length = 0; if (typeof _foNewStep === 'function') _foNewStep(); ask.step = _fo.un[_fo.un.length - 1]; } return { ok: true, msg: '' };
}
const _foSame = (a, b) => (a == null && b == null) || JSON.stringify(a) === JSON.stringify(b);
function _foStep(from, to, a, b, sign) {
  const E = from.pop(); if (!E) return { ok: false, msg: sign > 0 ? 'Nothing to undo.' : 'Nothing to do again.' }; const now = E[a].filter(([k], i) => _foSame(foGet(k), E[b][i][1])); if (!now.length) return { ok: false, msg: 'A friend has changed that since.' };
  const cost = -sign * E.cost; if (cost > 0 && gardenWallet().coins < cost) { from.push(E); return { ok: false, msg: 'Not enough coins to do it again.' }; } const L = _foClean(now); if (E.cost || E.stock) _foPurse(sign * E.cost, E.stock, -sign); const back = L.map(([k]) => [k, foGet(k) === undefined ? null : foGet(k)]); _foPutAll(L); if (_foRole() === 'guest') _foAsk(L, { back, cost: 0 }); to.push(E); return { ok: true, msg: (sign > 0 ? 'Undone: ' : 'Done again: ') + E.label + '.' };
}
function foUndo() { return _foStep(_fo.un, _fo.re, 'back', 'fwd', 1); }
function foRedo() { return _foStep(_fo.re, _fo.un, 'fwd', 'back', -1); }

/* ---------- your purse: one line a day and open page, so three thousand planks are not three thousand lines ---------- */
/* i: what leaves your bag (-1) or comes back into it (+1), {item: n}; k: -1 turns it about */
function _foPurse(c, i, k) { const G = _gdG(), d = _gdToday(), key = 'fo.' + d + '.' + _fo.sess, r = G.led[key]; if (!c && !i) return; const row = G.led[key] = { d, k: 'fo', c: (r ? r.c : 0) + (c || 0), n: (r ? r.n : 0) + 1 }; if (i || r && r.i) { row.i = Object.assign({}, r && r.i); for (const q in i || {}) { row.i[q] = (row.i[q] || 0) + i[q] * (k || 1); if (!row.i[q]) delete row.i[q]; } if (!Object.keys(row.i).length) delete row.i; } _gd.rev = (_gd.rev || 0) + 1; _wdSave(); try { gardenTickSoon(); } catch (e) { /* later */ } }

/* ---------- between two pages ---------- */
function _foSend(send, ops) {   // a few at a time: 4 messages a second at most
  let i = 0; const go = () => { if (i >= ops.length) return; const part = []; let n = 0; while (i < ops.length && part.length < FO_OPS_MAX) { const l = JSON.stringify(ops[i]).length + 2; if (part.length && n + l > 3300) break; n += l; part.push(ops[i++]); } try { const r = send({ ops: part }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* gone home */ } if (i < ops.length) setTimeout(go, 270); }; go();
}
/** Rows as few 'many' ops. */
function _foPack(L) { const out = []; let cur = [], n = 0; for (const q of L) { const l = JSON.stringify(q).length + 1; if (cur.length && (n + l > 2100 || cur.length >= 110)) { out.push({ o: 'many', t: JSON.stringify(cur) }); cur = []; n = 0; } cur.push(q); n += l; } if (cur.length) out.push({ o: 'many', t: JSON.stringify(cur) }); return out; }
function _foHosting() { return typeof _gll !== 'undefined' && _gll.role === 'host' && _gll.actors.size > 0; }
function _foTell(k) { if (!_foHosting()) return; _fo.out.set(k, 1); if (!_fo.outT) _fo.outT = setTimeout(_foFlush, Math.max(12, 280 - (performance.now() - (_fo.outAt || -999)))); }   // the first change goes at once, a run of them together
function _foFlush() { _fo.outT = 0; _fo.outAt = performance.now(); const L = [..._fo.out.keys()].map(k => { const v = foGet(k); return [k, v === undefined ? null : v]; }); _fo.out.clear(); if (typeof _glhSend !== 'function' || !L.length) return; const ops = _foPack(L); for (const g of _usGuests()) _foSend((b) => _glhSend(g.f, 'fo', b), ops); }
/** Everything, to somebody who has just come in: what is near them first. */
function _foTellAll(f) { const at = typeof _gw !== 'undefined' ? [_gw.px * 100, _gw.py * 100] : [0, 0], far = ([k, v]) => { const o = k[0] === 't' ? foThing(v) : k[0] === 'h' ? v : null; return o ? 10 + Math.hypot(o.x - at[0], o.y - at[1]) / 1e4 : 't'.includes(k[0]) ? 99 : 0; }; const L = [...foRows()].map(q => [far(q), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); _foSend((b) => _glhSend(f, 'fo', b), [{ o: 'fresh' }, ..._foPack(L), { o: 'ready', t: 'sum' }]); }
/** What there is, in a few letters: the same for both when both have the same. */
function _foSum() { let h = 0, n = 0; for (const [k, v] of foRows()) { const s = k + JSON.stringify(v); let a = 7; for (let i = 0; i < s.length; i++) a = Math.imul(a, 31) + s.charCodeAt(i) | 0; h = h + a | 0; n++; } return n + '.' + (h >>> 0).toString(36); }
function _foAsk(L, w) { if (typeof _glvSend !== 'function') return; const id = foUid('a'); _fo.wait.set(id, w); if (_fo.wait.size > 200) _fo.wait.delete(_fo.wait.keys().next().value); const ops = _foPack(L); ops.forEach(o => { o.b = id; }); _foSend((b) => _glvSend('fo', b), ops); }
function foDo(verb, o) { const op = foOpClean({ o: 'do', k: verb, t: JSON.stringify(o || {}) }, true); if (!op) { console.warn('[found] not an ask:', verb, o); return false; } const r = _foRole(); if (r === 'own') { _foVerb(op, 'host', ''); return true; } if (r === 'guest' && typeof _glvSend === 'function') { _foSend((b) => _glvSend('fo', b), [op]); return true; } return false; }
function _foVerb(op, tag, fid) { const f = _fo.verbs[op.k]; if (f) { try { f(JSON.parse(op.t || '{}'), tag, fid); } catch (e) { console.error('[found]', e); } } }
function foSay(fid, text, icon) { if (!text) return; if (fid) { try { const r = _glhSend(fid, 'fo', { ops: [{ o: 'said', t: foText(text, 200), k: icon || 'message-circle' }] }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* gone home */ } } else gardenToast(text, { icon: icon || 'message-circle', timeout: Math.max(4500, text.length * 70) }); }
function _foHostIn(ev) {
  const tag = usTag(ev.f); for (const q of Array.isArray(ev.ops) ? ev.ops.slice(0, FO_OPS_MAX) : []) {
    const c = foOpClean(q, true); if (!c) continue; if (c.o === 'hi') { if (!c.t || (!_fo.out.size && performance.now() - (_fo.outAt || 0) > 3000 && c.t !== _foSum())) _foTellAll(ev.f); continue; } if (c.o === 'do') { _foVerb(c, tag, ev.f); continue; }
    const L = c.o === 'many' ? JSON.parse(c.t) : [[c.k, c.o === 'del' ? null : JSON.parse(c.t)]], why = foCan(L); if (why) { const ops = [{ o: 'no', b: c.b || '', t: why }].map(x => { if (!x.b) delete x.b; return x; }).concat(_foPack(L.map(([k]) => [k, foGet(k) === undefined ? null : foGet(k)]))); _foSend((b) => _glhSend(ev.f, 'fo', b), ops); continue; }
    _foPutAll(L);
  }
}
function _foGuestIn(ev) {
  if (_foRole() !== 'guest') return; if (!_fo.W) _fo.W = new Map();
  for (const q of Array.isArray(ev.ops) ? ev.ops.slice(0, FO_OPS_MAX) : []) {
    const c = foOpClean(q, false); if (!c) continue; if (c.o === 'ready') { _fo.got = performance.now(); _fo.sums = c.t === 'sum'; continue; } _fo.inAt = performance.now(); if (c.o === 'fresh') { if (_fo.got) _fo.fix++; _fo.W = new Map(); _fo.un.length = _fo.re.length = 0; _foChanged('*'); } else if (c.o === 'row') { _foRaw(c.k, JSON.parse(c.t)); _foChanged([c.k]); } else if (c.o === 'del') { _foRaw(c.k, null); _foChanged([c.k]); }
    else if (c.o === 'many') { const L = JSON.parse(c.t); for (const [k, v] of L) _foRaw(k, v); _foChanged(L.map(x => x[0])); } else if (c.o === 'said') gardenToast(c.t, { icon: c.k || 'message-circle', timeout: 6000 });
    else if (c.o === 'no') { const w = _fo.wait.get(c.b); _fo.wait.delete(c.b); if (w && (w.cost || w.stock)) _foPurse(w.cost, w.stock, -1); gardenToast(c.t || 'That did not work.', { icon: 'undo-2' }); const i = w && w.step ? _fo.un.indexOf(w.step) : -1; if (i >= 0) _fo.un.splice(i, 1); }
  }
}
/** Now and then: have we just come to somebody's garden, or home again? */
function _foTick() {
  const r = _foRole(), f = r === 'guest' ? String(_glv.fid || 'x') + '|' + (_glv.gen || 0) : r; if (f !== _fo.hiFor) { _fo.hiFor = f; _fo.W = new Map(); _fo.R = null; _fo.un.length = _fo.re.length = 0; _foChanged('*'); if (r === 'guest') { _fo.hiAt = _fo.got = _fo.fix = 0; } }
  if (r === 'own') { foRows(); return; } if (r !== 'guest' || _glv.state !== 'live') return; const now = performance.now(), ask = (o) => { _fo.hiAt = now; _foSend((b) => _glvSend('fo', b), [o]); };
  if (!_fo.got) { if (!_fo.hiAt || now - Math.max(_fo.hiAt, _fo.inAt || 0) > 2500) ask({ o: 'hi' }); return; }   // asked again until all of it has come: a word said while the door is still opening may be lost
  if (_fo.sums && _fo.fix < 3 && now - _fo.hiAt > 20000 && now - (_fo.inAt || 0) > 5000) { if ((_fo.inAt || 0) < _fo.hiAt) _fo.fix = 0; ask({ o: 'hi', t: _foSum() }); }   // and now and then: is it still the same for both? (the host answers only if not)
}
{
  let on = false; const start = () => {
    if (on || typeof _glhEvent !== 'function') return; on = true;
    /* eslint-disable no-func-assign */
    { const f = _glhEvent; _glhEvent = function (ev) { if (ev && ev.k === 'fo') { _foHostIn(ev); return; } return f.apply(this, arguments); }; }
    if (typeof _glvEvent === 'function') { const f = _glvEvent; _glvEvent = function (ev) { if (ev && ev.k === 'fo') { _foGuestIn(ev); return; } return f.apply(this, arguments); }; }
    /* eslint-enable no-func-assign */
    setInterval(() => { if (typeof _gw !== 'undefined' && _gw.on) { try { _foTick(); } catch (e) { console.error('[found]', e); } } }, 1000);
  }; setTimeout(start, 0);
}
