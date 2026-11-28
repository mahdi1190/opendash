/* ============================================================
   FOLK TO PLAY WITH, step 11: friend treasure. In your own garden, E "Bury a tin here" on grass, sand or snow (or "Tuck a tin in" the
   reeds, a log pile, the hay or a hollow tree: by kind). Put one thing from your bag in it (a seed packet, a decoration, a fish or a bug,
   as a gift can be) or nothing but a note, and pick one to three clue cards from the true ones the game finds round the spot ("Near
   water", "By a seat", "On the sand": P3_CLUES, by kind and terrain). At most two tins out at once.
   A friend who visits (live, or your saved copy when you are out) is told "Sam has buried a tin for you" with the clues; a little chip
   says warmer or colder as they walk and a sparkle shows the way when they are close; at the spot E "Dig here": folk3's little chest
   comes up out of the soil, they take what is inside (on their own computer, once a tin round), may leave something of theirs, and
   their first name is scratched on the lid; the tin goes back for the next friend.
   - Live (you are in): their dig and what they leave go as the p3 intent (u 'tin'); your page puts it in the tin at once, and what they
     leave is out of their pockets only after your page says yes (as build2's museum gifts).
   - Your saved copy (you are out): what they leave goes as the friends' hidden gift at the tin's own cell; when you next open the garden,
     a gift at a tin's cell is folded into that tin (its ledger key written with nothing added to your bag, so the hidden parcel's glint
     skips it) and you are told who found it. Two friends digging it before you are back each take the thing: friends are trusted.
   - Your own tin: E at it: what is in it and whose names are on the lid; take its thing out, put something in, or dig it up for good
     (a treasure tin of your own to put out, once ever).
   Rule 17: where a tin can go by terrain (gardenTerrainTakes 'hole') or by a hideable kind; clues by kinds and terrain round the spot;
   warmer and colder by distance; nothing named.
   Rewards: the finder the thing and 1 XP; you 1 XP and the first time, the treasure tin; the ribbon "Buried treasure" (three finds).
   Saved: p3tin.<id> (a tin: { x, y, how, on, c, k, item, n, names, d }; a dug-up tin is kept as { gone, d }, so another device hears it),
   p3tinx (finds of your tins), p3tf.<host>.<tin> (on a friend's computer: the round they found), p3tfa.<host>.<tin>.<round> (told).
   ============================================================ */
