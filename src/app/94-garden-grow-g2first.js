/* ============================================================
   THE FIRST DAY (team GROW, Fleetwater 4.0): nobody reads a wall of text. The goose has a deed with your name on it, and she walks ahead.
     gardenFirstStep()      '' when there is no first day going on, else the step's id
     gardenFirstFrame(dt)   the goose of the first day (94-garden-grow-g1work.js gardenGooseFrame gives way to it; drawn by 65n-grow-goose.js)
     gardenFirstRows(px,py) E at her
     gardenFirstStart()     begin it again, whoever you are
   THE STEPS (GFD): she comes; you follow; a piece of ground is yours; hoe, sow, water, and it comes up at once; something in the ground; something
   on the wing; three people. One line at the top of the screen says what the hands do, with dots that fill. What does not exist just now (no bug
   in the snow, nobody about) is left out. The cross ends it for good, and nothing of it is a condition for anything.
   A step is done when the thing itself has happened (soil turned, seeds in, a pit emptied): however you did it, and in whatever order.
   SAVED: garden.seen.gf = the step you are on; 99 = over. Only a garden with nothing in it yet begins by itself. Kinds and terrain only: the plot
   is the nearest one for sale she can walk to.
   ============================================================ */
const _gfd = { path: null, pi: 0, pathT: 0, end: '', plot: null, base: null, t0: 0, el: null, html: '', ok: null, ask: 0, met: new Set(), idle: 0, say: 0, tgt: null, none: 0 };
const GFD = Object.freeze(['meet', 'lead', 'deed', 'till', 'sow', 'water', 'dig', 'bug', 'folk', 'end']);
const GFD_NEED = Object.freeze({ till: 4, sow: 3, water: 3, dig: 1, bug: 1, folk: 3 });
function _gfdNew() { const g = _gdG(); try { if (Object.keys(g.wd || {}).some(k => /^f[os]\./.test(k)) || Object.keys(g.plants || {}).length > 5) return false; return !gardenPlotsMine().length; } catch (e) { return false; } }
function gardenFirstStep() {
  if (_gfd.ok === null) { const g = typeof _gdG === 'function' && _gdG(); if (!g || !g.seen || !gardenReady()) return ''; const s = g.seen.gf; if (s === undefined) { if (gardenHere() && !gardenHere().worldPending) { _gfd.ok = _gfdNew(); if (!_gfd.ok) { g.seen.gf = 99; _gdSaveQuiet(); } } else return ''; } else _gfd.ok = Number(s) < 99; }
  return _gfd.ok ? GFD[Math.min(GFD.length - 1, Number(_gdG().seen.gf) || 0)] : '';
}
function gardenFirstStart() { _gdG().seen.gf = 0; Object.assign(_gfd, { ok: true, path: null, base: null, plot: null, end: '', none: 0 }); _gfd.met.clear(); _gdSaveQuiet(); return true; }
function _gfdTo(id) { const g = _gdG(); g.seen.gf = id === 'over' ? 99 : GFD.indexOf(id); if (id === 'over') _gfd.ok = false; Object.assign(_gfd, { path: null, end: '', base: null, tgt: null, none: 0, t0: performance.now(), wait: 0 }); _gdSaveQuiet(); if (id !== 'over' && _gwk.g) { _gwk.g.honk = performance.now() + 200; } }
function _gfdNext() { if (typeof _gfmStop === 'function') _gfmStop();   /* (E held on does not run into the next tool: let go, read, press) */ const i = GFD.indexOf(gardenFirstStep()); gardenSfx('chime'); _gfdTo(GFD[i + 1] || 'over'); }

