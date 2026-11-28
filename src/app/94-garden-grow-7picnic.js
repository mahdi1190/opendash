/* ============================================================
   GROW SOMETHING NEW, the long table (FUN-ROADMAP Phase 5, G3). Put the picnic rug on the grass and lay out a dish or two: within a
   minute or two a villager whose favourite things are there walks over, sits at the edge, says what they like about it, eats it,
   and leaves you something (a seed packet, a jar of theirs, a recipe) when they go back to their day. Some pairs of dishes make a
   feast: soup and a loaf, honey cake and flower tea. A feast needs two cooks: you and a friend, or the villager who loves the other
   half, who brings it.
     gardenGrowPicnicOpen(d)        a place's panel: what is laid out, what you could lay (dishes, jars, teas, honey), Pack up
     gardenGrowPicnicLay(d, item)   a dish onto the cloth (Undo, as ever); on a friend's, live, the intent `spread`
     gardenGrowPicnicFrame(now)     who comes (folk3's drive, typeof guarded: with no vale folk, picnics are for you, friends, pets)
     gardenGrowPicnicTick(m)        a picnic left a day packs itself up (nothing lost)
   Rule 17: a picnic place is any decoration whose id GROW_PICNIC lists (a rug, a tea table, a bistro set, the long table); where
   dishes stand and people sit are points on its own painted foot. Saved: wd 'gw.pc.<uid>' { d: [[code, by, at, item]], at, who },
   wd 'gw.pv.<day>' (who came today: one picnic a villager a day), disc 'gw.feast.<id>' (feasts had, for good).
   ============================================================ */
const _gwp = { open: null, place: null, runs: new Map(), came: new Map(), at: 0, lastUndo: null };
function gardenGrowPicnicOf(def) { return def ? GROW_PICNIC.places[def.id] || null : null; }
/** An item code for the cloth, and back: 'dish:soup' <-> 'd_soup', 'jar:jam-plum' <-> 'j_jam-plum', 'tea:mint_sage' -> 't_mint', 'honey:clover' -> 'h_clover'. */
function gardenGrowPicnicCode(item) {
  const s = String(item || '');
  let mm = /^dish:([a-z0-9-]{1,40})$/.exec(s); if (mm) return 'd_' + mm[1];
  mm = /^jar:([a-z0-9-]{1,40})$/.exec(s); if (mm) return 'j_' + mm[1];
  mm = /^tea:([a-z0-9-]{1,40})/.exec(s); if (mm) return 't_' + mm[1];
  if (s === 'honey') return 'h_garden';
  mm = /^honey:([a-z-]{3,25})$/.exec(s); if (mm) return 'h_' + mm[1];
  return '';
}
function _gwpItemOk(item) { const c = gardenGrowPicnicCode(item); return !!c && GROW_DISH_RE.test(c) && !/^dish:mash$/.test(String(item)); }
function _gwpRec(W, uid) { const r = W['gw.pc.' + uid]; return r && typeof r === 'object' && Array.isArray(r.d) ? r : null; }
/** Every picnic place in the garden you stand in, with what is on it: [{ d, P, codes, rec }]. A friend's from their copy (gw.pc). */
function gardenGrowPicnics(m) {
  const out = [];
  if (m.visit) {
    const s = m.visit.snap, rows = s && s.gw && Array.isArray(s.gw.pc) ? s.gw.pc : [];
    for (const d of m.decor || []) { const P = gardenGrowPicnicOf(d.def); if (!P) continue; const r = rows.find(q => q[0] === d.x && q[1] === d.y); out.push({ d, P, codes: r ? r[2].slice(0, P.n) : [], rec: null }); }
    return out;
  }
  const W = _gdG().wd;
  for (const d of m.decor || []) { const P = gardenGrowPicnicOf(d.def); if (!P) continue; const rec = _gwpRec(W, d.uid); out.push({ d, P, rec, codes: rec ? rec.d.map(r => r[0]).slice(0, P.n) : [] }); }
  return out;
}
function _gwpName(code, item) {
  const s = String(code || ''), id = s.slice(2);
  if (s.charAt(0) === 'd') { const d = typeof gpDish === 'function' ? gpDish(id) : null; return d ? d.name : 'A dish'; }
  if (s.charAt(0) === 'j') { const J = gardenGrowJar(id); return J ? J.name : 'A jar'; }
  if (s.charAt(0) === 't') return typeof _gwlTeaName === 'function' ? _gwlTeaName(item ? String(item).slice(4) : id) : 'Tea';
  if (s.charAt(0) === 'h') { const H = gardenGrowHoney(id); return H ? H.name.charAt(0).toUpperCase() + H.name.slice(1) : 'Honey'; }
  return 'Something';
}
function _gwpLower(t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; }

