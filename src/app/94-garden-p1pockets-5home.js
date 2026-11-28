/* ============================================================
   PHASE 1: TANKS, CABINETS AND THE TROPHY WALL AT HOME (FUN-ROADMAP: "Your best catches swim in a tank at home (small, long or
   wall-sized) with plants and your own beach stones. Shelves and glass cases hold fossils, your biggest fish on a board with its weight,
   the first coin you earned. Hover and it says when and where. Villagers who visit stop at the thing they care about and say something").

   Pieces for your house (catalogue rows of cat home, 94-garden-0catalog.js; bought on the Home shelf, set out with Move things), each
   painted here in the house's own hand (HOUSE_ART), each doing what its KIND does (its fk), in any room of any house:
     tank       hf-fish-bowl (1 fish), hf-tank-long (4 fish, 3 shore things in its gravel), hf-tank-wall (8 fish, 4 in its gravel)
     terrarium  hf-terrarium (3 bugs)            cabinet  hf-glass-cabinet (8 finds: fossils, curios, shells, sea glass, polished stones)
     curios     hf-curio-shelf (4 small finds, and the first coin you earned, framed)
     trophy     hf-trophy-wall (your three heaviest fish ever, each on a board with its weight: it keeps itself up to date)
   What goes on show is the very catch: your best specimen of that kind and quality not on show already, so its plaque says its size,
   weight, day and where ("Pike, 82 cm, 4.2 kg. Caught on 12 Nov in the Mere, with Sam."). Fish, bugs, shells, glass, wood, stones and
   polished stones leave your pockets while on show and come back when taken out (a ledger line each way, with Undo); fossil pieces and
   curios stay yours and are kept on show (gardenP1Kept), as the museum keeps them.
   SAVES: g.wd['p1.dc.<piece uid>'] = { f: [[item, specimen key]], g: [[item]] (the gravel), by?: {index: friend id} }; ledger lines.
   Friends see it in the snapshot's p1.dc (ids and numbers only); live, they can put one of theirs in your tank as a gift (intent p1 / tank).
   ============================================================ */
const P1H_FKS = Object.freeze(['tank', 'terrarium', 'cabinet', 'curios', 'trophy']);
const _p1h = { warned: false };