/* ---------- where ---------- */
/** How little a place is a first garden: walls round it, streets across it, trees over it (you would not see yourself). 0 = open ground you can dig from end to end. */
function _gfdShut(l) { const c = l.cells, m = gardenHere(), mx = c.reduce((a, q) => a + q[0], 0) / c.length, my = c.reduce((a, q) => a + q[1], 0) / c.length; let n = 0, k = 0, dig = 0, dark = 0; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const X = Math.floor(mx + x), Y = Math.floor(my + y); n++; if (gardenWalkable(X, Y)) k++; if (typeof gardenFarmShade === 'function' && gardenFarmShade(X, Y) || /tree|oak|birch|pine|fir|willow/.test(String((gardenPropAt(X, Y) || {}).kind || ''))) dark++; } let wall = 0; for (let y = 2; y <= 10; y++) for (let x = -5; x <= 5; x++) if (!gardenWalkable(Math.floor(mx + x), Math.floor(my + y))) wall++; for (const [x, y] of c) if (gardenWalkable(x, y) && /^(Buy this|$)/.test(gardenSoilWhy(m, x, y))) dig++; return (1 - k / n) * 70 + (1 - dig / c.length) * 60 + Math.min(.5, dark / n) * 160 + wall / 99 * 70; }   // (wall: what stands between the camera and you)
function _gfdPlot() {
  const own = gardenPlotsMine()[0]; if (own) { const a = gardenArea(own.id); return { id: own.id, x: own.x, y: own.y, a, mine: 1 }; } if (_gfd.plot && gardenArea(_gfd.plot.id)) return _gfd.plot;
  const L = gardenLandsForSale().map(l => ({ l, d: Math.hypot(l.x - _gw.px, (l.y - _gw.py) * .8) + (gardenSoilKind(Math.floor(l.gx), Math.floor(l.gy)) === 'loam' ? 0 : 12) + (((gardenArea(l.id) || {}).cats || ['veg']).includes('veg') ? 0 : 15) })).sort((a, b) => a.d - b.d).slice(0, 16).map(q => Object.assign(q, { d: q.d + _gfdShut(q.l) })).sort((a, b) => a.d - b.d).slice(0, 4);
  for (const { l } of L) if (gardenPath({ x: _gw.px, y: _gw.py }, { x: Math.floor(l.x), y: Math.floor(l.y) }, true)) return _gfd.plot = { id: l.id, x: l.x, y: l.y, a: gardenArea(l.id) }; return null;
}
/** The middle of the free ground of your plot. */
function _gfdMid(P) { const c = P.a && P.a.cells || [], mx = c.reduce((a, q) => a + q[0], 0) / (c.length || 1), my = c.reduce((a, q) => a + q[1], 0) / (c.length || 1); let b = null, bd = 1e9; for (const [x, y] of c) { const d = Math.hypot(x - mx, y - my); if (d < bd && gardenWalkable(x, y)) { bd = d; b = { x: x + .5, y: y + .5 }; } } return b || { x: P.x, y: P.y }; }
/** What this step counts: a number that only goes up. */
function _gfdCount(id) {
  const g = _gdG(), P = /till|sow|water/.test(id) ? _gfdPlot() : null; let n = 0;
  if (id === 'till') { for (const k in g.wd) if (/^fs\.\w+\.\w+$/.test(k)) for (const q in g.wd[k]) if (Array.isArray(g.wd[k][q])) n++; return n; }
  if (id === 'sow') { for (const u in g.plants) n++; return n; }
  if (id === 'water') { const now = _gsoMin(); for (const k in g.wd) if (/^fs\.\w+\.\w+$/.test(k)) for (const q in g.wd[k]) { const r = g.wd[k][q]; if (Array.isArray(r) && Number(r[1]) >= Math.floor(_gfd.mark || now)) n++; } return n; }
  if (id === 'dig') { const h = 'gd.' + _gdToday() + '.'; for (const k in g.seen) if (k.startsWith(h)) n++; return n; }
  if (id === 'bug') { for (const k in g.bl) n += Number(g.bl[k].n) || 0; return n; }
  if (id === 'folk') return _gfd.met.size; void P; return 0;
}
/** Who she takes you to: { x, y, r } (r: how near she goes), null when there is no such thing now. */
function _gfdTarget(id) {
  if (id === 'lead' || id === 'deed') return _gfdPlot(); if (id === 'till' || id === 'sow' || id === 'water') { const P = _gfdPlot(); return P && _gfdMid(P); }
  const near = (L) => { let b = null, bd = 1e9; for (const q of L) { const d = Math.hypot(q.x - _gw.px, (q.y - _gw.py) * .8); if (d < bd) { bd = d; b = q; } } return b && { x: b.x, y: b.y, id: b.id, key: b.key }; };
  if (id === 'dig') for (const p of gardenDigPits().values()) if (p.phase !== 'done' && Math.hypot(p.cx + .5 - _gw.px, (p.cy + .5 - _gw.py) * .8) < 3) return { x: p.cx + .5, y: p.cy + .5, key: 'pit' };   // (she waits by the hole you are digging)
  if (id === 'dig') { const L = gardenDigSpots().filter(s => !s.hidden), had = _gfd.tgt && L.find(s => s.key === _gfd.tgt.key); return had || near(L); }
  if (id === 'bug') { const L = [..._gw.bugs.values()].filter(b => !b.hidden && b.state !== 'gone' && gardenWalkable(Math.floor(b.x), Math.floor(b.y))), had = _gfd.tgt && L.find(b => b.id === _gfd.tgt.id && Math.hypot(b.x - _gfd.tgt.x, b.y - _gfd.tgt.y) < 5); return had || near(L); }
  if (id === 'folk') { const ok = (q) => !q.id.startsWith('p-') && !_ctyMem(q.id).f && !_gfd.met.has(q.id); let L = cityOut(_gw.px, _gw.py, 34).filter(ok); if (!L.length) L = cityOut(_gw.px, _gw.py, 85).filter(ok); const had = _gfd.tgt && L.find(q => q.id === _gfd.tgt.id); return had || near(L); }
  return { x: _gw.px, y: _gw.py };
}
const GFD_TOOL = Object.freeze({ till: 'till', sow: 'seeds', water: 'can', bug: 'net' });
/** The step's tool was put away: the key that brings it back. */
function _gfdAway(id) { const w = GFD_TOOL[id], now = performance.now(); if (!w || !_gfd.wait || gardenB2RingTool() === w) { _gfd.away = 0; return ''; } _gfd.away = _gfd.away || now; if (now - _gfd.away < 1800) return ''; const L = gardenB2Tools(), i = L.findIndex(t => t.id === w); return i < 0 ? '' : `Press <kbd>${i + 1}</kbd> for the ${esc(L[i].name.toLowerCase())}`; }
/** The tool for it, put in your hand once. */
function _gfdTool(id) {
  if (id === 'till') gardenB2PickTool('till'); else if (id === 'water') gardenB2PickTool('can'); else if (id === 'dig') { gardenB2PickTool('hands'); _gfd.spade = 1; }   // (nothing yet: the spade comes at the place itself: among the new plants it would lift them)
  else if (id === 'bug') gardenB2PickTool('net'); else if (id === 'folk') gardenB2PickTool('hands');
  else if (id === 'sow') { const P = _gfdPlot(), c = P && _gfdMid(P), m = gardenHere(), all = GARDEN_PLANTS.filter(p => _gplotCat('veg')(p) && gardenInSeason(p, m.season)), k = c && gardenSoilKind(Math.floor(c.x), Math.floor(c.y)), pick = c && all.filter(p => { const L = gardenSoilLikes(p); return !L || L === k; }).sort((a, b) => (GARDEN_GROW[a.grow || 'medium'][3] - GARDEN_GROW[b.grow || 'medium'][3]) || (gardenSoilLikes(a) ? 1 : 0) - (gardenSoilLikes(b) ? 1 : 0) || (a.lv || 0) - (b.lv || 0) || a.price - b.price)[0] || all[0]; if (pick) { if (gardenHas('seed:' + pick.id) < 6) _gsoLed('gl.f', { i: { ['seed:' + pick.id]: 8 }, n: 1 }); gardenFarmPick(pick.id); } }
}

