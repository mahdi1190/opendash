/* ============================================================
   PHASE 1: RIVER PEBBLES AND THE PEBBLE TUMBLER (FUN-ROADMAP theme B: "pebbles in, wait a day, shiny out").

   River pebbles: at running water (the lip of a freshwater row of the layout that has a `river`: a brook, a river or a gorge, on any
   layout; never a lake, a pond or the sea), one to three glints a day per stretch, worked out from the day and the water's own id, so
   every screen has the same. E "Pick up the pebble" (you crouch): pb:river into your pockets. Each person picks their own (a friend's
   pick never empties yours). The first pebble you ever pick: Tam's letter the next day, with a tumbler in it.
   The tumbler: any thing of the kind `tumbler` (the decoration pebble-tumbler, or a layout's own). E "Put pebbles in" (up to six): it
   turns (you see it, and hear a soft rattle near it), and is ready the next real day. E "Open the tumbler": the stones tumble out onto the
   drip tray one at a time, plain grey until they land and show what they are (P1_TUMBLE: polished river pebble, banded agate, fossil
   shell, rose quartz, gold vein, and Fleetstone, the vale's own; the tenth tumble always has one). They go into your pockets (ts:<id>).
   Friends: live in your garden, a friend can put their own pebbles in your tumbler (intent p1 / tumble: theirs is held until your page says
   yes). Your page answers with the batch's key and their slot; their page keeps it, and once your snapshot's p1.tb shows that batch opened
   (or a new one turning), their own page gives them what their slots turned out (p1TumbleOut: the same on every screen), once.
   SAVES: g.wd 'p1.tb.<uid>' { n, d (the day they went in), k (the batch's key), s (whose each slot is: '' yours, else a friend's id, local
   only), o (the day it was opened) }, 'p1.tbn' (tumbles opened), 'p1.tsk.<id>' (each stone's first day), 'p1.pb.<day>' (glints picked),
   'p1.tbv.<friend>.<key>' (your pebbles in a friend's tumbler), 'p1.tb.want' (your first pebble's day), ledger lines.
   ============================================================ */
const P1TB = Object.freeze({ max: 6, reach: 1.5, firstXp: 5, budgetMs: 6 });
const _p1tb = { glints: [], glintsKey: '', rowsLeft: null, avoid: null, show: null, seenOpen: new Map(), creditAt: 0, rattle: 0 };

/* ---------- river pebbles: on the lip of running water ---------- */
function _p1tbOpen(x, y) {
  try { if (typeof gardenZoneLockAt === 'function' && gardenZoneLockAt(Math.floor(x), Math.floor(y))) return false; } catch (e) { /* open */ }
  try { if (typeof gardenAreaOpenAt === 'function' && !gardenAreaOpenAt(Math.floor(x), Math.floor(y))) return false; } catch (e) { /* open */ }
  return true;
}
/** The nearest walkable point of the bank to the water beside (bx, by), a point of the water's own outline: each of sixteen ways out from
 *  it is walked in small steps to where the water stops; from there, back onto the bank to the first place feet may stand (the very edge
 *  is not walkable: the first try, which wanted the crossing itself, found none at all); the place nearest the water wins. With no crossing
 *  in reach, the first look round (rings of points about the outline) is the fallback. null when the bank there is no good. */