/* ---------- the pieces' pictures (88-figure units round the foot; drawn at HOUSE_ART_K) ---------- */
const _p1hGlass = (T, x, y, w, h, a) => { T.rect(x, y, w, h, '#e8f6f4', a == null ? .12 : a); T.stroke(`M${x + w * .12} ${y + 3}l${w * .1} ${h - 6}`, '#ffffff', Math.max(2, w * .05), .22); T.stroke(`M${x + w * .3} ${y + 3}l${w * .04} ${h * .5}`, '#ffffff', Math.max(1, w * .02), .18); };
const _p1hWater = (T, x, y, w, h, c0, c1) => T.rect(x, y, w, h, T.lin(0, y, 0, y + h, [[0, c0 || '#9cd4d0'], [1, c1 || '#3a7a74']]));
const _p1hGravel = (T, x, y, w, h) => { T.rect(x, y, w, h, T.lin(0, y, 0, y + h, [[0, '#c8b48a'], [1, '#8a7650']])); for (let i = 0; i < w / 3; i++) T.ell(x + T.r() * w, y + T.r() * h, T.rnd(.8, 2), T.rnd(.6, 1.4), T.pick(['#e8dcc0', '#8a7a5a', '#a89878', '#6a6058']), .9); };
const _p1hWeed = (T, x, y, h, c) => { T.stroke(`M${x} ${y}q${T.rnd(-6, 6)} ${-h * .5} ${T.rnd(-4, 4)} ${-h}`, c || '#4f8a4a', 2.2); for (let k = 1; k < 4; k++) T.ell(x + T.rnd(-3, 3), y - k * h / 4, 3.4, 1.4, c || '#5a9a50', .85, T.rnd(-.8, .8)); };
if (typeof HOUSE_ART !== 'undefined') Object.assign(HOUSE_ART, {
  'hf-fish-bowl': { box: [-22, -46, 22, 4], draw(T) {
    T.soft(0, 1, 18, 3, .4);
    T.ell(0, -20, 19, 18, T.lin(0, -38, 0, -2, [[0, '#d8f0f0'], [1, '#bfe0e0']]), .5);
    T.clip('M-19 -20a19 18 0 1 0 38 0a19 18 0 1 0 -38 0', () => { _p1hWater(T, -20, -28, 40, 28, '#a8dcd8', '#4a8a84'); _p1hGravel(T, -20, -8, 40, 8); _p1hWeed(T, 9, -6, 16, '#4f8a4a'); });
    T.ell(0, -36, 12, 3, '#e8f6f4', .7); T.stroke('M-12 -36a12 3 0 0 0 24 0', '#ffffff', 1.2, .7);
    T.stroke('M-13 -28q-4 8 0 16', '#ffffff', 2.6, .5); T.ell(-9, -30, 2.4, 1.4, '#ffffff', .7);
    T.rrect(-14, -2, 28, 4, 2, '#6a4a2e');
  } },
  'hf-tank-long': { box: [-80, -122, 80, 6], draw(T) {
    T.soft(0, 2, 82, 6, .5);
    for (const x of [-72, 66]) T.rect(x, -38, 6, 38, '#5a3a20');
    T.rect(-78, -44, 156, 12, T.lin(0, -44, 0, -32, [[0, '#8a5a32'], [1, '#5a3a20']])); T.grain(-78, -44, 156, 12, '#3a2414', .3, false, 4);
    T.rect(-76, -28, 152, 4, '#4a2e18');
    _p1hWater(T, -72, -112, 144, 68, '#9cd4d0', '#2e6a64'); _p1hGravel(T, -72, -54, 144, 10);
    for (const [x, h] of [[-60, 30], [-50, 44], [52, 36], [60, 24], [-8, 18]]) _p1hWeed(T, x, -48, h);
    T.blob(36, -52, 9, 5, '#7a7a74', 1, 8, .3);
    _p1hGlass(T, -72, -112, 144, 68);
    T.rect(-76, -118, 152, 6, '#3a3a40'); T.rect(-76, -118, 152, 1.6, '#8a8a92', .6); for (const x of [-76, 72]) T.rect(x, -112, 4, 68, '#3a3a40');
  } },
  'hf-tank-wall': { box: [-146, -186, 146, 6], draw(T) {
    T.soft(0, 2, 150, 8, .55);
    T.rect(-144, -46, 288, 46, T.lin(0, -46, 0, 0, [[0, '#4a4a52'], [1, '#26262c']])); for (let x = -140; x < 140; x += 70) { T.rrect(x + 4, -38, 62, 32, 2, '#34343a'); T.rect(x + 4, -38, 62, 1.4, '#6a6a72', .6); }
    _p1hWater(T, -138, -176, 276, 126, '#8ac8d0', '#1e4a5a');
    T.clipRect(-138, -176, 276, 126, () => { for (let i = 0; i < 4; i++) T.rect(-120 + i * 70 + T.rnd(-10, 10), -176, 18, 126, '#ffffff', .07); });
    T.fill('M-138 -50V-66Q-80 -74 -20 -66T138 -70V-50Z', T.lin(0, -74, 0, -50, [[0, '#d8c89a'], [1, '#9a8a62']]));
    for (let i = 0; i < 40; i++) T.ell(T.rnd(-136, 136), T.rnd(-62, -52), T.rnd(1, 2.6), T.rnd(.8, 1.6), T.pick(['#e8dcc0', '#8a8478', '#b8a888']), .9);
    for (const [x, r] of [[-96, 14], [-30, 10], [70, 18], [112, 9]]) { T.blob(x, -62, r, r * .6, T.pick(['#7a7a74', '#6a6660']), 1, 9, .3); T.ell(x - r * .3, -66, r * .35, r * .18, '#ffffff', .18); }
    for (const [x, h] of [[-126, 70], [-112, 96], [-70, 40], [10, 54], [90, 84], [126, 62]]) _p1hWeed(T, x, -60, h, T.pick(['#3a6a2e', '#4f8a4a', '#6a8a3a']));
    _p1hGlass(T, -138, -176, 276, 126, .1);
    T.rect(-146, -184, 292, 10, T.lin(0, -184, 0, -174, [[0, '#5a5a62'], [1, '#2a2a30']])); for (const x of [-146, 138]) T.rect(x, -176, 8, 130, '#2e2e34'); T.rect(-2, -176, 4, 126, '#2e2e34', .8);
    for (const x of [-90, 0, 90]) T.ell(x, -174, 16, 2.6, '#fff4c8', .55);
  } },
  'hf-terrarium': { box: [-30, -53, 30, 4], draw(T) {
    T.soft(0, 1, 26, 3, .4);
    T.rect(-27, -10, 54, 10, T.lin(0, -10, 0, 0, [[0, '#7a5432'], [1, '#4a2e18']]));
    T.rect(-25, -22, 50, 12, T.lin(0, -22, 0, -10, [[0, '#6a4a2a'], [1, '#3a2614']]));
    T.blob(-10, -22, 12, 4, '#4f8a3a', .95, 7, .5); T.blob(12, -21, 9, 3, '#6aa058', .95, 7, .5); T.stroke('M-18 -18l22 -14', '#6a4a2a', 2.4); T.ell(14, -26, 4, 2.4, '#8a6a4a');
    T.rect(-25, -48, 50, 26, '#e8f4f2', .12); _p1hGlass(T, -25, -48, 50, 38, .08); T.stroke('M-25 -10V-48H25V-10', '#e8f4f2', 1.4, .55);
    T.fill('M-28 -48L0 -53L28 -48Z', '#7a5432'); T.rect(-27, -49, 54, 3, '#5a3a20');
  } },
  'hf-glass-cabinet': { box: [-50, -164, 50, 6], draw(T) {
    T.soft(0, 2, 52, 5, .5);
    T.rect(-48, -160, 96, 160, T.lin(-48, 0, 48, 0, [[0, '#7a5030'], [.5, '#5a3820'], [1, '#3a2412']]));
    T.rect(-42, -152, 84, 136, '#2a1a10');
    for (const y of [-118, -84, -50]) { T.rect(-42, y, 84, 4, '#8a6038'); T.rect(-42, y, 84, 1.2, '#c8905a', .6); }
    T.rect(-42, -18, 84, 4, '#8a6038');
    T.glow(0, -150, 60, '#ffe8b0', .28);
    _p1hGlass(T, -42, -152, 84, 136, .1); T.rect(-1, -152, 2, 136, '#5a3820');
    T.rect(-50, -164, 100, 8, T.lin(0, -164, 0, -156, [[0, '#9a6a3e'], [1, '#5a3a20']])); T.rect(-50, -10, 100, 10, '#4a2e18');
    T.ell(-6, -84, 2, 2, '#d8b45a'); T.ell(6, -84, 2, 2, '#d8b45a');
  } },
  'hf-curio-shelf': { box: [-60, -58, 60, 4], draw(T) {
    T.soft(0, 2, 56, 3, .3);
    T.rect(-58, -14, 116, 10, T.lin(0, -14, 0, -4, [[0, '#a8784a'], [1, '#6a4426']])); T.rect(-58, -14, 116, 1.6, '#e0b07a', .6);
    for (const x of [-48, 48]) T.fill(`M${x - 4} -4L${x + 4} -4L${x} 4Z`, '#5a3a20');
    T.rrect(-56, -50, 26, 32, 2, '#c8a050'); T.rrect(-53, -47, 20, 26, 1.5, '#2a3a2a');   // the first coin's frame (the coin is drawn on it)
    T.ell(-43, -34, 6.4, 6.4, T.rad(-45, -36, 7, [[0, '#fff0b0'], [.6, '#d8a840'], [1, '#8a6020']])); T.ell(-43, -34, 4.4, 4.4, '#c8962e', .6); T.stroke('M-45 -35h4M-43 -37v4', '#8a6020', .8, .8);
  } },
  'hf-trophy-wall': { box: [-96, -80, 96, 4], draw(T) {
    for (const x of [-62, 0, 62]) {
      T.soft(x, 2, 30, 3, .28);
      T.rrect(x - 28, -72, 56, 62, 5, T.lin(x - 28, -72, x + 28, -10, [[0, '#7a4a2a'], [1, '#4a2a16']])); T.grain(x - 28, -72, 56, 62, '#2a1408', .3, false, 4);
      T.rrect(x - 24, -68, 48, 54, 4, '#5a3420', .6); T.rect(x - 22, -66, 44, 1.6, '#a8704a', .5);
      T.rrect(x - 13, -22, 26, 8, 1.6, T.lin(x - 13, -22, x + 13, -14, [[0, '#f4d890'], [.5, '#c89a3e'], [1, '#8a6020']]));
    }
  } },
});