/* ---------- the line at the top ---------- */
function _gfdWords(id) {
  const T = _gfd.tgt, far = T && !T.me && Math.hypot(T.x - _gw.px, (T.y - _gw.py) * .8) > (id === 'bug' ? 5 : 3.2); const z = gardenCreepKey();
  if (id === 'meet') return _gwk.g && _gwk.g.first ? 'The goose has brought you something' : ''; if (id === 'dig') for (const p of gardenDigPits().values()) if (p.phase !== 'done' && Math.hypot(p.cx + .5 - _gw.px, (p.cy + .5 - _gw.py) * .8) < 2.4) return 'Keep holding <kbd>E</kbd>: dig, brush, lift';   // (you are at it: nobody sends you away)
  if (far && /lead|dig|bug|folk/.test(id)) return 'Follow the goose';
  const away = _gfdAway(id); if (away) return away;
  return { lead: 'Follow the goose', deed: 'This ground has your name on it', till: '<kbd>E</kbd> Hold it and walk: the hoe turns a row', sow: '<kbd>E</kbd> Hold it and walk the same row: seeds', water: '<kbd>E</kbd> And once more, with water', dig: 'Something is down there. Stand by it and hold <kbd>E</kbd>', bug: `Creep up with <kbd>${esc(z)}</kbd>, then <kbd>E</kbd> swings the net`, folk: 'Say good day to three people', end: 'She wants a word' }[id] || '';
}
function _gfdPaint(id, n) {
  const box = _ghBox(), words = box && id ? _gfdWords(id) : ''; if (!words || (typeof _wd !== 'undefined' && _wd.talk) || (typeof gardenWorldCovered === 'function' && gardenWorldCovered())) { if (_gfd.el) { _gfd.el.remove(); _gfd.el = null; _gfd.html = ''; } return; }
  const need = GFD_NEED[id] || 0, html = `<span class="gfd-w">${words}</span>` + (need > 1 ? `<span class="gfd-dots" aria-label="${Math.min(n, need)} of ${need}">${Array.from({ length: need }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>` : ''); if (_gfd.el && _gfd.el.isConnected && _gfd.html === html) return;
  if (!_gfd.el || !_gfd.el.isConnected) { const el = _gfd.el = document.createElement('div'); el.className = 'gfd'; el.setAttribute('role', 'status'); el.innerHTML = '<span class="gfd-in"></span><button type="button" class="gfd-x" aria-label="I will find my own way" title="I will find my own way">' + icon('x') + '</button>'; el.querySelector('.gfd-x').addEventListener('click', (e) => { e.stopPropagation(); _gfdLeave(); }); box.appendChild(el); }
  _gfd.html = html; _gfd.el.querySelector('.gfd-in').innerHTML = html;
}
function _gfdLeave() { _gfdTo('over'); if (_gfd.el) _gfd.el.remove(); _gfd.el = null; _gfdOff(); }
function _gfdOff() { const G = _gwk.g; if (!G) return; const P = _gwkFrom(G.x, G.y); Object.assign(G, { step: 'go', parcel: false, end: performance.now() + 9000, honk: performance.now() + 300, first: 0 }, P ? { hx: P.x, hy: P.y } : {}); }