function _p1tbLip(bx, by) {
  const wet = (x, y) => { const t = gardenTerrainAt(x, y); return t === 'water' || t === 'deep'; };
  const ok = (x, y) => { const t = gardenTerrainAt(x, y); return !!t && t !== 'water' && t !== 'deep' && t !== 'shallows' && t !== 'slope' && (typeof _gwFree !== 'function' || _gwFree(x, y, .12)) && _p1tbOpen(x, y); };
  let best = null, bd = 9;
  for (let a = 0; a < 16; a++) {
    const ang = a / 16 * Math.PI * 2, cx = Math.cos(ang), cy = Math.sin(ang) * .9;
    let was = wet(bx, by), px = bx, py = by;
    for (let r = .08; r <= 1.2; r += .08) {
      const x = bx + cx * r, y = by + cy * r, w = wet(x, y);
      if (w === was) { px = x; py = y; continue; }
      // the crossing: (sx, sy) its dry side, (ox, oy) the way from the water onto the bank
      const ox = was ? cx : -cx, oy = was ? cy : -cy, sx = was ? x : px, sy = was ? y : py;
      for (let d = 0; d <= .9; d += .06) { const lx = sx + ox * d, ly = sy + oy * d; if (wet(lx, ly)) break; if (ok(lx, ly)) { if (d < bd) { bd = d; best = { x: lx, y: ly, ox, oy }; } break; } }
      break;
    }
  }
  if (!best) for (const rad of [.4, .62, .85]) {   // (the first look: a ring of points round the outline's point)
    for (let a = 0; a < 12 && !best; a++) {
      const ang = a / 12 * Math.PI * 2, x = bx + Math.cos(ang) * rad, y = by + Math.sin(ang) * rad * .9;
      if (!ok(x, y) || !(wet(x - Math.cos(ang) * (rad + .25), y - Math.sin(ang) * (rad + .25) * .9) || wet(bx, by))) continue;
      best = { x, y, ox: Math.cos(ang), oy: Math.sin(ang) * .9 };
    }
    if (best) break;
  }
  return best ? { x: Math.round(best.x * 100) / 100, y: Math.round(best.y * 100) / 100, ox: +best.ox.toFixed(2), oy: +best.oy.toFixed(2) } : null;
}
/** Today's glints, worked out a few water rows a tick (a short time budget), the same on every screen: [{ i, x, y }]. */
function _p1tbGlintsWork() {
  let D = null; try { D = gardenIslandData(); } catch (e) { return _p1tb.glints; }
  const today = _gdToday(), key = today + '|' + (D && D.id || '');
  if (_p1tb.glintsKey !== key) { _p1tb.glintsKey = key; _p1tb.glints = []; _p1tb.avoid = null; _p1tb.rowsLeft = (Array.isArray(D.freshwater) ? D.freshwater : []).filter(r => r && r.river && Array.isArray(r.boundary) && r.boundary.length >= 6); }
  if (!_p1tb.rowsLeft || !_p1tb.rowsLeft.length) return _p1tb.glints;
  if (!_p1tb.avoid || !_p1tb.avoid.length) _p1tb.avoid = _p1tbAvoid();
  const t0 = performance.now();
  while (_p1tb.rowsLeft.length && performance.now() - t0 < P1TB.budgetMs) {
    const R = _p1tb.rowsLeft.shift(), h = p1Hash('p1pb|' + R.id + '|' + today), n = 1 + h % 3, L = R.boundary.length;
    for (let k = 0; k < n; k++) {
      const b = R.boundary[(p1Hash('p1pb|' + R.id + '|' + today + '|' + k)) % L]; if (!Array.isArray(b)) continue;
      const lip = _p1tbLip(Number(b[0]), Number(b[1])); if (!lip) continue;
      if (_p1tb.glints.some(g => Math.hypot(g.x - lip.x, g.y - lip.y) < 1.2)) continue;
      if (_p1tb.avoid.some(a => Math.hypot(Math.max(0, Math.abs(a.x - lip.x) - a.hw), (a.y - lip.y) * 1.3) < 1.5)) continue;   // (not where E belongs to something else: by a vault's steps, E went down the steps)
      _p1tb.glints.push({ i: R.id + '.' + k, x: lip.x, y: lip.y, ox: lip.ox, oy: lip.oy });
    }
  }
  return _p1tb.glints;
}
/** The layout's own things (steps, benches, piers, posts...), by kind: a pebble is not laid where a click is theirs. Placed decorations are left
 *  out, so the day's pebbles are the same whatever anyone has put down. */
function _p1tbAvoid() { try { return (typeof gardenAffordThings === 'function' ? gardenAffordThings() : []).filter(t => t && t.src !== 'decor' && Number.isFinite(t.x) && Number.isFinite(t.y)).map(t => ({ x: t.x, y: t.y, hw: (t.w || 1) / 2 })); } catch (e) { return []; } }
function _p1tbPickedKey() { const fid = p1Visiting() ? p1TheirFid() : ''; return fid ? 'pbv.' + fid + '.' + _gdToday() : 'pb.' + _gdToday(); }
coFindOn('p1pbd.', { quiet: true, today: () => false, had: (k) => { const v = p1Get('pb.' + _gdToday(), null); return Array.isArray(v) && k.startsWith('p1pbd.' + _gdToday() + '.') && v.includes(k.slice(17)); }, list: () => { const v = p1Get('pb.' + _gdToday(), null); return (Array.isArray(v) ? v : []).map(i => 'p1pbd.' + _gdToday() + '.' + i); },
  give: (k, own, E) => { const g = _gdG(), i = k.slice(17); if (p1Visiting() === false) p1Set('pb.' + _gdToday(), _p1tbPicked().concat([i]).slice(-40)); g.led['p1pb.' + _gdToday() + '.' + _gdUid('')] = { d: _gdToday(), k: 'p1', n: 1, i: { 'pb:river': 1 } }; } });   // (a pebble is there or gone for both, and a pebble each)