/* ---------- laying out, packing up ---------- */
function gardenGrowPicnicLay(d, item) {
  const m = gardenHere(), P = gardenGrowPicnicOf(d && d.def); if (!P) return _gdNo('You cannot lay a picnic there');
  if (!_gwpItemOk(item) || gardenHas(item) < 1) return _gdNo('Nothing like that in your bag');
  const code = gardenGrowPicnicCode(item);
  if (m.visit) {
    const who = _gwfFirst(m), s = m.visit.snap;
    if (!m.visit.live) return _gdNo(`Come when ${who} is in their garden, and you can lay a dish with them.`);
    if (!(s && s.gw && (s.gw.v || 1) >= 3)) return _gdNo(`${who}’s Freeflo has no picnics yet: once it is updated, you can.`);
    if (typeof _gdvHow === 'function' && !_gdvHow('spread')) return _gdNo(`${who}’s garden is not open for that just now.`);
    const here = gardenGrowPicnics(m).find(x => x.d.uid === d.uid); if (here && here.codes.length >= P.n) return _gdNo('The cloth is full');
    return _gdvDo('spread', { p: d.def.id, x: d.x, y: d.y, item: code }, item, typeof _ghNodeOf === 'function' ? _ghNodeOf(d.uid) : null);
  }
  const g = _gdG(), W = g.wd, key = 'gw.pc.' + d.uid, rec = _gwpRec(W, d.uid) || { d: [], at: m.now, who: [] };
  if (rec.d.length >= P.n) return _gdNo(P.n === 1 ? 'There is room for one dish' : `There is room for ${P.n} dishes`);
  const today = m.today, lk = 'gw.' + today + '.pl.' + _gdUid(''), mark = _gdMark([['wd', key], ['led', lk]]);
  const first = !rec.d.length;
  W[key] = Object.assign({}, rec, { d: rec.d.concat([[code, '', m.now, item]]), at: first ? m.now : rec.at, who: Array.isArray(rec.who) ? rec.who : [] });
  const lays = Object.keys(g.led).filter(k => k.startsWith('gw.' + today + '.pl.')).length;
  g.led[lk] = { d: today, k: 'gw', i: { [item]: -1 }, x: lays ? 0 : _gwcXp(g, today, GROW_PICNIC.xp.lay), n: 1 };
  try { if (typeof gartPlayerAct === 'function') gartPlayerAct('pick', 800); } catch (e) { /* a pose */ }
  const out = _gdDone(`${_gwpName(code, item)}, laid out`, 'laying out a dish', mark, { icon: 'utensils', quiet: true });
  _gwp.lastUndo = typeof _gd !== 'undefined' ? _gd.undo[_gd.undo.length - 1] : null;
  _gwpFeastCheck(m, d, W[key], '');
  return out;
}
/** Pack up: what is left on the cloth comes back to your bag. */
function gardenGrowPicnicPack(d, quiet) {
  const m = gardenModel(), g = _gdG(), W = g.wd, key = 'gw.pc.' + d.uid, rec = _gwpRec(W, d.uid); if (!rec) return _gdNo('Nothing laid out');
  const back = {}; for (const r of rec.d) if (r[3] && !String(r[1] || '').startsWith('v:') && !String(r[1] || '').startsWith('f:')) back[r[3]] = (back[r[3]] || 0) + 1;
  const today = m.today, lk = 'gw.' + today + '.pk.' + _gdUid(''), mark = _gdMark([['wd', key], ['led', lk]]);
  delete W[key];
  if (Object.keys(back).length) g.led[lk] = { d: today, k: 'gw', i: back, x: 0, n: 1 };
  for (const [id, R] of _gwp.runs) if (R.uid === d.uid) _gwpLeave(id, R, true);
  return _gdDone(quiet ? '' : Object.keys(back).length ? 'Packed up: what was left is back in your bag.' : 'Packed up.', 'packing up', mark, { icon: 'utensils', quiet: true });
}