/* ---------- she walks ---------- */
function gardenFirstFrame(dt) {
  const id = gardenFirstStep(); if (!id || !gardenGooseOn() || (typeof gardenLayer === 'function' && gardenLayer() !== 0)) { _gfdPaint('', 0); return null; } const now = performance.now(); let G = _gwk.g; _gfd.t0 = _gfd.t0 || now;
  if (!G || !G.first) { if (now - _gfd.t0 < 3500 || (typeof _wd !== 'undefined' && _wd.talk) || now < _gfd.ask) return null; const P = _gwkFrom(_gw.px, _gw.py); if (!P) { _gfd.ask = now + 1500; return null; } G = _gwk.g = { x: P.x, y: P.y, hx: P.x, hy: P.y, yaw: 0, sp: 0, step: 'come', first: 1, parcel: id === 'meet' || id === 'lead' || id === 'deed', k: 0, honk: now + 500 }; _gfd.path = null; }
  G.k = Math.min(1, G.k + dt * 2.5); G.parcel = GFD.indexOf(id) < 3 || id === 'end'; const dMe = Math.hypot(_gw.px - G.x, (_gw.py - G.y) * .8);
  if (dMe > 26) { const P = _gwkFrom(_gw.px, _gw.py); if (P) { G.x = P.x; G.y = P.y; G.k = 0; _gfd.path = null; } }
  /* what has happened */
  if (now > (_gfd.look || 0)) { _gfd.look = now + 260; if (GFD_NEED[id]) { if (_gfd.base === null) { _gfd.mark = _gsoMin(); _gfd.base = id === 'folk' || id === 'water' ? 0 : _gfdCount(id); if (!_gfd.wait) { _gfd.wait = 1; try { _gfdTool(id); } catch (e) { console.error('[garden first] tool', e); } } } if (id === 'folk') for (const q of cityOut(_gw.px, _gw.py, 9)) if (_ctyMem(q.id).f && _ctyMem(q.id).d === _gdToday()) _gfd.met.add(q.id); if (id === 'folk' && typeof _wd !== 'undefined' && _wd.talk) { let b = null, bd = 2.8; for (const q of cityOut(_gw.px, _gw.py, 4)) { const d = Math.hypot(q.x - _gw.px, (q.y - _gw.py) * .8); if (d < bd) { bd = d; b = q; } } if (b) for (const q of cityOut(_gw.px, _gw.py, 5)) if (Math.hypot(q.x - b.x, (q.y - b.y) * .8) < 1.6) _gfd.met.add(q.id); }   /* (whoever you are talking with, a stranger on a bench too, and who stands with them) */ _gfd.n = Math.max(0, _gfdCount(id) - _gfd.base); }
    if (id === 'dig' && _gfd.spade && _gfd.tgt && !_gfd.tgt.me && Math.hypot(_gfd.tgt.x - _gw.px, (_gfd.tgt.y - _gw.py) * .8) < 1.7) { _gfd.spade = 0; gardenB2PickTool('spade'); }
    _gfdPaint(id, _gfd.n || 0); if (GFD_NEED[id] && _gfd.n >= GFD_NEED[id]) { _gfd.n = 0; if (id === 'water') _gfdUp(); G.cheer = now; _gfdNext(); return G; }
    const T = id === 'meet' || id === 'end' ? { x: _gw.px, y: _gw.py, me: 1 } : _gfdTarget(id); if (!T) { _gfd.none = _gfd.none || now; if (now - _gfd.none > (id === 'folk' || id === 'bug' ? 9000 : 2500)) { _gfdNext(); return G; } } else { _gfd.none = 0; _gfd.tgt = T; }
    if (id === 'lead' && T && Math.hypot(T.x - _gw.px, (T.y - _gw.py) * .8) < 3.4) { _gfdNext(); return G; }
    if (T && !T.me && Math.hypot(T.x - G.x, (T.y - G.y) * .8) > 2.2 && (!_gfd.path || Math.hypot(T.x - _gfd.path.x, T.y - _gfd.path.y) > 2.5) && now > _gfd.pathT) { _gfd.pathT = now + 2200; const p = gardenPath({ x: G.x, y: G.y }, { x: Math.floor(T.x), y: Math.floor(T.y) }, true); if (p && p.length) { _gfd.path = { p, x: T.x, y: T.y }; _gfd.pi = 0; } else if (!_gfd.path) _gfd.path = { p: [{ x: Math.floor(G.x), y: Math.floor(G.y) }], x: T.x, y: T.y }; } }
  const T = _gfd.tgt, me = !T || T.me; let tx = _gw.px, ty = _gw.py, want = 0;
  if (me) { if (dMe > 1.05 + (G.sp ? 0 : .5)) want = Math.min(3, .9 + dMe * .35); }
  else { const near = /till|sow|water/.test(id) ? 1.9 : id === 'deed' ? 1.2 : 1.5, dT = Math.hypot(T.x - G.x, (T.y - G.y) * .8), W = _gfd.path; if (W && dT > near) { while (_gfd.pi < W.p.length - 1 && Math.hypot(W.p[_gfd.pi].x + .5 - G.x, (W.p[_gfd.pi].y + .5 - G.y) * .8) < .55) _gfd.pi++; const q = W.p[_gfd.pi]; tx = q.x + .5; ty = q.y + .5; const ahead = Math.hypot(T.x - _gw.px, (T.y - _gw.py) * .8) < dT - .5; want = Math.max(0, Math.min(6.2, ahead ? 6.2 : 1.3 + (4.4 - dMe) * 1.7)); if (dMe > 5.5 && !ahead) want = 0; if (Math.hypot(tx - G.x, (ty - G.y) * .8) < .3) want = 0; } }
  const dx = tx - G.x, dy = (ty - G.y) * .8, d = Math.hypot(dx, dy) || 1; if (want > .3) { const nx = G.x + dx / d * want * dt, ny = G.y + dy / d * want * dt / .8; if (_gwkClear(nx, ny) || !_gwkClear(G.x, G.y)) { G.x = nx; G.y = ny; } else if (_gwkClear(nx, G.y)) G.x = nx; else if (_gwkClear(G.x, ny)) G.y = ny; else want = 0; } else want = 0;
  const yaw = want ? Math.atan2(dx, dy) : Math.atan2(_gw.px - G.x, (_gw.py - G.y) * .8), turn = Math.atan2(Math.sin(yaw - G.yaw), Math.cos(yaw - G.yaw)); if (want || dMe > .4) G.yaw += turn * Math.min(1, dt * (want ? 9 : 4)); G.sp += (want - G.sp) * Math.min(1, dt * 6); G.step = want ? 'come' : 'wait';
  if (now > G.honk) { G.honk = now + (dMe > 5 ? 2600 : 9000) + now % 1500; G.cry = now; if (dMe < 18) gardenSfx('goose'); } return G;
}
/** The first row comes up while you look: the only time a plant is in such a hurry. */
function _gfdUp() { const g = _gdG(); let n = 0; for (const u in g.plants) { const p = g.plants[u], d = p && gardenPlant(p.p); if (!d || d.special) continue; p.fb = (Number(p.fb) || 0) + GARDEN_GROW[d.grow || 'medium'][1] * 1.15; if (++n > 40) break; } _gdSave(); gardenGrowDo('growrain', 400, { x: _gw.px, y: _gw.py }); gardenSfx('softrain'); setTimeout(() => gardenToast('It is up already. It will not always be this quick.', { icon: 'sprout' }), 1700); }

