/* ============================================================
   WHAT THERE IS TO EARN, the counting.
     ulFacts(fresh)      the numbers the table reads           ulCount(k)      one more of k (votes, dives, finds, parcels)
     ulSeen(k, id)       '' | the day you first saw a landmark ('mk'), a town ('tw'), took a ride ('rd')
     ulEarned(id)        '' | the day a row was earned          ulPart(row)     {n, of, done}
     ulWhy(kind)         '' = you may use it, or how to earn it (only ever says no when ALPHA_ALL is off)
     ulCheck()           writes down what has been earned, gives the gift, says so
   An earned row and a first visit are gifts given once (gpGrant): one key each, the same on all your devices. Counts of your own work are read, never written.
   ============================================================ */
const _ul = { F: null, at: 0, near: 0, bad: 0, marks: null, src: null, dive: 0, first: 0, vote: new Set() };
const _ulGr = (k) => { const g = _gdG(); const s = g.seen['pl.gr.' + k]; return s ? String(s) : ''; };
const ulSeen = (k, id) => _ulGr('v.' + k + '.' + id), ulEarned = (id) => _ulGr('ul.' + id);
function _ulSeenN(k) { const p = 'pl.gr.v.' + k + '.', s = _gdG().seen; let n = 0; for (const q in s) if (q.startsWith(p)) n++; return n; }
function ulCount(k, n) { gpSet('n.' + k, (Number(gpGet('n.' + k, 0)) || 0) + (n || 1)); _ul.F = null; }
function ulFacts(fresh) {
  const t = performance.now(); if (_ul.F && !fresh && t - _ul.at < 4000) return _ul.F; _ul.at = t; const f = gardenFacts(), num = (k) => Number(gpGet('n.' + k, 0)) || 0, F = { fishSp: f.fishSpecies || 0, fished: f.fished || 0, harvests: f.harvests || 0, planted: f.planted || 0, plants: f.plantsFound || 0, bugSp: f.bugSpecies || 0, crafted: f.crafted || 0, orders: f.ordersDone || 0 };
  F.votes = num('votes'); F.dives = num('dives'); F.finds = num('finds'); F.parcels = num('parcel'); F.summit = num('summit'); F.marks = _ulSeenN('mk'); F.towns = _ulSeenN('tw'); F.rides = _ulSeenN('rd');
  F.friends = 0; const W = _wdG(); for (const k in W) if (k.startsWith('fh.') && wdKinHeart(k.slice(3)) >= 2) F.friends++;
  F.wins = (gardenVenueFacts() || {})['garden.venueWins'] || 0; F.tables = 0; for (const g of GT_GAMES) F.tables += Number(gpGet('tg.' + g.id + '.w', 0)) || 0;
  F.stage = 0; F.houses = 0; if (typeof _foRole === 'function' && _foRole() === 'own') { for (const q of foTowns()) F.stage = Math.max(F.stage, q.stage, q.row.st | 0); F.houses = foKeys('h.').length; }
  let s = null; try { s = typeof gameAchFacts === 'function' ? gameAchFacts() : null; } catch (e) { s = null; } F.done = s ? s.done : 0; F.focusH = s ? s.focusHours : 0; F.streak = s ? s.bestStreak : 0; F.weeks = s ? s.reviews : 0; return (_ul.F = F);
}
function ulPart(r) { const n = ulFacts()[r.fact] || 0; return { n: Math.min(n, r.n), of: r.n, done: !!ulEarned(r.id) || n >= r.n }; }
/** Does something of this kind stand in the garden already? Then it is yours, whatever the table says. */
const _ulHas = (kind) => kind.startsWith('look:') ? foKeys('h.').some(k => foGet(k).lo === kind.slice(5)) : foKeys('t.').some(k => foGet(k).startsWith(kind + '|'));
function ulWhy(kind) { const r = UL_OPENS.get(kind); if (ALPHA_ALL || !r || gpVisiting() || ulEarned(r.id) || ulPart(r).done || _ulHas(kind)) return ''; const p = ulPart(r); return `${ulHow(r)} (${p.n} of ${p.of})`; }
/* ---------- writing it down ---------- */
function ulCheck() {
  if (gpVisiting() || !state.garden || !state.garden.since) return; ulFacts(true); const L = UL_ROWS.filter(r => !ulEarned(r.id) && (_ul.F[r.fact] || 0) >= r.n), first = !gpGet('ul.on'); if (first) gpSet('ul.on', _gdToday()); if (!L.length) return;
  for (const r of L) gpGrant('ul.' + r.id, Object.assign({}, r.gift || { 'mat:stone': 1 })); _dw.at = 0; gardenTickSoon(); if (gardenFun() === 'off') return;
  const see = { label: 'Catalogue', run: () => ulOpenPage(L[0].ch) }; if (first && L.length > 2) { gardenMessage(`${L.length} things in the catalogue are yours already, for what you have done so far.`, { icon: 'award', ms: 10000, action: see }); return; }
  const r = L.find(q => q.ch === 'mark') || L.find(q => q.ch === 'title') || L[0]; gardenSfx('level'); gardenMessage(L.length === 1 ? (r.ch === 'title' ? `You may call yourself “${r.name}” now. ${ulHow(r)}: done.` : `Earned: ${r.name}. ${ulHow(r)}: done.`) : `Earned: ${L.slice(0, 3).map(q => q.name).join(', ')}${L.length > 3 ? ` and ${L.length - 3} more` : ''}.`, { icon: 'award', ms: 9000, action: see });
  _gdEmit('unlock', { id: r.id }); const V = window.Vale3D; if (V && V.deeds && V.height && V.playing && (r.ch === 'mark' || r.ch === 'title') && gardenMotionOn()) V.deeds.rockets(_gw.px, _gw.py - 5, 4);
}
/* ---------- walking about: landmarks, towns, the top ---------- */
/** One row for each landmark by name (a pier in three pieces is one pier): {id, name, x, y, r, top}. By kind: a new map brings its own. */
function ulMarks() {
  const P = window.GardenCity7; if (!P || !P.marks) return []; if (_ul.src === P) return _ul.marks; _ul.src = P; const M = new Map(), OFF = /pylon|bridge-wide$/;
  for (const m of P.marks) { if (!m.name || OFF.test(m.kind)) continue; const id = m.kind.slice(5) + '-' + (gardenHash(m.name) % 46656).toString(36), q = { id, name: m.name, kind: m.kind, x: m.at[0], y: m.at[1], r: Math.max(m.foot ? Math.hypot(m.foot[0], m.foot[1]) / 2 : 3, 2) + 2.5, top: m.kind === 'mark-visitors-book' }; const o = M.get(id); if (o) o.at.push(q); else M.set(id, Object.assign(q, { at: [q] })); }
  return (_ul.marks = [...M.values()]);
}
const _ulTowns = () => { const P = window.GardenCity7; return ((P && P.towns) || []).filter(t => t.at && t.name); };
/** On the town's own ground: inside its edge. */
function _ulInTown(t, x, y) { const P = t.poly; if (!P || P.length < 3) return Math.hypot(t.at[0] - x, (t.at[1] - y) * .8) < 24; let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on; }
function _ulWalk() {
  if (typeof _gw === 'undefined' || !_gw.on || typeof gardenLayer === 'function' && gardenLayer()) return; const x = _gw.px, y = _gw.py, R = typeof gardenRiding === 'function' ? gardenRiding() : null, far = (q) => Math.hypot(q.x - x, (q.y - y) * .8);
  if (R) { const id = String(R.kind || R.id).replace(/[^a-z0-9-]/gi, '').slice(0, 24) + '-' + (gardenHash(String(R.id)) % 1296).toString(36); if (!ulSeen('rd', id) && gpGrant('v.rd.' + id, { 'mat:timber': 1, 'mat:stone': 1 })) { _ul.F = null; gpSet('rdn.' + id, String(R.name || 'A ride').slice(0, 40)); const n = String(R.name || 'this').replace(/^The /, 'the '); gpNote(R.wheels ? `First time with ${n}. There was a plank and a stone left in it, and they are yours.` : R.hopIn ? `First time in ${n}. Under the seat: a plank and a stone. They are yours.` : `First time on ${n}. The stub is good for a plank and a stone.`); } return; }
  const L = ulMarks(), m = L.find(q => q.at.some(p => far(p) < p.r)); if (m && _ul.near !== m.id) {
    _ul.near = m.id; if (!ulSeen('mk', m.id)) { const n = _ulSeenN('mk') + 1; if (gpGrant('v.mk.' + m.id, n % 10 === 0 ? { 'mat:timber': 4, 'mat:stone': 4 } : n % 2 ? { 'mat:stone': 1 } : { 'mat:timber': 1 })) { _ul.F = null; gpPay('landmark', { xp: 2 }); gpNote(`${m.name}. That makes ${n} of ${L.length} landmarks${n % 10 === 0 ? ', and somebody has left you four of everything' : ''}.`); } }
    if (m.top && gpGet('sum.day') !== _gdToday()) { gpSet('sum.day', _gdToday()); ulCount('summit'); gpPay('summit', { xp: 4, items: { 'mat:stone': 1 } }); gpNote('The top. There is nothing further up, which is a relief. You keep a stone from it.'); }
  } else if (!m) _ul.near = 0;
  if (gardenAfoot()) for (const t of _ulTowns()) if (!ulSeen('tw', t.id) && _ulInTown(t, x, y)) { if (gpGrant('v.tw.' + t.id, { 'mat:timber': 3 })) { _ul.F = null; gpNote(`${t.name}: a town you had not set foot in. Three planks from the committee of welcome.`); } break; }
}
/* ---------- the water, the council ---------- */
if (typeof gardenDive === 'function') { const f = gardenDive; gardenDive = function () { const was = _gdiv.down, r = f.apply(this, arguments); try { if (r && !was && _gdiv.down && performance.now() - _ul.dive > 15000) { _ul.dive = performance.now(); ulCount('dives'); const k = 'dv.' + _gdToday(); if (gpGet('dive.day') !== _gdToday()) { gpSet('dive.day', _gdToday()); gpPay(k.slice(0, 2), { xp: 2 }); } } } catch (e) { /* only counted */ } return r; }; }   // eslint-disable-line no-func-assign
if (typeof _gdivPick === 'function') { const f = _gdivPick; _gdivPick = function () { const r = f.apply(this, arguments); try { ulCount('finds'); } catch (e) { /* only counted */ } return r; }; }   // eslint-disable-line no-func-assign
if (typeof civicDo === 'function') { const f = civicDo; civicDo = function (op) { const r = f.apply(this, arguments); try { if (r && op && /^(speak|vote|stand)$/.test(op.o)) { const k = op.o + _gdToday(); if (!_ul.vote.has(k) && gpGet('cv.' + op.o) !== _gdToday()) { _ul.vote.add(k); gpSet('cv.' + op.o, _gdToday()); ulCount('votes'); gpPay('council', { xp: 3, items: { 'mat:stone': 1 } }); } } } catch (e) { /* only counted */ } return r; }; }   // eslint-disable-line no-func-assign
/* ---------- now and then ---------- */
let _ulTurn = 0;
setInterval(() => { if (document.hidden || typeof _gw === 'undefined' || !_gw.on || !state.garden || !state.garden.since) return; try { _ulWalk(); if (++_ulTurn % 6 === 0) ulCheck(); } catch (e) { if (!_ul.bad) { _ul.bad = 1; console.error('[unlocks]', e); } } }, 1000);