/* ---------- the panel ---------- */
function gardenGrowPicnicOpen(d) {
  if (typeof openDialog !== 'function' || !d) return false;
  const m = gardenHere();
  if (typeof _gw !== 'undefined') { try { _gw.keys.clear(); _gw.path = []; } catch (e) { /* the walker */ } }
  try { gardenBubbleClose(); } catch (e) { /* none */ }
  _gwp.place = d.uid; _gwp.lastUndo = null;
  openDialog({
    title: m.visit ? `${_gwfFirst(m)}’s ${String(d.def.name).toLowerCase()}` : `The ${String(d.def.name).toLowerCase()}`, size: 'md', className: 'gd-popup gd-popup-picnic', keepOnOutside: false,
    body(el) { el.classList.add('gd-body', 'gd-popup-body', 'gw-picnic'); _gwp.open = el; _gwpPaint(); },
    onClose() { _gwp.open = null; _gwp.place = null; if (typeof _gdp !== 'undefined' && _gdp.root && _gdp.root.isConnected) { const box = _gdp.root.querySelector('.gd-stagebox'); if (box) box.focus({ preventScroll: true }); } },
  });
  return true;
}
function _gwpPaint() {
  const el = _gwp.open; if (!el) return;
  const m = gardenHere(), d = gardenDecorById(m, _gwp.place); el.textContent = '';
  if (!d) { el.appendChild(gpEl('p', 'muted', 'That has been moved.')); return; }
  const P = gardenGrowPicnicOf(d.def), here = gardenGrowPicnics(m).find(x => x.d.uid === d.uid), codes = here ? here.codes : [], visit = !!m.visit;
  const rec = here && here.rec, F = gardenGrowFeastOf(codes);
  el.appendChild(gpEl('p', 'gj-hand gw-larder-lead', visit ? `Lay one of yours beside ${_gwfFirst(m)}’s. Two cooks, one cloth: some pairs make a feast.` : codes.length ? 'Laid out. Villagers who like what is here may wander over and sit with you.' : 'Lay out a dish, a jar, a tea or some honey. The vale’s folk know a picnic when they smell one.'));
  const cloth = el.appendChild(gpEl('div', 'gw-cloth')); cloth.setAttribute('aria-label', 'On the cloth');
  for (let i = 0; i < P.n; i++) {
    const code = codes[i], r = rec && rec.d[i], c = cloth.appendChild(gpEl('div', 'gw-plate' + (code ? '' : ' is-empty')));
    if (!code) { c.innerHTML = '<span class="gw-plate-art" aria-hidden="true"></span><small class="muted">room for one more</small>'; continue; }
    const by = r && r[1] ? String(r[1]) : '', who = by.startsWith('v:') ? (typeof WD_FOLK_ROW !== 'undefined' && WD_FOLK_ROW.get(by.slice(2)) ? WD_FOLK_ROW.get(by.slice(2)).name : 'a villager') : by.startsWith('f:') ? _gwcFriendWhose(by.slice(2)).replace(/’s$/, '') : '';
    c.innerHTML = `<span class="gw-plate-art">${gardenGrowDishSvg(code, 64, r && r[3])}</span><b>${esc(_gwpName(code, r && r[3]))}</b>${who ? `<small class="gj-hand">brought by ${esc(who)}</small>` : ''}`;
  }
  if (F) el.appendChild(gpEl('p', 'gw-feastline', `A feast: ${F.name}. ${F.line}`));
  else if (!visit) { const half = codes.map(c => GROW_FEASTS.find(x => 'd_' + x.a === c || 'd_' + x.b === c)).find(Boolean); if (half) { const other = 'd_' + half.a === codes.find(c => c === 'd_' + half.a) ? half.b : half.a, od = typeof gpDish === 'function' ? gpDish(other) : null; el.appendChild(gpEl('p', 'gj-hand gw-feasthint', `With ${od ? _gwpLower(od.name) : 'its other half'} beside it, this would be a feast: ${half.name}. A friend could bring it, or someone who loves it might.`)); } }
  // what you could lay
  const bag = Object.entries(gardenWallet().items || {}).filter(([k, n]) => n >= 1 && _gwpItemOk(k)).sort((a, b) => a[0].localeCompare(b[0])).slice(0, 24);
  el.appendChild(gpEl('h4', 'gw-swap-sub', 'Lay out'));
  const mine = el.appendChild(gpEl('div', 'gw-swap-mine'));
  if (!bag.length) mine.appendChild(gpEl('p', 'muted', 'Nothing to lay out yet. Cook something at the pot, or bring a jar from your larder.'));
  for (const [k, n] of bag) {
    const code = gardenGrowPicnicCode(k), b = mine.appendChild(gpEl('button', 'gw-seedchip')); b.type = 'button'; b.disabled = codes.length >= P.n;
    b.innerHTML = `${gardenGrowDishSvg(code, 28, k)}<span>${esc(_gwpName(code, k))}</span><small>${Math.floor(n)}</small>`;
    b.setAttribute('aria-label', 'Lay out ' + _gwpName(code, k));
    b.onclick = () => { const r = gardenGrowPicnicLay(d, k); if (r && r.msg) gardenMessage(r.msg.replace(/\.?$/, '.'), { ambient: true, source: 'gw-picnic', icon: 'utensils' }); _gwpPaint(); };
  }
  const foot = el.appendChild(gpEl('div', 'gw-swap-foot'));
  if (!visit && codes.length) { const b = foot.appendChild(gpEl('button', 'btn btn-secondary', 'Pack up')); b.type = 'button'; b.onclick = () => { const r = gardenGrowPicnicPack(d); if (r && r.msg) gardenMessage(r.msg, { ambient: true, source: 'gw-picnic', icon: 'utensils' }); _gwpPaint(); }; }
  if (!visit && _gwp.lastUndo && typeof _gd !== 'undefined' && _gd.undo[_gd.undo.length - 1] === _gwp.lastUndo) { const u = foot.appendChild(gpEl('button', 'btn btn-ghost', 'Undo that')); u.type = 'button'; u.onclick = () => { if (gardenUndo()) _gwp.lastUndo = null; _gwpPaint(); }; }
  const seen = Object.keys(_gdG().disc).filter(k => /^gw\.feast\./.test(k)).length;
  el.appendChild(gpEl('p', 'muted gw-swap-yours', `Feasts had: ${seen} of ${GROW_FEASTS.length}. Each one is in Thistle’s kitchen, on the Larder page of your Field Journal.`));
}

