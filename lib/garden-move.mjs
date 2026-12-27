// Moving a garden from an earlier vale onto the vale of layout 6, without losing anything.
// Pure and the same on every device: no clock, no chance, no storage. The page, the server's fence, the migration and
// tools/map-check.mjs all use this one function (lib/garden-island.mjs puts its text in the page).
//
//   gardenMoveToVale(garden, layout, book) -> { garden, counts } or null when there is nothing to move
//   layout  { data, fingerprint } of assets/garden/island-v6.json; data.move says where every old section went
//   book    { plant(id) -> { fp, cat }, decor(id) -> { w, h, layer }, feature(id) -> { w, h } }
//
// What stays: everything that is not a place (coins, level, the books, the ledger, gear, the story, who lives where).
// What moves: a plant or a decoration goes to the same spot of the same section, so a bed keeps its arrangement. Where that spot
// is taken it goes to the nearest free cell of the section, and with none left it goes whole into the bag (`_packed: 3`, growth kept).
// What cannot be carried over cell for cell (a castle of sand, lines cut in the ice, a design that crosses the old village) is kept
// under wd['was5.*'] or the designer's own archive, never dropped.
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
  const free = (x, y, w, h, water, lay) => { if (x < 0 || y < 0 || x + w > N || y + h > N) return false; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = j * N + i; if (water ? ground[k] !== 2 : ground[k] !== 1 && !(lay !== 'plant' && ground[k] === 3)) return false; if (hold[k] || fixed[k] || way[k] && lay !== 'ground') return false; const t = taken.get(k); if (t && (lay === 'ground' ? t & 2 : t & 1)) return false; } return true; };
  const claim = (x, y, w, h, lay) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = j * N + i; taken.set(k, (taken.get(k) || 0) | (lay === 'ground' ? 2 : 1)); } };
  const near = (x, y, r, ok) => { for (let d = 0; d <= r; d++) { let best = null, bd = 1e9; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== d) continue; const q = i * i + j * j; if (q < bd && ok(x + i, y + j)) { bd = q; best = { x: x + i, y: y + j }; } } if (best) return best; } return null; };
  const counts = { kept: 0, near: 0, packed: 0, already: 0, unknown: 0 }, rows = [], byKey = (a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : 0;
  for (const kind of ['plants', 'decor']) { g[kind] = map(g[kind]); for (const uid of Object.keys(g[kind])) {
    const r = g[kind][uid], def = r && typeof r === 'object' ? (kind === 'plants' ? book.plant(r.p) : book.decor(r.d)) : null;
    if (r && r._packed === 3) { counts.already++; continue; }
    if (!def || !Number.isInteger(r.x) || !Number.isInteger(r.y)) { counts.unknown++; if (r && typeof r === 'object') r._packed = 3; continue; }   // (a kind this version does not know is kept whole)
    rows.push({ k: kind + ':' + uid, uid, r, w: kind === 'plants' ? def.fp || 1 : def.w || 1, h: kind === 'plants' ? def.fp || 1 : def.h || 1, water: def.cat === 'water' || r.d === 'boardwalk', lay: kind === 'plants' ? 'plant' : def.layer === 'ground' ? 'ground' : 'decor' });
  } }
  const secCells = {}, inSection = (n, x, y) => { const id = M.sections[n - 1][0], s = secCells[id] || (secCells[id] = new Set(D.sectionCells[id].map(c => c[1] * N + c[0]))); return s.has(y * N + x); };
  const put = (q, p, how) => { q.r.x = p.x; q.r.y = p.y; claim(p.x, p.y, q.w, q.h, q.lay); q.done = 1; counts[how]++; };
  rows.sort(byKey);
  for (const q of rows) if (q.uid === 'heart') { put(q, { x: D.anchors.heart.x, y: D.anchors.heart.y }, 'kept'); }
  // first everything whose own spot is free (so nothing displaced can take it), then the rest, the biggest first
  for (const pass of [0, 1]) { if (pass) rows.sort((a, b) => b.w * b.h - a.w * a.h || byKey(a, b)); for (const q of rows) {
    if (q.done) continue; const n = q.water ? 0 : sectionAt(q.r.x, q.r.y), at = q.water ? known && { x: q.r.x + M.pond[0], y: q.r.y + M.pond[1] } : n && { x: q.r.x + M.sections[n - 1][1], y: q.r.y + M.sections[n - 1][2] };
    if (at && free(at.x, at.y, q.w, q.h, q.water, q.lay)) { put(q, at, 'kept'); continue; } if (!pass) continue;
    const own = n && sec[q.r.y * C + q.r.x], spot = at && near(at.x, at.y, own || q.water ? 16 : 7, (x, y) => (!own || inSection(n, x, y)) && free(x, y, q.w, q.h, q.water, q.lay));
    if (spot) put(q, spot, 'near'); else { q.r._packed = 3; q.done = 1; counts.packed++; }
  } }
  /* things you set out, and things you put down somewhere (one that has nowhere to go is back at its own home) */
  for (const key of Object.keys(W).sort()) {
    const m = /^(feature|sight)\.place\.(.+)$/.exec(key);
    if (m) { const v = W[key], d = book.feature(m[2]) || { w: 1, h: 1 }, n = Array.isArray(v) ? sectionAt(v[1], v[2]) : 0, w = d.w || 1, h = d.h || 1, p = n && near(v[1] + M.sections[n - 1][1], v[2] + M.sections[n - 1][2], 5, (x, y) => free(x, y, w, h, false, 'decor')); if (p) { W[key] = [3, p.x, p.y]; claim(p.x, p.y, w, h, 'decor'); } else { arch[key] = v; delete W[key]; } }
    else if (/^tdc\./.test(key) && Array.isArray(W[key])) { arch[key] = W[key]; delete W[key]; }
  }
  if (g.dr) for (const k of Object.keys(map(g.dr))) { const e = g.dr[k], n = e && sectionAt(e.x / 10, e.y / 10), p = n && near(Math.floor(e.x / 10) + M.sections[n - 1][1], Math.floor(e.y / 10) + M.sections[n - 1][2], 4, (x, y) => free(x, y, 1, 1, false, 'decor')); if (p) { e.x = p.x * 10 + 5; e.y = p.y * 10 + 5; } else { arch['dr.' + k] = e; delete g.dr[k]; } }
  if (g.wi && map(g.wi).sk && Object.keys(map(g.wi.sk)).length) { arch['wi.sk'] = g.wi.sk; delete g.wi.sk; }
  /* your own paths and ground: what lies within one section goes with it; the plan as it was stays in the designer's archive */
  const lay = map(map(g.dz).lay), hash = s => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b, 33) ^ s.charCodeAt(i); } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };
  for (const id of Object.keys(lay)) {
    const L = lay[id]; if (!L || !L.d || typeof L.d !== 'object') continue; const rec = { world: was, id, layout: copy(L) }; W['design.archive.v2.' + id + '.' + hash(JSON.stringify(rec))] = rec;
    const d = L.d, to = (x, y) => { const n = known && x >= 0 && y >= 0 && x < C && y < C ? sec[Math.floor(y) * C + Math.floor(x)] : 0; return n ? M.sections[n - 1] : null; }, next = Object.assign({}, d, { p: [], g: [], m: [], c: [] });
    for (const p of Array.isArray(d.p) ? d.p : []) { let x = p[1], y = p[2]; const s = to(x / 10, y / 10); let ok = !!s; for (let i = 3; ok && i + 1 < p.length; i += 2) { x += p[i]; y += p[i + 1]; ok = to(x / 10, y / 10) === s; } if (ok) next.p.push([p[0], p[1] + s[1] * 10, p[2] + s[2] * 10, ...p.slice(3)]); }
    const paint = new Map(); for (const r of Array.isArray(d.g) ? d.g : []) for (let i = 1; i + 1 < r.length; i += 2) for (let c = r[i]; c < r[i] + r[i + 1]; c++) { const x = c % C, y = Math.floor(c / C), s = to(x, y); if (s) { if (!paint.has(r[0])) paint.set(r[0], []); paint.get(r[0]).push((y + s[2]) * N + x + s[1]); } }
    for (const [style, cells] of paint) { cells.sort((a, b) => a - b); const r = [style]; for (let i = 0; i < cells.length;) { let j = i + 1; while (j < cells.length && cells[j] === cells[j - 1] + 1) j++; r.push(cells[i], j - i); i = j; } next.g.push(r); }
    for (const c of Array.isArray(d.c) ? d.c : []) { const s = to(c[1], c[2]); if (s) next.c.push([c[0], c[1] + s[1], c[2] + s[2], ...c.slice(3)]); }
    L.d = next; L.island = [D.world.v, lh]; delete L.recovery;
  }
  for (const [k, v] of Object.entries(arch)) W['was' + was + '.' + k] = v;
  g.seen.world = D.world.v; g.seen.worldLayout = lh; g.seen['world' + D.world.v + '.from'] = was; g.seen['world' + D.world.v + '.counts'] = counts; delete g.seen.fresh;
  return { garden: g, counts };
}

/** What a move must still hold: every plant and decoration by its own id and kind, and every line of the books. Empty when nothing is lost. */
export function gardenMoveLost(before, after) {
  const lost = [], a = before || {}, b = after || {};
  for (const [k, id] of [['plants', 'p'], ['decor', 'd']]) for (const [uid, r] of Object.entries(a[k] || {})) { const n = (b[k] || {})[uid]; if (!n || r && n[id] !== r[id]) lost.push(k + '.' + uid); }
  for (const k of ['fl', 'bl', 'sp', 'vl', 'rib', 'disc', 'gr', 'mu', 'pk', 'gv']) for (const id of Object.keys(a[k] || {})) if (!(b[k] && Object.hasOwn(b[k], id))) lost.push(k + '.' + id);
  if (String(b.since) !== String(a.since)) lost.push('since');   // a day (2026-11-20), or a number in an old garden
  return lost;
}
