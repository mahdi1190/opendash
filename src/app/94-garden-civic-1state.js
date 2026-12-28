/* ============================================================
   THE CITY AS SOMETHING YOU CAN RUN, 1: STATE. The books are kept in the garden's own free-form map (garden.wd: cv.w.<row> the city's, shared with
   whoever is in the garden; cv.p.<key> yours alone, never sent). The rules for rows, messages and days: 94-garden-civic-0rules.js.
   In a friend's garden their page keeps the books; yours asks (civicDo) and is told.
     civicGet(k) civicKeys(p) civicState() civicDistricts() civicDistrictAt(x, y) civicByKind(kind) civicDistrict(id) civicOffice(k) civicMe() civicName(who)
     cityEffect({...})   civicFlag(name, word)   civicPut(k, v)   civicAsk(team, verb, o)   civicTell(team, verb, o)   civicOn(team, fn)
     civicPay(what, n, at)   your coins into the city: a promise is kept until the host's page says it arrived; what does not arrive comes back to your purse
   Nothing here reads tasks, calendar, mail, money or anyone's real name.
   ============================================================ */
const _cv = { W: null, W0: '', who: new Map(), out: new Map(), outT: 0, ext: new Map(), rows: null, rowsAt: 0, plan: null, planOf: null, chT: 0, ch: new Set(), seq: 0, hiAt: 0, hiFor: '', seen: new Set(), last: new Map(), pend: new Map(), day: '', began: false };
const _cvG = () => _usG(), _cvRole = () => _usRole(), _cvToday = () => _wdToday();