function _p1tbPicked() { const v = p1Get(_p1tbPickedKey(), null); return Array.isArray(v) ? v : []; }
function _p1tbGlintSvg() {
  return p1Foot(4.6, { tufts: false }) + '<ellipse cx="0" cy="-2.4" rx="4.6" ry="2.9" fill="#7e7a70"/><ellipse cx="-1.2" cy="-3.4" rx="2.4" ry="1.1" fill="#d8d4c8" opacity=".75"/><ellipse cx="1.6" cy="-1.8" rx="1.8" ry=".8" fill="#5a564e" opacity=".5"/>'
    + '<g transform="translate(2.6 -6.2)"><g class="ad-twinkle"><path d="M0 -3L.7 -.7L3 0L.7 .7L0 3L-.7 .7L-3 0L-.7 -.7z" fill="#f4fbff"/></g></g>';
}
function _p1tbGlintsShow() {
  const keep = new Set(), picked = _p1tbPicked();
  for (const g of _p1tbGlintsWork()) {
    if (picked.includes(g.i) || coFound('p1pbd.' + gardenDay() + '.' + g.i, false)) continue;
    if (typeof _gw !== 'undefined' && Math.hypot(g.x - _gw.px, g.y - _gw.py) > 26) continue;   // (only the ones round you are sprites)
    const key = 'pb:' + g.i; keep.add(key);
    p1Spr(key, { x: g.x, y: g.y, z: g.y + .01, svg: _p1tbGlintSvg, hit: .45, hitUp: 5, label: 'A river pebble', cursor: 'hand', onClick: () => _p1tbPick(g) }, 'g');
  }
  p1SprKeep('pb:', keep);
}
/** Where you stand to pick it up: a little further up the bank, or, where that is not walkable (reeds, a wall), on its own spot. */
function _p1tbStand(g) { const x = g.x + (g.ox || 0) * .45, y = g.y + (g.oy == null ? .4 : g.oy * .45); return typeof _gwFree !== 'function' || _gwFree(x, y, .12) ? { x, y } : { x: g.x, y: g.y }; }
function _p1tbPick(g) {
  if (_p1tbPicked().includes(g.i)) return;
  p1Act('scoop', { key: 'p1-pb-' + g.i, name: 'the pebble', x: g.x, y: g.y, stand: _p1tbStand(g) }, () => {
    const pk = _p1tbPickedKey(), list = _p1tbPicked(); if (list.includes(g.i)) return;
    // (yesterday's marks go: one day's list at a time)
    const W = _gdG().wd; for (const k of Object.keys(W)) if ((k.startsWith('p1.pb.') || k.startsWith('p1.pbv.')) && !k.endsWith('.' + _gdToday())) delete W[k];
    p1Set(pk, list.concat([g.i]).slice(-40)); coFind('p1pbd.' + gardenDay() + '.' + g.i, null, {});
    const g0 = _gdG(), lk = 'p1pb.' + _gdToday() + '.' + _gdUid(''); g0.led[lk] = { d: _gdToday(), k: 'p1', n: 1, i: { 'pb:river': 1 } }; _gdSaveQuiet();
    try { if (typeof _gb2 !== 'undefined') { _gb2.wallet = null; _gb2.rev++; } } catch (e) { /* fine */ }
    const first = !p1Get('tb.want', '');
    if (first) p1Set('tb.want', _gdToday());
    p1SprKeep('pb:' + g.i, new Set());
    p1Tone([1046, 1318], { len: .12, gap: .07, vol: .04 });
    p1Say(first ? 'A river pebble, cold from the water and smooth as a sweet. It is in your pockets. (Somebody down the lane collects these. Watch your post.)' : 'A river pebble, cold from the water. It is in your pockets.', { icon: 'gem', ms: 5000 });
  }, .55);
}