/* ---------- what a display holds ---------- */
const _P1H_WING = Object.freeze({ fish: 'f', bug: 'b', fos: 'o', cur: 'c', sh: 's', ts: 't' });
function _p1hKindOf(item) { const k = String(item || ''), i = k.indexOf(':'); return i < 0 ? '' : k.slice(0, i); }
function _p1hIdOf(item) { const k = String(item || ''), i = k.indexOf(':'); if (i < 0) return ''; const id = k.slice(i + 1); return _p1hKindOf(item) === 'fish' ? id.replace(/-[0-3]$/, '') : id; }
function _p1hKept(item) { const r = typeof gardenB2Class === 'function' ? gardenB2Class(item) : null; return !!(r && r.keep); }
function _p1hFk(p) { const sh = houseShape(gardenDecor(p.d)); return sh && P1_HOME[sh.fk] ? sh.fk : ''; }
function _p1hHold(d) { return P1_HOME_HOLD[d] || [3, 0]; }
function _p1hEntry(uid) { const v = _gdG().wd['p1.dc.' + uid]; return v && typeof v === 'object' ? v : null; }
/** Your best specimen of a fish or bug, of this quality, not on show already: its record key, or ''. */
function _p1hSpec(item, taken) {
  try {
    const kind = _p1hKindOf(item), fp = kind === 'fish' ? gardenFishParse(item) : null, id = _p1hIdOf(item), k = kind === 'bug' ? 'b' : 'f';
    let best = '', bs = -1;
    for (const r of gardenSpecRows()) { if (r.k !== k || r.i !== id || r.s || taken.has(r.key) || (fp && (Number(r.q) || 0) !== fp.q)) continue; const s = gardenSpecScore(r); if (s > bs) { bs = s; best = r.key; } }
    return best;
  } catch (e) { return ''; }
}
function _p1hTaken() { const out = new Set(); for (const [k, v] of Object.entries(_gdG().wd)) if (k.startsWith('p1.dc.') && v && Array.isArray(v.f)) for (const r of v.f) if (r && r[1]) out.add(r[1]); return out; }
/** A display's contents as rows: { w, id, item, sp (its specimen record), q, v, cm, g, by, gravel, coin, auto }. Yours, or your friend's. */
function _p1hRows(p) {
  const fk = _p1hFk(p); if (!fk) return [];
  if (p1Visiting()) {
    let snap = null; try { const m = gardenHere(); snap = m.visit && m.visit.snap; } catch (e) { snap = null; }
    const dc = (snap && snap.p1 && snap.p1.dc) || [];
    return dc.filter(r => r[0] === p.u).map((r, i) => ({ w: r[1], id: r[2], cm: r[3], q: r[4], v: r[5] === '-' ? '' : r[5], g: r[6], gravel: r[1] === 's' && fk === 'tank', i }));
  }
  if (fk === 'trophy') return _p1hTrophies();
  const E = _p1hEntry(p.u), out = [], g = _gdG();
  if (fk === 'curios') out.push({ w: 'coin', id: 'first-coin', coin: true, auto: true, d: g.since || '' });
  for (const [i, r] of ((E && E.f) || []).entries()) { const item = r && r[0]; if (!item) continue; const kind = _p1hKindOf(item), sp = r[1] && g.sp[r[1]] ? g.sp[r[1]] : null; out.push({ w: _P1H_WING[kind] || 'c', id: _p1hIdOf(item), item, sp, spKey: r[1] || '', q: kind === 'fish' ? (gardenFishParse(item) || {}).q || 0 : 0, v: sp && sp.v || '', cm: sp ? Number(sp.c) || 0 : 0, g: sp ? Number(sp.g) || 0 : 0, by: E.by && E.by[i] || '', i }); }
  for (const [i, r] of ((E && E.g) || []).entries()) { const item = r && r[0]; if (!item) continue; out.push({ w: 's', id: _p1hIdOf(item), item, gravel: true, gi: i }); }
  return out;
}
/** Your three heaviest fish ever (their specimen records), heaviest first. */
function _p1hTrophies() {
  try { return gardenSpecRows().filter(r => r.k === 'f' && Number(r.g) > 0 && gardenFishDef(r.i) && gardenFishDef(r.i).cat === 'fish').sort((a, b) => Number(b.g) - Number(a.g)).slice(0, 3).map((r, i) => ({ w: 'f', id: r.i, sp: r, cm: Number(r.c) || 0, g: Number(r.g) || 0, q: Number(r.q) || 0, v: r.v || '', auto: true, i })); } catch (e) { return []; }
}
/** The words on a plaque: "Pike, 82 cm, 4.2 kg. Caught on 12 Nov in the Mere, with Sam." */
function _p1hPlaque(r, fk) {
  if (r.coin) return `The first coin you ever earned${r.d ? ', on ' + gardenSpecDay(r.d).replace(/ \d{4}$/, '') : ''}. Framed, because it deserves it.`;
  const kind = r.w === 'f' ? 'fish' : 'bug', name = r.w === 'f' || r.w === 'b' ? (typeof gardenSpecName === 'function' ? gardenSpecName(kind, r.id, r.v) || gardenMuseumName(r.w, r.id) : gardenMuseumName(r.w, r.id)) : gardenMuseumName(r.w, r.id);
  const bits = [name];
  if ((r.w === 'f' || r.w === 'b') && r.cm) bits.push(gardenSpecSize(kind, r.cm));
  if ((r.w === 'f' || r.w === 'b') && r.g) bits.push(gardenSpecWeight(kind, r.g));
  let line = bits.join(', ') + '.';
  const sp = r.sp;
  if (sp) { const where = gardenSpecWhere(sp), withw = gardenSpecWith(sp), day = gardenSpecDay(sp.d).replace(/ \d{4}$/, ''); line += ` ${r.w === 'b' ? 'Netted' : 'Caught'}${day ? ' on ' + day : ''}${where ? ' ' + where : ''}${withw ? ', ' + withw : ''}.`; }
  else if (r.w !== 'f' && r.w !== 'b') { const fact = typeof _gb2mFact === 'function' ? _gb2mFact(r.w, r.id) : ''; if (fact) line += ' ' + fact; }
  if (r.by) line += ` From ${typeof _gscFirst === 'function' ? _gscFirst(r.by) : 'a friend'}.`;
  if (fk === 'trophy' && r.i === 0) line = 'Your heaviest ever: ' + line.charAt(0).toLowerCase() + line.slice(1);
  return line;
}
function _p1hCount(rows) { return rows.filter(r => !r.auto).length; }
function _p1hWords(p) {
  const fk = _p1hFk(p), rows = _p1hRows(p), n = _p1hCount(rows), H = P1_HOME[fk];
  if (fk === 'trophy') return rows.length ? 'Look at the trophies' : 'Look at the trophy wall';
  if (p1Visiting()) return n ? H.look : 'Look at it';
  const [main] = _p1hHold(p.d), room = rows.filter(r => !r.auto && !r.gravel).length < main;
  return n ? H.look : room ? H.words : H.look;
}