/* ---------- the plan: which quarters there are ---------- */
function _cvInside(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const _cvMid = (l) => { let x = 0, y = 0; for (const p of l) { x += p[0]; y += p[1]; } return [x / l.length, y / l.length]; };
const _cvSlug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'place';
/** The quarters and towns, read from the city's plan: its own list if it has one, else its towns, and the city cut up by its nearest named square. Always a poor quarter and the Red Lamps: they are in the books even before they are on the map. */
function civicDistricts() {
  const P = typeof window !== 'undefined' && window.GardenCity7 || null; if (_cv.plan && _cv.planOf === P) return _cv.plan; _cv.planOf = P; const out = [], lots = P && P.lots || [];
  const kindOf = (k, n) => (CV_KINDS[k] ? k : k === 'red' || k === 'red-lamps' ? 'lamps' : k === 'slum' || k === 'hood' ? 'poor' : n >= 18 ? 'town' : 'village');
  const add = (id, name, kind, poly, town, own) => { const mine = own || lots.filter(l => { const m = _cvMid(l.poly); return poly && _cvInside(poly, m[0], m[1]); }); const at = mine.length ? _cvMid(mine.map(l => _cvMid(l.poly))) : poly ? _cvMid(poly) : null; out.push({ id: _cvSlug(id), name, kind, poly: poly || null, town: town || '', at, homes: mine.reduce((s, l) => s + (l.homes || 1), 0) || 8, lots: mine.map(l => l.id) }); };
  if (P) {
    const D = P.districts || [], inD = new Set(); for (const d of D) { add(d.id, d.name, kindOf(d.kind, 20), d.poly, d.town); for (const l of out[out.length - 1].lots) inD.add(l); }
    const free = lots.filter(l => !inD.has(l.id)), towns = (P.towns || []).filter(t => !D.some(d => d.id === t.id)), of = new Map(towns.map(t => [t.id, []])); let rest = [];
    for (const l of free) { const m = _cvMid(l.poly), t = towns.find(q => _cvInside(q.poly, m[0], m[1])); if (t) of.get(t.id).push(l); else rest.push(l); }
    const big = towns.slice().sort((a, b) => (b.zone === 0) - (a.zone === 0) || of.get(b.id).length - of.get(a.id).length)[0];
    for (const t of towns) { const L = of.get(t.id); if (t !== big && L.length) add(t.id, t.name, t.kind ? kindOf(t.kind, L.length) : L.some(l => l.use === 'soup-kitchen') && L.some(l => l.use === 'clinic') ? 'poor' : kindOf('', L.length), t.poly, t.id, L); }
    /* the Red Lamps: the lit houses and whatever stands within a few steps of one */ const red = rest.concat(big ? of.get(big.id) : []).filter(l => l.use === 'red-house').map(l => _cvMid(l.poly)); if (red.length && !out.some(d => d.kind === 'lamps')) { const mine = (l) => { const m = _cvMid(l.poly); return red.some(q => Math.hypot(q[0] - m[0], (q[1] - m[1]) * .8) < 7) && !/^(school|library|theatre|hospital)$/.test(l.use); }, L = rest.concat(big ? of.get(big.id) : []).filter(mine); add('red-lamps', 'The Red Lamps', 'lamps', null, big ? big.id : '', L); rest = rest.filter(l => !L.includes(l)); if (big) of.set(big.id, of.get(big.id).filter(l => !L.includes(l))); }
    if (big) { rest = rest.concat(of.get(big.id)); const names = new Map(); for (const p of P.places || []) { const m = _cvMid(p.poly); if (_cvInside(big.poly, m[0], m[1]) && !names.has(p.name)) names.set(p.name, m); } const by = new Map(); for (const l of rest) { const m = _cvMid(l.poly); let b = '', bd = 1e9; for (const [n, q] of names) { const d = Math.hypot(q[0] - m[0], (q[1] - m[1]) * .8); if (d < bd) { bd = d; b = n; } } if (!b) b = big.name; if (!by.has(b)) by.set(b, []); by.get(b).push(l); }
      const cath = (P.marks || []).find(m => m.kind === 'mark-cathedral'), near = cath ? [...names].sort((a, b) => Math.hypot(a[1][0] - cath.at[0], a[1][1] - cath.at[1]) - Math.hypot(b[1][0] - cath.at[0], b[1][1] - cath.at[1]))[0] : null;
      for (const [n, L] of by) if (L.length > 1 || by.size === 1) add(n, n, near && near[0] === n ? 'rich' : 'quarter', null, big.id, L); }
  }
  if (!out.some(d => d.kind === 'rich') && out.some(d => d.kind === 'quarter')) out.find(d => d.kind === 'quarter').kind = 'rich';
  if (!out.some(d => d.kind === 'poor')) out.push({ id: 'tallow-end', name: 'Tallow End', kind: 'poor', poly: null, town: '', at: null, homes: 42, lots: [], off: 1 });
  if (!out.some(d => d.kind === 'lamps')) out.push({ id: 'red-lamps', name: 'The Red Lamps', kind: 'lamps', poly: null, town: '', at: null, homes: 14, lots: [], off: 1 });
  const ids = new Set(); for (const d of out) { while (ids.has(d.id) || d.id === 'city') d.id += '-b'; ids.add(d.id); } const rank = { poor: 0, lamps: 1, quarter: 2, rich: 3, town: 4, village: 5 }; out.sort((a, b) => rank[a.kind] - rank[b.kind]); _cv.plan = out; return out;
}
/** The nearest door of a use ('guildhall', 'watch-house', 'printer' ...): a house of the plan, or a landmark of that name. -> {x, y, ok, lot} in cells */
function civicWhere(use, from) {
  const P = _cv.planOf || (civicDistricts(), _cv.planOf), px = from ? from.x : typeof _gw !== 'undefined' ? _gw.px : 0, py = from ? from.y : typeof _gw !== 'undefined' ? _gw.py : 0; let b = { x: 0, y: 0, ok: false, lot: '' }, bd = 1e9; if (!P || !civicOnMap()) return b;
  const see = (x, y, id) => { const d = Math.hypot(x - px, (y - py) * .8); if (d < bd) { bd = d; b = { x, y, ok: true, lot: id }; } }, U = CV_USE[use] || [use];
  for (const l of P.lots || []) if (U.includes(l.use)) { const d = l.door || { e: 0, u: .5 }, p = l.poly[d.e], q = l.poly[(d.e + 1) % l.poly.length], m = _cvMid(l.poly), x = p[0] + (q[0] - p[0]) * d.u, y = p[1] + (q[1] - p[1]) * d.u, n = Math.hypot(x - m[0], y - m[1]) || 1; see(x + (x - m[0]) / n * .7, y + (y - m[1]) / n * .7, l.id); }
  for (const m of P.marks || []) if (U.includes(String(m.kind).slice(5))) { const a = (m.turn || 0) * Math.PI / 180, o = (m.foot ? m.foot[1] / 2 : 3) + .8; see(m.at[0] + Math.sin(a) * o, m.at[1] + Math.cos(a) * o / .8, m.id); } return b;
}
const CV_USE = Object.freeze({ 'watch-house': ['watch-house', 'police'], court: ['court', 'guildhall'], printer: ['printer'], clinic: ['clinic'] });
/** Is the city of the plan the one under your feet? (The old map has none of it.) */
function civicOnMap() { return GARDEN_WORLD.cols > 256; }
function civicDistrict(id) { return civicDistricts().find(d => d.id === id) || null; }
function civicByKind(kind) { const d = civicDistricts().find(q => q.kind === kind); return d ? d.id : ''; }
function civicPlaceName(id) { const d = civicDistrict(id); return d ? d.name : id === 'city' || !id ? 'the city' : String(id); }
function civicDistrictAt(x, y) {
  const D = civicDistricts(), P = _cv.planOf; if (_cv.midsOf !== D) { _cv.midsOf = D; const lots = new Map((P && P.lots || []).map(l => [l.id, l])); _cv.mids = []; for (const d of D) if (d.poly) { const X = d.poly.map(p => p[0]), Y = d.poly.map(p => p[1]); d.box = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; } else for (const id of d.lots) if (lots.has(id)) { const m = _cvMid(lots.get(id).poly); _cv.mids.push([m[0], m[1], d.id]); } }
  for (const d of D) if (d.poly && x >= d.box[0] && x <= d.box[2] && y >= d.box[1] && y <= d.box[3] && _cvInside(d.poly, x, y)) return d.id; if (!P) return '';
  let b = '', bd = 256; for (const m of _cv.mids) { const dx = m[0] - x, dy = (m[1] - y) * .8, q = dx * dx + dy * dy; if (q < bd) { bd = q; b = m[2]; } } return b;
}

/* ---------- reading ---------- */
/** Every row of the city's books, as one object. Kept for a moment: it is read many times in a frame of a panel. */
function civicRows() {
  if (_cvRole() !== 'own') return _cv.W || (_cv.W = {}); const now = performance.now(); if (_cv.rows && now - _cv.rowsAt < 1500) return _cv.rows;
  const G = _cvG(), R = {}; for (const k in G) if (k.startsWith('cv.w.') && G[k] != null) R[k.slice(5)] = G[k]; _cv.rows = R; _cv.rowsAt = now; return R;
}
function civicGet(k) { return civicRows()[k]; }
function civicKeys(p) { return Object.keys(civicRows()).filter(k => k.startsWith(p)); }
function civicMine(k) { return _cvG()['cv.p.' + k]; }
function civicMineSet(k, v) { const G = _cvG(); if (v == null) delete G['cv.p.' + k]; else G['cv.p.' + k] = v; _wdSave(); }
function civicReady() { return !!civicGet('day'); }
function civicChest(rows) { rows = rows || civicRows(); let c = (rows.gb || { c: 0 }).c; const b = (rows.gb || { d: '' }).d; for (const k in rows) if (k.startsWith('g.') && rows[k].d > b) c += rows[k].c; return c; }
function civicState() { const R = civicRows(), di = {}; for (const k in R) if (k.startsWith('di.')) di[k.slice(3)] = R[k]; const d = R.day || { c: 48, x: 56, n: 1, d: '' }; return { ready: !!R.day, crime: d.c, corr: d.x, tax: R.tax == null ? CV.taxStart : R.tax, chest: civicChest(R), day: d.n, date: d.d, mayor: civicOffice('mayor').who, di }; }
function civicMe() { if (_cvRole() === 'own') return 'host'; const w = typeof _glv !== 'undefined' ? _glv.w : -1; for (const [t, n] of _cv.who) if (n === w) return t; return 'me'; }
function civicIsPlayer(w) { return !!w && !CV_WHO[w]; }
/** Who somebody is, in words for this page only. */
function civicName(w) { if (CV_WHO[w]) return CV_WHO[w].name; if (!w) return 'nobody'; if (w === civicMe()) return 'you'; try { if (_cvRole() !== 'own') { const n = _cv.who.get(w), A = _gll.actors.get(n); if (A && A.n) return A.n; } } catch (e) { /* somebody */ } return usWho(w); }
function civicOffice(k) { const r = civicGet('of.' + k), w = r ? r.w : CV_OFFICES[k].npc; return { who: w, name: civicName(w), mine: w === civicMe(), player: civicIsPlayer(w) }; }
/** May the people playing here do this themselves? An office one of them holds is everybody's to use: friends are trusted. */
function civicHolds(...ks) { return ks.some(k => civicOffice(k).player); }
function civicWeek(n) { return Math.floor((n - 1) / CV.week) + 1; }
function civicPolls() { return cvPolls(civicRows(), civicDistricts()); }
function civicVotes(motion, args) { const R = civicRows(); return CV_COUNCIL.map(w => ({ w, v: cvVote(w, motion, R, args), s: cvLean(w, motion, R, args) })); }

/* ---------- telling whoever listens, and the friends here ---------- */
function _cvEmit(kind, o) { try { document.dispatchEvent(new CustomEvent('opendash:civic', { detail: Object.assign({ kind }, o) })); } catch (e) { /* nobody listens */ } }
function _cvChanged(k) { _cv.rows = null; if (k) _cv.ch.add(k); if (_cv.chT) return; _cv.chT = setTimeout(() => { _cv.chT = 0; const ks = [..._cv.ch]; _cv.ch.clear(); _cvEmit('rows', { ks }); _cvSteps(ks); if (ks.some(q => q.startsWith('di.') || q.startsWith('pj.') || q.startsWith('po.') || q === '*')) _cvEmit('looks', {}); }, 60); }
/** What a changed row means to whoever listens: a project finished, new trouble in a street. Every page says it for itself, host or guest. */
function _cvSteps(ks) { const M = _cv.steps = _cv.steps || new Map(); for (const k of ks) { const p = k.split('.'); if (p[0] !== 'pj' && p[0] !== 'in') continue; const r = civicGet(k), was = M.get(k); if (!r) { M.delete(k); continue; } M.set(k, r.st); if (p[0] === 'pj' && r.st === 2 && was !== 2 && (was !== undefined || r.d === _cvToday())) _cvEmit('done', { project: p[1], at: p[2] }); if (p[0] === 'in' && r.st === 0 && was === undefined) _cvEmit('trouble', { id: k.slice(3), k: r.k, at: r.a }); } }
function _cvPut(k, v) {
  if (_cvRole() !== 'own') return; const c = v == null ? null : cvRowClean(k, v), G = _cvG(), key = 'cv.w.' + k; if (v != null && c == null) { console.warn('[civic] a row that is not one:', k, JSON.stringify(v)); return; }
  if (JSON.stringify(G[key]) === JSON.stringify(c == null ? undefined : c)) return; if (c == null) delete G[key]; else G[key] = c; _wdSave(); _cvTell(c == null ? { o: 'del', k } : { o: 'row', k, t: JSON.stringify(c) }); _cvChanged(k);
}
function _cvTell(op, fid) { if (typeof _gll === 'undefined' || _gll.role !== 'host' || !_gll.actors.size) return; const row = op.o === 'row' || op.o === 'del'; _cv.out.set((fid || '*') + '|' + (row ? 'r|' + op.k : ++_cv.seq), { op, fid }); if (!_cv.outT) _cv.outT = setTimeout(_cvFlush, 140); }
function _cvGuests() { return _usGuests(); }
function _cvFlush() { _cv.outT = 0; const all = [..._cv.out.values()]; _cv.out.clear(); if (typeof _glhSend !== 'function') return; for (const g of _cvGuests()) _cvSendTo((b) => _glhSend(g.f, 'cv', b), all.filter(r => !r.fid || r.fid === g.f).map(r => r.op)); }
function _cvSendTo(send, ops) { let i = 0; const go = () => { if (i >= ops.length) return; const part = []; let n = 0; while (i < ops.length && part.length < CV_OPS_MAX) { const l = JSON.stringify(ops[i]).length; if (part.length && n + l > 2800) break; n += l; part.push(ops[i++]); } try { const r = send({ ops: part }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* gone home */ } if (i < ops.length) setTimeout(go, 200); }; go(); }
function _cvTellAll(g) { const R = civicRows(), ops = [{ o: 'fresh' }, { o: 'who', a: 'host', n: 0 }, ..._cvGuests().map(q => ({ o: 'who', a: q.tag, n: q.w }))]; for (const k of ['day', 'tax', ...Object.keys(R).filter(q => q !== 'day' && q !== 'tax')]) if (R[k] != null) ops.push({ o: 'row', k, t: JSON.stringify(R[k]) }); ops.push({ o: 'ready' }); _cvSendTo((b) => _glhSend(g.f, 'cv', b), ops); for (const q of _cvGuests()) if (q.f !== g.f) _cvTell({ o: 'who', a: g.tag, n: g.w }, q.f); }
/** Do something in the city: at once in your own garden, asked of the host's page in a friend's. */
function civicDo(op) {
  const c = cvOpClean(op, true); if (!c) { console.warn('[civic] not something to do:', op); return false; } const r = _cvRole(); if (r === 'own') { _cvApply(c, 'host', ''); return true; }
  if (r === 'guest' && typeof _glvSend === 'function') { try { const p = _glvSend('cv', { ops: [c] }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* away */ } return true; } return false;
}
function _cvHostIn(ev) { const tag = usTag(ev.f); for (const o of Array.isArray(ev.ops) ? ev.ops.slice(0, CV_OPS_MAX) : []) { const c = cvOpClean(o, true); if (!c) continue; try { _cvApply(c, tag, ev.f); } catch (e) { console.error('[civic]', e); } } }
function _cvGuestIn(ev) {
  if (_cvRole() !== 'guest') return; if (!_cv.W) _cv.W = {};
  for (const o of Array.isArray(ev.ops) ? ev.ops.slice(0, CV_OPS_MAX) : []) {
    const c = cvOpClean(o, false); if (!c) continue;
    if (c.o === 'fresh') { _cv.freshAt = performance.now(); _cv.W = {}; _cv.W0 = _glv.fid; _cv.who.clear(); } else if (c.o === 'row') { const v = JSON.parse(c.t), was = _cv.W[c.k]; _cv.W[c.k] = v; if (performance.now() - (_cv.freshAt || 0) > 6000) tahHome('cv.w.' + c.k, was, v, 0); _cvChanged(c.k); } else if (c.o === 'del') { delete _cv.W[c.k]; _cvChanged(c.k); }
    else if (c.o === 'who') { if (c.a) _cv.who.set(c.a, c.n); } else if (c.o === 'ready') _cvChanged('*'); else if (c.o === 'x') _cvExt(c, 'host'); else _cvAnswer(c);
  }
}
/** An answer for one person: at home it is simply said. */
function _cvReply(fid, op) { if (!fid) _cvAnswer(op); else _cvTell(op, fid); }

/* ---------- your purse. Coins leave it with one line in your own ledger, and come back with one line; the same id never counts twice. ---------- */
function _cvPurse(id, c, why) { const G = _gdG(), key = 'cv.' + id; if (G.led[key]) return false; G.led[key] = { d: _gdToday(), k: 'cv', c: c < 0 ? _gdCost(-c) : c, n: 1 }; _gd.rev = (_gd.rev || 0) + 1; _wdSave(); try { gardenTickSoon(); gardenRepaintSoon(); } catch (e) { /* later */ } _cvEmit('purse', { c, why }); return true; }
/** what: 'gift', 'kitchen', 'clinic', 'rent', 'poster', 'invest', 'fine', or a project 'pj.lamps.<district>'. -> {ok, msg} */
function civicPay(what, n, at) {
  n = Math.floor(n); if (_cvRole() === 'look') return { ok: false, msg: 'You are only looking. Come back when your friend is in.' }; if (!(n > 0) || n > CV.payMax) return { ok: false, msg: 'Between 1 and ' + CV.payMax + ' coins.' };
  const have = gardenWallet().coins; if (have < n) return { ok: false, msg: `You have ${have} coins, and this is ${n}.` }; const id = _gdUid('c'); _cvPurse(id, -n, what); civicMineSet('due.' + id, { n, at: Date.now(), f: _cvRole() === 'own' ? '' : _glv.fid });   // clock-ok: how long an answer has been out
  civicDo({ o: 'pay', k: what, n, b: id, ...(at ? { a: at } : {}) }); return { ok: true, id };
}
function _cvAnswer(c) {
  if (c.o === 'paid' || c.o === 'back') { const due = civicMine('due.' + c.b); if (!due) return; civicMineSet('due.' + c.b, null); const back = c.o === 'back' ? due.n : Math.max(0, Math.min(due.n, c.n || 0)); if (back > 0) _cvPurse(c.b + 'r', back, 'back'); if (c.t) gardenToast(c.t, { icon: c.o === 'back' ? 'undo-2' : 'coins', timeout: 6500 }); _cvEmit('answer', { id: c.b, ok: c.o === 'paid', back }); return; }
  if (c.o === 'give') { const day = _cvToday(), g = civicMine('got') || {}, left = c.k && c.k.startsWith('own-') ? 9999 : CV.dayOut - (g.d === day ? g.n : 0), n = Math.max(0, Math.min(left, c.n || 0)); if (n && c.k && _cvPurse(c.k, n, 'give')) { if (!c.k.startsWith('own-')) civicMineSet('got', { d: day, n: (g.d === day ? g.n : 0) + n }); if (c.t) gardenToast(c.t, { icon: 'coins', timeout: 6500 }); } return; }
  if (c.o === 'said' && c.t) { gardenToast(c.t, { icon: c.k || 'message-circle', timeout: Math.max(5000, c.t.length * 75) }); _cvEmit('said', { t: c.t }); }
}
/** Coins on their way that nobody ever answered for: back in the purse, once the visit they were paid in is over. */
function _cvDues() { const G = _cvG(), now = Date.now(); for (const k in G) if (k.startsWith('cv.p.due.')) { const r = G[k], id = k.slice(9); if (!r || now - r.at < 20000) continue; const there = _cvRole() === 'guest' && r.f === _glv.fid; if (there && now - r.at < 90000) continue; if (civicGet('g.' + id) && (there || !r.f)) { civicMineSet('due.' + id, null); continue; } civicMineSet('due.' + id, null); _cvPurse(id + 'r', r.n, 'back'); gardenToast(`Your ${r.n} coins never arrived. They are back in your purse.`, { icon: 'undo-2' }); } }   // clock-ok

/* ---------- small hands for the page that keeps the books ---------- */
function _cvLine(w, c, o) { const d = _cvToday(), id = o && o.id || d + '-' + w + '-' + _gdUid(''); _cvPut('g.' + id, Object.assign({ d, c, w }, o && o.a ? { a: o.a } : {}, o && o.b ? { b: o.b } : {}, o && o.x ? { x: o.x } : {}, o && o.p ? { p: o.p } : {})); return id; }
function civicNewsPut(k, a, b, n) { if (_cvRole() !== 'own') return; const d = _cvToday(); let i = 0; while (civicGet('nw.' + d + '-' + i)) i++; if (i > 30) return; _cvPut('nw.' + d + '-' + i, Object.assign({ k }, a ? { a } : {}, b ? { b } : {}, n != null ? { n } : {})); _cvEmit('news', { k, a, b, n }); }
function _cvRep(tag, n, g) { if (!tag || CV_WHO[tag]) return; const r = civicGet('rp.' + tag) || { n: 0, g: 0 }; _cvPut('rp.' + tag, { n: _cvClamp(r.n + Math.round(n || 0), -20, 60), g: Math.min(999999, (r.g || 0) + (g || 0)) }); }
function _cvDi(id, up) { const L = id ? [id] : civicDistricts().filter(d => d.kind === 'poor' || d.kind === 'lamps').map(d => d.id), m = { homes: 'h', light: 'l', health: 'm', safety: 's', trust: 't' }; for (const q of L) { const r = civicGet('di.' + q); if (!r) continue; const n = Object.assign({}, r); for (const k in up) { const f = m[k] || (['h', 'l', 'm', 's', 't'].includes(k) ? k : ''); if (f && Number.isInteger(up[k])) n[f] = _cvClamp(n[f] + up[k]); } _cvPut('di.' + q, n); } }
function _cvDay2(up) { const r = civicGet('day'); if (r) _cvPut('day', Object.assign({}, r, { c: _cvClamp(r.c + (up.crime || 0)), x: _cvClamp(r.x + (up.corr || 0)) })); }
/** An effect, by whoever: checked, in steps. */
function _cvEffect(e, tag) {
  if (e.once) { const k = 'fl.once-' + e.once.slice(0, 28); if (civicGet(k)) return false; _cvPut(k, 'yes'); } _cvDi(e.at && civicDistrict(e.at) ? e.at : '', { homes: e.homes, light: e.light, health: e.health, safety: e.safety, trust: e.trust }); if (e.crime || e.corr) _cvDay2(e);
  if (e.coins) _cvLine(e.why && CV_LINES[e.why] ? e.why : 'case', Math.max(e.coins, -Math.max(0, civicChest())), { a: e.at }); if (e.rep) _cvRep(tag, e.rep); if (e.news) civicNewsPut(e.news, e.at, tag); return true;
}
function cityEffect(e) { const c = cvEffectClean(e); if (!c) { console.warn('[civic] not an effect:', e); return false; } return civicDo({ o: 'effect', t: JSON.stringify(c) }); }
function civicFlag(name, word) { if (_cvRole() === 'own') { _cvPut('fl.' + name, word == null ? null : word); return true; } return civicAsk('civic', 'flag', { k: name, w: word == null ? '' : word }); }
/* other files' own rows and messages */
function civicPut(k, v) { if (!String(k).startsWith('x.')) return false; if (_cvRole() !== 'own') return false; _cvPut(k, v); return true; }
function civicOn(team, fn) { if (!_cv.ext.has(team)) _cv.ext.set(team, new Set()); _cv.ext.get(team).add(fn); return () => _cv.ext.get(team).delete(fn); }
function civicAsk(team, verb, o) { return civicDo({ o: 'x', k: team + '.' + verb, t: JSON.stringify(o === undefined ? null : o) }); }
function civicTell(team, verb, o) { const op = cvOpClean({ o: 'x', k: team + '.' + verb, t: JSON.stringify(o === undefined ? null : o) }, false); if (!op || _cvRole() !== 'own') return false; _cvTell(op); return true; }
function _cvExt(c, tag) { const i = (c.k || '').indexOf('.'); if (i < 0) return; const S = _cv.ext.get(c.k.slice(0, i)); if (S) for (const f of S) { try { f(c.k.slice(i + 1), c.t ? JSON.parse(c.t) : null, tag); } catch (e) { console.error('[civic]', e); } } }
civicOn('civic', (verb, v, tag) => { if (_cvRole() === 'own' && verb === 'flag' && v && _cvId(v.k, 24)) _cvPut('fl.' + v.k, v.w || null); });

/* ---------- what each thing does (the page that keeps the books) ---------- */
/** Once a day each, for each person and place: canvassing is a walk, not a click. */
function _cvOnce(key) { const d = _cvToday(); if (_cv.day !== d) { _cv.day = d; _cv.last.clear(); } const n = _cv.last.get(key) || 0; _cv.last.set(key, n + 1); return n; }
const _cvWork = (tag, at, n) => { const k = 'wk.' + tag + '.' + at; _cvPut(k, Math.min(12, (civicGet(k) || 0) + n)); };
function _cvProjectPay(key, n, tag) {   // -> how many of the coins it took
  const [, id, at] = key.split('.'), P = CV_PROJECT[id]; if (!P) return 0; if (at !== 'city' && !civicDistrict(at)) return 0; if (!P.for.includes(at === 'city' ? 'city' : civicDistrict(at).kind)) return 0;
  const r = civicGet(key) || { st: 0, p: 0, c: P.price, n: 0, d: _cvToday(), b: tag }; if (r.st) return 0; const take = Math.min(n, r.c - r.p), full = r.p + take >= r.c, wait = P.vote && !civicGet('fl.ok-' + id) && !civicHolds('mayor');
  _cvPut(key, Object.assign({}, r, { p: r.p + take, st: full && !wait ? 1 : 0, d: _cvToday() })); if (full && !wait) { civicNewsPut('begun', at, id); _cvEmit('begun', { project: id, at }); } else if (full) civicNewsPut('waitvote', at, id); return take;
}
const CV_FAMILIES = Object.freeze(['Osk', 'Marlow', 'Tench', 'Harrow', 'Pell', 'Sallow', 'Rudd', 'Vosper', 'Quillan', 'Dace', 'Orme', 'Lintott']);
function civicFamily(d) { return CV_FAMILIES[cvHash('fam|' + d) % CV_FAMILIES.length]; }
function _cvPayIn(c, tag, fid) {
  const id = c.b, n = c.n, no = (t) => _cvReply(fid, { o: 'back', b: id, t }), poor = civicByKind('poor'); if (!id || !(n > 0) || n > CV.payMax || !civicReady()) return no('The clerk had gone home.'); if (_cv.seen.has(id) || civicGet('g.' + id)) return _cvReply(fid, { o: 'paid', b: id }); _cv.seen.add(id);
  const yes = (t, back) => _cvReply(fid, Object.assign({ o: 'paid', b: id }, back ? { n: back } : {}, t ? { t } : {})), k = c.k || '';
  if (k.startsWith('pj.')) { const got = _cvProjectPay(k, n, tag); if (!got) return no('That one is paid for already.'); const p = k.split('.'); _cvLine('project', 0, { id, a: p[1], b: tag, p: got }); _cvRep(tag, got / 25, got); const r = civicGet(k); return yes(r.st === 1 ? `${CV_PROJECT[p[1]].name}: paid for. The men come tomorrow with a cart.` : `${got} coins towards ${CV_PROJECT[p[1]].name.toLowerCase()}. ${r.c - r.p} to go.`, n - got); }
  if (k === 'gift') { _cvLine('gift', n, { id, b: tag }); _cvRep(tag, n / 30, n); if (n >= 50) civicNewsPut('gift', '', tag, n); return yes('The clerk writes it down twice, once for you.'); }
  if (k === 'kitchen' || k === 'clinic') { const at = c.a && civicDistrict(c.a) ? c.a : poor, up = Math.min(3, 1 + Math.floor(n / 20)), used = _cvOnce('give|' + k); _cvLine(k, 0, { id, a: at, b: tag, p: n }); if (used < 3) _cvDi(at, k === 'kitchen' ? { health: up, trust: 1 } : { health: up + 1 }); _cvRep(tag, 1 + n / 30, n); if (n >= 30 || !used) civicNewsPut('give-' + k, at, tag, n); return yes(k === 'kitchen' ? cvPick(CV_THANKS.kitchen, id) : cvPick(CV_THANKS.clinic, id)); }
  if (k === 'rent') { if (n < 25) return no('The rent is twenty-five.'); if (_cvOnce('rent') > 2) return no('Three families were behind this week. All three are paid. Sit down.'); _cvLine('rent', 0, { id, a: poor, b: tag, p: 25 }); _cvDi(poor, { homes: 2, trust: 2 }); _cvRep(tag, 2, 25); civicNewsPut('rent', poor, civicFamily(id)); for (const q of _cvOpen('eviction')) _cvTroubleEnd(q, 'paid', tag); return yes(`The ${civicFamily(id)}s are paid up until spring. ${cvPick(CV_THANKS.rent, id)}`, n - 25); }
  if (k === 'poster') { const at = c.a && civicDistrict(c.a) ? c.a : ''; if (n !== 5 || !at || !civicGet('ca.' + tag)) return no('Posters are for people who are standing.'); if (_cvOnce('poster|' + tag + at) > 1) return no('Two walls a day in one quarter. After that it is wallpaper.'); _cvLine('poster', 0, { id, a: at, b: tag, p: 5 }); _cvWork(tag, at, 1); return yes(`Up in ${civicPlaceName(at)}. It is raining already.`); }
  if (k === 'invest') { const r = civicGet('iv.' + tag) || { c: 0, a: c.a || 'shop', d: _cvToday() }, take = Math.min(n, CV.investMax - r.c); if (take <= 0) return no(`No shop here wants more than ${CV.investMax} of anybody’s money. It makes them nervous.`); _cvPut('iv.' + tag, { c: r.c + take, a: c.a || r.a, d: _cvToday() }); _cvLine('invest', 0, { id, a: c.a, b: tag, p: take }); return yes('They shake on it. The return comes daily, and it is modest.', n - take); }
  if (k === 'fine') { const w = civicGet('wn.' + tag); if (!w) return no('There is nothing against you. Try to look pleased.'); if (n < w.n) return no(`The fine is ${w.n}.`); _cvPut('wn.' + tag, null); _cvLine('fine', w.n, { id, b: tag }); return yes(cvPick(CV_THANKS.fine, id), n - w.n); }
  return no('Nobody knew what that was for.');
}
function _cvOpen(kind) { return civicKeys('in.').filter(k => { const r = civicGet(k); return r.st === 0 && (!kind || r.k === kind); }); }
/** A piece of trouble ends, one way or another (what each way does: CV_FIX, 94-garden-civic-2table.js). */
function _cvTroubleEnd(key, how, tag) { const r = civicGet(key); if (!r || r.st) return false; const T = CV_FIX[r.k] || {}, f = T[how] || {}; _cvPut(key, Object.assign({}, r, { st: how === 'over' ? 2 : 1, o: how }, tag ? { b: tag } : {})); if (f.di) _cvDi(r.a, f.di); if (f.crime || f.corr) _cvDay2(f); if (f.rep) _cvRep(tag, f.rep); if (f.news) civicNewsPut(f.news, r.a, tag); if (f.wanted) _cvPut('wn.' + tag, { k: f.wanted, n: f.fine || 10, d: _cvToday() }); _cvEmit('solved', { id: key.slice(3), k: r.k, how }); return true; }
function _cvLose(tag, why) { for (const k in CV_OFFICES) if (civicOffice(k).who === tag) _cvPut('of.' + k, { w: CV_OFFICES[k].npc, d: _cvToday() }); _cvRep(tag, -14); const day = civicGet('day'); _cvPut('el', { n: day.n + 2, st: 1, w: (civicGet('el') || {}).w || 'vell', s: 1 }); civicNewsPut(why, '', tag); _cvEmit('office', { office: 'mayor', who: 'vell' }); }

function _cvApply(c, tag, fid) {
  const R = civicRows(), today = _cvToday(), k = c.k || '', say = (t, icon) => _cvReply(fid, { o: 'said', t, ...(icon ? { k: icon } : {}) }), at = c.a && civicDistrict(c.a) ? c.a : ''; if (c.o === 'hi') { const g = _cvGuests().find(x => x.f === fid); if (g) _cvTellAll(g); return; } if (!R.day) return;
  switch (c.o) {
    case 'x': _cvExt(c, tag); return;
    case 'effect': _cvEffect(JSON.parse(c.t), tag); return;
    case 'pay': _cvPayIn(c, tag, fid); return;
    case 'fund': { const p = CV_PROJECT[k]; if (!p || !civicHolds('mayor', 'treasurer')) return say('The chest needs a mayor or a treasurer who is one of you, or a vote of the council.', 'lock'); const chest = civicChest(), key = 'pj.' + k + '.' + (p.for[0] === 'city' ? 'city' : at), cur = R[key] || { p: 0, c: p.price }; const n = Math.min(chest - 10, c.n || p.price, cur.c - cur.p); if (n < 5) return say('There is not enough in the chest to buy the paper to write it on.', 'coins'); const got = _cvProjectPay(key, n, tag); if (got) { _cvLine('project', -got, { a: k, b: tag }); say(`${got} coins from the chest for ${p.name.toLowerCase()}.`, 'hammer'); } return; }
    case 'stand': { const ps = String(k || '').split('.').filter(q => CV_PLEDGES[q]).slice(0, 3); if (R['wn.' + tag]) return say('Pay your fine first. The Echo would only find out.', 'scale'); _cvPut('ca.' + tag, { d: today, p: ps.join(',') }); if (!R['ca.' + tag]) civicNewsPut('stands', '', tag); if (R.el && !R.el.st) _cvPut('el', Object.assign({}, R.el, { n: Math.min(R.el.n, R.day.n + 4), st: 1 })); return; }
    case 'door': { if (!at) return; if (_cvOnce('door|' + tag + at) > 2) return say('You have knocked at every door here that opens. Tomorrow.', 'door-closed'); if (R['ca.' + tag]) _cvWork(tag, at, c.n === 2 ? 2 : 1); if (c.n > 0) _cvRep(tag, 1); return; }
    case 'speech': { if (_cvOnce('speech|' + tag)) return say('One speech a day. The square belongs to the pigeons too.', 'megaphone'); const n = _cvClamp(c.n || 0, 0, 6); if (R['ca.' + tag]) for (const d of civicDistricts()) if (d.kind === 'quarter' || d.kind === 'rich' || cvRoll('sp|' + today + d.id) < .4) _cvWork(tag, d.id, n > 3 ? 2 : n > 0 ? 1 : 0); _cvRep(tag, n - 2); civicNewsPut(n > 3 ? 'speech-good' : n > 1 ? 'speech-ok' : 'speech-bad', '', tag); return; }
    case 'sign': { const S = CV_SIGNS[k]; if (!S || !at) return; const key = 'sn.' + k + '.' + at, had = civicKeys('sn.' + k + '.').reduce((s, q) => s + civicGet(q), 0); if (R['fl.sign-' + k] || _cvOnce('sign|' + tag + k + at) > 3) return say('Everybody here who can write has written.', 'feather'); const n = _cvClamp(c.n || 0, 0, 4); if (!n) return; _cvPut(key, Math.min(99, (R[key] || 0) + n)); if (had + n >= S.n) { _cvPut('fl.sign-' + k, today.replace(/-/g, '')); for (const q of civicKeys('sn.' + k + '.')) _cvPut(q, null); _cvSigned(k, tag); } return; }
    case 'call': {
      const M = CV_MOTIONS[k]; if (!M) return; const cur = R.mt; if (cur && cur.st === 1) return; if (cur && cur.d === today && !civicHolds('mayor')) return say('The council has sat today. It needs until tomorrow to forgive itself.', 'gavel');
      const pr = M.need === 'project' ? c.b : ''; if (M.need && (!CV_PROJECT[pr] || !(at || CV_PROJECT[pr].for[0] === 'city'))) return; _cvPut('fl.motion', pr || null); _cvPut('mt', Object.assign({ k, d: today, st: 1, sp: {}, sc: _cvScores(k, []), b: tag }, at ? { a: at } : {})); _cvEmit('meeting', { motion: k }); return;
    }
    case 'speak': { const m = R.mt; if (!m || m.st !== 1 || !CV_ARGS[k]) return; const sp = Object.assign({}, m.sp, { [tag]: k }); _cvPut('mt', Object.assign({}, m, { sp, sc: _cvScores(m.k, Object.values(sp)) })); return; }
    case 'trade': { const m = R.mt, W = CV_WHO[k], T = W && CV_TRADES[W.want]; if (!m || m.st !== 1 || !T || !CV_COUNCIL.includes(k)) return; const f = R['fv.' + k]; if (f && f.n >= 2) return say(T.no, 'hand-coins'); if (T.chest) { const l = Math.min(T.chest, 0); if (l && civicChest() + l < 0) return say('The chest cannot stretch to it.', 'coins'); _cvLine(T.line || 'desk', T.chest, { a: k, b: tag }); } if (T.di) _cvDi(civicByKind(T.at || 'poor'), T.di); if (T.up) _cvDay2(T.up); if (T.rep) _cvRep(tag, T.rep); _cvPut('fv.' + k, { n: Math.min(3, (f ? f.n : 0) + 1), k: W.want, d: today, b: tag }); if (T.news) civicNewsPut(T.news, '', tag); const n = civicGet('mt'); _cvPut('mt', Object.assign({}, n, { sc: _cvScores(n.k, Object.values(n.sp || {})) })); return; }
    case 'vote': _cvCount(tag, say); return;
    case 'desk': { const p = R.dk, P = p && CV_DESK[p.k], o = P && P.does[c.n | 0]; if (!o || p.k !== k || !civicHolds('mayor')) return; if (o.coins < 0 && civicChest() + o.coins < 0) return say('The chest is not that deep. Something else, then.', 'coins'); _cvPut('dk.' + k, { o: c.n | 0, d: today, b: tag }); _cvPut('dk', null); _cvEffect(cvEffectClean(Object.assign({ why: 'desk' }, o.up, o.coins ? { coins: o.coins } : {}, o.at || P.at ? { at: civicByKind(o.at || P.at) || undefined } : {}, { news: 'desk-' + k + '-' + (c.n | 0) })), tag); if (o.flag) _cvPut('fl.' + o.flag, 'yes'); if (o.policy) _cvPut('po.' + o.policy[0], o.policy[1]); if (o.fv) { const f = R['fv.' + o.fv[0]] || { n: 0 }; _cvPut('fv.' + o.fv[0], { n: _cvClamp(f.n + o.fv[1], -3, 3), d: today }); } return; }
    case 'office': { if (!CV_OFFICES[k] || k === 'mayor' && c.a !== 'vell') return; if (k !== 'mayor' && !civicHolds('mayor')) return say('The mayor gives out the offices.', 'key-round'); const w = c.a === 'me' ? tag : CV_WHO[c.a] ? c.a : ''; if (!w) return; _cvPut('of.' + k, { w, d: today }); civicNewsPut(civicIsPlayer(w) ? 'office-' + k : 'resign', '', tag); _cvEmit('office', { office: k, who: w }); return; }
    case 'policy': { const P = CV_POLICIES[k]; if (!P || !civicHolds('mayor', 'captain') || !(c.n >= 0 && c.n <= 2) || R['po.' + k] === c.n) return; _cvPut('po.' + k, c.n); civicNewsPut('policy-' + k + '-' + c.n, civicByKind(k === 'raids' ? 'lamps' : 'poor'), tag); return; }
    case 'tax': { if (!civicHolds('mayor', 'treasurer')) return; const v = _cvClamp((R.tax | 0) + Math.sign(c.n || 0), 0, 20); if (_cvOnce('tax') > 2) return say('Three changes of the rates in a day is not a policy, it is a mood.', 'scale'); if (v !== R.tax) { _cvPut('tax', v); civicNewsPut(c.n > 0 ? 'taxup' : 'taxdown', '', tag, v); } return; }
    case 'audit': { const r = R['g.' + k]; if (!r) return; if (r.x === 2) return say('Already found out, and already filed.', 'search'); if (!r.x) return say(cvPick(CV_CLEAN, k + today), 'search'); _cvFound(k, tag); return; }
    case 'till': {
      if (!civicHolds('mayor', 'treasurer')) return; const n = _cvClamp(c.n || 0, 1, CV.tillMax); if (civicChest() - n < CV.tillKeep) return say('What is left is counted every evening by a man called Wilf.', 'lock'); if (_cvOnce('till|' + tag)) return say('Not twice in a day. Even here.', 'lock');
      _cvLine('till', -n, { b: tag, x: 1 }); _cvReply(fid, { o: 'give', k: 'till-' + today + '-' + tag, n, t: `${n} coins, and a line in the ledger that says “Sundries”. The clerk did not look up.` }); _cvDay2({ corr: 2 }); return;
    }
    case 'draw': { const r = R['iv.' + tag]; if (!r || !r.c) return; _cvPut('iv.' + tag, null); _cvReply(fid, { o: 'give', k: 'own-' + _gdUid('i'), n: r.c, t: `Your ${r.c} coins back, counted twice and smelling of the shop.` }); return; }
    case 'got': return;
    case 'jail': { const w = R['wn.' + tag]; if (w) { _cvPut('wn.' + tag, null); civicNewsPut('jail', '', tag); _cvEmit('jail', { who: tag }); } return; }
    case 'in': { const key = 'in.' + k; if (R[key] && c.b) _cvTroubleEnd(key, c.b, tag); return; }
    default:
  }
}
function cvPick(list, seed) { return list[cvHash(String(seed)) % list.length]; }
function _cvScores(motion, args) { const o = {}; for (const w of CV_COUNCIL) o[w] = _cvClamp(Math.round(cvLean(w, motion, civicRows(), args)), -20, 20); return o; }
/** The council votes: five councillors, and one voice for each of you who spoke (two at most). */
function _cvCount(tag, say) {
  const R = civicRows(), m = R.mt; if (!m || m.st !== 1) return; const args = Object.values(m.sp || {}), v = CV_COUNCIL.map(w => cvVote(w, m.k, R, args)).join('') + 'y'.repeat(Object.keys(m.sp || {}).length ? Math.min(2, Object.keys(m.sp).length) + Math.min(2, civicKeys('x.found.seat-').length) : 0);   // (a town you founded has a seat, and says what you say)
  let y = 0, n = 0; for (const q of v) { if (q === 'y') y++; else if (q === 'n') n++; } if (y === n) { if (civicHolds('mayor')) y++; else n++; } const pass = y > n;
  _cvPut('mt', Object.assign({}, m, { st: 2, v })); for (const w of CV_COUNCIL) { const f = R['fv.' + w]; if (f) _cvPut('fv.' + w, f.n > 1 ? Object.assign({}, f, { n: f.n - 1 }) : null); }
  const M = CV_MOTIONS[m.k], pr = R['fl.motion'], poor = civicByKind('poor'); _cvEmit('vote', { motion: m.k, pass }); if (!pass) { civicNewsPut(m.k === 'fund' ? 'lost-fund' : 'lost', m.a || '', m.k === 'fund' ? pr : m.k, n); _cvRep(tag, -1); return; }
  _cvRep(tag, 2); if (m.k === 'fund') { const P = CV_PROJECT[pr], key = 'pj.' + pr + '.' + (P.for[0] === 'city' ? 'city' : m.a); _cvPut('fl.ok-' + pr, 'yes'); const cur = civicGet(key) || { p: 0, c: P.price }, give = Math.max(0, Math.min(civicChest() - 20, cur.c - cur.p)); if (give > 0) { const got = _cvProjectPay(key, give, tag); if (got) _cvLine('project', -got, { a: pr, b: tag }); } else if (cur.p >= cur.c) _cvPut(key, Object.assign({}, cur, { st: 1 })); civicNewsPut('won-fund', m.a || '', pr); return; }
  if (M.policy) _cvPut('po.' + M.policy[0], M.policy[1]); if (M.flag) _cvPut('fl.' + M.flag, 'yes'); if (m.k === 'taxup' || m.k === 'taxdown') _cvPut('tax', _cvClamp((R.tax | 0) + (m.k === 'taxup' ? 2 : -2), 0, 20)); if (m.k === 'evict') { _cvDi(poor, { trust: 4 }); for (const q of _cvOpen('eviction')) _cvTroubleEnd(q, 'law', tag); } if (m.k === 'inquiry') _cvInquiry(tag); civicNewsPut('won-' + m.k, poor, tag);
}
/** An inquiry reads the ledger with a ruler: every crooked line still in it comes out, and whoever has three against him goes. */
function _cvInquiry(tag) { _cvLine('inquiry', -Math.min(60, Math.max(0, civicChest())), { b: tag }); let n = 0; for (const k of civicKeys('g.')) if (civicGet(k).x === 1) { _cvFound(k.slice(2), tag, 1); n++; } _cvDay2({ corr: -4 }); if (!n) civicNewsPut('inquiry-none', '', tag); }
function civicAgainst(who) { return civicKeys('g.').filter(k => { const r = civicGet(k); return r.x === 2 && (CV_LIE_WHO[r.w] === who || r.w === 'till' && r.b === who); }).length; }
function _cvFound(id, tag, quiet) {
  const r = civicGet('g.' + id); if (!r || r.x !== 1) return; _cvPut('g.' + id, Object.assign({}, r, { x: 2 })); const who = r.w === 'till' ? r.b : CV_LIE_WHO[r.w]; _cvEmit('found', { who, w: r.w }); if (r.w !== 'till' && r.c < 0) _cvLine('back', Math.floor(-r.c / 2), { a: who }); _cvDay2({ corr: -2 }); if (tag && tag !== who) _cvRep(tag, 1);
  if (civicIsPlayer(who)) { _cvPut('wn.' + who, { k: 'till', n: Math.min(120, -r.c * 2), d: _cvToday() }); _cvLose(who, 'till-found'); return; } if (!quiet) civicNewsPut('found-' + r.w, '', who, -r.c); if (who === 'dray' && civicAgainst('dray') >= 3 && !civicGet('fl.drayout')) { _cvPut('fl.drayout', 'yes'); civicNewsPut('drayout', '', 'dray'); _cvDi(civicByKind('poor'), { trust: 8, safety: 5 }); } if (who === 'vell' && civicAgainst('vell') >= 4 && !civicGet('fl.vellout')) { _cvPut('fl.vellout', 'yes'); if (civicOffice('mayor').who === 'vell') { const el = civicGet('el'), day = civicGet('day'); _cvPut('el', { n: Math.min(el.n, day.n + 4), st: 1, w: 'vell', s: 1 }); } civicNewsPut('vellout', '', 'vell'); }
}
/** A petition is full. */
function _cvSigned(k, tag) { const poor = civicByKind('poor'), day = civicGet('day'), el = civicGet('el'); if (k === 'early') _cvPut('el', Object.assign({}, el, { n: Math.min(el.n, day.n + 2), st: 1, s: 1 })); else for (const w of ['finch', 'tarrant', 'grieb']) { const f = civicGet('fv.' + w); _cvPut('fv.' + w, { n: Math.min(3, (f ? f.n : 0) + 1), d: _cvToday(), b: tag }); } _cvRep(tag, 3); if (k !== 'early') _cvDi(poor, { trust: 3 }); civicNewsPut('signed-' + k, poor, tag); }

/* ---------- a new day (the page that keeps the books) ---------- */
function _cvPutAll(list) { for (const [k, v] of list) _cvPut(k, v); }
function _cvBegin() { const ds = civicDistricts(); _cvPutAll(cvStart(ds, _cvToday())); _cv.rows = null; }
function _cvMorning() {
  const ds = civicDistricts(), today = _cvToday(), R0 = civicRows(); for (const D of ds) if (!R0['di.' + D.id]) _cvPut('di.' + D.id, cvFirst(D)); for (const k of civicKeys('di.')) if (!civicDistrict(k.slice(3))) _cvPut(k, null);
  const gap = _wdDaysBetween(R0.day.d, today); if (gap <= 0) return; const first = Math.max(1, gap - 45);
  for (let i = first; i <= gap; i++) { const d = new Date(Date.parse(today + 'T12:00:00Z') - (gap - i) * 86400000).toISOString().slice(0, 10); _cvPutAll(cvStep(civicRows(), ds, d, i < gap)); _cv.rows = null; }   // clock-ok: walking from one ISO day to the next
  _cvTidy(today); _cvElection(today); _cvPaper(today, gap); _cvEmit('day', { d: today, gap });
}
/** Old pages are added up and put away; yesterday's trouble is over. */
function _cvTidy(today) {
  const old = (d, n) => _wdDaysBetween(d, today) > n; let sum = 0, last = ''; const R = civicRows(), b = R.gb || { d: '2000-01-01', c: CV.start }; for (const k of civicKeys('g.')) if (old(R[k].d, CV.pages)) { if (R[k].d > b.d) { sum += R[k].c; if (R[k].d > last) last = R[k].d; } } if (last) { _cvPut('gb', { d: last, c: _cvClamp(b.c + sum, -99999, 99999) }); }
  for (const k of civicKeys('g.')) if (old(R[k].d, CV.pages)) _cvPut(k, null); for (const k of civicKeys('nw.')) if (old(k.slice(3, 13), CV.newsKeep)) _cvPut(k, null); for (const k of civicKeys('in.')) { const d = k.slice(3, 13), r = R[k]; if (old(d, 4)) _cvPut(k, null); else if (d < today && r.st === 0) _cvTroubleEnd(k, 'over', ''); } if (R.mt && R.mt.d < today) _cvPut('mt', null);
}
/** Is it the day of the election? Has the city had enough of its mayor? */
function _cvElection(today) {
  const R = civicRows(), day = R.day, el = R.el || { n: day.n + 8, st: 0, w: 'vell' }; if (!el.st && el.n - day.n <= CV.week * 2) { _cvPut('el', Object.assign({}, el, { st: 1 })); civicNewsPut('campaign', '', '', el.n - day.n); }
  if (day.n >= el.n) { const P = civicPolls(), was = civicOffice('mayor').who; let win = P.top[0], best = -1; for (const w of P.top) { const s = P.all[w] + (cvRoll('el|' + today + w) - .5) * .03; if (s > best) { best = s; win = w; } } _cvPut('of.mayor', { w: win, d: today }); if (civicIsPlayer(was) && win !== was) for (const k of ['treasurer', 'captain', 'editor']) if (civicIsPlayer(civicOffice(k).who)) _cvPut('of.' + k, { w: CV_OFFICES[k].npc, d: today }); _cvPut('el', { n: day.n + CV.week * CV.term, st: 0, w: win, d: today }); for (const k of [...civicKeys('ca.'), ...civicKeys('wk.')]) _cvPut(k, null); civicNewsPut(civicIsPlayer(win) ? 'elected' : win === was ? 'again' : 'elected-npc', '', win, Math.round(P.all[win] * 100)); if (civicIsPlayer(win)) _cvRep(win, 4); _cvEmit('office', { office: 'mayor', who: win }); return; }
  const mayor = civicOffice('mayor'); if (!mayor.player) return; const di = civicDistricts().map(d => R['di.' + d.id]).filter(Boolean), t = di.reduce((s, r) => s + r.t, 0) / di.length, low = R['fl.low'] ? Number(R['fl.low'].slice(1)) : 0, rep = (R['rp.' + mayor.who] || { n: 0 }).n; if (t < CV.recall || rep < -8) { if (low >= 2) { _cvPut('fl.low', null); _cvLose(mayor.who, 'recalled'); } else { _cvPut('fl.low', 'n' + (low + 1)); civicNewsPut('low', '', mayor.who); } } else if (low) _cvPut('fl.low', null);
}
/** The morning's papers: on the mayor's desk, and on the doorstep. */
function _cvPaper(today, gap) {
  const R = civicRows(), day = R.day; if (civicHolds('mayor') && !R.dk) { const can = Object.keys(CV_DESK).filter(k => !R['dk.' + k] || _wdDaysBetween(R['dk.' + k].d, today) > 24).filter(k => !CV_DESK[k].if || CV_DESK[k].if(R)); if (can.length) _cvPut('dk', { k: cvPick(can, 'dk|' + today), d: today }); }
  for (const k of civicKeys('g.')) { const r = R[k]; if (r.w === 'till' && r.x === 1 && r.d < today && cvRoll('tf|' + k + today) < .16 + day.n % 3 * .04) { _cvFound(k.slice(2), ''); break; } }
  for (const k of cvDaily(R, civicDistricts(), today, gap)) civicNewsPut(k[0], k[1], k[2], k[3]);
}
/** What a lender's money earned, handed over when they are here. */
function _cvReturns() { const today = _cvToday(), ds = civicDistricts(), R = civicRows(); let q = 0, n = 0; for (const D of ds) if (D.kind === 'quarter' || D.kind === 'town') { const r = R['di.' + D.id]; if (r) { q += r.s + r.t; n += 200; } } const good = n ? q / n : .5; for (const g of [{ tag: 'host', f: '' }, ..._cvGuests()]) { const r = R['iv.' + g.tag]; if (!r || r.d >= today) continue; const pay = Math.min(CV.investDay, Math.floor(r.c * CV.investPay * (.6 + good) + cvRoll('iv|' + today + g.tag))); _cvPut('iv.' + g.tag, Object.assign({}, r, { d: today })); if (pay > 0) _cvReply(g.f, { o: 'give', k: 'inv-' + today + '-' + g.tag, n: pay, t: `${pay} coin${pay === 1 ? '' : 's'} from the shop you put money into. Somebody has drawn a small face on the envelope.` }); } }

/* ---------- once a second, from the garden's own loop ---------- */
function _cvTick() {
  const r = _cvRole(); if (r === 'guest') { if (_cv.hiFor !== _glv.fid || !(_cv.W && _cv.W.day) && performance.now() - _cv.hiAt > 9000) { if (_cv.W0 !== _glv.fid) { _cv.W = null; _cv.who.clear(); } _cv.hiFor = _glv.fid; _cv.hiAt = performance.now(); civicDo({ o: 'hi' }); } _cvDues(); return; }
  if (_cv.hiFor) { _cv.hiFor = ''; _cv.W = null; _cv.W0 = ''; _cv.who.clear(); _cvChanged('*'); } if (r !== 'own') return;
  if (!civicReady()) { _cvBegin(); return; } if (civicGet('day').d < _cvToday()) _cvMorning(); else if (!_cv.began) { _cv.began = true; const R = civicRows(); if (civicDistricts().some(D => !R['di.' + D.id])) for (const D of civicDistricts()) if (!R['di.' + D.id]) _cvPut('di.' + D.id, cvFirst(D)); } _cvReturns(); _cvDues();
}