/* ---------- the tumbler ---------- */
function _p1tbRec(uid) { const v = p1Get('tb.' + uid, null); return v && typeof v === 'object' && Number.isInteger(v.k) ? v : null; }
/** 0 empty (or opened), 1 turning (put in today), 2 ready (a day on). */
function _p1tbState(R) { if (!R || R.o) return 0; return _gdToday() > R.d ? 2 : 1; }
function _p1tbDecor(t) { try { return (gardenHere().decor || []).find(d => d.uid === t.id) || null; } catch (e) { return null; } }
function _p1tbFlip(t) { const d = t.src === 'decor' ? _p1tbDecor(t) : null; return d && (d.r & 1) ? -1 : 1; }
/** What a friend's tumbler shows (their snapshot's tb row at its cell): { st, n, k, o } or null. */
function _p1tbTheirs(t) { const P1 = p1Theirs(), row = P1 && Array.isArray(P1.tb) ? P1.tb.find(r => r[0] === t.cx && r[1] === t.cy) : null; return row ? { st: row[2], n: row[3], k: row[4], o: row[5] } : null; }
function _p1tbView(t) {
  if (p1Visiting()) { const T = _p1tbTheirs(t); return T ? { st: T.o ? 0 : T.st, n: T.n, k: T.k, o: T.o } : { st: 0, n: 0, k: -1, o: 0 }; }
  const R = _p1tbRec(t.id); return R ? { st: _p1tbState(R), n: R.n, k: R.k, o: R.o ? 1 : 0 } : { st: 0, n: 0, k: -1, o: 0 };
}
/* the live parts: the end face's spokes turning and a rattle while it turns; a twinkle at the hatch when it is ready */
function _p1tbLiveSvg(st, f) {
  if (st === 1) return `<g transform="scale(${.8 * f} .8)"><g transform="translate(-15.4 -24) scale(.3 1)"><g class="p1-turn"><path d="M0 -9V9M-9 0H9M-6.4 -6.4L6.4 6.4M-6.4 6.4L6.4 -6.4" stroke="#4a3624" stroke-width="1.6" opacity=".6"/></g></g><circle cx="-15.4" cy="-24" r="1.3" fill="#3a3e40"/>`
    + `<g transform="translate(17 -30)"><g class="ad-flicker"><path d="M0 0l2.4 -1.4M.6 2.6l2.8 .2M-.4 -2.6l1.6 -2" stroke="#6a5a44" stroke-width=".8" opacity=".7"/></g></g></g>`;
  if (st === 2) return `<g transform="scale(${.8 * f} .8)"><g transform="translate(0 -40)"><g class="ad-twinkle"><path d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1z" fill="#fff8d8"/></g></g><g transform="translate(-6 -36)"><g class="ad-twinkle" style="animation-delay:-.6s"><path d="M0 -2.4L.6 -.6L2.4 0L.6 .6L0 2.4L-.6 .6L-2.4 0L-.6 -.6z" fill="#fff4c0"/></g></g></g>`;
  return '';
}
function _p1tbShow() {
  const keep = new Set(), visit = p1Visiting();
  for (const t of p1KindThings('tumbler')) {
    const V = _p1tbView(t), f = _p1tbFlip(t), key = 'tb:' + t.id;
    // on a friend's garden: they opened it while you were there (its batch went from waiting to opened): the stones tumble out here too
    if (visit) { const was = _p1tb.seenOpen.get(t.id); _p1tb.seenOpen.set(t.id, V.k + '|' + V.o); if (was && was === V.k + '|0' && V.o) _p1tbReveal(t, V.k, V.n, null, true); }
    if (!V.st) continue;
    keep.add(key);
    p1Spr(key, { x: t.x, y: t.y, z: t.y + .015, lift: 4, svg: () => _p1tbLiveSvg(V.st, f) }, V.st + '|' + f);
    // a soft rattle now and then while it turns, only when you are beside it (the garden's own sound: Effects volume)
    if (V.st === 1 && typeof _gw !== 'undefined' && Math.hypot(t.x - _gw.px, t.y - _gw.py) < 4 && (++_p1tb.rattle % 4) === 0) p1Tone([170, 150, 190], { len: .05, gap: .06, vol: .02, type: 'square' });
  }
  p1SprKeep('tb:', keep);
}
function _p1tbWords(V, mine) {
  if (V.st === 1) return mine ? `It turns slowly, ${V.n === 1 ? 'one pebble' : V.n + ' pebbles'} rattling inside. Ready tomorrow.` : 'It turns slowly, pebbles rattling inside.';
  if (V.st === 2) return mine ? 'It has stopped turning. Something inside is ready.' : 'It has stopped turning. The stones inside are ready.';
  return 'An empty tumbler. River pebbles go in: you find them on the lip of running water, brooks and rivers, never still water.';
}
/** Put n pebbles in your own tumbler (a new batch, or more into today's). */
function _p1tbPut(t, n) {
  const R0 = _p1tbRec(t.id), st = _p1tbState(R0), have = p1Has('pb:river');
  if (st === 2) { p1Say('It is ready: open it first.', { icon: 'gem' }); return; }
  const room = P1TB.max - (st === 1 ? R0.n : 0), k = Math.min(n, room, have); if (k < 1) { p1Say(room < 1 ? 'It is full: six pebbles is all it takes.' : 'You have no river pebbles. Look on the lip of a brook or a river.', { icon: 'gem' }); return; }
  const today = _gdToday(), R = st === 1 ? Object.assign({}, R0) : { n: 0, d: today, k: p1Hash('p1tb|' + t.id + '|' + today + '|' + _gdUid('')) % 100000, s: [], o: '' };
  R.n += k; R.s = (R.s || []).concat(new Array(k).fill(''));
  p1Move({ 'pb:river': -k }, 'Pebbles into the tumbler', { wd: ['tb.' + t.id], before: () => { _gdG().wd['p1.tb.' + t.id] = R; } });
  p1Tone([196, 220, 196], { len: .16, gap: .11, vol: .05, type: 'square' });
  p1Snap();
  p1Say(k === 1 ? 'One pebble in. The drum turns, and it starts to rattle. Ready tomorrow.' : `${k} pebbles in. The drum turns, and they start to rattle. Ready tomorrow.`, { icon: 'gem', ms: 5000 });
}
function _p1tbUse(t) {
  if (p1Visiting()) { _p1tbVisitUse(t); return; }
  const R = _p1tbRec(t.id), V = _p1tbView(t), have = p1Has('pb:river');
  if (V.st === 2) { p1Act('scoop', { key: 'p1-tb-' + t.id, name: 'the tumbler', x: t.x, y: t.y, stand: { x: t.x + .2, y: t.y + .5 } }, () => _p1tbOpenIt(t), .5); return; }
  const room = P1TB.max - (V.st === 1 ? R.n : 0), acts = [];
  if (have > 0 && room > 0) {
    acts.push({ label: 'Put one in', primary: true, run: (T) => { _p1tbPut(t, 1); T.say(_p1tbWords(_p1tbView(t), true), []); } });
    if (Math.min(have, room) > 1) acts.push({ label: `Put ${Math.min(have, room)} in`, run: (T) => { _p1tbPut(t, Math.min(have, room)); T.say(_p1tbWords(_p1tbView(t), true), []); } });
  }
  try { wdTalk({ own: 1, name: 'Your tumbler', art: _p1tbArt(), lines: [_p1tbWords(V, true) + (have > 0 && room > 0 ? ` You have ${have === 1 ? 'one river pebble' : have + ' river pebbles'}.` : '')], actions: acts, at: { x: t.x, y: t.y }, bye: acts.length ? 'Not now' : 'Goodbye' }); } catch (e) { p1Say(_p1tbWords(V, true)); }
}
function _p1tbArt() { return '<g transform="translate(0 -2) scale(1.3)"><ellipse cx="0" cy="1" rx="16" ry="3" fill="#2a2018" opacity=".25"/><path d="M-12 0L-6 -18M-2 0L-6 -18M2 0L7 -18M12 0L7 -18" stroke="#6a5034" stroke-width="2.4"/><path d="M-11 -28Q0 -30 11 -28V-10Q0 -8 -11 -10Z" fill="#8a6a46"/><path d="M-11 -28Q0 -30 11 -28V-24Q0 -26 -11 -24Z" fill="#b08c5e"/><path d="M-6 -29V-9M6 -29V-9" stroke="#3a3e40" stroke-width="1.6"/><ellipse cx="-11" cy="-19" rx="2.6" ry="9" fill="#6a5034"/><path d="M11 -19L16 -12" stroke="#3a3e40" stroke-width="1.8"/></g>'; }
/** Open your tumbler: the stones of your slots into your pockets, the reveal on the tray; a friend's slots are theirs (their page gives them). */
function _p1tbOpenIt(t) {
  const R = _p1tbRec(t.id); if (!R || R.o || _p1tbState(R) !== 2) return;
  const n0 = Number(p1Get('tbn', 0)) || 0, outs = [], mine = {};
  for (let s = 0; s < R.n; s++) { const id = p1TumbleOut(R.k, s, (R.s || [])[s] ? -1 : n0); outs.push({ s, id, who: (R.s || [])[s] || '' }); if (!(R.s || [])[s]) mine['ts:' + id] = (mine['ts:' + id] || 0) + 1; }
  const g = _gdG(), today = _gdToday(), lk = 'p1tb.' + t.id + '.' + R.k;
  if (!g.led[lk] && Object.keys(mine).length) g.led[lk] = { d: today, k: 'p1', n: 1, i: mine };
  g.wd['p1.tb.' + t.id] = Object.assign({}, R, { o: today });
  g.wd['p1.tbn'] = n0 + 1;
  const fresh = [];
  for (const o of outs) if (!o.who && !g.wd['p1.tsk.' + o.id]) { g.wd['p1.tsk.' + o.id] = today; fresh.push(o.id); }
  const first = p1Once('tb.first', { x: P1TB.firstXp });
  _gdSaveQuiet(); p1Snap();
  try { if (typeof _gb2 !== 'undefined') { _gb2.wallet = null; _gb2.rev++; } } catch (e) { /* fine */ }
  _p1tbReveal(t, R.k, R.n, outs, false);
  // what you say once they have all landed
  setTimeout(() => {
    const names = outs.filter(o => !o.who).map(o => (p1TumbleRow(o.id) || {}).name || 'a stone'), theirs = outs.filter(o => o.who).length;
    const counts = {}; for (const o of outs) if (!o.who) counts[o.id] = (counts[o.id] || 0) + 1;
    const parts = Object.entries(counts).map(([id, c]) => c > 1 ? _p1tbMany(id, c) : p1A((p1TumbleRow(id) || {}).name || 'stone')), list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0] || '';   // (plain words: three polished river pebbles and a banded agate)
    const lines = [names.length ? `Out they tumble: ${list}. Into your pockets.` : 'Out they tumble.'];
    if (theirs) lines.push(theirs === 1 ? 'One was a friend’s pebble: whatever it became is theirs, and it will find its way to them.' : `${theirs} were friends’ pebbles: theirs will find their way to them.`);
    if (outs.some(o => o.id === 'fleetstone' && !o.who)) lines.push('Fleetstone! The vale’s own stone. Tam would want to see that. The museum’s Polished Stones has a drawer waiting for it.');
    if (first) lines.push(`Your first tumble. +${P1TB.firstXp} XP.`);
    if (fresh.length) lines.push(fresh.length === 1 ? 'A new card for your Field Journal.' : `${fresh.length} new cards for your Field Journal.`);
    if (_p1tbKinds() >= P1_TUMBLE.length && !p1Had('tb.all')) { p1Once('tb.all', {}); lines.push('Every kind of polished stone there is! (The ribbon Polished is yours.)'); }
    try { wdTalk({ own: 1, name: 'Your tumbler', art: _p1tbArt(), lines, actions: [], at: { x: t.x, y: t.y }, bye: 'Lovely' }); } catch (e) { p1Say(lines.join(' ')); }
  }, Math.min(3200, 600 + R.n * 360));
}
/** A count of polished stones in plain words (a tumbler holds six at most): three banded agates. */
const _P1TB_MANY = Object.freeze({ river: 'polished river pebbles', agate: 'banded agates', 'fossil-shell': 'fossil shell stones', 'rose-quartz': 'pieces of rose quartz', 'gold-vein': 'gold-veined stones', fleetstone: 'Fleetstones' });
function _p1tbMany(id, c) { return (['', 'one', 'two', 'three', 'four', 'five', 'six'][c] || String(c)) + ' ' + (_P1TB_MANY[id] || 'polished stones'); }
function _p1tbKinds() { let n = 0; for (const r of P1_TUMBLE) if (p1Get('tsk.' + r.id, '')) n++; return n; }
/* the reveal: each stone flies out of the hatch onto the tray, plain until it lands, then it shows what it is */
function _p1tbStoneArt(id, plain) {
  const r = plain ? null : p1TumbleRow(id);
  if (!r) return '<ellipse cx="0" cy=".6" rx="3.4" ry=".9" fill="#1e1a12" opacity=".3"/><ellipse cx="0" cy="-1.8" rx="3.2" ry="2.2" fill="#8a8478"/><ellipse cx="-.8" cy="-2.6" rx="1.4" ry=".7" fill="#c8c0b0" opacity=".6"/>';
  const mark = { bands: `<path d="M-2.4 -1.8q2.4 -1.6 4.8 0M-1.8 -.8q1.8 -1 3.6 0" stroke="${r.c2}" stroke-width=".55" fill="none"/>`, shell: `<path d="M-1 -1q-.4 -2 1.4 -2q1.6 .4 .8 1.6q-.8 .8 -1.6 0" stroke="${r.c3}" stroke-width=".45" fill="none"/>`, cloud: `<ellipse cx="-.6" cy="-2" rx="1.6" ry=".9" fill="${r.c2}" opacity=".6"/>`, vein: `<path d="M-3 -1.4q1.4 -1 2.4 0t2 -.6t1.6 .3" stroke="#f4d060" stroke-width=".6" fill="none"/>`, fleet: `<path d="M-2.8 -1.4q1.2 -1.4 2.6 -.6t2.8 -.3" stroke="#d8fbff" stroke-width=".7" fill="none"/><circle cx="-.3" cy="-1.9" r=".4" fill="#ffffff"/>` }[r.mark] || '';
  return `<ellipse cx="0" cy=".6" rx="3.4" ry=".9" fill="#1e1a12" opacity=".3"/><ellipse cx="0" cy="-1.8" rx="3.3" ry="2.3" fill="${r.c}"/><ellipse cx=".6" cy="-1.2" rx="2.6" ry="1.4" fill="${r.c3}" opacity=".35"/>${mark}<ellipse cx="-1.1" cy="-2.8" rx="1.2" ry=".55" fill="#ffffff" opacity=".7"/>`
    + `<g transform="translate(2 -4)"><g class="ad-twinkle"><path d="M0 -1.8L.4 -.4L1.8 0L.4 .4L0 1.8L-.4 .4L-1.8 0L-.4 -.4z" fill="#fffef0"/></g></g>`;
}
function _p1tbReveal(t, key, n, outs, theirs) {
  if (!gardenMotionOn()) return;
  const f = _p1tbFlip(t), W = GARDEN_WORLD, x0 = t.x, y0 = t.y, list = outs || Array.from({ length: n }, (_, s) => ({ s, id: p1TumbleOut(key, s, -1) }));
  _p1tb.show = { t: t.id };
  list.forEach((o, i) => {
    setTimeout(() => {
      const tx = (-11 + (i % 6) * 4.4 + (i > 5 ? 2 : 0)) * .8 * f / W.cellW, key2 = 'tbr:' + t.id + ':' + i, t0 = performance.now();
      const S = p1Spr(key2, { x: x0 + f * .0, y: y0, z: y0 + .03, lift: 4 + 30, svg: _p1tbStoneArt(o.id, true) }, 'p');
      S.still = false;
      S.update = () => {
        const k = Math.min(1, (performance.now() - t0) / 620), arc = Math.sin(k * Math.PI) * 14;
        S.x = x0 + tx * k; S.lift = 4 + (30 - 29 * k) * .8 + arc; S.tf = null;
        if (k >= 1 && !S._landed) { S._landed = true; S.still = true; S.update = null; S._p1sig = 's'; wdArt(S, _p1tbStoneArt(o.id, false)); p1Tone([880 + i * 60], { len: .1, vol: .03 }); }
      };
    }, i * 360);
  });
  setTimeout(() => { for (let i = 0; i < list.length; i++) p1SprKeep('tbr:' + t.id + ':' + i, new Set()); _p1tb.show = null; }, list.length * 360 + 9000);
}