const P3_TUCK_KINDS = Object.freeze(['reeds', 'log-pile', 'hay', 'hollow', 'hedge']);
const _p3b = { S: new Map(), chip: null, near: null, lastD: 0, word: '', sparkT: 0, chest: [], foldT: 0, spotKey: '', spotT: 0, spot: null, dev: false, told: '' };
/* ---------- your tins ---------- */
function _p3bTins(w) {
  const W = w || _p3W(), out = [];
  for (const k of Object.keys(W)) { if (!k.startsWith('p3tin.')) continue; const T = W[k]; if (T && !T.gone && Number.isFinite(T.x) && Number.isFinite(T.y)) out.push(Object.assign({ id: k.slice(6) }, T)); }
  return out.sort((a, b) => String(a.d || '').localeCompare(String(b.d || '')));
}
function _p3bSet(id, T) { const W = _p3W(); W['p3tin.' + id] = T; _p3Save(); }
function _p3bNewId() { return 't' + Math.floor(Math.random() * 2176782336).toString(36).slice(0, 7); }
/** What a gift item is called ('a packet of sweet peas', 'a perch'), and its bag key. */
function _p3bItemKey(k, item) { return k && item ? k + ':' + item : ''; }
function _p3bWhat(k, item) {
  if (!k || !item) return '';
  try { if (typeof _gscItemName === 'function') { const n = _gscItemName(k, item); return typeof _gscA === 'function' ? _gscA(n) : p3A(n); } } catch (e) { /* plain */ }
  return 'something';
}
/** Things from your bag that can go in a tin (what a gift can be): { k, item, name, art }, at most ten. */
function _p3bBag() {
  const out = []; let w = null; try { w = gardenWallet(); } catch (e) { return out; }
  for (const [key, n] of Object.entries(w.items || {})) {
    if (!(n >= 1) || out.length >= 10) continue;
    const c = key.indexOf(':'); if (c < 0) continue;
    const k = key.slice(0, c), item = key.slice(c + 1);
    if (!['seed', 'decor', 'fish', 'bug'].includes(k)) continue;
    try { if (typeof gsocGiftOk === 'function' && !gsocGiftOk(k, item)) continue; } catch (e) { continue; }
    let art = '';
    try {
      if (k === 'seed') art = gardenIconSvg(item, { kind: 'plant', stage: 4, px: 30 });
      else if (k === 'decor') art = gardenIconSvg(item, { kind: 'decor', px: 30 });
      else if (k === 'fish') { const d = GARDEN_FISH.find(x => item.startsWith(x.id + '-')); art = d ? gardenCatchSvg('fish', d.id, 30, { uid: 'p3bf' + d.id }) : ''; }
      else art = gardenCatchSvg('bug', item, 30, { uid: 'p3bb' + item });
    } catch (e) { art = ''; }
    out.push({ k, item, name: _p3bWhat(k, item), art });
  }
  return out;
}
/* ---------- where a tin can go, and which clues are true there ---------- */
function _p3bTuckAt(px, py) {
  let best = null, bd = 1.7;
  let L = []; try { L = gardenAffordThings(); } catch (e) { L = []; }
  for (const t of L) { if (!P3_TUCK_KINDS.includes(t.kind)) continue; const d = Math.hypot(t.x - px, (t.y - py) * 1.3); if (d < bd) { bd = d; best = t; } }
  if (!best) return null;
  let B = { x: best.x, y: best.y, w: best.w || 1 }; try { if (typeof gardenAffordDrawnBase === 'function') B = gardenAffordDrawnBase(best) || B; } catch (e) { /* the plan's */ }
  const K = typeof GARDEN_KINDS !== 'undefined' ? GARDEN_KINDS[best.kind] : null;
  return { x: B.x, y: B.y + 0.12, kind: best.kind, on: best.id, name: (K && K.name) || 'the ' + best.kind.replace(/-/g, ' ') };
}
function _p3bBuryOk(x, y) {
  try {
    if (typeof gardenZoneLockAt === 'function' && gardenZoneLockAt(Math.floor(x), Math.floor(y))) return false;
    if (!gardenTerrainTakes('hole', x, y)) return false;
    if (typeof _vfpBedAt === 'function' && _vfpBedAt(x, y)) return false;
    if (typeof gardenKitCovers === 'function' && gardenKitCovers(x, y)) return false;
  } catch (e) { return false; }
  return !_p3bTins().some(T => Math.hypot(T.x - x, T.y - y) < 3);
}
/** Where you stand now: a tin can be buried here, or tucked in a thing of a hideable kind beside you (looked at twice a second at most). */
function _p3bSpot(px, py) {
  const key = Math.round(px * 3) + ',' + Math.round(py * 3), now = performance.now();
  if (_p3b.spotKey === key && now - _p3b.spotT < 3000) return _p3b.spot;
  if (now - _p3b.spotT < 500 || p3Walking()) return _p3b.spotKey === key ? _p3b.spot : null;
  _p3b.spotKey = key; _p3b.spotT = now;
  const tk = _p3bTuckAt(px, py);
  _p3b.spot = tk && !_p3bTins().some(T => T.on === tk.on) ? Object.assign({ how: 'tuck' }, tk) : _p3bBuryOk(px, py) ? { how: 'bury', x: px, y: py } : null;
  return _p3b.spot;
}
function _p3bWet(x, y) { try { return /^(water|deep|shallows)$/.test(gardenTerrainAt(x, y)); } catch (e) { return false; } }
/** The clue cards true of a spot, in a sensible order (at most eight). */
function _p3bClues(x, y, tuck) {
  const out = [], T = (() => { try { return gardenAffordThings(); } catch (e) { return []; } })();
  const near = (kinds, r) => T.some(t => kinds.includes(t.kind) && Math.hypot(t.x - x, t.y - y) <= r);
  if (tuck && P3_CLUES['tuck-' + tuck]) out.push('tuck-' + tuck);
  let wet = false; for (const r of [1.2, 2.2, 3.2, 4]) { for (let a = 0; a < 8 && !wet; a++) wet = _p3bWet(x + Math.cos(a * Math.PI / 4) * r, y + Math.sin(a * Math.PI / 4) * r * 0.8); if (wet) break; }
  if (wet) out.push('water');
  let tree = false; try { tree = (typeof _p3aTrunks === 'function' ? _p3aTrunks() : []).some(t => Math.hypot(t.x - x, (t.y - y) * 1.2) < 4.2); } catch (e) { tree = false; }
  if (tree || T.some(t => /tree|oak/.test(String(t.kind || '')) && Math.hypot(t.x - x, t.y - y) < 4.2)) out.push('tree');
  if (near(['bench', 'seat', 'log-seat', 'stump', 'p3-log-bench', 'p3-fireside-bench'], 4)) out.push('seat');
  if (near(['lamp'], 4)) out.push('lamp');
  if (near(['well', 'pump', 'trough'], 4)) out.push('well');
  if (near(['signpost', 'milestone', 'notice-board'], 4)) out.push('sign');
  if (near(['stones'], 4)) out.push('stones');
  try { const t = gardenTerrainAt(x, y); if (t === 'sand') out.push('sand'); else if (t === 'snow') out.push('snow'); } catch (e) { /* plain */ }
  try { const D = p3Door(); if (D && D.house && Math.hypot(D.x - x, D.y - y) <= 10) out.push('house'); } catch (e) { /* none */ }
  try { const st = (gardenIslandData().anchors || {}).start || GARDEN_WORLD.start; if (st && Math.hypot(st.x + 0.5 - x, st.y + 0.5 - y) <= 12) out.push('start'); } catch (e) { /* none */ }
  try { const P = typeof gardenVillagePlaza === 'function' ? gardenVillagePlaza() : null; if (P && Math.hypot(P.cx - x, P.cy - y) <= 20 && Math.hypot(P.cx - x, P.cy - y) > 4) out.push('plaza'); } catch (e) { /* none */ }
  if (near(['lighthouse'], 25)) out.push('see-lighthouse');
  if (near(['mill'], 25)) out.push('see-mill');
  try { if (typeof _p3cFruitTrees === 'function' && _p3cFruitTrees().some(f => Math.hypot(f.x - x, f.y - y) < 4)) out.push('fruit'); } catch (e) { /* none */ }
  return out.slice(0, 8);
}
function _p3bCardArt(c) { const C = P3_CLUES[c]; return C && typeof _p3aPicSvg === 'function' ? _p3aPicSvg(C.pic) : ''; }
/* ---------- burying (your garden) ---------- */
function _p3bBury(spot) {
  const m = _p3.m; if (!m || m.visit || !spot) return false;
  if (_p3bTins().length >= 2) { p3Toast(P3_TIN_SAY.full, 'shovel'); return false; }
  const bag = _p3bBag();
  const pickThing = (T) => {
    T.say(P3_TIN_SAY.what, [{ label: P3_TIN_SAY.note, run: (T2) => _p3bPickClues(spot, null, T2) }]);
    if (!bag.length) return;
    const go = T.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give';
    for (const b of bag) { const x = document.createElement('button'); x.type = 'button'; x.className = 'wd-give-b'; x.title = b.name; x.setAttribute('aria-label', 'Put ' + b.name + ' in the tin'); x.innerHTML = b.art || esc(b.name); x.onclick = () => { box.remove(); _p3bPickClues(spot, b, T); }; box.appendChild(x); }
    go.parentNode.insertBefore(box, go);
  };
  try { const T = wdTalk({ name: 'A tin for your friends', art: '', lines: [spot.how === 'tuck' ? P3_TIN_SAY.tuck(spot.name) + '.' : 'A little tin box, to bury for a friend to find.'], actions: [], at: { x: spot.x, y: spot.y }, bye: 'Not now' }); if (T) pickThing(T); } catch (e) { return false; }
  return true;
}
function _p3bPickClues(spot, thing, T) {
  const cards = _p3bClues(spot.x, spot.y, spot.how === 'tuck' ? spot.kind : '');
  if (!cards.length) cards.push(spot.how === 'tuck' ? 'tuck-' + spot.kind : 'house');
  const chain = [];
  T.say(P3_TIN_SAY.clues, [{ label: P3_TIN_SAY.done, primary: true, run: () => { if (!chain.length) chain.push(cards[0]); wdTalkClose(true); _p3bDoBury(spot, thing, chain); } }]);
  const go = T.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give p3a-cards';
  for (const c of cards) {
    const C = P3_CLUES[c]; if (!C) continue;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wd-give-b p3a-card'; b.title = C.t; b.setAttribute('aria-label', C.t);
    b.innerHTML = _p3bCardArt(c) + `<small>${esc(C.t)}</small>`;
    b.onclick = () => { if (chain.length >= 3 || chain.includes(c)) return; chain.push(c); b.disabled = true; b.classList.add('is-on'); b.dataset.n = String(chain.length); if (chain.length === 3) { wdTalkClose(true); _p3bDoBury(spot, thing, chain); } };
    box.appendChild(b);
  }
  go.parentNode.insertBefore(box, go);
}
function _p3bDoBury(spot, thing, cards) {
  if (_p3bTins().length >= 2) { p3Toast(P3_TIN_SAY.full, 'shovel'); return; }
  const id = _p3bNewId(), k = thing ? thing.k : '', item = thing ? thing.item : '';
  if (k && item) { try { if (gardenHas(k + ':' + item) < 1) { p3Toast('That is not in your bag any more.', 'shovel'); return; } _gdLed('p3tin', { i: { [k + ':' + item]: -1 }, n: 1 }); _gdSave(); } catch (e) { return; } }
  _p3bSet(id, { x: +spot.x.toFixed(2), y: +spot.y.toFixed(2), how: spot.how, on: spot.on || '', c: cards.slice(0, 3), k, item, n: 0, names: [], d: _p3Today() });
  try { const W = GARDEN_WORLD; if (window.GardenNativeActions) GardenNativeActions.effect('soil', spot.x * W.cellW, W.sky + spot.y * W.cellH, { width: 26 }); gardenSfx('dig'); } catch (e) { /* quiet */ }
  p3Toast(spot.how === 'tuck' ? P3_TIN_SAY.tucked(cards.length) : P3_TIN_SAY.buried(cards.length), 'shovel');
  _p3b.spotT = 0; _p3bMarks(_p3.m);
}
/* ---------- your own tin: look in it ---------- */
function _p3bOpenMine(T0) {
  const T = _p3bTins().find(t => t.id === T0.id); if (!T) return;
  const names = T.names || [], lines = [T.k ? P3_TIN_SAY.inside(_p3bWhat(T.k, T.item)) : P3_TIN_SAY.empty, P3_TIN_SAY.lid(names)];
  const acts = [];
  if (T.k) acts.push({ label: P3_TIN_SAY.takeOut, primary: true, run: (C) => { const R = _p3W()['p3tin.' + T.id]; if (!R || !R.k) return; _gdLed('p3tin', { i: { [R.k + ':' + R.item]: 1 }, n: 1 }); _gdSave(); const what = _p3bWhat(R.k, R.item); R.k = ''; R.item = ''; _p3Save(); C.say(`You take out ${what}. It is in your bag.`, []); } });
  else acts.push({ label: P3_TIN_SAY.putIn, primary: true, run: (C) => {
    const bag = _p3bBag(); if (!bag.length) { C.say('Nothing in your bag that would fit. A seed packet, a decoration, a fish or a bug.', []); return; }
    C.say('What will you put in?', []);
    const go = C.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give';
    for (const b of bag) { const x = document.createElement('button'); x.type = 'button'; x.className = 'wd-give-b'; x.title = b.name; x.setAttribute('aria-label', 'Put ' + b.name + ' in the tin'); x.innerHTML = b.art || esc(b.name); x.onclick = () => { box.remove(); const R = _p3W()['p3tin.' + T.id]; if (!R || R.k || gardenHas(b.k + ':' + b.item) < 1) return; _gdLed('p3tin', { i: { [b.k + ':' + b.item]: -1 }, n: 1 }); _gdSave(); R.k = b.k; R.item = b.item; _p3Save(); C.say(`In it goes: ${b.name}. The lid clicks shut.`, []); }; box.appendChild(x); }
    go.parentNode.insertBefore(box, go);
  } });
  acts.push({ label: P3_TIN_SAY.upForGood, run: (C) => {
    const R = _p3W()['p3tin.' + T.id]; if (!R || R.gone) return;
    if (R.k) { _gdLed('p3tin', { i: { [R.k + ':' + R.item]: 1 }, n: 1 }); }
    _p3W()['p3tin.' + T.id] = { gone: 1, d: _p3Today() }; _p3Save(); try { _gdSave(); } catch (e) { /* saved with wd */ }
    const got = p3Grant('treasure-tin', { 'decor:p3-treasure-tin': 1 });
    try { _glFx(T.x, T.y, 'soil', {}); } catch (e) { /* quiet */ }
    C.say((R.k ? `You take out ${_p3bWhat(R.k, R.item)}, too. ` : '') + (got ? P3_TIN_SAY.forGood : 'You dig it up for good. The hole fills itself in, as holes do.'), []);
    _p3bMarks(_p3.m);
  } });
  try { wdTalk({ name: 'Your tin', art: '', lines, actions: acts, at: { x: T.x, y: T.y }, bye: 'Close' }); } catch (e) { /* fine */ }
}
/** A little patch of turned earth with a pebble on it where your own tin is (only you see it: friends have the clues). */
function _p3bMarkSvg(how) {
  const A = GART, r = A.rng('p3bm' + how);
  if (how === 'tuck') return A.P('#8a929a', A.rrect(-4, -5, 8, 4.6, 1)) + A.P('#b4bcc4', A.rect(-4, -5, 8, 1.2), 0.8) + A.P('#ffffff', A.ell(-2, -4.6, 1.2, 0.4), 0.6);
  let s = A.P('#6a4a30', A.ell(0, 0, 9, 2.6), 0.5) + A.P('#8a6a48', A.ell(-1, -0.6, 6.4, 1.8), 0.6);
  for (let i = 0; i < 4; i++) s += A.P(r() < 0.5 ? '#4a3220' : '#7a5a3a', A.circ((r() - 0.5) * 12, (r() - 0.5) * 2.4 - 0.4, 0.6 + r() * 0.5), 0.8);
  return s + A.P('#a8a090', A.ell(2, -1.6, 2.2, 1.4)) + A.P('#d0c8b6', A.ell(1.4, -2, 0.9, 0.5), 0.7);
}
function _p3bMarks(m) {
  const want = new Map(); if (m && !m.visit) for (const T of _p3bTins()) want.set(T.id, T);
  for (const [id, S] of _p3b.S) if (!want.has(id)) { try { S.remove(); } catch (e) { /* gone */ } _p3b.S.delete(id); }
  for (const [id, T] of want) if (!_p3b.S.has(id)) { try { _p3b.S.set(id, wdSprite({ id: 'p3b-' + id, x: T.x, y: T.y, still: true, ground: true, hit: 0.4, hitUp: 4, label: 'Your tin', cursor: 'hand', svg: _p3bMarkSvg(T.how), onClick: () => _p3bOpenMine(T), update() { } })); } catch (e) { /* no stage */ } }
}
/* ---------- a friend's tins, when you visit them ---------- */
function _p3bHostKey(m) { try { return String((typeof _gdv !== 'undefined' && _gdv.fid) || (m && m.visit && m.visit.fid) || 'host').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || 'host'; } catch (e) { return 'host'; } }
function _p3bHost() { try { return typeof _gdvFirst === 'function' ? _gdvFirst() : 'Your friend'; } catch (e) { return 'Your friend'; } }
/** Their tins from their snapshot (wd.ft and wd.fl, cleaned): { id, x, y, c, k, item, n, names }. On the console's practice run, your own. */
function _p3bTheirs(m) {
  let wd = null;
  if (_p3b.dev && !m.visit) { const out = {}; try { gardenP3Wire(_p3W(), out); } catch (e) { /* none */ } const clean = {}; try { gardenP3Clean(out, clean); } catch (e) { /* none */ } wd = clean; }
  else wd = typeof _wdTheir === 'function' ? _wdTheir(m) : null;
  const ft = wd && Array.isArray(wd.ft) ? wd.ft : [], fl = wd && Array.isArray(wd.fl) ? wd.fl : [];
  return ft.map((r, i) => ({ id: r[0], x: r[1] / 10, y: r[2] / 10, c: [r[3], r[4], r[5]].filter(c => c && P3_CLUES[c]), k: r[6] || '', item: r[7] || '', n: r[8] | 0, names: Array.isArray(fl[i]) ? fl[i] : [] }));
}
function _p3bGuestOn(m) { return !!m && (m.visit || _p3b.dev); }
function _p3bFoundThis(m, T) { return _p3W()['p3tf.' + _p3bHostKey(m) + '.' + T.id] === 'r' + T.n; }   // (dug this round: the next round, after someone else, it is there to find again)
/** Each second on a visit: told once about each tin as you arrive; the chip (warmer, colder) for the nearest one you have not found. */
function _p3bGuestTick(m) {
  const L = _p3bTheirs(m).filter(T => !_p3bFoundThis(m, T));
  const W = _p3W(), host = _p3bHost(), hk = _p3bHostKey(m);
  for (const T of L) { const k = 'p3tfa.' + hk + '.' + T.id + '.' + T.n; if (W[k]) continue; W[k] = m.today; _p3Save(); setTimeout(() => p3Ambient(P3_TIN_SAY.arrive(host, T.c.map(c => P3_CLUES[c].t)), 10000), 3400); break; }
  let best = null, bd = 1e9; for (const T of L) { const d = Math.hypot(T.x - _gw.px, (T.y - _gw.py) * 1.2); if (d < bd) { bd = d; best = T; } }
  if (!best || bd > 32 || (typeof gardenGameBusy === 'function' && gardenGameBusy()) || (typeof gardenSceneBusy === 'function' && gardenSceneBusy())) { _p3bChip(null); _p3b.near = null; return; }
  const prev = _p3b.near && _p3b.near.id === best.id ? _p3b.lastD : null;
  _p3b.near = best; _p3b.lastD = bd;
  const S = P3_TIN_SAY.warm, word = bd < 1.3 ? S.here : bd < 3.2 ? S.hot : prev == null ? S.same : bd < prev - 0.35 ? S.warmer : bd > prev + 0.35 ? S.colder : (_p3b.word || S.same);
  _p3b.word = word;
  _p3bChip({ name: P3_TIN_SAY.chip(host), line: best.c.map(c => P3_CLUES[c].t).join('. ') + '.', big: word });
  // a small sparkle on the way to it when you are close (one a second: an effect, nothing kept)
  if (bd < 6.5 && bd > 1.2) { const ux = (best.x - _gw.px) / bd, uy = (best.y - _gw.py) / bd, s = Math.min(1.6, bd * 0.5); try { _glFx(_gw.px + ux * s, _gw.py + uy * s * 0.8, 'sparkle', { lift: 6, n: 4 }); } catch (e) { /* quiet */ } }
}
/** The chip at the top of the garden (the games' look): who it is from, the clues, warmer or colder. */
function _p3bChip(v) {
  const box = typeof _ghBox === 'function' ? _ghBox() : null;
  if (!v || !box) { if (_p3b.chip) { _p3b.chip.remove(); _p3b.chip = null; } return; }
  let c = _p3b.chip;
  if (!c || !c.isConnected) { c = document.createElement('div'); c.className = 'gvg-chip p3b-chip'; c.setAttribute('role', 'status'); c.innerHTML = '<span class="gvg-ic" aria-hidden="true"></span><span class="gvg-tx"><b class="gvg-name"></b><span class="gvg-line"></span></span><span class="gvg-big" aria-live="polite"></span>'; c.querySelector('.gvg-ic').innerHTML = typeof icon === 'function' ? icon('shovel') : ''; c.addEventListener('pointerdown', (ev) => ev.stopPropagation()); box.appendChild(c); _p3b.chip = c; }
  const sig = v.name + '|' + v.line + '|' + v.big; if (c._sig === sig) return; c._sig = sig;
  c.querySelector('.gvg-name').textContent = v.name; c.querySelector('.gvg-line').textContent = v.line; c.querySelector('.gvg-big').textContent = v.big;
}
/** Dig at a friend's tin: the chest comes up; take what is inside, leave something of yours, your name on the lid. */
function _p3bDig(T, m) {
  const host = _p3bHost(), hk = _p3bHostKey(m), W = _p3W();
  _p3bChip(null);
  try { if (typeof _vghChest === 'function') { _vghChest({ dig: { x: T.x, y: T.y } }, _p3b.chest); setTimeout(() => { for (const S of _p3b.chest) { try { S.remove(); } catch (e) { /* gone */ } } _p3b.chest = []; }, 9000); } } catch (e) { /* quiet */ }
  W['p3tf.' + hk + '.' + T.id] = 'r' + T.n; _p3Save();
  const what = _p3bWhat(T.k, T.item);
  let got = false;
  if (T.k && T.item) { try { got = typeof gpGrant === 'function' && gpGrant('ft.' + hk + '.' + T.id + '.' + T.n, { [T.k + ':' + T.item]: 1 }); } catch (e) { got = false; } if (got && (T.k === 'fish' || T.k === 'bug') && typeof gardenCatchReceived === 'function') { try { gardenCatchReceived(T.k, T.item); } catch (e) { /* only the book */ } } }
  try { if (typeof _grGive === 'function') _grGive('p3.tinfind.' + hk.slice(0, 12) + T.id, { x: 1 }); } catch (e) { /* not ready */ }
  const lines = [T.k ? P3_TIN_SAY.inside(what) + (got ? ' It is in your bag now.' : '') : P3_TIN_SAY.empty, P3_TIN_SAY.lid(T.names)];
  const send = (b) => _p3bSendFind(T, m, b);
  setTimeout(() => {
    try {
      wdTalk({ name: P3_TIN_SAY.chip(host), art: '', lines, at: { x: T.x, y: T.y }, bye: P3_TIN_SAY.leaveNothing, onClose: () => send(null),
        actions: [{ label: P3_TIN_SAY.leave, primary: true, run: (C) => {
          const bag = _p3bBag(); if (!bag.length) { C.o.onClose = null; C.say(P3_TIN_SAY.yours, []); send(null); return; }
          C.say(P3_TIN_SAY.leaveWhat, []);
          const go = C.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give';
          for (const b of bag) { const x = document.createElement('button'); x.type = 'button'; x.className = 'wd-give-b'; x.title = b.name; x.setAttribute('aria-label', 'Leave ' + b.name); x.innerHTML = b.art || esc(b.name); x.onclick = () => { box.remove(); C.o.onClose = null; send(b); C.say(P3_TIN_SAY.thanks(T.names.length ? T.names[T.names.length - 1] : host), []); }; box.appendChild(x); }
          go.parentNode.insertBefore(box, go);
        } }] });
    } catch (e) { send(null); }
  }, 900);
}
/** What you leave (or nothing), and your name on the lid: live, the p3 intent (paid only when their page says yes); else the hidden gift
 *  at the tin's cell, folded into the tin when they next open their garden. */
