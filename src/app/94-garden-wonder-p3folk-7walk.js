/* ============================================================
   FOLK TO PLAY WITH, step 7: tag along. When one of the folk is walking somewhere (between two parts of their day, a walk of eight
   cells or more), E "Walk with Pip": "Coming? I'm off to the bridge." They walk at their own gentle pace on their own way (the path
   service's lanes); you walk beside them. Every so often they say something about what you pass (a bench, a bridge, a tree, the water, a
   lamp, a bed you planted: by kind and terrain beside the way, never two about one thing). Once on each walk they stop to show you
   something: a nest in a tree in spring, a fish rising at dusk, an old mark on a stone, a mushroom after rain, a sight you have not found.
   It goes in your Journal. Fall behind and they wait ("Come on, slowcoach!"); wander off and "Another time, then." Friends can walk along, and
   either of you may begin one: the villager waits for the slowest and teases them by name, and what they show you and what it gives is
   for everybody who walks (fx p3|walk to the host, n: 1 to begin one; p3|say from it; coBoth 'walk': <who>.start|show|end|lost|no[.<what>]).
   Rewards: +1 friendship (once a day a villager), 1 XP; the first walk with each a Journal line; the ribbon "Good company" (five folk).
   Saved: p3w.<id>.<show> (a stop's day), p3wj (the Journal's lines: [[villager, show, day], ...], the last 12), p3wf.<id> (walked with).
   ============================================================ */