/* ---------- a friend's tumbler ---------- */
function _p1tbVisitUse(t) {
  const V = _p1tbView(t), who = typeof _gscFirst === 'function' ? _gscFirst(p1TheirFid()) : 'your friend', have = p1Has('pb:river'), live = p1Live();
  const can = live && have > 0 && V.st !== 2 && (V.st === 0 || V.n < P1TB.max), acts = [];
  if (can) acts.push({ label: 'Put a pebble in', primary: true, run: (T) => { _p1tbSend(t); T.say(`Your pebble rattles in with ${V.st === 1 ? 'the others' : 'nobody else yet'}. Whatever it turns into is yours, once ${who} opens it.`, []); } });
  const line = _p1tbWords(V, false) + (live ? '' : ' (Play together to put a pebble of yours in.)');
  try { wdTalk({ own: 1, name: `${who}’s tumbler`, art: _p1tbArt(), lines: [line], actions: acts, at: { x: t.x, y: t.y }, bye: acts.length ? 'Not now' : 'Goodbye' }); } catch (e) { p1Say(line); }
}
function _p1tbSend(t) {
  try { if (typeof _gdvDo === 'function') _gdvDo('p1', { item: 'tumble', x: t.cx, y: t.cy, p: 'river' }, 'pb:river'); } catch (e) { _p1Err('tumble send', e); }
}
/** On your page: a friend's pebble for your tumbler at cell (x, y). */
function _p1tbHost(ev, put) {
  const t = p1KindThings('tumbler').find(q => q.cx === ev.x && q.cy === ev.y); if (!t) return 'That tumbler is not here any more';
  const R0 = _p1tbRec(t.id), st = _p1tbState(R0);
  if (st === 2) return 'It is ready to open: no more pebbles today';
  if (st === 1 && R0.n >= P1TB.max) return 'It is full';
  const today = _gdToday(), R = st === 1 ? Object.assign({}, R0, { s: (R0.s || []).slice() }) : { n: 0, d: today, k: p1Hash('p1tb|' + t.id + '|' + today + '|' + ev.i) % 100000, s: [], o: '' };
  R.s.push(String(ev.f || 'f')); R.n += 1;
  _gdG().wd['p1.tb.' + t.id] = R; _gdSaveQuiet(); p1Snap();
  setTimeout(() => { try { p1Say(`${typeof _gscFirst === 'function' ? _gscFirst(ev.f) : 'A friend'} put a pebble in your tumbler. Whatever it becomes is theirs.`, { icon: 'gem' }); } catch (e) { /* quiet */ } }, 0);
  return put([], { noUndo: true, item: 'tumble', gi: String(R.k), n: R.n });
}
/** On the friend's page: the host said yes. Remember the batch and our slot, until we see it opened. */
function _p1tbDone(b, P) {
  const fid = p1TheirFid(), k = Number(b && b.u), slot = Number(b && b.n) - 1, f = P && P.f; if (!fid || !Number.isInteger(k) || !(slot >= 0) || !f) return;
  const rk = 'tbv.' + fid + '.' + k, R = p1Get(rk, null) || { x: f.x, y: f.y, s: [], d: _gdToday() };
  if (!R.s.includes(slot)) R.s = R.s.concat([slot]);
  p1Set(rk, R);
}
/** Your pebbles in friends' tumblers: once their snapshot shows that batch opened (or a newer one), what your slots became is yours. */
function _p1tbCredit() {
  const now = performance.now(); if (now - _p1tb.creditAt < 8000) return; _p1tb.creditAt = now;
  const W = _gdG().wd, keys = Object.keys(W).filter(k => k.startsWith('p1.tbv.')); if (!keys.length) return;
  let d = null; try { d = typeof gardenSocialView === 'function' ? gardenSocialView() : null; } catch (e) { d = null; }
  for (const k of keys) {
    const parts = k.split('.'), key = Number(parts[parts.length - 1]), fid = parts.slice(2, -1).join('.'), R = W[k];
    if (!R || !Array.isArray(R.s)) { delete W[k]; continue; }
    if (typeof _wdDaysBetween === 'function' && _wdDaysBetween(R.d, _gdToday()) > 21) { delete W[k]; continue; }
    let snap = null;
    try { const m = gardenHere(); if (m.visit && String(m.visit.fid) === fid) snap = m.visit.snap; } catch (e) { snap = null; }
    if (!snap && d && d.gardens && d.gardens[fid]) snap = d.gardens[fid].snap;
    const P1 = snap && snap.p1 ? gardenP1Clean(snap.p1) : null, row = P1 && Array.isArray(P1.tb) ? P1.tb.find(r => r[0] === R.x && r[1] === R.y) : null;
    if (!row || !(row[4] === key && row[5] === 1 || row[4] !== key)) continue;
    const items = {}, names = [];
    for (const s of R.s) { const id = p1TumbleOut(key, s, -1); items['ts:' + id] = (items['ts:' + id] || 0) + 1; names.push((p1TumbleRow(id) || {}).name || 'a stone'); }
    const lk = 'p1tbv.' + fid + '.' + key, g = _gdG();
    if (!g.led[lk]) { g.led[lk] = { d: _gdToday(), k: 'p1', n: 1, i: items }; for (const s of R.s) { const id = p1TumbleOut(key, s, -1); if (!W['p1.tsk.' + id]) W['p1.tsk.' + id] = _gdToday(); } }
    delete W[k]; _gdSaveQuiet();
    const who = p1FirstOr(fid, 'A friend');
    p1Say(`${who} opened the tumbler. Your pebble${R.s.length > 1 ? 's' : ''} came out as ${names.map(n => p1A(n)).join(' and ')}. In your pockets now.`, { icon: 'gem', ms: 7000 });
  }
}

