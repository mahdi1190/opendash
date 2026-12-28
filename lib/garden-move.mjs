// Moving a garden from an earlier vale onto this one, without losing anything.
// Pure and the same on every device: no clock, no chance, no storage. The page, the server's fence and the migration all use this one
// function (lib/garden-island.mjs puts its text in the page); tools/garden-move-check.mjs counts every kind of row before and after.
//
//   gardenMoveToVale(garden, layout, book) -> { garden, counts, to(x, y) } or null when there is nothing to move
//   layout  { data, fingerprint } of assets/garden/island-v7.json; data.moves says, for each earlier vale, where every section and water went
//   book    { plant(id) -> { fp, cat }, decor(id) -> { w, h, layer }, feature(id) -> { w, h } }
//   to      where a person who stood at an old spot stands now
//
// What stays: everything that is not a place (coins, level, the books, the ledger, gear, houses, pets, the story, who lives where).
// What moves: a plant or a decoration goes to the same spot of the same section, so a bed keeps its arrangement. Where that spot is taken
// (a street, a house, water) it goes to the nearest free cell of its section, then to the nearest free cell of any land you own, and only when
// all of that is full does it wait whole in the bag (`_packed: 3`, growth kept). Paths, painted ground, meadows, buried tins, sand castles, rosettes and skating lines go
// along with the land or the water they are on.
// What cannot be carried over is kept under wd['was<old number>.*'] or in the designer's own archive, never dropped.
export function gardenMoveToVale(garden, layout, book) {
  'use strict';
  const D = layout.data, N = D.world.cols, lh = layout.fingerprint, copy = v => JSON.parse(JSON.stringify(v)), map = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  if (!garden || typeof garden !== 'object' || !garden.since) return null;
  const was = Number(map(garden.seen).world) || 1; if (was >= D.world.v) return null;
  const L = D.moves || (D.move ? [D.move] : []), exact = L.find(m => m.from[0] === was && m.from[1] === garden.seen.worldLayout), M = exact || L[0]; if (!M) return null;
  const unpack = (s, n) => { const t = atob(s), a = new Uint8Array(n); let o = 0, i = 0; while (i < t.length) { const v = t.charCodeAt(i++); let c = t.charCodeAt(i++); if (c === 255) { c = t.charCodeAt(i) | t.charCodeAt(i + 1) << 8; i += 2; } else c++; a.fill(v, o, o + c); o += c; } return a; };
  const g = copy(garden), known = !!exact, C = M.cols, sec = known ? unpack(M.grid, C * C) : null, W = map(g.wd), arch = {};
  const ground = unpack(D.cells.terrain, N * N), wide = k => { const a = Uint16Array.from(unpack(D.cells[k], N * N)), b = D.cells[k + 'Hi']; if (b) unpack(b, N * N).forEach((v, i) => { a[i] |= v << 8; }); return a; }, way = wide('route'), hold = unpack(D.cells.hold, N * N), fixed = wide('static'), taken = new Map();
  g.wd = W; g.seen = map(g.seen);
  /** The section an old cell belongs to, or the nearest one within ten cells; 0 for none. */
  const sectionAt = (x, y) => {
    if (!known || !(x >= 0 && y >= 0 && x < C && y < C)) return 0; x = Math.floor(x); y = Math.floor(y); if (sec[y * C + x]) return sec[y * C + x];
    let best = 0, bd = 101; for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const d = i * i + j * j; if (d < bd && x + i >= 0 && y + j >= 0 && x + i < C && y + j < C && sec[(y + j) * C + x + i]) { bd = d; best = sec[(y + j) * C + x + i]; } } return best;
  };
  /** How far the ground at an old spot went: with its section, with its water, or as the whole vale did. */
  const wetAt = (x, y) => known && (M.waters || []).find(w => x >= w[1] && y >= w[2] && x < w[1] + w[3] && y < w[2] + w[4]) || null, whole = M.pond || [0, 0];
  const shiftAt = (x, y, water) => { if (!known) return null; const w = water && wetAt(x, y); if (w) return [w[5], w[6]]; const n = water ? 0 : sectionAt(x, y); return n ? [M.sections[n - 1][1], M.sections[n - 1][2]] : whole; };
  const free = (x, y, w, h, water, lay) => { if (x < 0 || y < 0 || x + w > N || y + h > N) return false; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = j * N + i; if (water ? ground[k] !== 2 : ground[k] !== 1 && !(lay !== 'plant' && ground[k] === 3)) return false; if (hold[k] || fixed[k] || way[k] && lay !== 'ground') return false; const t = taken.get(k); if (t && (lay === 'ground' ? t & 2 : t & 1)) return false; } return true; };
  const claim = (x, y, w, h, lay) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = j * N + i; taken.set(k, (taken.get(k) || 0) | (lay === 'ground' ? 2 : 1)); } };
  const near = (x, y, r, ok) => { for (let d = 0; d <= r; d++) { let best = null, bd = 1e9; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== d) continue; const q = i * i + j * j; if (q < bd && ok(x + i, y + j)) { bd = q; best = { x: x + i, y: y + j }; } } if (best) return best; } return null; };
  const counts = { kept: 0, near: 0, packed: 0, already: 0, unknown: 0, own: 0 }, rows = [], byKey = (a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : 0;
  for (const kind of ['plants', 'decor']) { g[kind] = map(g[kind]); for (const uid of Object.keys(g[kind])) {
    const r = g[kind][uid], def = r && typeof r === 'object' ? (kind === 'plants' ? book.plant(r.p) : book.decor(r.d)) : null;
    if (r && r._packed === 3) { counts.already++; continue; }
    if (!def || !Number.isInteger(r.x) || !Number.isInteger(r.y)) { counts.unknown++; if (r && typeof r === 'object') r._packed = 3; continue; }   // (a kind this version does not know is kept whole)
    rows.push({ k: kind + ':' + uid, uid, r, w: kind === 'plants' ? def.fp || 1 : def.w || 1, h: kind === 'plants' ? def.fp || 1 : def.h || 1, water: def.cat === 'water' || r.d === 'boardwalk', lay: kind === 'plants' ? 'plant' : def.layer === 'ground' ? 'ground' : 'decor' });
  } }
  const secCells = {}, inSection = (n, x, y) => { const id = M.sections[n - 1][0], s = secCells[id] || (secCells[id] = new Set(D.sectionCells[id].map(c => c[1] * N + c[0]))); return s.has(y * N + x); };
  const gone = [], put = (q, p, how) => { if (q.lay !== 'plant') gone.push([q.r.d, q.r.x, q.r.y, p.x, p.y]); q.r.x = p.x; q.r.y = p.y; claim(p.x, p.y, q.w, q.h, q.lay); q.done = 1; counts[how]++; };
  rows.sort(byKey);
  for (const q of rows) if (q.uid === 'heart') { put(q, { x: D.anchors.heart.x, y: D.anchors.heart.y }, 'kept'); }
  /* the land that is yours: what the ledger and the bank hold, and every section something of yours already stood in */
  const mine = new Set(), count = {}; for (const k of ['led', 'bank']) for (const e of Object.values(map(g[k]))) for (const [i, n] of Object.entries(map(e && e.i))) if (i.startsWith('land:')) count[i.slice(5)] = (count[i.slice(5)] || 0) + Number(n);
  for (const id of Object.keys(count)) if (count[id] > 0 && D.sectionCells[id]) mine.add(id); for (const q of rows) { const n = q.water ? 0 : sectionAt(q.r.x, q.r.y); if (n && sec[Math.floor(q.r.y) * C + Math.floor(q.r.x)]) mine.add(M.sections[n - 1][0]); }
  const land = [...mine].sort().flatMap(id => D.sectionCells[id]), onOwn = (x, y, q) => { let best = null, bd = 1e9; for (const c of land) { const d = (c[0] - x) * (c[0] - x) + (c[1] - y) * (c[1] - y); if (d < bd && free(c[0], c[1], q.w, q.h, false, q.lay)) { bd = d; best = { x: c[0], y: c[1] }; } } return best; };
  // first everything whose own spot is free (so nothing displaced can take it), then the rest, the biggest first
  for (const pass of [0, 1]) { if (pass) rows.sort((a, b) => b.w * b.h - a.w * a.h || byKey(a, b)); for (const q of rows) {
    if (q.done) continue; const n = q.water ? 0 : sectionAt(q.r.x, q.r.y), by = shiftAt(q.r.x, q.r.y, q.water), at = by && { x: q.r.x + by[0], y: q.r.y + by[1] };
    if (at && free(at.x, at.y, q.w, q.h, q.water, q.lay)) { put(q, at, 'kept'); continue; } if (!pass) continue;
    const own = n && sec[q.r.y * C + q.r.x], spot = at && near(at.x, at.y, own || q.water ? 16 : 7, (x, y) => (!own || inSection(n, x, y)) && free(x, y, q.w, q.h, q.water, q.lay));
    const other = !spot && !q.water && onOwn(at ? at.x : D.anchors.heart.x, at ? at.y : D.anchors.heart.y, q); if (spot) put(q, spot, 'near'); else if (other) put(q, other, 'own'); else { q.r._packed = 3; q.done = 1; counts.packed++; }
  } }
  /** The nearest open spot to where an old spot went, keeping the place inside the cell. */
  const spotFor = (x, y, r, grounds, water) => { const by = Number.isFinite(x) && Number.isFinite(y) && shiftAt(x, y, water); if (!by) return null; const X = Math.floor(x), Y = Math.floor(y), p = near(X + by[0], Y + by[1], r, (a, b) => { if (a < 0 || b < 0 || a >= N || b >= N) return false; const k = b * N + a; return grounds.includes(ground[k]) && !hold[k] && !fixed[k] && !way[k]; }); return p && { x: +(p.x + x - X).toFixed(2), y: +(p.y + y - Y).toFixed(2) }; };
  /* things you set out, and things you put down somewhere (one that has nowhere to go is back at its own home) */
  for (const key of Object.keys(W).sort()) {
    const m = /^(feature|sight)\.place\.(.+)$/.exec(key);
    if (m) { const v = W[key], d = book.feature(m[2]) || { w: 1, h: 1 }, by = Array.isArray(v) ? shiftAt(v[1], v[2]) : null, w = d.w || 1, h = d.h || 1, p = by && (near(v[1] + by[0], v[2] + by[1], 12, (x, y) => free(x, y, w, h, false, 'decor')) || onOwn(v[1] + by[0], v[2] + by[1], { w, h, lay: 'decor' })); if (p) { W[key] = [3, p.x, p.y]; claim(p.x, p.y, w, h, 'decor'); } else { arch[key] = v; delete W[key]; } }
    else if (/^tdc\./.test(key) && Array.isArray(W[key])) { const v = W[key], p = spotFor(v[0] / 10, v[1] / 10, 24, [3]); if (p) W[key] = [Math.round(p.x * 10), Math.round(p.y * 10), ...v.slice(2)]; else { arch[key] = v; delete W[key]; } }   // (a sand castle: on sand, or it is washed away)
    else if (/^gw\.md\./.test(key)) { const v = W[key], p = v && Number.isFinite(v.fx) && Number.isFinite(v.fy) && spotFor(v.fx / 10, v.fy / 10, 14, [1]); if (p) W[key] = Object.assign({}, v, { fx: Math.round(p.x * 10), fy: Math.round(p.y * 10) }); else if (v) { arch[key] = v; delete W[key]; } }
    else if (/^p3tin\./.test(key)) { const v = W[key]; if (!v || v.gone || !Number.isFinite(v.x)) continue; const p = spotFor(v.x, v.y, 20, [1, 3]); if (p) W[key] = Object.assign({}, v, { x: p.x, y: p.y }); else { arch[key] = v; delete W[key]; } }
    else if (/^p3(r|stl)\./.test(key) && Array.isArray(W[key])) { const v = W[key]; let best = null, bd = 9; for (const m of gone) { const d = (m[1] - v[1]) * (m[1] - v[1]) + (m[2] - v[2]) * (m[2] - v[2]); if (m[0] === v[0] && d < bd) { bd = d; best = m; } } if (best) W[key] = [v[0], +(v[1] + best[3] - best[1]).toFixed(2), +(v[2] + best[4] - best[2]).toFixed(2), ...v.slice(3)]; }   // (a rosette stays on its own thing)
    else if (key === 'fa.plan' || key === 'p1.odd') delete W[key];   // (worked out for the old ground: worked out again for this one)
  }
  if (g.dr) for (const k of Object.keys(map(g.dr))) { const e = g.dr[k], by = e && shiftAt(e.x / 10, e.y / 10), p = by && near(Math.floor(e.x / 10) + by[0], Math.floor(e.y / 10) + by[1], 12, (x, y) => free(x, y, 1, 1, false, 'decor')); if (p) { e.x = p.x * 10 + 5; e.y = p.y * 10 + 5; } else { arch['dr.' + k] = e; delete g.dr[k]; } }
  /* lines cut in the ice go with their water, when that water kept its size */
  if (g.wi && map(g.wi).sk && Object.keys(map(g.wi.sk)).length) { const left = {}; for (const [k, v] of Object.entries(g.wi.sk)) { const a = String(v).split(',').map(Number), w = a.length > 4 && wetAt(a[1] / 10, a[2] / 10), now = w && (D.freshwater || []).find(q => q.id === w[0]), box = now && (now.wet || now.area); if (box && box.w === w[3] && box.h === w[4]) { a[1] += w[5] * 10; a[2] += w[6] * 10; g.wi.sk[k] = a.join(','); } else { left[k] = v; delete g.wi.sk[k]; } } if (Object.keys(left).length) arch['wi.sk'] = left; }
  /* your own paths and ground: what lies within one section goes with it; the plan as it was stays in the designer's archive */
  const lay = map(map(g.dz).lay), hash = s => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b, 33) ^ s.charCodeAt(i); } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };
  for (const id of Object.keys(lay)) {
    const L = lay[id]; if (!L || !L.d || typeof L.d !== 'object') continue; const rec = { world: was, id, layout: copy(L) }; W['design.archive.v2.' + id + '.' + hash(JSON.stringify(rec))] = rec;
    const d = L.d, to = (x, y) => { const n = known && x >= 0 && y >= 0 && x < C && y < C ? sec[Math.floor(y) * C + Math.floor(x)] : 0; return n ? M.sections[n - 1] : null; }, next = Object.assign({}, d, { p: [], g: [], m: [], c: [] });
    for (const p of Array.isArray(d.p) ? d.p : []) { let x = 0, y = 0, run = null, was = null; const end = () => { if (run && run.length >= 5) next.p.push(run); run = null; }; for (let i = 1; i + 1 < p.length; i += 2) { const px = x, py = y; x += p[i]; y += p[i + 1]; const s = to(x / 10, y / 10); if (s && run && s === was) run.push(x - px, y - py); else { end(); if (s) run = [p[0], x + s[1] * 10, y + s[2] * 10]; } was = s; } end(); }   // (a path over land that parted is cut there)
    for (const m of Array.isArray(d.m) ? d.m : []) { const st = D.static.find(q => q.id === m[0]), by = st && shiftAt(m[1], m[2]), p = by && near(m[1] + by[0], m[2] + by[1], 6, (x, y) => free(x, y, st.w || 1, st.h || 1, false, 'decor')); if (p) { next.m.push([m[0], p.x, p.y, ...m.slice(3)]); claim(p.x, p.y, st.w || 1, st.h || 1, 'decor'); } }
    const paint = new Map(); for (const r of Array.isArray(d.g) ? d.g : []) for (let i = 1; i + 1 < r.length; i += 2) for (let c = r[i]; c < r[i] + r[i + 1]; c++) { const x = c % C, y = Math.floor(c / C), s = to(x, y); if (s) { if (!paint.has(r[0])) paint.set(r[0], []); paint.get(r[0]).push((y + s[2]) * N + x + s[1]); } }
    for (const [style, cells] of paint) { cells.sort((a, b) => a - b); const r = [style]; for (let i = 0; i < cells.length;) { let j = i + 1; while (j < cells.length && cells[j] === cells[j - 1] + 1) j++; r.push(cells[i], j - i); i = j; } next.g.push(r); }
    for (const c of Array.isArray(d.c) ? d.c : []) { const s = to(c[1], c[2]); if (s) next.c.push([c[0], c[1] + s[1], c[2] + s[2], ...c.slice(3)]); }
    L.d = next; L.island = [D.world.v, lh]; delete L.recovery;
  }
  for (const [k, v] of Object.entries(arch)) W['was' + was + '.' + k] = v;
  g.seen.world = D.world.v; g.seen.worldLayout = lh; g.seen['world' + D.world.v + '.from'] = was; g.seen['world' + D.world.v + '.counts'] = counts; delete g.seen.fresh;
  /** Where somebody who stood there stands now: the nearest dry open spot, or null (the start). */
  const to = (x, y) => { const by = Number.isFinite(x) && Number.isFinite(y) && shiftAt(x, y); if (!by) return null; const X = Math.floor(x) + by[0], Y = Math.floor(y) + by[1], p = near(X, Y, 14, (a, b) => { if (a < 1 || b < 1 || a >= N - 1 || b >= N - 1) return false; const k = b * N + a; return (ground[k] === 1 || ground[k] === 3) && !hold[k] && !fixed[k] && !taken.get(k); }); return p && { x: p.x + .5, y: p.y + .5 }; };
  return { garden: g, counts, to };
}

/** What a move must still hold: every plant and decoration by its own id and kind, and every line of the books. Empty when nothing is lost.
 * (Not which thing lies in which pocket, pk: that is an arrangement of what you own, and the game itself tidies it the moment the garden opens.) */
export function gardenMoveLost(before, after) {
  const lost = [], a = before || {}, b = after || {};
  for (const [k, id] of [['plants', 'p'], ['decor', 'd']]) for (const [uid, r] of Object.entries(a[k] || {})) { const n = (b[k] || {})[uid]; if (!n || r && n[id] !== r[id]) lost.push(k + '.' + uid); }
  for (const k of ['fl', 'bl', 'sp', 'vl', 'rib', 'disc', 'gr', 'mu', 'gv']) for (const id of Object.keys(a[k] || {})) if (!(b[k] && Object.hasOwn(b[k], id))) lost.push(k + '.' + id);
  if (String(b.since) !== String(a.since)) lost.push('since');   // a day (2026-11-20), or a number in an old garden
  return lost;
}