/* ---------- E ---------- */
function gardenFirstRows(px, py) {
  const id = gardenFirstStep(), G = _gwk.g; if (!id || !G || !G.first || !/meet|deed|end/.test(id) || Math.hypot(G.x - px, (G.y - py) * .8) > 2.4) return []; const row = (words, icon, run) => [{ key: 'goose1' + id, act: 'goose', words, icon, src: 'goose', x: G.x, y: G.y, stand: { x: px, y: py }, promptY: G.y - 1.2, pri: .9, run }];
  if (id === 'meet') return row('See what the goose wants', 'package', () => { gardenSfx('paper2'); gardenGrowDo('gooselook', 900, { x: G.x, y: G.y }); wdTalk({ name: 'A label on the parcel', lines: ['“One piece of ground, with the name left blank. Follow the bird. She does not like to be hurried, and she does not like to wait.”'], at: { x: G.x, y: G.y }, bye: 'Lead on, then', closeQuiet: true }); _gfdNext(); return true; });
  if (id === 'deed') return row('Take the deed', 'scroll-text', () => { const P = _gfdPlot(); if (!P) { _gfdNext(); return true; } if (!P.mine) { const m = gardenModel(); _gdG().led['b.' + m.today + '.' + _gdUid('')] = { d: m.today, k: 'b', c: 0, x: 5, i: { ['land:' + P.id]: 1 }, n: 1 }; _gdSave(); _gdEmit('land', { id: P.id, x: P.a.x, y: P.a.y, w: P.a.w, h: P.a.h }); gardenModel(); } gardenGrowDo('gooseparcel', 900, { x: G.x, y: G.y }); gardenSfx('paper2'); gardenToast(`${P.a.name} is yours`, { icon: 'scroll-text' }); _gplot.at = 0; _gfdNext(); return true; });
  return row('Thank the goose', 'heart', () => { const it = _gwkCut(_gdToday()); _gsoLed('gl.f', { i: Object.assign({ fertiliser: 5 }, it ? { [it]: 1 } : {}), x: 10, n: 1 }); gardenGrowDo('gooseparcel', 900, { x: G.x, y: G.y }); gardenSfx('paper2'); wdTalk({ name: 'The other side of the label', lines: [`“She has taken to you. When you finish something at your desk, she will know, and she will bring what it earned.”${it ? ' Inside: ' + gardenGrowItemName(it) + ', and a sack of compost.' : ''}`], at: { x: G.x, y: G.y }, bye: 'Good bird', closeQuiet: true }); _gfdLeave(); return true; });
}