/* ---------- Tam's letter with your first tumbler (your mailbox; with no home, the doorstep brings it) ---------- */
function _p1tbLetterDue() {
  const want = p1Get('tb.want', ''); if (!want || want >= _gdToday() || p1Had('tb.letter') || p1Had('door.tam-tumbler')) return;
  if (!_p1dsHome || !_p1dsHome()) return;
  if (p1MailDrop('p1-tumbler')) p1Once('tb.letter', {});
}

/* ---------- the Field Journal: the polished stones ---------- */
function _p1tbShelf(left) {
  if (!P1_TUMBLE.some(r => p1Get('tsk.' + r.id, '')) && !p1Get('tb.want', '')) return;
  const h = left.appendChild(document.createElement('div')); h.className = 'gj-ptitle'; h.innerHTML = '<h3>Polished stones</h3><i class="gj-hand">out of the tumbler, one day on</i>';
  const shelf = left.appendChild(document.createElement('div')); shelf.className = 'gj-grid gj-shelf p1-shelf';
  for (const r of P1_TUMBLE) { const day = p1Get('tsk.' + r.id, ''), c = shelf.appendChild(document.createElement('div')); c.className = 'gj-card' + (day ? ' is-caught' : ' is-unheard'); c.innerHTML = `<span class="gj-cart${day ? '' : ' gj-sil'} p1-odd-art">${p1StoneSvg(r.id, 44)}</span>` + (day ? `<b>${esc(r.name)}</b><small>${esc(typeof _gjDay === 'function' ? _gjDay(day) : day)}</small>` : `<b class="gj-q">? ? ?</b><small class="gj-clue">“${r.id === 'fleetstone' ? 'Only in the vale.' : 'Keep tumbling.'}”</small>`); }
}

