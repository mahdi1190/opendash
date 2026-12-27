/* ============================================================
   YOUR LAND: LAYING IT OUT (team GROW, Fleetwater 4.0). You buy a piece of land at its board (94-garden-lands-4signs.js); then a card asks what it is
   to be, and the ground is hoed and sown row by row before your eyes. Everything it does you could have done by hand, and can change by hand.
     GPLOT_KINDS                what a piece of land can become: { id, name, says, kinds(m, cells) -> plants to use, plan(cells, ...) }
     gardenPlotPlan(id, k, m)   -> { till: [[x, y]..], sow: [{ id, x, y }..] } for section id: only free ground, a way in from the gate, paths between
     gardenPlotLay(id, k)       does it, a few cells at a time (yours, or a friend's together with them)
     gardenPlotAsk(id)          the card; opens by itself after buying, and at your own gate with E ("Lay out ...")
     gardenPlotsMine()          your sections with a gate: { id, name, x, y } (the name board: src/vale3d/65i-grow-plots.js)
   Sections come from the map: no place is named here. Rows follow the ground's own kind (GSOIL_LIKES) and the season.
   ============================================================ */
const _gplot = { run: null, t: 0, list: [], at: 0, key: '' };
function _gplotFree(m, x, y) { const c = m.occ.get(x + ',' + y); return !(c && (c.plant || c.decor || c.uid)) && !gardenSoilWhy(m, x, y); }
/** The seeds that fit: in season now (or always), that you have, the ones that love this ground first. */
function _gplotSeeds(m, x, y, test, all) {
  const out = []; for (const d of GARDEN_PLANTS) { if (!test(d) || d.special === 'heart' || gardenHas('seed:' + d.id) < 1) continue; if (!all && !gardenInSeason(d, m.season)) continue; if (d.unlock && d.unlock.event) continue; out.push({ d, s: gardenSoilSuits(d, x, y) * 2 + (gardenHash(x + '|' + y + d.id) % 100) / 100 }); }
  return out.sort((a, b) => b.s - a.s).map(r => r.d.id);
}
const _gplotCat = (...c) => (d) => c.includes(d.cat) && (d.fp || 1) === 1;
const GPLOT_KINDS = Object.freeze([
  Object.freeze({ id: 'kitchen', name: 'Kitchen garden', says: 'Rows of what is in season', icon: 'carrot', seeds: (m, x, y) => _gplotSeeds(m, x, y, _gplotCat('veg')).slice(0, 6), rows: 2 }),
  Object.freeze({ id: 'flowers', name: 'Flower garden', says: 'Drifts of colour, and the bees come', icon: 'flower', seeds: (m, x, y) => _gplotSeeds(m, x, y, _gplotCat('flower', 'herb')).slice(0, 7), rows: 3, drift: 1 }),
  Object.freeze({ id: 'field', name: 'One big field', says: 'A single crop from end to end', icon: 'sprout', seeds: (m, x, y) => _gplotSeeds(m, x, y, (d) => (d.field || GFARM_FIELD.includes(d.id)) && (d.fp || 1) === 1 && d.cat !== 'tree').concat(_gplotSeeds(m, x, y, _gplotCat('veg'))).slice(0, 1), rows: 5 }),
  Object.freeze({ id: 'orchard', name: 'Orchard', says: 'Fruit trees with grass between', icon: 'tree-deciduous', seeds: (m, x, y) => _gplotSeeds(m, x, y, (d) => d.cat === 'tree' && !!d.yield, 1).slice(0, 4), trees: 1 }),
  Object.freeze({ id: 'vines', name: 'Vines and hops', says: 'Tall rows, for the cask', icon: 'grape', seeds: (m, x, y) => { const has = (id) => gardenHas('seed:' + id) > 0, slope = gardenSoilKind(x, y) !== 'loam'; return ['grapevine', 'hops'].filter(has).sort((a, b) => (slope ? 1 : -1) * (a === 'hops' ? 1 : -1)).slice(0, 1); }, rows: 1 }),
  Object.freeze({ id: 'beds', name: 'Bare beds', says: 'Hoed and ready for your own seeds', icon: 'shovel', seeds: () => [], rows: 2 }),
]);
function gardenPlotPlan(id, kind, mArg) {
  const m = mArg || gardenHere(), a = gardenArea(id), K = GPLOT_KINDS.find(k => k.id === kind), out = { till: [], sow: [], cells: 0 }; if (!a || !a.cells || !K) return out;
  const own = new Set(a.cells.map(c => c[0] + ',' + c[1])), D = gardenLandDoor(a), gx = D ? D.x : -99, gy = D ? D.y : -99, xs = a.cells.map(c => c[0]), ys = a.cells.map(c => c[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1, inside = (x, y) => own.has((x - 1) + ',' + y) && own.has((x + 1) + ',' + y) && own.has(x + ',' + (y - 1)) && own.has(x + ',' + (y + 1));
  const rim = a.cells.length >= 70, mx = Math.floor(x0 + w / 2), my = Math.floor(y0 + h / 2), S = K.seeds(m, mx, my), left = new Map(S.map(s => [s, gardenHas('seed:' + s)])), take = (s) => { const n = left.get(s) || 0; if (n < 1) return false; left.set(s, n - 1); return true; };
  if (K.trees) {
    const used = new Set(); let n = 0; for (let y = y0; y < y0 + h; y += 1) for (let x = x0; x < x0 + w; x += 1) {
      if (!S.length) break; const s = S[n % S.length], fp = gardenPlant(s).fp || 1, cells = []; for (let j = 0; j < fp; j++) for (let i = 0; i < fp; i++) cells.push([x + i, y + j]);
      if (Math.abs(x - gx) + Math.abs(y - gy) < 3 || !cells.every(c => own.has(c.join()) && _gplotFree(m, c[0], c[1]))) continue; let ok = true; for (const u of used) { const [ux, uy] = u.split(',').map(Number); if (Math.abs(ux - x) < fp + 1 && Math.abs(uy - y) < fp + 2) { ok = false; break; } } if (!ok || !take(s)) continue;
      used.add(x + ',' + y); out.till.push(...cells); out.sow.push({ id: s, x, y }); n++; }   // (a ring of dug earth round each trunk; hoed ground takes any tree)
    out.cells = out.sow.length; return out;
  }
  let row = 0, band = 0; for (let y = y0; y < y0 + h; y++) {
    const path = band >= K.rows; if (path) { band = 0; continue; } const line = []; for (let x = x0; x < x0 + w; x++) { if (!own.has(x + ',' + y) || rim && !inside(x, y) || Math.abs(x - gx) + Math.abs(y - gy) < 2 || !_gplotFree(m, x, y)) continue; if (K.rows > 1 && w > 9 && x === mx) continue; line.push(x); }   // (a way down the middle of a wide one)
    if (!line.length) continue; band++; for (const x of line) { out.till.push([x, y]); if (!S.length) continue; const s = K.drift ? S[(Math.floor((x + Math.sin(y * 1.3) * 1.6) / 3) + Math.floor(y / 2) * 2 + 99) % S.length] : S[row % S.length]; if (take(s)) out.sow.push({ id: s, x, y }); } row++;
  }
  out.cells = out.till.length; return out;
}
function gardenPlotLay(id, kind) {
  if (_gplot.run) return _gdNo('One piece of land at a time'); const m = gardenHere(), P = gardenPlotPlan(id, kind, m); if (!P.till.length && !P.sow.length) return _gdNo('There is no free ground left here: clear a little first');
  const rows = new Map(); for (const c of P.till) { if (!rows.has(c[1])) rows.set(c[1], { till: [], sow: [] }); rows.get(c[1]).till.push(c); } for (const s of P.sow) { if (!rows.has(s.y)) rows.set(s.y, { till: [], sow: [] }); rows.get(s.y).sow.push(s); }
  const jobs = []; for (const y of [...rows.keys()].sort((a, b) => a - b)) { const r = rows.get(y); if (r.till.length) jobs.push({ till: r.till }); for (let i = 0; i < r.sow.length; i += 3) jobs.push({ sow: r.sow.slice(i, i + 3) }); }
  _gplot.run = { id, kind, jobs, i: 0, n: 0, sown: [], till: P.till, visit: !!m.visit, why: '' }; clearInterval(_gplot.t); _gplot.t = setInterval(_gplotStep, m.visit ? 260 : 85); return { ok: true, msg: '' };
}
function _gplotStep() {
  const R = _gplot.run; if (!R) { clearInterval(_gplot.t); return; } const J = R.jobs[R.i++];
  if (!J || typeof _gw === 'undefined' || !_gw.on) { clearInterval(_gplot.t); _gplot.run = null; _gplotDone(R); return; }
  try {
    if (J.till) { const r = gardenSoilWork('till', J.till); R.n += r.n; if (!r.n && r.why) R.why = r.why; const c = J.till[J.till.length >> 1]; if (r.n) { gardenGrowDo('till', 200, { x: c[0], y: c[1], id: '', quiet: true }); gardenSfx('hoe'); } }
    else { let n = 0; for (const s of J.sow) { const r = gardenPlantAt(s.id, s.x, s.y, { quiet: true }); if (r && r.ok) { n++; R.sown.push([s.x, s.y]); } else if (r && r.msg) R.why = r.msg; } if (n) { R.n += n; if (R.i % 2) gardenSfx('sow'); } }
  } catch (e) { console.error('[garden plots]', e); R.i = R.jobs.length; }
}
function _gplotDone(R) {
  const K = GPLOT_KINDS.find(k => k.id === R.kind), a = gardenArea(R.id), name = a ? a.name : 'Your land'; if (!R.n) { gardenToast(R.why || 'Nothing could be laid out here', { icon: 'info' }); return; }
  gardenSfx('chime'); gardenToast(R.sown.length ? `${name}: ${K.name.toLowerCase()}, ${R.sown.length} sown. Give it water` : `${name} is hoed and ready to sow`, { icon: 'sprout', action: R.visit ? null : { label: 'Undo', run: () => _gplotUndo(R) } });
}
/** Takes back what was sown and hoed, and the seeds are in your bag again. */
function _gplotUndo(R) { const m = gardenModel(), at = new Set(R.sown.map(c => c.join())); for (const p of m.plants) if (at.has(p.x + ',' + p.y) && p.stage < 2) { const r = gardenDig(p.uid); if (r && r.ok) gardenGrowSeedBack(p.def.id); } gardenSoilWork('smooth', R.till); }
function gardenGrowSeedBack(id) { if (typeof gardenAlphaAll === 'function' && gardenAlphaAll()) return; const g = _gdG(); g.led['fsb.' + _gdUid('')] = { d: _gdToday(), k: 'fs', i: { ['seed:' + id]: 1 }, n: 1 }; _gdSaveQuiet(); }

/* ---------- asking ---------- */
function gardenPlotAsk(id) {
  const m = gardenHere(), a = gardenArea(id), D = a && gardenLandDoor(a); if (!a || !D) return false; const S = GSOIL_KINDS[gardenSoilKind(Math.floor(a.x + a.w / 2), Math.floor(a.y + a.h / 2))];
  const items = GPLOT_KINDS.map(k => { const P = gardenPlotPlan(id, k.id, m); if (!P.cells) return null; const pic = P.sow[0] ? gardenIconSvg(P.sow[0].id, { kind: 'plant', stage: 4, px: 34 }) : ''; return { svg: pic, ic: pic ? '' : k.icon, label: `${k.name}: ${k.says.toLowerCase()}`, n: 0, cls: k.id === 'kitchen' ? 'is-go' : '', run: () => { const r = gardenPlotLay(id, k.id); if (r && !r.ok) gardenToast(r.msg, { icon: 'info' }); } }; }).filter(Boolean); items.forEach((it, i) => { it.n = i + 1; });
  if (!items.length) { gardenToast('There is no free ground left here', { icon: 'info' }); return false; }
  const at = gardenPlotsMine().find(L => L.id === id), el = gardenBubbleOpen(at ? { x: at.x, y: at.y - .5 } : { x: D.fx + .5, y: D.fy }, { title: m.visit ? `${a.name}, for ${m.visit.name || 'them'}` : a.name, sub: `What shall it be? It is ${S}. You can change all of it later.`, items, cls: 'is-plot' }); const b = el && el.querySelector('.gd-bub-btn'); if (b) b.focus({ preventScroll: true }); return true;
}
/** Where the name board of a piece of land stands: at its gate, or a few steps to the side when something you put there would be hidden behind it, or stands on that spot. */
function _gplotStand(door, m) {
  const x0 = door.fx + .5, y0 = door.fy + .5, D = (m.decor || []).filter(d => d.def && Math.abs(d.x - x0) < 9 && Math.abs(d.y - y0) < 8 && !(d.def.layer && d.def.layer !== 'object')), P = (m.plants || []).filter(p => Math.abs(p.x - x0) < 7 && Math.abs(p.y - y0) < 5);
  const free = (x, y) => gardenWalkable(Math.floor(x), Math.floor(y)) && !D.some(d => { const turn = (d.r || 0) % 2, w = (turn ? d.def.h : d.def.w) || 1, h = (turn ? d.def.w : d.def.h) || 1; return x > d.x - .6 && x < d.x + w + .6 && y > d.y - .4 && y < d.y + h + 3.2; }) && !P.some(p => Math.floor(p.x) === Math.floor(x) && Math.floor(p.y) === Math.floor(y));
  for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [2, 0], [-2, 0], [2, 1], [-2, 1], [3, 0], [-3, 0], [3, 1], [-3, 1], [4, 0], [-4, 0], [4, 1], [-4, 1], [5, 0], [-5, 0]]) if (free(x0 + i, y0 + j)) return [x0 + i, y0 + j]; return [x0, y0];
}
function gardenPlotsMine() {
  const now = performance.now(); if (now - _gplot.at < 900) return _gplot.list; _gplot.at = now; const m = typeof gardenHere === 'function' ? gardenHere() : null, D = m && gardenIslandData(), out = [];
  if (D && D.sectionCells) for (const id of Object.keys(D.sectionCells)) { const I = gardenLandInfo(id, m); if (!I || !I.owned) continue; const door = gardenLandDoor(I.def); if (door) { const [x, y] = _gplotStand(door, m); out.push({ id, name: I.def.name, x, y, gx: door.x + .5, gy: door.y + .5 }); } } return (_gplot.list = out);
}
function gardenPlotRows(px, py) {
  if (px >= GARDEN_ROOM_X || _gplot.run) return []; for (const L of gardenPlotsMine()) { if (Math.abs(L.x - px) > 2.4 || Math.hypot(L.x - px, (L.y - py) * .9) > 1.5) continue; return [{ key: 'plot:' + L.id, act: 'p3', src: 'plot:' + L.id, x: L.x, y: L.y, promptY: L.y - 2, pri: Math.hypot(L.x - px, (L.y - py) * .8) < .8 ? .6 : .1, words: `Lay out ${L.name}`, name: '', run: () => gardenPlotAsk(L.id) }]; } return [];
}
/* the card by keys: its numbers, or the arrows and E */
if (typeof document !== 'undefined') document.addEventListener('keydown', (ev) => {
  const el = typeof _gh !== 'undefined' && _gh.bubble && _gh.bubble.el; if (!el || !el.classList.contains('is-plot') || ev.ctrlKey || ev.metaKey || ev.altKey) return; const B = [...el.querySelectorAll('.gd-bub-btn')], at = Math.max(0, B.indexOf(document.activeElement)), k = ev.key; let go = -1;
  if (/^[1-9]$/.test(k)) go = Number(k) - 1; else if (k === 'e' || k === 'E' || k === 'Enter') go = at; else if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowUp') { const n = (at + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : B.length - 1)) % B.length; B.forEach((b, i) => b.classList.toggle('is-go', i === n)); B[n].focus({ preventScroll: true }); ev.preventDefault(); ev.stopImmediatePropagation(); return; } else return;
  ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat && B[go]) B[go].click();
}, true);
if (typeof document !== 'undefined') document.addEventListener('opendash:garden', (ev) => { const d = ev && ev.detail; if (!d || d.kind !== 'land' || !d.id || (typeof gardenFirstStep === 'function' && gardenFirstStep())) return; _gplot.at = 0; setTimeout(() => { try { if (_gw.on && gardenPlotsMine().some(L => L.id === d.id)) gardenPlotAsk(d.id); } catch (e) { /* the gate asks later */ } }, 2300); });