/* ---------- using one: look, put something in, take one out ---------- */
function _p1hUse(R, S, p, sh) {
  const fk = sh.fk, rows = _p1hRows(p), H = P1_HOME[fk], name = houseLowName(gardenDecor(p.d));
  if (p1Visiting()) {
    // live, you may put one of yours in your friend's display as a gift (their page says yes first)
    const live = typeof _glvLive === 'function' && _glvLive() && fk !== 'trophy', cand = live ? _p1hCandidates(p, fk) : [];
    if (!rows.length && !cand.length) { _grmSay(`Your friend’s ${name}. Nothing on show in it yet.`, 5000); return; }
    if (!cand.length) { _p1hLook(S, p, rows, fk); return; }
    const opts = (rows.length ? ['Look at it'] : []).concat(['Give them one of yours', 'Never mind']);
    _grmAsk(`Your friend’s ${name}${rows.length ? ': ' + _p1hSummary(rows) : ''}.`, opts, i => { const o = opts[i]; if (o === 'Look at it') _p1hLook(S, p, rows, fk); else if (o === 'Give them one of yours') _grmAsk(`What do you give them for their ${name}?`, cand.map(c => c.name).concat(['Never mind']), j => { const c = cand[j]; if (!c) return; const r = _gdvDo('p1', { item: 'tank', u: p.u, p: _p1hKindOf(c.item) + '_' + _p1hIdOf(c.item) + (_p1hKindOf(c.item) === 'fish' ? '-' + ((gardenFishParse(c.item) || {}).q || 0) : '') }, c.item); if (r && r.ok !== false) _grmSay(`You hand over the ${c.name.toLowerCase()}…`, 4000); else _grmSay((r && r.msg) || 'That did not work. Try again.', 4000); }); });
    return;
  }
  if (fk === 'trophy') { if (!rows.length) { _grmSay('The trophy wall waits for your first fish. The heaviest three you ever catch go up on it by themselves.', 7000); return; } _p1hLook(S, p, rows, fk); return; }
  const opts = [], acts = [];
  if (_p1hCount(rows) || rows.some(r => r.coin)) { opts.push('Look at it'); acts.push(() => _p1hLook(S, p, rows, fk)); }
  const cand = _p1hCandidates(p, fk);
  if (cand.length) { opts.push(H.words); acts.push(() => _p1hChoose(R, S, p, fk, cand)); }
  if (_p1hCount(rows)) { opts.push('Take one out'); acts.push(() => _p1hChooseOut(R, S, p, fk, rows)); }
  if (!opts.length) { _grmSay(fk === 'tank' ? `The ${name} is empty. Catch a fish and bring it home in your pockets.` : fk === 'terrarium' ? `The ${name} is empty. Net a bug and bring it home in your pockets.` : `The ${name} is empty. Bring home a fossil, a curio, a shell or a polished stone in your pockets.`, 7000); return; }
  if (opts.length === 1) { acts[0](); return; }
  opts.push('Never mind'); acts.push(() => {});
  _grmAsk(`Your ${name}${_p1hCount(rows) ? ': ' + _p1hSummary(rows) : ''}.`, opts, i => acts[i] && acts[i]());
}
function _p1hSummary(rows) {
  const f = rows.filter(r => r.w === 'f' && !r.gravel).length, b = rows.filter(r => r.w === 'b').length, o = rows.filter(r => !r.auto && r.w !== 'f' && r.w !== 'b').length;
  return [f ? `${f} fish` : '', b ? `${b} bug${b === 1 ? '' : 's'}` : '', o ? `${o} find${o === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ') || 'empty';
}
/** One plaque a press: the next thing in it each time you look. */
function _p1hLook(S, p, rows, fk) {
  const list = rows.filter(r => !r.gravel || fk !== 'tank').concat(rows.filter(r => r.gravel && fk === 'tank'));
  if (!list.length) { _grmSay('Nothing on show in it yet.', 4000); return; }
  S.p1look = S.p1look || new Map(); const k = (S.p1look.get(p.u) || 0) % list.length; S.p1look.set(p.u, k + 1);
  const r = list[k];
  _grmSay((list.length > 1 ? `(${k + 1} of ${list.length}) ` : '') + _p1hPlaque(r, fk), 9000);
  try { if (typeof _hsKick === 'function') _hsKick(S, p); } catch (e) { /* only a wobble */ }
}
/** What from your pockets would fit (one of each kind and quality), best first. */
function _p1hCandidates(p, fk) {
  const H = P1_HOME[fk], [main, gravel] = _p1hHold(p.d), rows = _p1hRows(p), nMain = rows.filter(r => !r.auto && !r.gravel).length, nGravel = rows.filter(r => r.gravel).length;
  let slots = []; try { slots = gardenB2On() ? gardenB2View().slots.filter(Boolean) : Object.keys(gardenWallet().items).map(i => ({ i })); } catch (e) { slots = []; }
  const kept = typeof gardenB2Kept === 'function' ? gardenB2Kept() : {}, out = [], seen = new Set();
  for (const s of slots) {
    const item = s.i, kind = _p1hKindOf(item); if (!item || seen.has(item)) continue;
    const inMain = H.take.includes(kind) && nMain < main, inGravel = fk === 'tank' && (H.gravel || []).includes(kind) && nGravel < gravel;
    if (!inMain && !inGravel) continue;
    if (kind === 'fish') { const d = gardenFishDef(_p1hIdOf(item)); if (!d || d.cat !== 'fish') continue; }
    if (_p1hKept(item) && gardenHas(item) - (kept[item] || 0) < 1) continue;
    if (gardenHas(item) < 1) continue;
    seen.add(item); out.push({ item, gravel: !inMain && inGravel, name: typeof gardenB2Name === 'function' ? gardenB2Name(item) : item });
  }
  return out.slice(0, 7);
}
function _p1hChoose(R, S, p, fk, cand) {
  const name = houseLowName(gardenDecor(p.d));
  _grmAsk(`What goes in your ${name}?`, cand.map(c => c.name).concat(['Never mind']), i => { const c = cand[i]; if (c) _p1hPut(R, S, p, fk, c); });
}
function _p1hChooseOut(R, S, p, fk, rows) {
  const list = rows.filter(r => !r.auto).slice(0, 7), name = houseLowName(gardenDecor(p.d));
  _grmAsk(`Take what out of your ${name}?`, list.map(r => gardenMuseumName(r.w, r.id)).concat(['Never mind']), i => { const r = list[i]; if (r) _p1hTake(R, S, p, fk, r); });
}
/** Put one thing on show: the very catch (your best specimen of it not on show already). */
function _p1hPut(R, S, p, fk, c) {
  const g = _gdG(), wk = 'p1.dc.' + p.u, E = Object.assign({ f: [], g: [] }, _p1hEntry(p.u) || {}), keep = _p1hKept(c.item), lk = 'p1.' + _gdToday() + '.' + _gdUid('');
  const mark = _gdMark([['wd', wk], ['led', lk]]);
  E.f = (E.f || []).slice(); E.g = (E.g || []).slice();
  if (c.gravel) E.g.push([c.item]);
  else { const kind = _p1hKindOf(c.item), spk = kind === 'fish' || kind === 'bug' ? _p1hSpec(c.item, _p1hTaken()) : ''; E.f.push([c.item, spk]); }
  E.d = _gdToday();
  g.wd[wk] = E;
  if (!keep) g.led[lk] = { d: _gdToday(), k: 'p1', i: { [c.item]: -1 }, n: 1 };
  _gdPushUndo('Put on show at home', mark); _gdSaveQuiet();
  _p1hChanged(R, S);
  const nm = c.name.toLowerCase().replace(/ \(.+\)$/, '');
  _grmSay(fk === 'tank' ? (c.gravel ? `You set the ${nm} in the gravel. It catches the light.` : `In it goes. The ${nm} takes one look round and settles in.`) : fk === 'terrarium' ? `In it goes, onto the moss. The ${nm} has a good look at its new home.` : `You set the ${nm} out on show, label and all.`, 6000);
  try { if (typeof _fxSound === 'function') _fxSound('pop'); } catch (e) { /* no sound */ }
  _p1hRewards();
}
/** Take one back out: into your pockets (a fossil or curio only stops being on show: it never left). */
function _p1hTake(R, S, p, fk, r) {
  const g = _gdG(), wk = 'p1.dc.' + p.u, E = Object.assign({ f: [], g: [] }, _p1hEntry(p.u) || {}), lk = 'p1.' + _gdToday() + '.' + _gdUid('');
  const mark = _gdMark([['wd', wk], ['led', lk]]);
  E.f = (E.f || []).slice(); E.g = (E.g || []).slice();
  if (r.gravel) E.g.splice(r.gi, 1); else { E.f.splice(r.i, 1); if (E.by) { const by = {}; for (const [k, v] of Object.entries(E.by)) { const n = Number(k); if (n < r.i) by[n] = v; else if (n > r.i) by[n - 1] = v; } E.by = by; } }
  if (!E.f.length && !E.g.length) delete g.wd[wk]; else g.wd[wk] = E;
  if (!_p1hKept(r.item)) g.led[lk] = { d: _gdToday(), k: 'p1', i: { [r.item]: 1 }, n: 1 };
  _gdPushUndo('Taken off show at home', mark); _gdSaveQuiet();
  _p1hChanged(R, S);
  _grmSay(`You take the ${gardenMuseumName(r.w, r.id).toLowerCase()} out. It is back in your pockets.`, 5000);
}
function _p1hChanged(R, S) {
  if (typeof _gb2m !== 'undefined') _gb2m.rev++;   // (what is kept on show changed: pockets and the museum's give list read it again)
  if (typeof _gb2 !== 'undefined') { _gb2.wallet = null; _gb2.rev++; }
  if (S) S.dirty = true;
  try { if (typeof _hsRoomRefresh === 'function' && _grm.S === S) _hsRoomRefresh(R, S, false); } catch (e) { /* drawn at the next change */ }
  p1Snap();
}
/** The first thing on show: XP and Tam's note (with a glass cabinet); the house's own facts count the rest (a ribbon at ten). */
function _p1hRewards() {
  const n = _p1hOnShow();
  if (n >= 1 && !_gdG().led['p1h.first']) { _gdG().led['p1h.first'] = { d: _gdToday(), k: 'p1', x: 5, i: {}, n: 1 }; _gdSaveQuiet(); p1MailDrop('p1-home-cabinet'); setTimeout(() => { if (typeof _hsInside === 'function' && _hsInside()) _grmSay('Your first thing on show at home. +5 XP. (Somebody will have heard: watch the post.)', 6000); }, 6200); }
}
function _p1hOnShow() { let n = 0; for (const [k, v] of Object.entries(_gdG().wd)) if (k.startsWith('p1.dc.') && v && typeof v === 'object') n += ((v.f || []).length + (v.g || []).length); return n; }
/** A display put away gives back what was in it (only in your own house, where its pieces are this device's). */
function _p1hReconcile() {
  if (p1Visiting()) return;
  const g = _gdG(); if (!g.hs || !g.hs.home) return;
  for (const [k, v] of Object.entries(g.wd)) {
    if (!k.startsWith('p1.dc.')) continue;
    const uid = k.slice(6); if (g.hf && g.hf[uid]) continue;
    const back = {};
    for (const r of (v && v.f) || []) if (r && r[0] && !_p1hKept(r[0])) back[r[0]] = (back[r[0]] || 0) + 1;
    for (const r of (v && v.g) || []) if (r && r[0]) back[r[0]] = (back[r[0]] || 0) + 1;
    delete g.wd[k];
    if (Object.keys(back).length) g.led['p1.' + _gdToday() + '.' + _gdUid('')] = { d: _gdToday(), k: 'p1', i: back, n: 1 };
    _gdSaveQuiet();
  }
}

/* ---------- drawn in the room: what is on show, over the piece's own picture ---------- */
const _P1H_SPOTS = Object.freeze({   // where things sit in each piece: [x, y, size] in 88-figure units round its foot; gravel spots; how fish may swim
  'hf-fish-bowl': { main: [[0, -20, 18]], swim: [-11, 11, -30, -12] },
  'hf-tank-long': { main: [[-40, -86, 30], [10, -74, 30], [40, -92, 28], [-14, -100, 26]], gravel: [[-52, -50, 14], [-20, -49, 13], [26, -50, 14]], swim: [-64, 64, -106, -58] },
  'hf-tank-wall': { main: [[-100, -130, 42], [-40, -110, 40], [20, -140, 38], [80, -118, 42], [-70, -90, 34], [50, -88, 36], [-10, -156, 32], [110, -150, 30]], gravel: [[-110, -58, 18], [-50, -60, 16], [40, -57, 18], [100, -59, 16]], swim: [-128, 128, -168, -70] },
  'hf-terrarium': { main: [[-12, -26, 18], [10, -30, 16], [0, -40, 16]], fly: true },
  'hf-glass-cabinet': { main: [[-20, -126, 22], [20, -126, 22], [-20, -92, 22], [20, -92, 22], [-20, -58, 22], [20, -58, 22], [-20, -24, 22], [20, -24, 22]] },
  'hf-curio-shelf': { coin: [-43, -34], main: [[-16, -24, 18], [8, -24, 18], [30, -24, 18], [50, -24, 16]] },
  'hf-trophy-wall': { main: [[-62, -48, 44], [0, -48, 44], [62, -48, 44]], boards: true },
});
function _p1hSync(R, S, s) {
  try { _p1hReconcile(); } catch (e) { /* next time */ }
  const scene = s.context.scene, keep = new Set();
  S.p1d = S.p1d || new Map();
  for (const p of S.pieces || []) {
    const fk = _p1hFk(p); if (!fk) continue;
    const spots = _P1H_SPOTS[p.d]; if (!spots) continue;
    const rows = _p1hRows(p), sig = rows.map(r => r.w + r.id + (r.gravel ? 'g' : '')).join(',') + '|' + p.x + ',' + p.y + ',' + (p.z || 0) + ',' + (p.r ? 1 : 0);
    keep.add(p.u);
    let D = S.p1d.get(p.u);
    if (D && D.sig === sig && D.imgs.every(im => !im || im.active)) { _p1hDepth(D, p, S); continue; }
    if (D) for (const im of D.imgs) if (im && im.destroy) im.destroy();
    D = { sig, imgs: [], fly: [], p }; S.p1d.set(p.u, D);
    const K = HOUSE_ART_K, flip = p.r ? -1 : 1, fx = p.x, fy = p.y - (p.z || 0), base = typeof _hsDepth === 'function' ? _hsDepth(p, S) : 1000 + p.y;
    const place = (r, spot, idx) => {
      const px = Math.max(10, Math.round(spot[2] * K * (r.w === 'f' && fk !== 'trophy' ? Math.max(.7, Math.min(1.25, (r.cm || 30) / 36)) : 1)));
      const t = _p1muExTex(scene, r.w, r.id, px, null, key => { if (_grm.S === S && S.p1d.get(p.u) === D) _p1hImg(S, s, D, key, fx + spot[0] * K * flip, fy + spot[1] * K, base + .02 + idx * .001, r, spots, K, flip, fy); });
      if (t && t.key) _p1hImg(S, s, D, t.key, fx + spot[0] * K * flip, fy + spot[1] * K, base + .02 + idx * .001, r, spots, K, flip, fy);
    };
    let mi = 0, gi = 0;
    for (const r of rows) {
      if (r.coin) continue;
      if (r.gravel) { const spot = (spots.gravel || [])[gi++]; if (spot) place(r, spot, 20 + gi); continue; }
      const spot = spots.main[mi++]; if (spot) place(r, spot, mi);
    }
  }
  for (const [u, D] of S.p1d) if (!keep.has(u)) { for (const im of D.imgs) if (im && im.destroy) im.destroy(); S.p1d.delete(u); }
}
function _p1hImg(S, s, D, key, x, y, depth, r, spots, K, flip, fy) {
  const im = s.context.scene.add.image(x, y, key).setDepth(depth).setScale(1 / P1TX.K); s.root.add(im); D.imgs.push(im);
  const tint = typeof _hsLight === 'function' ? { night: 0xa6a2b4, dusk: 0xe4d4cc, dawn: 0xf0e6e4 }[_hsLight().tod] : 0; if (tint) im.setTint(tint);
  if (r.w === 'f' && spots.swim) { const [a, b, c, d] = spots.swim, h = p1Hash(r.id + D.imgs.length); D.fly.push({ im, mode: 'swim', x0: D.p.x + Math.min(a, b) * K * flip, x1: D.p.x + Math.max(a, b) * K * flip, y: y, lo: fy + c * K, hi: fy + d * K, sp: .25 + (h % 7) * .04, ph: (h % 628) / 100, sx: im.scaleX, sy: im.scaleY, flip }); }
  else if (r.w === 'b' && spots.fly) { const h = p1Hash(r.id); D.fly.push({ im, mode: 'bug', ph: (h % 628) / 100, sx: im.scaleX, sy: im.scaleY, x: im.x, y: im.y }); }
  return im;
}
function _p1hDepth(D, p, S) { const base = typeof _hsDepth === 'function' ? _hsDepth(p, S) : 1000 + p.y; D.imgs.forEach((im, i) => { if (im && im.active) im.setDepth(base + .02 + i * .001); }); }
function _p1hFrame(R, S, dt) {
  if (!S.p1d || !S.p1d.size || !gardenMotionOn()) return;
  const t = S.t || 0;
  for (const D of S.p1d.values()) for (const F of D.fly) {
    const im = F.im; if (!im || !im.active) continue;
    if (F.mode === 'swim') { const lo = Math.min(F.x0, F.x1), hi = Math.max(F.x0, F.x1), w = im.width / P1TX.K * Math.abs(F.sx) * P1TX.K, mid = (lo + hi) / 2, amp = Math.max(4, (hi - lo - w) / 2), u = t * F.sp + F.ph; im.x = mid + Math.sin(u) * amp; im.y = Math.max(F.lo + 4, Math.min(F.hi - 4, F.y + Math.sin(u * 2.1) * 4)); im.scaleX = Math.abs(F.sx) * (Math.cos(u) >= 0 ? 1 : -1); }
    else if (F.mode === 'bug') { im.scaleX = F.sx * (1 - .3 * Math.max(0, Math.sin(t * 1.7 + F.ph))); im.y = F.y - Math.max(0, Math.sin(t * .9 + F.ph) - .7) * 10; }
  }
}

/* ---------- the feature ---------- */
p1Feature({
  id: 'home',
  house: Object.fromEntries(P1H_FKS.map(fk => [fk, { use: p => _p1hWords(p), run: (R, S, p, sh) => _p1hUse(R, S, p, sh) }])),
  houseSync(R, S, s) { _p1hSync(R, S, s); },
  houseFrame(R, S, dt) { _p1hFrame(R, S, dt); },
  /** housewarming callers make for the display they care about (when there is one in the room) */
  warm(c, S) { const want = { pip: 'tank', tam: 'cabinet', quince: 'terrarium', bramble: 'curios', thistle: 'cabinet', wick: 'trophy', angler: 'trophy' }[c && c.id]; return want && (S.pieces || []).some(p => _p1hFk(p) === want) ? [want] : []; },
  kept(out) {   // fossils and curios on show at home stay yours, but are not in pockets
    for (const [k, v] of Object.entries(_gdG().wd)) { if (!k.startsWith('p1.dc.') || !v || !Array.isArray(v.f)) continue; for (const r of v.f) if (r && r[0] && _p1hKept(r[0])) out[r[0]] = (out[r[0]] || 0) + 1; }
  },
  wire(o) {   // what friends see in your displays: [uid, wing, id, size, quality, variant, grams]
    const g = _gdG(), rows = []; if (!g.hs || !g.hs.home) return;
    for (const p of housePieces(g)) {
      const fk = _p1hFk(p); if (!fk || !/^[A-Za-z0-9_-]{1,64}$/.test(p.u)) continue;
      for (const r of _p1hRows(p)) { if (r.coin || !/^[a-z0-9-]{1,40}$/.test(String(r.id || ''))) continue; rows.push([p.u, r.w, r.id, Math.max(0, Math.min(999, Math.round(r.cm || 0))), Math.max(0, Math.min(3, r.q | 0)), r.v && /^[A-Za-z0-9_-]{1,64}$/.test(r.v) ? r.v : '-', Math.max(0, Math.min(1e7, Math.round(r.g || 0)))]); if (rows.length >= 48) break; }
      if (rows.length >= 48) break;
    }
    if (rows.length) o.dc = rows;
  },
  facts(out) { out.p1OnShow = _p1hOnShow(); },
  mail(M, out) {
    const L = { 'p1-home-bowl': { from: 'Pip', sign: 'Pip', gift: { 'decor:hf-fish-bowl': 1 }, text: ['Hello!', 'I had a spare fish bowl, and you have a windowsill. That seems right to me.', 'Put one of your own catches in it. Watch it go round. It is better than any book, I promise.'] },
      'p1-home-cabinet': { from: 'Tam', sign: 'Tam', gift: { 'decor:hf-glass-cabinet': 1 }, text: ['I hear you have things on show now.', 'A glass cabinet. Four shelves. For what comes out of the ground, and what the sea gives back.', 'Dust it. Things on show should be dusted.'] } };
    for (const [id, e] of Object.entries(M)) if (L[id] && e && e.a) out.push(Object.assign({ id, a: e.a, r: e.r || '' }, L[id]));
  },
  /** the welcome: a fish bowl from Pip in your mailbox, once you live in your house and have caught a fish (a few compares a second) */
  tick() { if (p1Visiting()) return; const g = _gdG(); if (g.hs && g.hs.home && !(g.hs.mail && g.hs.mail['p1-home-bowl']) && Object.keys(g.fl || {}).length) p1MailDrop('p1-home-bowl'); },
  host: {
    /** a friend puts one of their catches in your tank, as a gift (intent p1 / tank: u the piece's uid, p 'fish_perch-1') */
    tank(ev, put) {
      const g = _gdG(), uid = String(ev.u || ''), p = (housePieces(g) || []).find(q => q.u === uid); if (!p) return 'That display is not here any more';
      const fk = _p1hFk(p); if (!fk || fk === 'trophy') return 'That cannot go on show there';
      const m = /^([a-z]+)_([a-z0-9-]{1,40})$/.exec(String(ev.p || '')); if (!m) return 'That cannot go on show there';
      const item = m[1] + ':' + m[2], kind = m[1], H = P1_HOME[fk], [main, gravel] = _p1hHold(p.d), rows = _p1hRows(p);
      const toGravel = fk === 'tank' && (H.gravel || []).includes(kind) && !H.take.includes(kind);
      if (!(H.take.includes(kind) || toGravel)) return 'That cannot go on show there';
      if (toGravel ? rows.filter(r => r.gravel).length >= gravel : rows.filter(r => !r.auto && !r.gravel).length >= main) return 'It is full. Yours is back in your pockets';
      const wk = 'p1.dc.' + uid, mark = _gdMark([['wd', wk]]), E = Object.assign({ f: [], g: [] }, _p1hEntry(uid) || {});
      E.f = (E.f || []).slice(); E.g = (E.g || []).slice(); E.by = Object.assign({}, E.by || {});
      if (toGravel) E.g.push([item]); else { E.by[E.f.length] = String(ev.f || ''); E.f.push([item, '']); }
      g.wd[wk] = E; _p1hChanged(null, null);
      setTimeout(() => { try { gardenMessage(`${typeof _gscFirst === 'function' ? _gscFirst(ev.f) : 'A friend'} put ${p1A(gardenB2Name(item).toLowerCase())} in your ${houseLowName(gardenDecor(p.d))}!`, { icon: 'fish', ms: 6000 }); } catch (e) { /* quiet */ } }, 0);
      return put(mark, { noUndo: true, item: 'tank', u: uid, p: ev.p });
    },
  },
  done: { tank(b, P) { try { gardenMessage('Your gift is on show in your friend’s house, with a plaque saying it was from you.', { icon: 'fish', ms: 5000 }); } catch (e) { /* quiet */ } if (typeof _hsInside === 'function' && _hsInside()) _grmSay('There: on show, with your name on the plaque.', 5000); } },
  diary: { tank(e, n, who) { return `${who} put something on show in your house`; } },
});