/* ---------- the feature ---------- */
p1Feature({
  id: 'tumble',
  tick() { try { _p1tbGlintsShow(); _p1tbShow(); if (!p1Visiting()) _p1tbLetterDue(); _p1tbCredit(); } catch (e) { _p1Err('tumble show', e); } },
  painted() { p1SprKeep('pb:', new Set()); p1SprKeep('tb:', new Set()); p1KindsAgain(); },
  end() { p1SprKeep('pb:', new Set()); p1SprKeep('tb:', new Set()); p1SprKeep('tbr:', new Set()); _p1tb.show = null; _p1tb.seenOpen.clear(); },
  rows(px, py, out) {
    for (const [k, S] of _p1s.spr) {
      if (!k.startsWith('pb:') || Math.hypot(S.x - px, (S.y - py) * 1.3) > 1.35) continue;
      const g = _p1tb.glints.find(q => 'pb:' + q.i === k); if (!g) continue;
      out.push({ key: 'p1:' + k, src: 'p1:' + k, act: 'p1-pebble', words: 'Pick up the pebble', x: S.x, y: S.y, promptY: S.y - 1, pri: .4, run: () => { _p1tbPick(g); return true; } });
      break;
    }
    const E = p1NearestEdge(p1KindThings('tumbler'), px, py, P1TB.reach); if (!E) return; const t = E.t;   // (measured as Pick up is: its own use comes first)
    const V = _p1tbView(t), mine = !p1Visiting();
    const words = V.st === 2 ? (mine ? 'Open the tumbler' : 'Look at their tumbler') : mine ? (p1Has('pb:river') > 0 && (V.st === 0 || V.n < P1TB.max) ? (V.st === 1 ? 'Put more pebbles in' : 'Put pebbles in') : 'Look at the tumbler') : (p1Live() && p1Has('pb:river') > 0 && V.st !== 2 ? 'Put a pebble in their tumbler' : 'Look at their tumbler');
    out.push({ key: 'p1:tb:' + t.id, src: 'p1:tb:' + t.id, act: 'p1-tumbler', words, x: E.x, y: E.y, promptY: t.y - 1.5, pri: .6, run: () => { _p1tbUse(t); return true; } });
  },
  wire(o) {   // each tumbler: its cell, empty / turning / ready, how many pebbles, the batch's key, whether it was opened
    if (p1Visiting()) return;
    const rows = [];
    for (const t of p1KindThings('tumbler')) { const R = _p1tbRec(t.id); if (!R) continue; rows.push([t.cx, t.cy, R.o ? 0 : _p1tbState(R), Math.max(0, Math.min(6, R.n | 0)), Math.max(0, Math.min(99999, R.k | 0)), R.o ? 1 : 0]); if (rows.length >= 4) break; }
    if (rows.length) o.tb = rows;
  },
  host: { tumble: (ev, put) => _p1tbHost(ev, put) },
  done: { tumble: (b, P) => _p1tbDone(b, P) },
  diary: { tumble(e, n, who) { return n > 1 ? `${who} put ${n} pebbles in your tumbler` : `${who} put a pebble in your tumbler`; } },
  facts(out) { out.p1Stones = _p1tbKinds(); },
  shelf(left) { _p1tbShelf(left); },
  mail(M, out) {
    const e = M['p1-tumbler']; if (!e || !e.a) return;
    out.push(Object.assign({ id: 'p1-tumbler', a: e.a, r: e.r || '', from: 'Tam', sign: 'Tam (below)', text: ['I hear you have been picking up pebbles.', 'Here is a tumbler. Pebbles in, wait a day, shiny out. Like digging, but backwards. What was inside them all along comes out to see you.', 'If you ever turn up a blue-green one with a river of light in it, bring it to me. Or to the museum. Same thing, really.'] }, e.r ? {} : { gift: { 'decor:pebble-tumbler': 1 } }));
  },
});