function _p3bSendFind(T, m, b) {
  if (T._sent) return; T._sent = true;
  if (_p3b.dev && !m.visit) { p3Toast(b ? `(practice) You would leave ${b.name} in the tin.` : '(practice) Your name would go on the lid.', 'shovel'); return; }
  const x = Math.max(0, Math.min(GARDEN_WORLD.cols - 1, Math.floor(T.x))), y = Math.max(0, Math.min(GARDEN_WORLD.rows - 1, Math.floor(T.y)));
  try {
    if (typeof _glvLive === 'function' && _glvLive() && typeof _glvIntent === 'function') { _glvIntent('p3', Object.assign({ u: 'tin', p: T.id, x, y }, b ? { k: b.k, item: b.item } : {}), b ? b.k + ':' + b.item : undefined); return; }
  } catch (e) { /* the saved copy, then */ }
  if (!b) return;   // (their saved copy, and nothing left: they will see your name when you dig it live, or leave something next time)
  const fid = typeof _gdv !== 'undefined' ? _gdv.fid : '';
  if (!fid || typeof gardenSocialAct !== 'function' || typeof gsocGiftOk !== 'function' || !gsocGiftOk(b.k, b.item) || gardenHas(b.k + ':' + b.item) < 1) return;
  const g = _gdG(), key = 'gs.' + _p3Today() + '.' + Math.floor(Date.now()).toString(36) + Math.floor(Math.random() * 1e6).toString(36);   // clock-ok: a ledger key
  g.led[key] = { d: _p3Today(), k: 'gs', i: { [b.k + ':' + b.item]: -1 }, n: 1 }; try { _gdSave(); } catch (e) { /* saved later */ }
  gardenSocialAct(fid, 'gift', { k: b.k, item: b.item, x, y }, { quiet: true }).then((r) => { if (!r) { const gg = _gdG(); if (gg.led[key]) { delete gg.led[key]; try { _gdSave(); } catch (e) { /* later */ } } p3Toast(`It did not reach ${_p3bHost()}'s garden: ${b.name} is back in your bag.`, 'shovel'); } }).catch(() => { /* said by the social layer */ });
}
/** The host said yes (94-garden-live-2visit.js: the intent came back done). */
p3On('visitDone', (b, P) => { if (!P || !P.f || P.f.u !== 'tin') return; p3Toast(`Your name is scratched on ${_p3bHost()}’s tin now${P.f.k ? ', and your gift is inside' : ''}.`, 'shovel'); });
/* ---------- on your page: a friend found your tin (live), or their hidden gift came to a tin's cell (your saved copy) ---------- */
function _p3bFound(id, who, k, item, how) {
  const W = _p3W(), T = W['p3tin.' + id]; if (!T || T.gone) return false;
  const left = k && item ? { k, item } : null;
  T.k = left ? left.k : ''; T.item = left ? left.item : ''; T.n = Math.min(99, (Number(T.n) || 0) + 1);
  const name = String(who || 'A friend').slice(0, 16); T.names = (Array.isArray(T.names) ? T.names : []).filter(n => n !== name).concat(name).slice(-6);
  W.p3tinx = (Number(W.p3tinx) || 0) + 1; _p3Save();
  try { if (typeof _grGive === 'function') _grGive('p3.tinfound.' + id + '.' + T.n, { x: 1 }); } catch (e) { /* not ready */ }
  const first = p3Grant('treasure-tin', { 'decor:p3-treasure-tin': 1 });
  const where = T.c && T.c[0] && P3_CLUES[T.c[0]] ? P3_CLUES[T.c[0]].t.charAt(0).toLowerCase() + P3_CLUES[T.c[0]].t.slice(1) : '';
  setTimeout(() => { p3Toast(P3_TIN_SAY.found(name, where, left ? _p3bWhat(left.k, left.item) : ''), 'shovel'); if (first) setTimeout(() => p3Toast(P3_TIN_SAY.firstFind, 'gift'), 2400); }, how === 'live' ? 0 : 2600);
  return true;
}
p3On('host', (ev, put) => {
  const id = String(ev.p || ''), W = _p3W(), T = W['p3tin.' + id];
  if (!T || T.gone) return P3_TIN_SAY.gone;
  if (ev.k != null && !(typeof gsocGiftOk === 'function' && gsocGiftOk(ev.k, ev.item))) return 'That cannot go in a tin';
  const who = typeof _glhByName === 'function' ? _glhByName(ev.f) : 'A friend';
  _p3bFound(id, who, ev.k || '', ev.item || '', 'live');
  return put(typeof _gdMark === 'function' ? _gdMark([]) : null, { noUndo: true, k: ev.k, item: ev.item });
}, 'tin');
/** A friend's hidden gift lying at one of your tins' cells goes into that tin (your saved copy was dug while you were out). */
function _p3bFold() {
  const d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; if (!d || !Array.isArray(d.pending)) return;
  const tins = _p3bTins(); if (!tins.length) return;
  const g = _gdG(), done = [];
  for (const a of d.pending) {
    if (!a || a.t !== 'gift' || a.dir !== 'in' || !Number.isInteger(a.x) || !Number.isInteger(a.y) || g.led['gg.' + a.id]) continue;
    const T = tins.find(t => Math.floor(t.x) === a.x && Math.floor(t.y) === a.y); if (!T) continue;
    if (typeof gsocGiftOk === 'function' && !gsocGiftOk(a.k, a.item)) continue;
    g.led['gg.' + a.id] = { d: _p3Today(), k: 'gg', i: {}, n: 1 };   // (opened: nothing to your bag, it went in the tin; the hidden parcel's glint skips it)
    const who = typeof _gscFirst === 'function' ? _gscFirst(a.f) : 'A friend';
    _p3bFound(T.id, who, a.k, a.item, 'post'); done.push(a.id);
  }
  if (!done.length) return;
  try { _gdSave(); } catch (e) { /* saved with wd */ }
  d.pending = d.pending.filter(x => !done.includes(x.id));
  try { if (typeof _gscApi === 'function') _gscApi('/api/garden-social/applied', { ids: done }).catch(() => {}); } catch (e) { /* told next time */ }
}
/* ---------- the prompt's rows ---------- */
p3On('rows', (px, py) => {
  const m = _p3.m; if (!m || (typeof gardenGameBusy === 'function' && gardenGameBusy())) return [];
  if (typeof _gw !== 'undefined' && (_gw.boat || _gw.inRoom)) return [];
  if (_p3bGuestOn(m)) {
    const out = [];
    for (const T of _p3bTheirs(m)) { if (_p3bFoundThis(m, T) || Math.hypot(T.x - px, (T.y - py) * 1.2) > 1.3) continue; out.push({ key: 'p3b-dig:' + T.id, act: 'p3', src: 'p3b:' + T.id, run: () => _p3bDig(T, m), words: P3_TIN_SAY.dig, x: T.x, y: T.y, promptY: T.y - 1.6, pri: 1.2 }); }
    if (m.visit) return out;
  }
  const mine = _p3bTins().find(T => Math.hypot(T.x - px, (T.y - py) * 1.2) < 1.3);
  if (mine) return [{ key: 'p3b-mine:' + mine.id, act: 'p3', src: 'p3b:' + mine.id, run: () => _p3bOpenMine(mine), words: P3_TIN_SAY.look, x: mine.x, y: mine.y, promptY: mine.y - 1.6, pri: 0.7 }];
  if (_p3bTins().length >= 2) return [];
  const spot = _p3bSpot(px, py); if (!spot) return [];
  return [{ key: 'p3b-bury', act: 'p3', src: 'p3b:bury', run: () => _p3bBury(spot), words: spot.how === 'tuck' ? P3_TIN_SAY.tuck(spot.name) : P3_TIN_SAY.bury, x: spot.x, y: spot.y, promptY: spot.y - 1.8, pri: 0.25 }];
});
/* ---------- what friends see: your tins (wd.ft) and the names on their lids (wd.fl) ---------- */
p3On('wire', (w, out) => {
  const L = _p3bTins(w).slice(0, 2); if (!L.length) return;
  out.ft = L.map(T => [T.id, Math.round(T.x * 10), Math.round(T.y * 10), (T.c || [])[0] || '', (T.c || [])[1] || '', (T.c || [])[2] || '', T.k && T.item ? T.k : '', T.k && T.item ? T.item : '', Math.max(0, Math.min(99, T.n | 0))]);
  out.fl = L.map(T => (Array.isArray(T.names) ? T.names : []).map(n => String(n).slice(0, 16)).slice(-6));
});
p3On('tick', (m, n) => {
  if (_p3bGuestOn(m)) { try { _p3bGuestTick(m); } catch (e) { console.error('[p3folk] tin', e); } if (m.visit) return; }
  else if (_p3b.chip) _p3bChip(null);
  if (n % 4 === 2) { try { _p3bMarks(m); } catch (e) { /* drawn next time */ } }
});
p3On('frame', () => { const now = performance.now(); if (now - _p3b.foldT < 700) return; _p3b.foldT = now; const m = _p3.m; if (!m || m.visit) return; try { _p3bFold(); } catch (e) { /* next time */ } });
p3On('end', () => { for (const S of _p3b.S.values()) { try { S.remove(); } catch (e) { /* gone */ } } _p3b.S.clear(); _p3bChip(null); for (const S of _p3b.chest) { try { S.remove(); } catch (e) { /* gone */ } } _p3b.chest = []; _p3b.near = null; _p3b.dev = false; });
p3On('facts', () => ({ p3Tin: Number(_p3W().p3tinx) || 0 }));
p3On('dev', (what) => {
  const m = _p3M();
  if (what === 'spot') { _p3b.spotT = 0; _p3b.spotKey = ''; const s = _p3bSpot(_gw.px, _gw.py); return JSON.stringify({ spot: s, clues: s ? _p3bClues(s.x, s.y, s.how === 'tuck' ? s.kind : '') : [] }); }
  if (what === 'bury') { _p3b.spotT = 0; _p3b.spotKey = ''; const s = _p3bSpot(_gw.px, _gw.py); if (!s) return 'no room for a tin here'; const cards = _p3bClues(s.x, s.y, s.how === 'tuck' ? s.kind : '').slice(0, 2); _p3bDoBury(s, null, cards.length ? cards : ['house']); return JSON.stringify(_p3bTins()); }
  if (what === 'friend') { _p3b.dev = !_p3b.dev; _p3W()['p3tfa.host.' + ((_p3bTins()[0] || {}).id || '') + '.0'] = ''; return 'practice as a friend: ' + (_p3b.dev ? 'on (walk about: the chip says warmer or colder)' : 'off'); }
  if (what === 'wire') { const out = {}; gardenP3Wire(_p3W(), out); const clean = {}; gardenP3Clean(out, clean); return JSON.stringify({ out: { ft: out.ft, fl: out.fl }, clean: { ft: clean.ft, fl: clean.fl } }); }
  if (what === 'found') { const T = _p3bTins()[0]; if (!T) return 'no tin'; _p3bFound(T.id, 'Taylor', 'seed', 'sweet-pea', 'live'); return JSON.stringify(_p3bTins()[0]); }
  return JSON.stringify({ tins: _p3bTins(), guest: _p3bGuestOn(m) ? _p3bTheirs(m) : null });
}, 'tin');