/* ---------- who comes ---------- */
function _gwpScore(id, codes, m) {
  const T = GROW_TASTES[id]; if (!T) return 0;
  if (T.tods && !T.tods.includes(m.tod)) return 0;
  let s = 0; for (const c of codes) for (const t of gardenGrowTagsOf(c)) if (T.likes.includes(t)) s++;
  return s;
}
/** The seats round a place: points on its own foot that the feet can stand on (any layout). */
function _gwpSeats(d, P) {
  const fx = d.x + (d.def.w || 1) / 2, fy = d.y + (d.def.h || 1), all = [];
  for (const [dx, dy, face, view, seat] of P.seats) all.push({ x: fx + dx, y: fy + dy, face, view: view || 'e', seat: Number(seat) || 0 });
  const free = all.filter(s => typeof _gwFree !== 'function' || _gwFree(s.x, s.y));
  return free.length ? free : all;   // (a seat the feet cannot reach: the drive gets them as near as it can)
}
/** Once a frame (from the grow frame hook): every two seconds, the picnics of your own garden are looked at; nothing is made per frame. */
function gardenGrowPicnicFrame(now) {
  if (now - _gwp.at < 2000) return; _gwp.at = now;
  if (typeof gardenFolkDrive !== 'function' || typeof gardenFolkFree !== 'function') return;
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  if (!m || m.visit || m.worldPending) return;
  const W = _gdG().wd, wall = _gdNow(), today = m.today, came = Array.isArray(W['gw.pv.' + today]) ? W['gw.pv.' + today] : [];
  // visitors at their picnic: stay a while, eat, leave something, go back to their day
  for (const [id, R] of _gwp.runs) {
    const rec = _gwpRec(W, R.uid);
    if (!rec) { _gwpLeave(id, R, true); continue; }
    const D = typeof gardenFolkDriven === 'function' ? gardenFolkDriven(id) : null;
    if (!D || D.by !== 'picnic') { _gwp.runs.delete(id); _gwp.lost = [id, D ? D.by : 'released', R.phase]; continue; }   // (something stronger took them: a game, a scene; the picnic lets them go)
    if (R.phase === 'coming' && (now - R.t0 > 150000 || D.failed)) { _gwpLeave(id, R, true); continue; }   // (they never got there: no harm done)
    if (R.phase === 'sitting' && now >= R.until) _gwpEat(id, R, m);
  }
  if (_gwp.runs.size >= 3) return;
  for (const x of gardenGrowPicnics(m)) {
    if (!x.rec || !x.codes.length) continue;
    const rec = x.rec, who = Array.isArray(rec.who) ? rec.who : [], busy = [..._gwp.runs.values()].filter(R => R.uid === x.d.uid).length;
    if (who.length + busy >= GROW_PICNIC.perPicnic) continue;   // (two at most: the second may come while the first is still there)
    const rnd = gardenRand('gw-pc|' + x.d.uid + '|' + rec.at + '|' + (who.length + busy)), wait = (GROW_PICNIC.arriveS[0] + rnd() * (GROW_PICNIC.arriveS[1] - GROW_PICNIC.arriveS[0])) * 1000;
    const since = Math.max(Number(rec.at) || 0, Number(rec.lastLeft) || 0, _gwp.came.get(x.d.uid) || 0);
    if (wall - since < wait) continue;
    // the best match who is out and free, and has not been to a picnic today (half a feast laid: who loves the other half, first)
    const half = x.codes.length < x.P.n ? GROW_FEASTS.find(F => x.codes.includes('d_' + F.a) !== x.codes.includes('d_' + F.b)) : null;
    const missing = half ? (x.codes.includes('d_' + half.a) ? half.b : half.a) : '';
    let best = '', bs = 0;
    for (const id of Object.keys(GROW_TASTES)) {
      if (came.includes(id) || who.includes(id) || _gwp.runs.has(id)) continue;
      const T = GROW_TASTES[id], s = _gwpScore(id, x.codes, m) + (missing && (!T.tods || T.tods.includes(m.tod)) && (GROW_DISH_TAGS[missing] || []).some(t => T.likes.includes(t)) ? 2 : 0); if (s <= bs) continue;
      if (!gardenFolkFree(id, 'picnic')) continue;
      bs = s; best = id;
    }
    if (!best) continue;
    const seats = _gwpSeats(x.d, x.P), taken = new Set([..._gwp.runs.values()].filter(R => R.uid === x.d.uid).map(R => R.seat));
    const si = seats.findIndex((s, i) => !taken.has(i)); if (si < 0) continue;
    const seat = seats[si];
    const R = { uid: x.d.uid, seat: si, phase: 'coming', t0: now, until: 0, at: { x: seat.x, y: seat.y }, S: seat };
    const D = gardenFolkDrive(best, { to: { x: seat.x, y: seat.y }, gait: 'w', by: 'picnic', face: seat.face, view: seat.view, then: () => _gwpArrive(best, R) });
    if (!D) continue;
    _gwp.runs.set(best, R); _gwp.came.set(x.d.uid, wall);
    W['gw.pv.' + today] = came.concat([best]);
    for (const k of Object.keys(W)) { const mm = /^gw\.pv\.(\d{4}-\d{2}-\d{2})$/.exec(k); if (mm && mm[1] < _gdAddDays(today, -3)) delete W[k]; }
    _gdSaveQuiet();
    if (_gwp.runs.size >= 3) break;
  }
}
function _gwpNear(at) { try { return typeof _gw !== 'undefined' && _gw.on && Math.hypot(at.x - _gw.px, at.y - _gw.py) < GROW_PICNIC.near; } catch (e) { return false; } }
function _gwpFolkName(id) { const row = typeof WD_FOLK_ROW !== 'undefined' ? WD_FOLK_ROW.get(id) : null; return row ? String(row.name) : id.charAt(0).toUpperCase() + id.slice(1); }
function _gwpArrive(id, R) {
  if (_gwp.runs.get(id) !== R) return;
  try {
    if (typeof gardenFolkPose === 'function') gardenFolkPose(id, 'sit', R.S ? R.S.face : null);
    const D = typeof gardenFolkDriven === 'function' ? gardenFolkDriven(id) : null, V = typeof _vf3V === 'function' ? _vf3V(id) : null;
    if (D && R.S && R.S.seat > 0 && V && typeof _vfrSeatLift === 'function') D.lift = _vfrSeatLift(V, { seat: R.S.seat });   // (on a bench or a chair: at its seat's height)
    else if (D && V && V.row) D.lift = -Math.round((typeof gardenCastTop === 'function' ? gardenCastTop(V.row.cast) || 50 : 50) * 0.3 * (typeof GARDEN_ACTOR_SCALE === 'number' ? GARDEN_ACTOR_SCALE : 0.8));   // (on the grass: down to it, legs out, as anyone sits on a rug)
  } catch (e) { /* stood will do */ }
  const rnd = gardenRand('gw-stay|' + id + '|' + R.uid + '|' + R.t0);
  R.phase = 'sitting'; R.until = performance.now() + (GROW_PICNIC.stayS[0] + rnd() * (GROW_PICNIC.stayS[1] - GROW_PICNIC.stayS[0])) * 1000;
  const T = GROW_TASTES[id], W = _gdG().wd, rec = _gwpRec(W, R.uid);
  // a feast's other half: the villager who loves it brings it
  if (rec) {
    const codes = rec.d.map(r => r[0]), half = GROW_FEASTS.find(F => codes.includes('d_' + F.a) !== codes.includes('d_' + F.b));
    const P = gardenGrowPicnicOf((gardenDecorById(gardenModel(), R.uid) || {}).def);
    if (half && P && rec.d.length < P.n) {
      const missing = codes.includes('d_' + half.a) ? half.b : half.a;
      if ((GROW_DISH_TAGS[missing] || []).some(t => T.likes.includes(t))) {
        W['gw.pc.' + R.uid] = Object.assign({}, rec, { d: rec.d.concat([['d_' + missing, 'v:' + id, _gdNow(), '']]) });
        R.brought = missing; _gdSaveQuiet();
        const dd = typeof gpDish === 'function' ? gpDish(missing) : null;
        if (_gwpNear(R.at)) gardenMessage(`${_gwpFolkName(id)} brought ${dd ? _gwpLower(dd.name) : 'something'} to go with it.`, { ambient: true, source: 'gw-picnic', icon: 'utensils' });
        _gwpFeastCheck(gardenModel(), gardenDecorById(gardenModel(), R.uid), W['gw.pc.' + R.uid], id);
        return;
      }
    }
  }
  if (_gwpNear(R.at)) gardenMessage(`${_gwpFolkName(id)} sat down at your picnic. “${T.sit}”`, { ambient: true, source: 'gw-picnic', icon: 'utensils' });
}
/** They eat the thing they like best (it leaves the cloth), leave a gift and a little friendship, and go back to their day. */
function _gwpEat(id, R, m) {
  const g = _gdG(), W = g.wd, key = 'gw.pc.' + R.uid, rec = _gwpRec(W, R.uid), T = GROW_TASTES[id], today = m.today;
  if (rec && T) {
    let bi = -1, bs = 0;
    rec.d.forEach((r, i) => { if (String(r[1] || '').startsWith('v:')) return; let s = 0; for (const t of gardenGrowTagsOf(r[0])) if (T.likes.includes(t)) s++; if (s > bs) { bs = s; bi = i; } });
    const ate = bi >= 0 ? rec.d[bi] : null, left = rec.d.filter((r, i) => i !== bi && !(R.brought && r[1] === 'v:' + id));
    W[key] = Object.assign({}, rec, { d: left, who: (Array.isArray(rec.who) ? rec.who : []).concat([id]), lastLeft: _gdNow() });
    if (!left.length && ![..._gwp.runs.values()].some(Q => Q !== R && Q.uid === R.uid)) delete W[key];   // (an empty cloth is put away, once nobody is still sitting at it)
    // what they leave: a seed packet, a jar of their own, or a recipe on a scrap of paper
    const rnd = gardenRand('gw-gift|' + id + '|' + today + '|' + R.uid), lk = 'gw.' + today + '.pg.' + id;
    let line = '';
    if (!g.led[lk]) {
      let i = null;
      if (T.leave === 'jar') { const fruit = ['plum', 'blackcurrant', 'strawberry', 'raspberry', 'gooseberry'][Math.floor(rnd() * 5)]; i = { ['jar:jam-' + fruit]: 1 }; line = `a jar of their ${String(gardenPlant(fruit).name).toLowerCase()} jam`; }
      else if (T.leave === 'hint') { line = `a recipe on a scrap of paper: “${GROW_HINTS[Math.floor(rnd() * GROW_HINTS.length)]}”`; }
      else { const pool = GARDEN_PLANTS.filter(p => p.price > 0 && !p.unlock && !p.special && ['veg', 'herb', 'flower', 'fruit'].includes(p.cat) && gardenInSeason(p, m.season)); const p = pool.length ? pool[Math.floor(rnd() * pool.length)] : gardenPlant('carrot'); if (p) { i = { ['seed:' + p.id]: 1 }; line = `a packet of ${String(p.name).toLowerCase()} seed`; } }
      g.led[lk] = Object.assign({ d: today, k: 'gw', x: _gwcXp(g, today, GROW_PICNIC.xp.visit), n: 1 }, i ? { i } : {});
      try { if (typeof _wkAdd === 'function') _wkAdd(id, 1); } catch (e) { /* friendship is a nicety here */ }
    }
    _gdSave();
    if (_gwpNear(R.at)) gardenMessage(`${_gwpFolkName(id)} ate the ${ate ? _gwpLower(_gwpName(ate[0], ate[3])) : 'crumbs'}. “${T.thanks}”${line ? ` They left you ${line}.` : ''}`, { ambient: true, source: 'gw-picnic', icon: 'gift' });
  }
  _gwpLeave(id, R, false);
}
function _gwpLeave(id, R, quiet) {
  _gwp.runs.delete(id);
  try { if (typeof gardenFolkRelease === 'function') gardenFolkRelease(id, 'picnic'); } catch (e) { /* they find their own way back */ }
  void R; void quiet;
}
/** Two halves of a feast on one cloth, by two cooks (you and a friend, or a villager who brought the other half): a feast, once each. */
function _gwpFeastCheck(m, d, rec, villager) {
  if (!rec || !d) return;
  const F = gardenGrowFeastOf(rec.d.map(r => r[0])); if (!F) return;
  const rows = rec.d.filter(r => r[0] === 'd_' + F.a || r[0] === 'd_' + F.b), cooks = new Set(rows.map(r => String(r[1] || '')));
  if (cooks.size < 2) return;   // (one cook laid both halves: a nice spread, not yet a feast)
  const g = _gdG(), today = m.today, dk = 'gw.feast.' + F.id, fk = 'gw.' + today + '.fe.' + F.id; if (g.led[fk]) return;
  const first = !g.disc[dk]; if (first) g.disc[dk] = today;
  g.led[fk] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_PICNIC.xp.feast), n: 1 };
  _gdSaveQuiet();
  try { if (typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'feast', { p: F.id, x: d.x, y: d.y }); } catch (e) { /* only a flourish */ }
  try { if (typeof gartEmoteRun === 'function' && _gwpNear({ x: d.x, y: d.y })) gartEmoteRun('cheer', { quiet: true }); } catch (e) { /* a cheer */ }
  for (const [id, R] of _gwp.runs) { try { if (typeof gardenFolkPose === 'function') { gardenFolkPose(id, 'cheer'); setTimeout(() => { try { if (_gwp.runs.get(id) === R && R.phase === 'sitting') gardenFolkPose(id, 'sit', R.S ? R.S.face : null); } catch (e) { /* stood will do */ } }, 4200); } } catch (e) { /* only a flourish */ } }   // (a cheer, then back to their seat)
  const by = villager ? ` ${_gwpFolkName(villager)} brought the other half.` : String([...cooks].find(c => c.startsWith('f:')) || '') ? ' Two cooks, one cloth.' : '';
  _gdMoment({ kind: 'grow', icon: 'utensils', text: `A feast: ${F.name}!${by} ${F.line}${first ? ' It is in Thistle’s kitchen now, on the Larder page of your Field Journal.' : ''}` });
}
/** E at a picnic place. */
function _gwpActRows(px, py) {
  let m = null; try { m = gardenHere(); } catch (e) { return []; }
  if (!m || (m.visit && !m.visit.live && !m.visit.snap)) return [];
  const out = [];
  for (const x of gardenGrowPicnics(m)) {
    const d = x.d, w = d.def.w || 1, fx = d.x + w / 2, fy = d.y + (d.def.h || 1);
    if (Math.hypot(Math.max(0, Math.abs(fx - px) - w / 2 + 0.3), (fy - py) * 1.3) > 1.4) continue;
    const words = x.codes.length ? (m.visit ? `${_gwfFirst(m)}’s picnic: lay a dish beside theirs` : 'The picnic: lay out more, or pack up') : m.visit ? 'Lay out a dish' : 'Lay out a dish';
    out.push({ key: 'gw:picnic:' + d.uid, src: 'gw:picnic:' + d.uid, act: 'gw', words, x: fx, y: fy, pri: 0.75, run: () => { gardenGrowPicnicOpen(d); return true; } });
  }
  return out;
}
/** A picnic left a day packs itself up (nothing lost); your friends' picnics on your cloth are cleared with it. */
function gardenGrowPicnicTick(m) {
  const W = _gdG().wd; let changed = false;
  for (const k of Object.keys(W)) {
    const mm = /^gw\.pc\.([A-Za-z0-9_-]+)$/.exec(k); if (!mm) continue;
    const r = W[k]; if (!r || typeof r !== 'object' || !Array.isArray(r.d) || (!r.d.length && m.now - (Number(r.lastLeft) || Number(r.at) || 0) > 10 * 60000)) { delete W[k]; changed = true; continue; }   // (an empty cloth, everyone gone a while: put away)
    const placed = (m.decor || []).some(d => d.uid === mm[1]);
    if (!placed || m.now - (Number(r.at) || 0) > GROW_PICNIC.keepH * _GD_H) {
      const back = {}; for (const q of r.d) if (q[3] && !String(q[1] || '').startsWith('v:') && !String(q[1] || '').startsWith('f:')) back[q[3]] = (back[q[3]] || 0) + 1;
      delete W[k]; changed = true;
      if (Object.keys(back).length) _gdG().led['gw.' + m.today + '.pa.' + mm[1].slice(0, 12) + '.' + _gdUid('')] = { d: m.today, k: 'gw', i: back, x: 0, n: 1 };
    }
  }
  return changed ? { moments: [] } : null;
}
function gardenGrowPicnicFacts() { return { gwFeasts: Object.keys(_gdG().disc).filter(k => /^gw\.feast\./.test(k)).length }; }
/** The snapshot's gw.pc: picnics laid out [x, y, item codes]. */
function gardenGrowPicnicWire(m) { const out = []; try { for (const x of gardenGrowPicnics(m)) { if (!x.codes.length || out.length >= 4) continue; out.push([x.d.x, x.d.y, x.codes.slice(0, 4)]); } } catch (e) { /* a nicety */ } return out; }
/** A friend in your garden laid a dish on your cloth (intent `spread`): it goes on, "brought by Sam", and a feast may follow. */
function gardenGrowSpreadIntent(ev, put, m) {
  const d = (m.decor || []).find(q => q.x === ev.x && q.y === ev.y && q.def.id === ev.p); const P = gardenGrowPicnicOf(d && d.def); if (!P) return 'gone';
  if (!GROW_DISH_RE.test(String(ev.item || ''))) return 'kind';
  const g = _gdG(), W = g.wd, key = 'gw.pc.' + d.uid, rec = _gwpRec(W, d.uid) || { d: [], at: m.now, who: [] };
  if (rec.d.length >= P.n) return 'The cloth is full';
  const fk = gardenHash('gw|' + ev.f).toString(36), mark = _gdMark([['wd', key]]);
  W[key] = Object.assign({}, rec, { d: rec.d.concat([[String(ev.item), 'f:' + fk, m.now, '']]), at: rec.d.length ? rec.at : m.now, who: Array.isArray(rec.who) ? rec.who : [] });
  _gwpFeastCheck(m, d, W[key], '');
  return put(mark, { noUndo: true, u: d.uid, item: ev.item });
}
/** A dish on its plate (also a jar, a teapot, a pot of honey): the food in the colours of what it is. */
function gardenGrowDishSvg(code, px, item) {
  const s = String(code || ''), k = s.charAt(0), id = s.slice(2);
  if (k === 'j') return gardenGrowJarSvg3(id, px);
  if (k === 't') return gardenGrowTeaSvg(item || 'tea:' + id, px);
  if (k === 'h') return typeof gardenGrowJarSvg === 'function' ? gardenGrowJarSvg(id, px) : '';
  const d = typeof gpDish === 'function' ? gpDish(id) : null;
  return d && typeof gpDishSvg === 'function' ? gpDishSvg(d, px) : '';
}