const _p3w = { W: null, guest: new Map() };
/** Kinds of things beside the way, in the words' own groups (P3_WALK_WORDS). */
function _p3wGroup(t) {
  const k = String(t.kind || '');
  if (/^(bench|seat|log-seat|chair|stump|p3-log-bench)$/.test(k)) return 'bench';
  if (k === 'bridge' || k === 'crossing' || k === 'ford') return 'bridge';
  if (/tree|oak/.test(k)) return 'tree';
  if (k === 'lamp') return 'lamp';
  if (/well|pump/.test(k)) return 'well';
  if (/signpost|notice-board|milestone/.test(k)) return 'sign';
  if (k === 'wall') return 'wall';
  if (k === 'stones') return 'stones';
  if (/fence|hedge/.test(k)) return 'fence';
  if (k === 'building') return 'house';
  return '';
}
/** The things within three cells of a path, once (a short list), and the one thing best worth stopping for. */
function _p3wAlong(V, pts, m) {
  const out = [], seen = new Set(); let T = []; try { T = gardenAffordThings(); } catch (e) { T = []; }
  const near = (x, y, r) => { let best = Infinity, at = -1; for (let i = 0; i < pts.length; i++) { const d = Math.hypot(pts[i].x - x, pts[i].y - y); if (d < best) { best = d; at = i; } } return best <= r ? at : -1; };
  for (const t of T) { const g = _p3wGroup(t); if (!g) continue; const i = near(t.x, t.y, 3); if (i < 0 || seen.has(t.id)) continue; seen.add(t.id); out.push({ g, t, i }); }
  for (let i = 2; i < pts.length; i += 3) { const p = pts[i]; for (const [dx, dy] of [[1.4, 0], [-1.4, 0], [0, 1.2], [0, -1.2]]) { const tt = gardenTerrainAt(p.x + dx, p.y + dy); if (tt === 'water' || tt === 'deep') { if (!out.some(o => o.g === 'water' && Math.abs(o.i - i) < 6)) out.push({ g: 'water', t: { id: 'w' + i, x: p.x + dx, y: p.y + dy }, i, edge: true }); break; } } }
  try { for (const p of m.plants || []) { if (!p.def || p.def.cat === 'tree') continue; const i = near(p.x + 0.5, p.y + 1, 2.5); if (i >= 0 && !out.some(o => o.g === 'bed' && Math.abs(o.i - i) < 8)) out.push({ g: 'bed', t: { id: 'b' + p.uid, x: p.x + 0.5, y: p.y + 1 }, i }); } } catch (e) { /* none */ }
  out.sort((a, b) => a.i - b.i);
  // the stop: by kind, season, hour and weather (the first that fits along the way)
  const tod = m.tod, spring = m.season === 'spring' || m.season === 'summer', W = _p3W();
  let stop = null;
  const want = (show, o) => { if (!stop && W['p3w.' + V.id + '.' + show] !== m.today) stop = Object.assign({ show }, o); };
  try { if (typeof gardenLandSight === 'function' && typeof gardenSightKnown === 'function') for (const t of T) { if (!t.static || !gardenLandSight(t.id) || gardenSightKnown(t.id)) continue; const i = near(t.x, t.y, 6); if (i >= 0) { want('sight', { i, t }); break; } } } catch (e) { /* none */ }
  for (const o of out) {
    if (o.g === 'tree' && spring) want('nest', o);
    if (o.g === 'water' && (tod === 'dawn' || tod === 'dusk')) want('rise', o);
    if ((o.g === 'stones' || o.g === 'wall' || o.g === 'bridge' || (o.g === 'sign' && /milestone/.test(o.t.kind || ''))) && !(m.rain && m.rain.now)) want('carving', o);
    if (o.g === 'tree' && m.rain && (m.rain.now || (m.rain.last && m.now - m.rain.last < 6 * 3600000))) want('mushroom', o);
  }
  return { along: out, stop };
}
function _p3wPathLen(pts, x, y) { let L = 0, p = { x, y }; for (const q of pts || []) { L += Math.hypot(q.x - p.x, q.y - p.y); p = q; } return L; }
function _p3wWhere(V) {
  const e = V.entry, sp = e && e.spot; if (!sp) return '';
  if (e.inside || sp.kind === 'door' || sp.kind === 'porch') return 'home';
  const K = typeof GARDEN_KINDS !== 'undefined' && GARDEN_KINDS[sp.kind]; if (K && K.name) return K.name;
  return String(sp.kind || '').startsWith('p3-') ? 'see someone' : '';
}
/* ---------- the row ---------- */
p3On('rows', (px, py) => {
  const m = _p3.m; if (!m) return [];
  if (m.visit) { const out = []; for (const [id, g] of _p3w.guest) { if (performance.now() - g.t > 60000) { _p3w.guest.delete(id); continue; } const V = typeof _vfg !== 'undefined' ? _vfg.V.get(id) : null; if (!V || g.joined || Math.hypot(V.x - px, (V.y - py) * 1.3) > 3) continue; out.push({ key: 'p3w-along:' + id, act: 'p3', src: 'p3wa:' + id, run: () => p3WalkAlong(id), words: 'Walk along', x: V.x, y: V.y, promptY: V.y - 2.4, pri: 0.95 }); }
    if (!out.length && !p3Busy() && typeof _vfg !== 'undefined' && !(performance.now() - (_p3w.askT || -1e9) < 6000)) for (const [id, V] of _vfg.V) { if (_p3w.guest.has(id) || !V.S || V.a !== 'walk' && !V.moving || !VALE_FOLK_ROW.has(id) || Math.hypot(V.x - px, (V.y - py) * 1.3) > 2.5) continue; out.push({ key: 'p3w:' + id, act: 'p3', src: 'p3w:' + id, run: () => { _p3w.askT = performance.now(); p3Fx('walk', { i: id, n: 1 }); }, words: 'Walk with ' + p3Lower(id), x: V.x, y: V.y, promptY: V.y - 2.4, pri: 0.92 }); } return out; }   // (you begin one: the garden's own page sets them on their way)
  { const W = _p3w.W, V = W && !W.me ? p3V(W.id) : null; if (V && Math.hypot(V.x - px, (V.y - py) * 1.3) < 3) return [{ key: 'p3w-along:' + W.id, act: 'p3', src: 'p3wa:' + W.id, run: () => p3WalkAlong(W.id), words: 'Walk along', x: V.x, y: V.y, promptY: V.y - 2.4, pri: 0.95 }]; }
  if (_p3w.W || typeof _vfr === 'undefined' || !_vfr.on || p3Busy()) return [];
  const out = [];
  for (const V of _vfr.list || []) {
    if (!V.S || V.inside || V.drive || V.hold || V.visit || !V.path || V.path.length < 2 || V.arrived) continue;
    if (Math.hypot(V.x - px, (V.y - py) * 1.3) > 2.5) continue;
    if (_p3wPathLen(V.path, V.x, V.y) < 8) continue;
    out.push({ key: 'p3w:' + V.id, act: 'p3', src: 'p3w:' + V.id, run: () => _p3wStart(V.id), words: 'Walk with ' + p3Lower(V.id), x: V.x, y: V.y, promptY: V.y - 2.4, pri: 0.92 });
  }
  return out;
});
/** I walk along with them, on whichever page: a walk that is on. */
function p3WalkAlong(id) {
  const guest = !!(_p3.m && _p3.m.visit), g = guest ? _p3w.guest.get(id) : _p3w.W && _p3w.W.id === id ? _p3w.W : null; if (!g) return false; if (guest ? g.joined : g.me) return true;
  if (guest) { g.joined = true; g.t = performance.now(); p3Fx('walk', { i: id }); } else g.me = true; p3Toast(`You walk along with ${p3Lower(id)}.`, 'footprints'); return true;
}
function _p3wStart(id, w) {
  const V = p3V(id), m = _p3M(); if (!V || !V.path || !m || _p3w.W) return false;
  const pts = V.path.map(p => ({ x: p.x, y: p.y })), A = _p3wAlong(V, pts, m), where = _p3wWhere(V);
  _p3w.W = { id, pts, along: A.along, stop: A.stop, said: new Set(), nextT: performance.now() + 7000, t0: performance.now(), lagT: 0, farT: 0, stopped: false, me: w == null, friends: new Set(w == null ? [] : [w]), lines: _p3wLines(id) };
  gardenFolkDrive(id, { path: pts, gait: 'w', by: 'fest', noTalk: true, then: () => _p3wEnd(true) });
  p3Ambient(`${p3Name(id)}: “${where ? P3_WALK_SAY.start(where) : P3_WALK_SAY.startAny}”`, 6000);
  coBoth('walk', id + '.start.' + (w == null ? 'x' : w));
  return true;
}
/** Every line this villager might say on a walk, in one fixed order (so a friend's screen can be sent a number). */
function _p3wLines(id) { const out = []; const add = (G) => { for (const g of Object.keys(G || {}).sort()) for (const t of G[g]) out.push({ g, t }); }; add(P3_WALK_WORDS[id]); add(P3_WALK_WORDS['*']); return out; }
function _p3wSay(W, text, n) {
  p3Ambient(`${p3Name(W.id)}: “${text}”`, 6500);
  if (n != null && n >= 0) p3Fx('say', { i: W.id, n: Math.min(99, n) });
}
/* ---------- each frame while walking together ---------- */
function _p3wFrame() {
  const W = _p3w.W; if (!W) return;
  const V = p3V(W.id), D = V && V.drive, now = performance.now();
  if (!V || !D || D.by !== 'fest') { _p3w.W = null; return; }   // (taken by a game or a moment: the walk is over)
  // you (and any friend walking along) too far behind: they wait, then give up
  let far = typeof _gw !== 'undefined' && W.me ? Math.hypot(_gw.px - V.x, _gw.py - V.y) : 0, slow = null, near = W.me ? far : 99;
  try { for (const w of W.friends) { const A = _gll.actors.get(w); if (A && Number.isFinite(A.x)) { const d = Math.hypot(A.x - V.x, A.y - V.y); near = Math.min(near, d); if (d > far && d < 8) { far = d; slow = A; } } } } catch (e) { /* alone */ }
  if (near < 8 && far > 8) far = near;   // (one of you has wandered off: they walk on with the other)
  if (near > 12 || (W.farT && now - W.farT > 60000)) { _p3wSay(W, P3_WALK_SAY.lost, -1); coBoth('walk', W.id + '.lost'); _p3wEnd(false); return; }
  if (far > 4) {
    if (!W.farT) W.farT = now;
    D.stop = now + 500; D.pose = ''; D.face = slow ? { x: slow.x, y: slow.y } : { x: _gw.px, y: _gw.py };
    if (now - W.lagT > 12000) { W.lagT = now; const L = P3_WALK_SAY.lag[W.id] || P3_WALK_SAY.lag['*']; _p3wSay(W, slow ? P3_WALK_SAY.friend(String(slow.n || 'you').split(/\s+/)[0]) : L[p3Seed('lag', now) % L.length], -1); }
    return;
  }
  W.farT = 0;
  if (D.stop && now < D.stop) return;   // (stopped: looking at something, or waiting)
  if (W.stopping) { W.stopping = false; D.pose = ''; D.face = null; }
  // the stop: when they pass the nearest point of the way to it, once
  const at = _p3wAtIndex(W, V);
  if (W.stop && !W.stopped && at >= W.stop.i - 1) {
    W.stopped = true; W.stopping = true;
    const S = P3_WALK_SHOW[W.stop.show], tgt = W.stop.t;
    D.stop = now + 5200; D.pose = 'point'; D.face = { x: tgt.x, y: tgt.y }; V.drawn = '';
    _p3wSay(W, S.t, -1); coBoth('walk', W.id + '.show.' + W.stop.show); if (W.me) _p3wShown(W.id, W.stop.show);
    if (W.stop.show === 'nest' || W.stop.show === 'rise' || W.stop.show === 'mushroom') { try { if (typeof _glFx === 'function') _glFx(tgt.x, tgt.y - (W.stop.show === 'nest' ? 2.6 : 0.2), 'sparkle', { lift: W.stop.show === 'nest' ? 40 : 6 }); } catch (e) { /* quiet */ } }
    return;
  }
  // a line about what they pass, every nine to fourteen seconds, never two about one thing
  if (now > W.nextT) {
    W.nextT = now + 9000 + p3Seed('wt', Math.round(now / 1000)) % 5000;
    const o = W.along.find(q => !W.said.has(q.t.id) && Math.abs(q.i - at) <= 2);
    if (o) {
      W.said.add(o.t.id);
      const pool = W.lines.map((l, n) => [l, n]).filter(([l]) => l.g === o.g); const own = pool.filter(([l]) => (P3_WALK_WORDS[W.id] || {})[l.g]); const use = own.length && p3Seed(o.t.id, W.id) % 2 ? own : pool;
      if (use.length) { const [l, n] = use[p3Seed(o.t.id, 'line') % use.length]; _p3wSay(W, l.t, n); }
    }
  }
}
/** What they stopped to show you, in your own journal. */
function _p3wShown(id, show) { const Wd = _p3W(); Wd['p3w.' + id + '.' + show] = _p3Today(); const j = Array.isArray(Wd.p3wj) ? Wd.p3wj.slice(-11) : []; j.push([id, show, _p3Today()]); Wd.p3wj = j; _p3Save(); }
function _p3wAtIndex(W, V) { let best = Infinity, at = 0; for (let i = 0; i < W.pts.length; i++) { const d = Math.hypot(W.pts[i].x - V.x, W.pts[i].y - V.y); if (d < best) { best = d; at = i; } } return at; }
function _p3wEnd(there) {
  const W = _p3w.W; if (!W) return; _p3w.W = null;
  try { if (gardenFolkDriven(W.id) && gardenFolkDriven(W.id).by === 'fest') gardenFolkRelease(W.id, 'fest'); } catch (e) { /* back to their day */ }
  if (!there) return; coBoth('walk', W.id + '.end.' + (W.friends.size && W.me ? 2 : 1));
  _p3wSay(W, P3_WALK_SAY.here(p3Name(W.id)), -1); if (W.me) _p3wPaid(W.id, W.friends.size ? 2 : 1);
}
/** There: what the walk gives, to everybody who walked, each on their own page (one more for walking it together). */
function _p3wPaid(id, n) {
  const Wd = _p3W(), first = !Wd['p3wf.' + id]; Wd['p3wf.' + id] = Wd['p3wf.' + id] || _p3Today();
  const up = p3Friend(id, 1, 'walk.' + id); p3Xp('walk', n); _p3Save();
  if (first) setTimeout(() => p3Toast(`In your journal: a walk with ${p3Lower(id)}.`, 'footprints'), 2600);
  if (up && up.length) setTimeout(() => p3Ambient(up[0], 7000), 5200);
}
/* ---------- friends: walking along ---------- */
p3On('heard', (A, ev) => { if (!A || !ev) return; const W = _p3w.W; if (W && ev.i === W.id) { W.friends.add(A.w); return; } if (ev.n !== 1 || !VALE_FOLK_ROW.has(ev.i)) return; const V = p3V(ev.i), ok = !W && V && V.S && !V.inside && !V.drive && !V.hold && !V.visit && V.path && V.path.length > 1 && !V.arrived && _p3wPathLen(V.path, V.x, V.y) >= 6 && Math.hypot(A.x - V.x, A.y - V.y) < 8; if (!ok || !_p3wStart(ev.i, A.w)) coBoth('walk', ev.i + '.no'); }, 'walk');
coBothOn('walk', (v, row) => {   // (the garden's page says how a walk goes: who began it, what is shown, and that you are there)
  const a = String(v).split('.'), id = a[0]; if (!VALE_FOLK_ROW.has(id) || !(_p3.m && _p3.m.visit)) return; const g = _p3w.guest.get(id) || { t: 0, joined: false }, mine = Number(a[2]) === vnSlot() && a[2] !== 'x'; g.t = performance.now();
  if (a[1] === 'start') { g.joined = mine; _p3w.guest.set(id, g); const A = _gll.actors.get(row && row.w || 0); if (mine) p3Toast(`You walk with ${p3Lower(id)}.`, 'footprints'); else askElse('walk', id, () => { if (_p3w.guest.get(id) === g && !g.joined) p3Toast(`${A && A.n ? String(A.n).split(/\s+/)[0] : 'Your friend'} is off for a walk with ${p3Lower(id)}. Catch them up, and walk along.`, 'footprints'); }); return; }
  if (a[1] === 'no') { if (performance.now() - (_p3w.askT || -1e9) < 6000) p3Toast(`${p3Name(id)} is nearly there already. Another time.`, 'footprints'); return; }
  if (a[1] === 'show') { const S = P3_WALK_SHOW[a[2]]; if (S && g.joined) { p3Ambient(`${p3Name(id)}: “${S.t}”`, 6500); _p3wShown(id, a[2]); } return; }
  _p3w.guest.delete(id); if (!g.joined) return; if (a[1] === 'lost') { p3Ambient(`${p3Name(id)}: “${P3_WALK_SAY.lost}”`, 6500); return; }
  const V = typeof _vfg !== 'undefined' ? _vfg.V.get(id) : null; if (V && Math.hypot(V.x - _gw.px, V.y - _gw.py) > 14) return; p3Ambient(`${p3Name(id)}: “${P3_WALK_SAY.here(p3Name(id))}”`, 6500); _p3wPaid(id, Number(a[2]) || 1);
});
p3On('guest', (ev) => {
  if (!ev || !VALE_FOLK_ROW.has(ev.i)) return;
  const g = _p3w.guest.get(ev.i) || { t: 0, joined: false }; g.t = performance.now(); _p3w.guest.set(ev.i, g);
  const L = _p3wLines(ev.i), l = L[Number(ev.n) || 0]; if (l && ev.n != null) p3Ambient(`${p3Name(ev.i)}: “${l.t}”`, 6500);
}, 'say');
p3On('frame', () => { if (_p3w.W) { try { _p3wFrame(); } catch (e) { console.error('[p3folk] walk', e); _p3w.W = null; } } });
p3On('end', () => { if (_p3w.W) _p3wEnd(false); _p3w.guest.clear(); });
p3On('facts', () => { const W = _p3W(); return { p3Walk: VALE_FOLK.filter(r => W['p3wf.' + r.id]).length }; });
/* ---------- the Journal: walks taken, and what they showed you ---------- */
p3On('people', (left, right, m) => {
  const W = _p3W(), j = Array.isArray(W.p3wj) ? W.p3wj : []; if (!j.length) return;
  const box = left.appendChild(_gjEl('div', 'gj-tells')); box.appendChild(_gjEl('h4', null, 'Walks'));
  for (const [id, show] of j.slice(-6).reverse()) { const S = P3_WALK_SHOW[show]; if (S && VALE_FOLK_ROW.has(id)) box.appendChild(_gjEl('p', 'gj-hand', S.j(p3Name(id)))); }
});
p3On('dev', (id) => {
  if (_p3w.W) return JSON.stringify({ walking: _p3w.W.id, along: _p3w.W.along.map(o => o.g), stop: _p3w.W.stop && _p3w.W.stop.show });
  const V = p3V(id || 'pip'); if (!V) return 'not about';
  return JSON.stringify({ id: V.id, walking: !!(V.path && V.path.length), len: V.path ? +_p3wPathLen(V.path, V.x, V.y).toFixed(1) : 0, where: _p3wWhere(V) });
}, 'walk');
