/* ============================================================
   PHASE 1: THE VALE MUSEUM, A BUILDING YOU WALK THROUGH (FUN-ROADMAP: "fish tanks you walk past, a glass bug house where butterflies
   fly freely, fossils standing as skeletons, a shell and stone cabinet, a rock-pool tank, a dark moth room. Each wing has a keeper ...
   Empty spaces show as outlines ... Every piece has a small plaque, 'Given by Sam'. A full room plays a little fanfare").

   Any thing of the kind `museum` (the lake hall, the Little museum you build, any museum a layout places) opens the same museum: its
   door now takes you IN, to the entrance hall, when the painted rooms are on (the Painted village style); otherwise, and from the front
   desk, the museum's pop-up is the list of the whole collection (94-garden-build2-3museum.js gardenMuseumOpen, o.list).

   Rooms are made from the collection's own data, never from a place: the River Hall's rooms by the fish's Field Journal pages (high
   waters to the sea), the Glasshouse's by what the bug does (flies by day, crawls, flies by night), the Stone Gallery one plinth for
   each skeleton in GP_FOSSILS (with the Polished Stones' drawers), the Curio Cabinet a wall of glazed pigeonholes, the Shell and Stone
   Cabinet its drawers and window, then the driftwood, stones and what storms bring. A wing a later lane adds gets a wall of frames.

     gardenP1MuseumWalk(o)        go in (from gardenMuseumOpen): false when the painted rooms are off (the pop-up opens instead)
     gardenP1RoomRow(id)          a room's row ('mu-hall', 'mu-f-0' ...): friends' steps in and out find it (gardenRoomHear)
     gardenP1InMuseum()           you are inside (the catch card's "Give to the museum" works in here)
     gardenP1MuseumDoorPt(R)      its door outside, for a friend's "Go in too"
     gardenMuseumByWords(r, here) a plaque's words: "Given by you", "Given by Sam", "Given by a friend"
     gardenP1VisitGive(...)       a shell or polished stone for a friend's museum, live (intent p1 / give)
   The painted rooms and every picture in them: 94-garden-p1pockets-3cases.js. Moving between rooms is the house's iris (one task).
   SAVES: nothing new; giving is the museum's own (gardenMuseumGive). A full room's present is a ledger line ('p1mu.room.<id>').
   ============================================================ */
const P1MU = Object.freeze({
  floor: Object.freeze({ x0: 40, x1: 920, y0: 412, y1: 572 }),
  door: Object.freeze({ x0: 22, x1: 112, y0: 214, y1: 396 }), doorStand: Object.freeze({ x: 70, y: 426 }),
  way: Object.freeze({ x0: 848, x1: 938, y0: 214, y1: 396 }), wayStand: Object.freeze({ x: 890, y: 426 }),
  spawn: Object.freeze({ x: 122, y: 456 }), spawnWay: Object.freeze({ x: 838, y: 456 }),
  keeper: Object.freeze({ x: 214, y: 490 }),
  reach: 92, wall: 396, badgeDy: -170,   // (the way-out badge on the wall over the door, not on its panels: GRM.door's badge moved up)
  // the hall: the wings' arches along its back wall, the front desk by the way in, the milestone board, a bench
  arch: Object.freeze({ x0: 196, x1: 826, w: 104, top: 196 }),
  desk: Object.freeze({ x: 262, y: 534, w: 132 }), board: Object.freeze({ x: 884, y: 486 }), bench: Object.freeze({ x: 584, y: 552, w: 156 }),
});
const _p1mu = { rooms: null, roomsKey: '', rows: new Map(), lays: new Map(), arrive: null, going: false, fromId: '', said: new Set() };

/* ---------- the rooms, from the collection's own data ---------- */
function _p1muLin(a, b, n, i) { return n <= 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1); }
/** A plaque's height in a row of n between a and b round y: when they would touch (closer than a plate and a little), every other one
 *  goes down a line, so no two plates overlap. */
function _p1muPlateY(a, b, n, i, y) { const gap = n > 1 ? (b - a) / (n - 1) : 99; return gap >= 40 ? y : y + (i % 2 ? 8 : -8); }
function _p1muPage(id) { try { const d = gardenFishDef(id); return d && d.page ? d.page : ''; } catch (e) { return ''; } }
/** The River Hall's rooms: the journal's pages from the high waters down (two to a room), then the sea's own. */
function _p1muFishGroups(ids) {
  const P = typeof GARDEN_JOURNAL_PAGES !== 'undefined' ? GARDEN_JOURNAL_PAGES : [];
  const fresh = P.filter(p => !p.sea).slice().sort((a, b) => (b.zone || 0) - (a.zone || 0)), sea = P.filter(p => p.sea), groups = [];
  for (let i = 0; i < fresh.length; i += 2) groups.push(fresh.slice(i, i + 2));
  if (sea.length) groups.push(sea);
  const water = ps => ps.some(p => p.sea) ? 'sea' : (ps[0].zone || 0) >= 4 ? 'cold' : (ps[0].zone || 0) >= 2 ? 'peat' : 'green';
  const out = groups.map(ps => ({ kind: 'tank', water: water(ps), pages: ps.map(p => p.id), name: ps.map((p, i) => i ? p.name.replace(/^The /, 'the ') : p.name).join(' and '), ids: [] }));
  for (const id of ids) { const pg = _p1muPage(id); const G = out.find(o => o.pages.includes(pg)) || out[out.length - 1]; if (G) G.ids.push(id); }
  const gifts = ['fish-weathervane', 'bait-bucket', 'fish-flag'];
  let k = 0; for (const G of out) G.present = G.water === 'sea' ? 'dc-lobster-pots' : gifts[(k++) % gifts.length];
  return out.filter(G => G.ids.length);
}
/** The Glasshouse's rooms: what flies by day under glass, what crawls in terrariums, what flies by night on the moth sheet. */
function _p1muBugGroups(ids) {
  const of = id => { try { const d = gardenBugDef(id) || {}; const s = String(d.shape || ''); return /^(moth|firefly)$/.test(s) ? 'moth' : /^(butterfly|bee|dragonfly)$/.test(s) ? 'glass' : 'terr'; } catch (e) { return 'terr'; } };
  const rows = { glass: { kind: 'glass', name: 'The butterfly house', present: 'bug-hotel', ids: [] }, terr: { kind: 'terr', name: 'The beetle and snail room', present: 'log-pile', ids: [] }, moth: { kind: 'moth', name: 'The moth room', present: 'moth-sheet', keeper: 'wick', ids: [] } };
  for (const id of ids) rows[of(id)].ids.push(id);
  return [rows.glass, rows.terr, rows.moth].filter(G => G.ids.length);
}
/** The Shell and Stone Cabinet: shells and sea glass in the first room, driftwood, stones and the storm's finds in the next. */
function _p1muShoreGroups(ids) {
  const what = id => { try { const d = gardenTideFindDef(id); return d ? d.what : 'shell'; } catch (e) { return 'shell'; } };
  const a = { kind: 'shell', name: 'The Shell and Stone Cabinet', present: 'dc-anchor', ids: [] }, b = { kind: 'shore', name: 'Driftwood, stones and storms', present: 'dc-net-rack', ids: [] };
  for (const id of ids) { const w = what(id); (w === 'shell' || w === 'glass' ? a : b).ids.push(id); }
  return [a, b].filter(G => G.ids.length);
}
/** Every room: { id, kind, wing, i, ids, name, prev, next, keeper, present, extra }. Worked out once (and again if a wing is added). */
function _p1muRooms() {
  const key = typeof GB2_WINGS !== 'undefined' ? GB2_WINGS.map(W => W.id + gardenMuseumIds(W.id).length).join('') : '';
  if (_p1mu.rooms && _p1mu.roomsKey === key) return _p1mu.rooms;
  const out = [{ id: 'mu-hall', kind: 'hall', wing: '', i: 0, ids: [], name: 'The Vale Museum' }];
  for (const W of (typeof GB2_WINGS !== 'undefined' ? GB2_WINGS : [])) {
    if (W.inRoom) continue;
    const ids = gardenMuseumIds(W.id).slice(); if (!ids.length) continue;
    let groups;
    if (W.id === 'f') groups = _p1muFishGroups(ids);
    else if (W.id === 'b') groups = _p1muBugGroups(ids);
    else if (W.id === 'o') groups = [{ kind: 'stone', name: W.name, ids, present: '' }];
    else if (W.id === 's') groups = _p1muShoreGroups(ids);
    else { groups = []; for (let i = 0; i < ids.length; i += 20) groups.push({ kind: 'frame', name: W.name + (i ? ' (more)' : ''), ids: ids.slice(i, i + 20), present: W.id === 'c' && !i ? 'gazing-ball' : '' }); }
    groups.forEach((G, i) => out.push({ id: 'mu-' + W.id + '-' + i, kind: G.kind, wing: W.id, i, ids: Object.freeze(G.ids.slice()), name: G.name || W.name, water: G.water || '', keeper: G.keeper || (i === 0 ? W.keeper : ''), present: G.present || '', extra: null }));
  }
  // a wing shown in another's room (the Polished Stones in the Stone Gallery's drawer cabinet)
  for (const W of (typeof GB2_WINGS !== 'undefined' ? GB2_WINGS : [])) {
    if (!W.inRoom) continue;
    const host = out.find(r => r.wing === W.inRoom); if (!host) continue;
    host.extra = { w: W.id, ids: Object.freeze(gardenMuseumIds(W.id).slice()), present: W.id === 't' ? 'dc-fallen-capital' : '' };
  }
  for (let i = 1; i < out.length; i++) { const r = out[i], p = out[i - 1]; r.prev = p.wing === r.wing ? p.id : 'mu-hall'; if (p.wing === r.wing) p.next = r.id; }
  _p1mu.rooms = out; _p1mu.roomsKey = key; _p1mu.rows.clear(); _p1mu.lays.clear();
  return _p1mu.rooms;
}
function _p1muRoom(id) { return _p1muRooms().find(r => r.id === id) || null; }
/** The wings as the hall shows them, in order: one arch each (a wing shown in another's room has none). */
function _p1muArches() {
  const ws = (typeof GB2_WINGS !== 'undefined' ? GB2_WINGS : []).filter(W => !W.inRoom && _p1muRooms().some(r => r.wing === W.id)), A = P1MU.arch, n = ws.length;
  return ws.map((W, i) => { const x = A.x0 + (i + .5) * (A.x1 - A.x0) / Math.max(1, n); return { W, x, x0: x - A.w / 2, x1: x + A.w / 2, room: 'mu-' + W.id + '-0' }; });
}

/* ---------- a room's row: what the rooms engine walks into ---------- */
function gardenP1RoomRow(id) {
  if (!/^mu-[a-z0-9-]{1,24}$/.test(String(id || ''))) return null;
  const G = _p1muRoom(id); if (!G) return null;
  if (_p1mu.rows.has(id)) return _p1mu.rows.get(id);
  const R = {
    id, museum: true, play: 'museum', door: 'plank', verb: 'Go in', bg: '#140f0b', G,
    get name() { return G.name; },
    floor: P1MU.floor,
    get blocks() { const S = typeof _grm !== 'undefined' && _grm.R === R && _grm.S; return (S && S.blocks) || []; },
    get spawn() { const a = _p1mu.arrive; return a && a.id === id && a.via === 'way' ? P1MU.spawnWay : P1MU.spawn; },
    get paintKey() { return typeof p1muPaintKey === 'function' ? p1muPaintKey(R) : id; },
    get say() { return _p1muSayIn(R); },
    how: '',
    sym: () => _p1muSym(G),
    art() { return _grmA.shell('#e8dcc4', '#c8b898', '#8a7a62', '#5a4a38'); },   // (the plain room: not used, the walk-through needs the painted rooms)
  };
  _p1mu.rows.set(id, R);
  return R;
}
/** The iris's picture: the museum's front with its columns. */
function _p1muSym(G) {
  const c = G && G.wing === 'f' ? '#5f97ae' : G && G.wing === 'b' ? '#7ab86a' : G && G.wing === 's' ? '#6a9ac0' : '#d8b45a';
  return `<path d="M-24 0H24V-4H-24Z" fill="#a8a296"/><path d="M-22 -4V-30H22V-4Z" fill="#efe6d2"/><path d="M-26 -30L0 -46L26 -30Z" fill="#d8ccb0"/><path d="M-20 -30L0 -42L20 -30Z" fill="#f4ecd8"/>`
    + [-15, -5, 5, 15].map(x => `<rect x="${x - 2.2}" y="-28" width="4.4" height="24" fill="#d8ccb0"/>`).join('') + `<path d="M-4 -4V-16Q0 -20 4 -16V-4Z" fill="${c}"/><circle cx="0" cy="-36" r="2.6" fill="${c}"/>`;
}
function _p1muSayIn(R) {
  const G = R.G, here = gardenMuseumHere(), whose = here.visit ? `${here.first}’s museum` : 'the Vale Museum';
  if (G.kind === 'hall') {
    if (here.visit) return `The entrance hall of ${whose}. Your footsteps ring on the marble.`;
    const n = here.rows.size;
    return n ? `The entrance hall. ${n} thing${n === 1 ? '' : 's'} on show, and room for many more. The wings open off the hall.` : 'The entrance hall, swept and waiting. Every wing opens with its first piece: bring something in.';
  }
  const W = gardenMuseumWing(G.wing), lay = p1muLayout(R), all = lay.slots.length, have = lay.slots.filter(s => here.rows.has(s.key)).length;
  const lead = { tank: 'Water hums in the long tank.', glass: 'Warm air, and the smell of leaves.', terr: 'It is quiet in here, and smells of moss.', moth: 'It is dim in here. Something flutters on the sheet.', stone: 'Old bones and cool stone.', frame: 'Glass doors, brass labels, everything in its place.', shell: 'It smells of the sea, very faintly.', shore: 'Salt-white wood and stones worn smooth.' }[G.kind] || '';
  return `${G.name}. ${lead} ${have} of ${all} here${have === all && all ? ': the room is full.' : '.'}${W && W.id !== G.wing ? '' : ''}`.replace(/\s+/g, ' ').trim();
}

/* ---------- what is where in a room (room px; the painting in 94-garden-p1pockets-3cases.js matches it) ---------- */
/** { slots: [{ key, w, id, x, y, bw, bh (where the exhibit is drawn), px, py (its plaque), sx, sy (where you stand), col, mode, group }],
 *  plinths, drawers, tank, sheet ... }. Worked out once a room (the ids of a room never change while you are in it). */
function p1muLayout(R) {
  const G = R.G || R; if (_p1mu.lays.has(G.id)) return _p1mu.lays.get(G.id);
  const S = [], out = { slots: S, kind: G.kind };
  const add = (o) => { o.key = o.w + '.' + o.id; S.push(o); return o; };
  const ids = G.ids || [], n = ids.length;
  if (G.kind === 'tank') {
    out.tank = { x0: 150, x1: 810, y0: 168, y1: 332 };
    ids.forEach((id, i) => { const px = _p1muLin(176, 784, n, i), h = p1Hash(id); add({ w: 'f', id, mode: 'swim', x: 196 + ((i + .5) / n) * 568 + (h % 31) - 15, y: 196 + (h >>> 5) % 5 * 24, bw: 0, bh: 0, px, py: _p1muPlateY(176, 784, n, i, 368), sx: px, sy: 428, col: i }); });
  } else if (G.kind === 'glass') {
    out.bed = { x0: 132, x1: G.next ? 828 : 940, y: 304 };   // (between the doorways: never across a way in or out)
    ids.forEach((id, i) => { const px = _p1muLin(176, 784, n, i), h = p1Hash(id); add({ w: 'b', id, mode: 'fly', x: px, y: 262 - (h % 3) * 16, bw: 40, bh: 36, px, py: _p1muPlateY(176, 784, n, i, 328), sx: px, sy: 428, col: i }); });
  } else if (G.kind === 'terr') {
    const rows = n > 24 ? 3 : 2, cols = Math.ceil(n / rows); out.shelves = rows === 3 ? [190, 284, 378] : [236, 340]; out.cols = cols;   // (three shelves once two would crowd them)
    ids.forEach((id, i) => { const c = Math.floor(i / rows), r = i % rows, x = _p1muLin(182, 778, cols, c), sy = out.shelves[r]; add({ w: 'b', id, mode: 'box', x, y: sy - 20, bw: 40, bh: 32, px: x, py: sy + 9, sx: x, sy: 428, col: c, row: r, cell: { x0: x - 26, x1: x + 26, y0: sy - 58, y1: sy } }); });
  } else if (G.kind === 'moth') {
    out.sheet = { x0: 252, x1: 708, y0: 110, y1: 330 };
    const cols = Math.min(5, Math.max(1, n)), rows = Math.ceil(n / cols);
    ids.forEach((id, i) => { const c = i % cols, r = Math.floor(i / cols), h = p1Hash(id), px = _p1muLin(276, 684, n, i); add({ w: 'b', id, mode: 'pin', py: _p1muPlateY(276, 684, n, i, 372), x: _p1muLin(304, 656, cols, c) + (h % 17) - 8, y: _p1muLin(156, 292, rows, r) + ((h >>> 4) % 13) - 6, bw: 50, bh: 42, px,  sx: px, sy: 428, col: i }); });
  } else if (G.kind === 'stone') {
    const F = typeof GP_FOSSILS !== 'undefined' ? GP_FOSSILS : [], nf = Math.max(1, F.length), seen = new Set();
    out.plinths = F.map((P, k) => ({ id: P.id, name: P.name, x: _p1muLin(262, 726, nf, k), y: 404, top: 352, w: 184 }));   // (the first clear of the door's architrave, the last clear of the drawer cabinet)
    out.plinths.forEach((Pl, k) => { F[k].parts.forEach((part, j) => { const id = F[k].id + '-' + part[0]; if (!ids.includes(id)) return; seen.add(id); const x = Pl.x + (j - (F[k].parts.length - 1) / 2) * 44; add({ w: 'o', id, mode: 'plinth', x, y: Pl.top - 2, bw: 40, bh: 40, px: x, py: 391, sx: x, sy: 430, col: k * 10 + j, group: F[k].id }); }); });
    ids.filter(id => !seen.has(id)).forEach((id, i) => add({ w: 'o', id, mode: 'box', x: 130 + i * 40, y: 330, bw: 34, bh: 34, px: 130 + i * 40, py: 360, sx: 130 + i * 40, sy: 430, col: 90 + i }));
    if (G.extra && G.extra.ids.length) {   // the polished stones' drawer cabinet against the right of the back wall
      const E = G.extra, m = E.ids.length, rows = Math.ceil(m / 2);
      out.cabinet = { x0: 832, x1: 940, y0: 396 - 40 - rows * 46, y1: 396, rows };
      E.ids.forEach((id, i) => { const c = i % 2, r = Math.floor(i / 2), x = c ? 911 : 861, y = out.cabinet.y0 + 18 + r * 46; add({ w: E.w, id, mode: 'drawer', x, y: y + 4, bw: 32, bh: 22, px: x, py: y + 26, sx: 886, sy: 430, col: 200 + c, row: r, cell: { x0: x - 21, x1: x + 21, y0: y - 14, y1: y + 22 } }); });
    }
  } else if (G.kind === 'frame') {
    const cols = Math.ceil(n / 2); out.wallcase = { x0: 168, x1: 792, y0: 162, y1: 384 }; out.cols = cols;
    ids.forEach((id, i) => { const c = i % cols, r = Math.floor(i / cols), x = _p1muLin(200, 760, cols, c), y = r ? 330 : 222; add({ w: G.wing, id, mode: 'box', x, y: y - 4, bw: 42, bh: 42, px: x, py: y + 36, sx: x, sy: 428, col: c, row: r, cell: { x0: x - 28, x1: x + 28, y0: y - 46, y1: y + 46 } }); });
  } else if (G.kind === 'shell') {
    const glass = [], shells = [];
    for (const id of ids) { let w = 'shell'; try { const d = gardenTideFindDef(id); w = d ? d.what : 'shell'; } catch (e) { w = 'shell'; } (w === 'glass' ? glass : shells).push(id); }
    out.window = glass.length ? { x0: 372, x1: 588, y0: 74, y1: 188, n: glass.length } : null;   // (under the name plate, over the drawers)
    glass.forEach((id, i) => { const x = _p1muLin(398, 562, glass.length, i); add({ w: 's', id, mode: 'pane', x, y: 146, bw: 30, bh: 30, px: x, py: 206, sx: x, sy: 428, col: 300 + i }); });
    const cols = Math.ceil(shells.length / 2); out.drawers = { x0: 146, x1: 814, y0: 238, y1: 394, cols };
    shells.forEach((id, i) => { const c = Math.floor(i / 2), r = i % 2, x = _p1muLin(168, 792, cols, c), y = r ? 352 : 286; add({ w: 's', id, mode: 'tray', x, y: y - 2, bw: 34, bh: 26, px: x, py: y + 22, sx: x, sy: 428, col: c, row: r, cell: { x0: x - 19, x1: x + 19, y0: y - 22, y1: y + 18 } }); });
  } else if (G.kind === 'shore') {
    const wood = [], stone = [], storm = [];
    for (const id of ids) { let w = 'shell'; try { const d = gardenTideFindDef(id); w = d ? d.what : 'shell'; } catch (e) { w = 'shell'; } (w === 'wood' ? wood : w === 'stone' ? stone : storm).push(id); }
    out.mounts = wood.map((id, i) => ({ x: _p1muLin(240, 720, wood.length, i), y: 196 }));
    wood.forEach((id, i) => { const M = out.mounts[i]; add({ w: 's', id, mode: 'mount', x: M.x, y: M.y, bw: 120, bh: 50, px: M.x, py: M.y + 38, sx: M.x, sy: 428, col: i }); });
    out.tray = stone.length ? { x0: 412, x1: 548, y: 318 } : null;
    stone.forEach((id, i) => { const x = _p1muLin(432, 528, stone.length, i); add({ w: 's', id, mode: 'tray', x, y: 308, bw: 28, bh: 22, px: x, py: 334, sx: x, sy: 428, col: 20 + i }); });
    const fx = [176, 306, 654, 784, 900];
    out.stands = storm.map((id, i) => ({ x: fx[i % fx.length] + Math.floor(i / fx.length) * 20, y: 404, top: 376 }));
    storm.forEach((id, i) => { const P = out.stands[i]; add({ w: 's', id, mode: 'floor', x: P.x, y: P.top, bw: 78, bh: 78, px: P.x, py: 392, sx: P.x, sy: 432, col: 40 + i }); });
  }
  _p1mu.lays.set(G.id, out);
  return out;
}

/* ---------- inside: the play (registered with the rooms engine on first use) ---------- */
p1Feature({ id: 'museum', boot() { if (typeof GRM_PLAY !== 'undefined') GRM_PLAY.museum = P1MU_PLAY; } });
function gardenP1InMuseum() { return !!(typeof _grm !== 'undefined' && _grm.on && _grm.R && _grm.R.museum); }
function _p1muNative() { const s = window.GardenNativeRooms && GardenNativeRooms.current(); return s && !s.music && s.R && s.R.museum ? s : null; }
const P1MU_PLAY = {
  begin(R, S) {
    const t0 = performance.now();
    S.t = 0; S.R = R; S.items = new Map(); S.extras = new Map(); S.fly = []; S.near = null; S.nearAt = 0; S.rev = -1; S.vrev = -1; S.cycle = new Map(); S.blocks = [];
    S.lay = p1muLayout(R); S.native = !!_p1muNative(); S.fullWas = null; S.sig = ''; S.keyNow = R.paintKey;
    S.leave = () => _p1muEnd(R, S);
    const G = R.G;
    if (G.kind === 'hall') { const D = P1MU.desk, B = P1MU.board, N = P1MU.bench; S.blocks.push([D.x, D.y - 10, D.w / 2 + 8, 16], [B.x, B.y - 4, 22, 8], [N.x, N.y - 6, N.w / 2 + 4, 12]); }
    if (G.keeper) S.blocks.push([P1MU.keeper.x, P1MU.keeper.y - 4, 22, 9]);
    if (S.lay.stands) for (const P of S.lay.stands) S.blocks.push([P.x, P.y + 4, 36, 10]);
    const A = _p1mu.arrive && _p1mu.arrive.id === R.id ? _p1mu.arrive : null; _p1mu.arrive = null; void A;
    { const s = _p1muNative(); if (s && s.doorMark && s.doorMark.root) s.doorMark.root.setPosition(0, P1MU.badgeDy); }
    if (S.native) { clearTimeout(S.syncT); S.syncT = setTimeout(() => { if (_grm.S === S && _p1muNative()) _p1muSync(R, S, true); }, 0); }   // (the exhibits in a task of their own, after the room's own opening)
    _p1muUi(R, S);
    S.beginMs = Math.round((performance.now() - t0) * 10) / 10;
  },
  spots() { return []; },
  act() {},
  tap(R, S, p) {
    const hit = _p1muHit(R, S, p.x, p.y); if (!hit) return _p1muDoorTap(R, S, p);
    _grmWalk(hit.sx, hit.sy, () => _p1muDo(R, S, hit)); return true;
  },
  key(R, S, k) {
    if (k !== 'e' && k !== 'Enter' && k !== ' ') return false;
    const n = _p1muNearest(R, S); if (n) _p1muDo(R, S, n);
    return true;   // (E never falls through to the engine's own door: in an inner room the door is the way back, not out)
  },
  esc() { return false; },
  frame(R, S, dt) {
    S.t += dt;
    const fresh = gpVisiting() ? (typeof _gdv !== 'undefined' ? _gdv.rev : 0) !== S.vrev : _gd.rev !== S.rev;   // (a number compared)
    if (fresh && S.native && S.synced) { S.rev = _gd.rev; S.vrev = typeof _gdv !== 'undefined' ? _gdv.rev : 0; _p1muSync(R, S, false); }
    if (S.t - S.nearAt > .16) { S.nearAt = S.t; _p1muPrompt(R, S); }
    if (S.native && S.synced) p1muFrame(R, S, dt);   // what swims, flies and glows (94-garden-p1pockets-3cases.js)
  },
};
function _p1muEnd(R, S) {
  clearTimeout(S.syncT);
  // the garden outside is drawn again once, as you come out of the museum (not between its rooms, and not behind a room as you give)
  if (_p1mu.dirty && !_p1mu.arrive) { _p1mu.dirty = false; setTimeout(() => { try { gardenRepaintSoon(); gardenTickSoon(); } catch (e) { /* drawn at the next change */ } }, 0); }
  if (typeof p1muClear === 'function') p1muClear(R, S);
  S.items = new Map(); S.extras = new Map(); S.prompt = null; S.keeperArt = null;
}
/** The room's own controls: the Leave button says Go out; a booklet. */
function _p1muUi(R, S) {
  const root = _grm.root; if (!root) return;
  const leave = root.querySelector('.ee-leave'); if (leave) leave.textContent = 'Go out';
}

/* ---------- what you can walk up to: exhibits, keepers, the arches, the desk, the doors ---------- */
/** The collection here and what you could give, worked out again only when the garden (or your friend's copy) changes. */
function _p1muState(R, S) {
  const rev = (typeof _gd !== 'undefined' ? _gd.rev : 0) + '|' + (typeof _gdv !== 'undefined' ? _gdv.rev : 0);
  if (S.here && S.stateRev === rev) return S.here;
  S.stateRev = rev; const here = gardenMuseumHere(); S.here = here; S.pays = new Map(); S.firstPays = new Map();
  for (const s of S.lay.slots) if (!here.rows.has(s.key)) { const p = _p1muPayFor(s, here); if (p) S.pays.set(s.key, p); }
  if (R.G.kind === 'hall') for (const A of _p1muArches()) if (!_p1muArchN(here, A.W.id)) S.firstPays.set(A.W.id, _p1muFirstPay(A.W, here));
  return here;
}
/** Everything to do in this room, as rows { id, kind, x, y (the prompt's foot), sx, sy (where you stand), words, slot? }. */
function _p1muThings(R, S) {
  const out = [], G = R.G, here = _p1muState(R, S);
  out.push({ id: 'door', kind: 'door', x: (P1MU.door.x0 + P1MU.door.x1) / 2, y: P1MU.door.y0 + 20, sx: P1MU.doorStand.x, sy: P1MU.doorStand.y, words: G.kind === 'hall' ? 'Go out' : 'Back to ' + _p1muShort(G.prev) });
  if (G.next) out.push({ id: 'way', kind: 'way', x: (P1MU.way.x0 + P1MU.way.x1) / 2, y: P1MU.way.y0 + 20, sx: P1MU.wayStand.x, sy: P1MU.wayStand.y, words: 'On to ' + _p1muShort(G.next) });
  if (G.kind === 'hall') {
    for (const A of _p1muArches()) {
      const open = _p1muArchN(here, A.W.id) > 0, pay = open ? null : S.firstPays.get(A.W.id) || '';
      const words = open ? 'Go into ' + A.W.name.replace(/^The /, 'the ') : pay ? `Give your first ${_p1muWhat1(A.W)}` : 'Read the sign';
      out.push({ id: 'arch-' + A.W.id, kind: 'arch', W: A.W, room: A.room, open, pay, x: A.x, y: P1MU.arch.top + 30, sx: A.x, sy: 426, words, box: { x0: A.x0, x1: A.x1, y0: P1MU.arch.top, y1: 404 } });
    }
    const D = P1MU.desk, B = P1MU.board, N = P1MU.bench;
    out.push({ id: 'desk', kind: 'desk', x: D.x, y: D.y - 66, sx: D.x + D.w / 2 + 26, sy: D.y - 8, words: 'See the whole collection', box: { x0: D.x - D.w / 2, x1: D.x + D.w / 2, y0: D.y - 70, y1: D.y } });
    out.push({ id: 'board', kind: 'board', x: B.x, y: B.y - 112, sx: B.x - 40, sy: B.y + 4, words: 'Read the board', box: { x0: B.x - 42, x1: B.x + 42, y0: B.y - 116, y1: B.y } });
    out.push({ id: 'bench', kind: 'bench', x: N.x, y: N.y - 40, sx: N.x, sy: N.y + 14, words: 'Sit a while', box: { x0: N.x - N.w / 2, x1: N.x + N.w / 2, y0: N.y - 36, y1: N.y } });
  }
  if (G.keeper) { const K = P1MU.keeper, who = _gb2mWho(G.keeper); out.push({ id: 'keeper', kind: 'keeper', x: K.x, y: K.y - (typeof gardenCastTop === 'function' ? gardenCastTop(G.keeper) : 54) * EE.fig - 22, sx: K.x + 46, sy: K.y + 4, words: 'Talk to ' + who, box: { x0: K.x - 26, x1: K.x + 26, y0: K.y - 80, y1: K.y + 4 } }); }
  for (const s of S.lay.slots) {
    const r = here.rows.get(s.key);
    let words;
    if (r) words = 'Read the plaque (' + gardenMuseumName(s.w, s.id) + ')';
    else { const pay = S.pays.get(s.key) || ''; words = pay ? `Give your ${gardenMuseumName(s.w, s.id).toLowerCase()}` : 'Look at the empty place'; }
    const moving = s.mode === 'swim' || s.mode === 'fly' || s.mode === 'pin', top = moving ? s.py - 22 : (s.cell ? s.cell.y0 : s.y - (s.bh || 40) / 2) - 12;   // (over its plaque, or over its case: never on the exhibit's own name)
    out.push({ id: 'slot-' + s.key, kind: 'slot', slot: s, on: !!r, x: s.px, y: Math.max(40, top), sx: s.sx, sy: s.sy, words, box: _p1muSlotBox(s) });
  }
  return out;
}
function _p1muShort(id) { const G = _p1muRoom(id); return G ? (G.kind === 'hall' ? 'the hall' : G.name.replace(/^The /, 'the ')) : 'the hall'; }
function _p1muWhat1(W) { return { f: 'fish', b: 'bug', o: 'fossil piece', c: 'curio', s: 'shell or stone', t: 'polished stone' }[W.id] || 'find'; }
function _p1muWingN(here, w) { let n = 0; for (const r of here.rows.values()) if (r.w === w) n++; return n; }
/** A wing's own letter and those shown in its rooms (the Stone Gallery holds the polished stones' drawers too). */
function _p1muRoomWings(w) { return [w].concat((typeof GB2_WINGS !== 'undefined' ? GB2_WINGS : []).filter(W => W.inRoom === w).map(W => W.id)); }
function _p1muArchN(here, w) { let n = 0; for (const x of _p1muRoomWings(w)) n += _p1muWingN(here, x); return n; }
function _p1muSlotBox(s) {
  if (s.cell) return s.cell;
  if (s.mode === 'swim' || s.mode === 'fly' || s.mode === 'pin') return { x0: s.px - 22, x1: s.px + 22, y0: s.py - 16, y1: s.py + 16 };   // (moving things: their plaque)
  return { x0: s.x - s.bw / 2 - 6, x1: s.x + s.bw / 2 + 6, y0: s.y - s.bh - 4, y1: Math.max(s.y, s.py) + 10 };
}
/** What you would give for this empty place, or '' (from your pockets first; at home, Perpetua brings it). */
function _p1muPayFor(s, here) {
  try {
    if (here.visit) { if (!here.can) return ''; if (s.w === 'f') return [0, 1, 2, 3].map(q => gardenFishKey(s.id, q)).find(k => gardenHas(k) > 0) || ''; const W = gardenMuseumWing(s.w); const it = W ? W.item + ':' + s.id : ''; return it && gardenHas(it) > 0 ? it : ''; }
    return typeof _gb2mPay === 'function' ? _gb2mPay(s.w, s.id) : '';
  } catch (e) { return ''; }
}
function _p1muFirstPay(W, here) {
  for (const w of _p1muRoomWings(W.id)) for (const id of gardenMuseumIds(w)) { const p = _p1muPayFor({ w, id }, here); if (p) return p; }
  return '';
}
function _p1muNearest(R, S) {
  const M = _grm.me; if (!M) return null;
  const rows = _p1muThings(R, S); let best = null, bd = P1MU.reach;
  for (const t of rows) {
    if (t.kind === 'slot' && !S.native) continue;
    const d = Math.hypot(M.x - t.sx, (M.y - t.sy) * 1.25); if (d < bd - .01) { bd = d; best = t; }
  }
  if (!best || best.kind !== 'slot') return best;
  // several in one column (two shelves, two rows of drawers): they take turns, one a press
  const col = rows.filter(t => t.kind === 'slot' && t.slot.col === best.slot.col && Math.abs(t.sx - best.sx) < 1);
  if (col.length < 2) return best;
  col.sort((a, b) => (a.slot.row || 0) - (b.slot.row || 0) || a.y - b.y);
  const k = (S.cycle.get(best.slot.col) || 0) % col.length;
  return col[k];
}
function _p1muHit(R, S, x, y) {
  let best = null, ba = Infinity;
  for (const t of _p1muThings(R, S)) { const b = t.box; if (!b || x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue; const a = (b.x1 - b.x0) * (b.y1 - b.y0); if (a < ba) { ba = a; best = t; } }
  return best;
}
/** A click by the doors: walk there and through (in an inner room the left door is the way back, never out of the museum). */
function _p1muDoorTap(R, S, p) {
  const D = P1MU.door, Y = P1MU.way, G = R.G;
  if (p.x >= D.x0 - 8 && p.x <= D.x1 + 8 && p.y >= D.y0 - 10 && p.y <= 574) { _grmWalk(P1MU.doorStand.x, P1MU.doorStand.y, () => _p1muBack(R)); return true; }   // (down to the floor's front: the engine's own door there would leave the museum from any room)
  if (G.next && p.x >= Y.x0 - 8 && p.x <= Y.x1 + 8 && p.y >= Y.y0 - 10 && p.y <= 470) { _grmWalk(P1MU.wayStand.x, P1MU.wayStand.y, () => _p1muGoRoom(G.next, 'left')); return true; }
  return false;
}

/* ---------- doing it ---------- */
function _p1muDo(R, S, t) {
  const M = _grm.me; if (M && t.x != null) M.face = t.x >= M.x ? 1 : -1;
  S.stateRev = ''; const here = _p1muState(R, S);
  switch (t.kind) {
    case 'door': _p1muBack(R); return;
    case 'way': _p1muGoRoom(R.G.next, 'left'); return;
    case 'arch': return _p1muArch(R, S, t, here);
    case 'desk': _grmSay('A little bell, a guest ledger, and a stack of the keepers’ booklets. You take one.', 4000); setTimeout(() => { try { gardenMuseumOpen({ list: true }); } catch (e) { /* the booklet stays shut */ } }, 300); return;
    case 'board': if (!here.visit && typeof gardenSetsOpen === 'function' && gardenSetsOpen(_p1muBoardWords(here))) return; _grmSay(_p1muBoardWords(here), 9000); return;
    case 'bench': _grmSay(['You sit a while on the long bench. Somebody’s footsteps echo in another room.', 'You sit and look at nothing much. The museum is very good at quiet.', 'You rest your feet. A dust mote turns in the light from the skylight.'][p1Hash(_gdToday() + R.id) % 3], 6000); return;
    case 'keeper': return _p1muKeeperTalk(R, S, here);
    case 'slot': return _p1muSlotDo(R, S, t, here);
  }
}
function _p1muBoardWords(here) {
  const n = here.rows.size;
  if (here.visit) return `“${n} on show.” In chalk underneath, in a careful hand: “Thank you to all our friends.”`;
  const next = GB2_MUSEUM.steps.find(s => s.at > n);
  return next ? `“${n} on show.” Underneath: ${next.at - n} more and ${_gb2mWho(next.who)} has a present for you.` : `“${n} on show.” Every milestone reached. The vale is proud of you.`;
}
function _p1muArch(R, S, t, here) {
  if (t.open) { _p1muGoRoom(t.room, 'left'); return; }
  const W = t.W, K = _gb2mWho(W.keeper);
  if (t.pay) {
    const r = gardenMuseumGive(t.pay, { quiet: true, noPaint: true }); _p1mu.dirty = true;
    if (!r || r.ok === false) { _grmSay((r && r.msg) || 'That did not work. Try again.', 5000); return; }
    _p1muGave(R, S, t.pay, here);
    return;
  }
  _grmSay(`A rope across the arch, and a sign in ${K}’s hand: “Opens with its first ${_p1muWhat1(W)}. ${K}.”`, 7000);
}
/** Giving at an empty place (or the first piece at a wing's arch): the museum's own gift, then its moment here. */
function _p1muSlotDo(R, S, t, here) {
  const s = t.slot, r = here.rows.get(s.key), name = gardenMuseumName(s.w, s.id);
  S.cycle.set(s.col, (S.cycle.get(s.col) || 0) + 1);
  if (r) { _grmSay(_p1muPlaque(s, r, here), 9000); if (typeof p1muKick === 'function') p1muKick(R, S, s); return; }
  const pay = _p1muPayFor(s, here);
  if (!pay) { _grmSay(_p1muEmptyWords(s, here), 6000); return; }
  const res = gardenMuseumGive(pay, { quiet: true, noPaint: true }); _p1mu.dirty = true;
  if (!res || res.ok === false) { _grmSay((res && res.msg) || 'That did not work. Try again.', 5000); return; }
  _p1muGave(R, S, pay, here, s);
  void name;
}
function _p1muGave(R, S, item, here, slot) {
  const said = typeof _gb2m !== 'undefined' && _gb2m.say && _gb2m.say.fresh ? _gb2m.say : null;
  if (said) { said.fresh = false; _grmSay(said.lines.join(' '), 11000); }
  if (here.visit) return;   // (their page says yes first: the exhibit arrives with their garden, a moment later)
  try { GardenNativeRooms.float('+' + GB2_MUSEUM.xp + ' XP'); } catch (e) { /* only a number */ }
  try { gardenSfx('catch', { rare: true }); } catch (e) { /* quiet */ }
  S.rev = -1; S.justGave = slot ? slot.key : gardenMuseumKeyOf(item);
}
function _p1muEmptyWords(s, here) {
  const W = gardenMuseumWing(s.w), seen = _p1muSeen(s);
  if (here.visit) return seen ? `An empty place for ${gardenMuseumA(gardenMuseumName(s.w, s.id))}. Not in this museum yet.` : 'An empty place, its label blank. Nobody has found one yet.';
  return seen ? `An empty place for ${gardenMuseumA(gardenMuseumName(s.w, s.id))}. Bring one in and ${_gb2mWho(W.keeper)} will give it a home.` : `An empty place, its label still blank. ${_gb2mWho(W.keeper)} hopes somebody finds one.`;
}
/** Have you seen one (its silhouette shows on the empty place) or not ('?')? */
function _p1muSeen(s) {
  try {
    const g = _gdG();
    if (s.w === 'f') return !!g.fl[s.id]; if (s.w === 'b') return !!g.bl[s.id];
    if (s.w === 's') return !!g.disc['td.' + s.id];
    const W = gardenMuseumWing(s.w); return !!(W && gardenHas(W.item + ':' + s.id) > 0);
  } catch (e) { return false; }
}
/** The plaque: what it is, how big, who gave it and when, then the keeper's fact. */
function _p1muPlaque(s, r, here) {
  const name = gardenMuseumName(s.w, s.id), size = s.w === 'f' && r.cm ? `, ${Math.round(r.cm)} cm` : '', by = gardenMuseumByWords(r, here), day = r.d ? (typeof gardenSpecDay === 'function' ? gardenSpecDay(r.d).replace(/ \d{4}$/, '') : r.d) : '';
  const fact = typeof _gb2mFact === 'function' ? _gb2mFact(s.w, s.id) : '';
  return `${name}${size}. ${by}${day ? ' on ' + day : ''}.${fact ? ' ' + fact : ''}`;
}
/** A plaque's words: "Given by you", "Given by Sam" (your friend, by the name they show), "Given by a friend" (an older friend's app). */
function gardenMuseumByWords(r, here) {
  if (!r) return '';
  here = here || { visit: false };
  if (!here.visit) return r.by ? 'Given by ' + p1FirstOr(r.by, 'a friend') : 'Given by you';
  if (r.by === 'you') return 'Given by you';
  if (r.by === 'friend') return r.byName ? 'Given by ' + r.byName : 'Given by a friend';
  return 'Given by ' + (here.first || 'your friend');
}
function _p1muKeeperTalk(R, S, here) {
  const G = R.G, W = gardenMuseumWing(G.wing), who = G.keeper, name = _gb2mWho(who), K = typeof _gb2muK === 'function' ? _gb2muK(who) : {};
  const lay = S.lay, have = lay.slots.filter(s => here.rows.has(s.key)).length, all = lay.slots.length, wn = _p1muWingN(here, G.wing), wall = gardenMuseumIds(G.wing).length;
  const hi = who === 'wick' ? 'Hoo. Mind the sheet. The moths are resting, as I should be.' : (K.hi || 'Welcome.');
  const line = here.visit ? `${name}: “This is ${here.first}’s museum. ${have} of ${all} in this room.”` : `${name}: “${hi}” ${wn} of ${wall} ${W ? W.what : 'things'} on show, ${have} of ${all} in this room.`;
  _grmAsk(line, [W ? `Read ${name}’s booklet` : 'See the collection', 'Thank you'], (i) => { if (i === 0) setTimeout(() => { try { gardenMuseumOpen({ list: true, wing: G.wing }); } catch (e) { /* stays shut */ } }, 120); });
}

/* ---------- between rooms: the house's iris, the room behind you put away and the next opened in one task ---------- */
function _p1muBack(R) { const G = R.G; if (G.kind === 'hall' || !G.prev) { gardenRoomLeave(); return; } _p1muGoRoom(G.prev, 'way'); }
function _p1muGoRoom(id, via) {
  if (_p1mu.going) return;
  const R = gardenP1RoomRow(id); if (!R) return;
  _p1mu.going = true;
  if (typeof p1muWarm === 'function') { try { p1muWarm(R); } catch (e) { /* drawn as you come in */ } }
  const go = () => {
    _p1mu.going = false; _p1mu.arrive = { id, via };
    const native = !!(window.GardenNative && GardenNative.inRoom && GardenNative.inRoom());
    if (native) { GardenNative.leaveRoom(); setTimeout(() => { if (!_grm.on && !_grm.closing && _gw.on) { _p1mu.arrive = { id, via }; gardenRoomEnter(R); } }, 0); return; }
    gardenRoomLeave(); setTimeout(() => { _p1mu.arrive = { id, via }; gardenRoomEnter(R); }, 470);
  };
  try { if (typeof _fxSound === 'function') _fxSound('pop'); } catch (e) { /* no sound */ }
  if (!gardenMotionOn()) { go(); return; }
  const el = document.createElement('div'); el.className = 'grm-through hs-through p1mu-through'; el.style.setProperty('--grm-c', '#140f0b');
  el.innerHTML = `<i></i><b><svg viewBox="-30 -60 60 66" width="96" height="96" aria-hidden="true">${_p1muSym(R.G)}</svg></b><span>${esc(R.G.name)}</span>`;
  document.body.appendChild(el);
  setTimeout(go, 660); setTimeout(() => el.remove(), 1500);
}

/* ---------- the prompt over the thing nearest you (a Phaser text, moved only when it changes) ---------- */
function _p1muPrompt(R, S) {
  const s = _p1muNative(); if (!s) return;
  const n = _p1muNearest(R, S);
  if (!S.prompt || !S.prompt.c.active) {
    const scene = s.context.scene, c = scene.add.container(0, 0).setDepth(9600), bg = scene.add.graphics(), kb = scene.add.graphics();
    const t = scene.add.text(0, 0, '', { fontFamily: 'Inter, sans-serif', fontSize: '15px', color: '#fff2d8', resolution: 2 }).setOrigin(0, .5), e = scene.add.text(0, 0, 'E', { fontFamily: 'Inter, sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#2a1a10', resolution: 2 }).setOrigin(.5, .5);
    c.add([bg, kb, e, t]); s.root.add(c); S.prompt = { c, bg, kb, t, e, words: null, w: 0 }; S.promptKey = null;
  }
  const P = S.prompt;
  if (!n) { if (S.promptKey !== '') { S.promptKey = ''; P.c.setVisible(false); } return; }
  const h = 28;
  if (P.words !== n.words) {
    P.words = n.words; P.t.setText(n.words); const w = P.w = P.t.width + 46;
    P.bg.clear().fillStyle(0x18120c, .9).fillRoundedRect(-w / 2, -h / 2, w, h, 9).lineStyle(1, 0xffdca0, .45).strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    P.kb.clear().fillStyle(0xffe6b0, 1).fillRoundedRect(-w / 2 + 7, -9, 20, 18, 4); P.e.setPosition(-w / 2 + 17, 0); P.t.setPosition(-w / 2 + 34, 0);
  }
  const w = P.w, x = Math.max(w / 2 + 8, Math.min(960 - w / 2 - 8, n.x));
  let y = Math.max(22, n.y - 14);
  // (never over your own name, nor over the way-out badge: it goes up above whichever it would cover)
  const M = _grm.me, nameTop = M ? M.y - 112 * GARDEN_ACTOR_SCALE - 23 : -1, nameBot = M ? M.y - 112 * GARDEN_ACTOR_SCALE + 2 : -1;
  if (M && x - w / 2 < M.x + 24 && x + w / 2 > M.x - 24 && y + h / 2 > nameTop && y - h / 2 < nameBot) y = Math.max(h / 2 + 4, nameTop - 4 - h / 2);
  const bx = (GRM.door.x0 + GRM.door.x1) / 2, by = GRM.door.y0 - 56 + P1MU.badgeDy;
  if (x - w / 2 < bx + 23 && x + w / 2 > bx - 23 && y + h / 2 > by - 23 && y - h / 2 < by + 23) y = Math.max(h / 2 + 4, by - 27 - h / 2);
  const key = n.words + '|' + Math.round(x) + '|' + Math.round(y);
  if (key === S.promptKey) return; S.promptKey = key;
  P.c.setVisible(true).setPosition(x, y);
}

/* ---------- going in ---------- */
/** The painted rooms are what the walk-through is drawn with: Phaser on, the Painted village style chosen. */
function _p1muCan() {
  try { return !!(window.GardenNative && GardenNative.active() && window.GardenRoomArt && window.GardenNativePainted && GardenNativePainted.wanted() && window.GardenNativeRooms && typeof GRM_PLAY !== 'undefined' && typeof _grmMayEnter === 'function'); } catch (e) { return false; }
}
/** Go into the museum (from gardenMuseumOpen). false: the pop-up opens instead. */
function gardenP1MuseumWalk(o) {
  o = o || {};
  if (!_p1muCan() || !_p1Boot()) return false;
  if (typeof _grm !== 'undefined' && (_grm.on || _grm.closing)) return false;
  const R = gardenP1RoomRow('mu-hall'); if (!R) return false;
  if (o.from) _p1mu.fromId = String(o.from);
  _p1mu.arrive = { id: 'mu-hall', via: 'left' };
  if (typeof p1muWarm === 'function') { try { p1muWarm(R); } catch (e) { /* drawn as you come in */ } }
  try { gardenRoomGo(R, true); } catch (e) { _p1Err('walk in', e); return false; }
  return true;
}
/** The museum's door outside: the one you came in by, else the nearest thing of the kind `museum` to the garden's heart. */
function gardenP1MuseumDoorPt(R) {
  try {
    const things = typeof gardenAffordThings === 'function' ? gardenAffordThings() : [];
    const isMu = t => typeof _gb2mIsMuseum === 'function' ? _gb2mIsMuseum(t) : t.kind === 'museum';
    let t = _p1mu.fromId ? things.find(q => q.id === _p1mu.fromId && isMu(q)) : null;
    if (!t) { const H = typeof GARDEN_LAND_HEART !== 'undefined' ? GARDEN_LAND_HEART : { x: 48, y: 48 }; let bd = Infinity; for (const q of things) { if (!isMu(q) || q.src === 'decor') continue; const d = Math.hypot(q.x - H.x, q.y - H.y); if (d < bd) { bd = d; t = q; } } }
    if (!t) return null;
    const d = typeof _hsDoorOf === 'function' ? _hsDoorOf(t) : null;
    return d || { x: t.x, y: t.y + .42 };
  } catch (e) { return null; }
}

/* ---------- a shell or a polished stone for a friend's museum, live (intent p1 / give) ---------- */
function gardenP1VisitGive(item, here, W, id) {
  if (!here || !here.visit) return _gdNo('You are at home');
  if (!here.can) return _gdNo(here.live ? 'Their museum can be looked at, not given to: their app is older than yours.' : 'Come back while they are in their garden.');
  const pay = W.item + ':' + id; if (gardenHas(pay) < 1) return _gdNo(`You have no ${gardenMuseumName(W.id, id).toLowerCase()} with you.`);
  if (typeof _gb2m !== 'undefined') _gb2m.pending = { key: W.id + '.' + id, w: W.id, id, name: gardenMuseumName(W.id, id), fid: here.fid };
  const r = _gdvDo('p1', { item: 'give', u: W.id + '-' + id }, pay);
  if (r && r.ok !== false && typeof _gb2m !== 'undefined') _gb2m.say = { who: W.keeper, lines: [`Off it goes to ${here.first}’s museum…`], key: W.id + '.' + id, fresh: true };
  return r;
}
p1Feature({
  id: 'museum-give',
  host: {
    /** On the host's page: a friend's shell or polished stone for this museum, written with whose it was. */
    give(ev, put) {
      const m = /^([a-z])-([a-z0-9-]{1,40})$/.exec(String(ev.u || '')); if (!m) return 'That cannot go in a museum';
      const W = gardenMuseumWing(m[1]), id = m[2]; if (!W || ['f', 'b', 'o', 'c'].includes(W.id)) return 'That cannot go in a museum';
      if (!gardenMuseumIds(W.id).includes(id)) return 'That cannot go in this museum yet';
      const key = W.id + '.' + id; if (gardenMuseumHas(key)) return 'This museum has one already. Yours is back in your pockets';
      const g = _gdG(), mark = _gdMark([['mu', key]]);
      g.mu[key] = { d: _gdToday(), by: String(ev.f || '') }; if (typeof _gb2m !== 'undefined') _gb2m.rev++;
      const name = gardenMuseumName(W.id, id), who = typeof _gscFirst === 'function' ? _gscFirst(ev.f) : 'A friend';
      setTimeout(() => { try { gardenMessage(`${who} gave your museum ${gardenMuseumA(name)}!`, { icon: 'landmark', ms: 6000 }); } catch (e) { /* quiet */ } p1Snap(); }, 0);
      return put(mark, { noUndo: true, item: 'give', u: ev.u });
    },
  },
  done: {
    /** On the giver's page: it is in their museum. */
    give(b, P) {
      const m = /^([a-z])-([a-z0-9-]{1,40})$/.exec(String(P.f.u || '')); if (!m) return;
      const W = gardenMuseumWing(m[1]); if (!W) return;
      const key = W.id + '.' + m[2], g = _gdG(), fid = String((typeof _glv !== 'undefined' && _glv.fid) || (typeof _gb2m !== 'undefined' && _gb2m.pending && _gb2m.pending.fid) || '');
      const p = g.prefs.b2 && typeof g.prefs.b2 === 'object' ? g.prefs.b2 : (g.prefs.b2 = {}), gave = p.gave && typeof p.gave === 'object' ? p.gave : (p.gave = {});
      if (fid) { const list = Array.isArray(gave[fid]) ? gave[fid].slice(-200) : []; if (!list.includes(key)) list.push(key); gave[fid] = list; }
      g.led['mu.v.' + (b.i || _gdUid(''))] = { d: _gdToday(), k: 'mu', x: GB2_MUSEUM.xp, i: {}, n: 1 };
      const name = gardenMuseumName(W.id, m[2]), first = typeof _gscFirst === 'function' && fid ? _gscFirst(fid) : 'your friend';
      if (typeof _gb2m !== 'undefined') _gb2m.say = { who: W.keeper, lines: [`${gardenMuseumThanks(W.keeper, name, 1)} It says “Given by you” on the label in ${first}’s museum.`], key, fresh: true };
      try { _gdSave(); } catch (e) { /* saved with the next change */ }
      try { gardenMessage(`You gave ${first}’s museum ${gardenMuseumA(name)}. +${GB2_MUSEUM.xp} XP`, { icon: 'landmark', ms: 5000 }); } catch (e) { /* quiet */ }
    },
  },
  diary: { give(e, n, who) { const m = /^([a-z])-([a-z0-9-]{1,40})$/.exec(String(e.u || '')); const name = m ? gardenMuseumName(m[1], m[2]) : 'something'; return n > 1 ? `${who} gave your museum ${n} things` : `${who} gave your museum ${gardenMuseumA(name)}`; } },
});

/* ---------- a full room: a fanfare for everyone in it, and its present for your garden, once ---------- */
/** Called when the room's exhibits change (yours or, on a visit, your friend's): full now and not before -> the fanfare. */
function p1muCheckFull(R, S, here) {
  const lay = S.lay, all = lay.slots.length; if (!all) return;
  const full = lay.slots.every(s => here.rows.has(s.key));
  if (S.fullWas === null) { S.fullWas = full; return; }
  if (full && !S.fullWas) {
    S.fullWas = true;
    if (typeof p1muFanfare === 'function') p1muFanfare(R, S);
    try { gpTone([523, 659, 784, 1047], { force: true, gap: .16, len: .5, vol: .09 }); } catch (e) { /* no sound */ }
    if (here.visit || !_p1muPresents(R.id)) setTimeout(() => { if (_grm.S === S) _grmSay('The room is full! Every place has its plaque.', 6000); }, 2400);
    return;
  }
  S.fullWas = full;
}
/** The plinths' own: a skeleton standing up whole raises a little dust (its present is _p1muPresents'). */
function p1muCheckSkeletons(R, S, here) {
  if (R.G.kind !== 'stone' || typeof GP_FOSSILS === 'undefined') return;
  if (!S.skelWas) S.skelWas = {};
  for (const F of GP_FOSSILS) {
    const whole = F.parts.every(P => here.rows.has('o.' + F.id + '-' + P[0])), was = S.skelWas[F.id];
    S.skelWas[F.id] = whole;
    if (whole && was === false && typeof p1muDust === 'function') p1muDust(R, S, F.id);
  }
}
/** Every full room's present and every whole skeleton's model, once each, by their ledger lines: whenever the last piece came in (here,
 *  from the pop-up, from a friend). only: just this room (from its fanfare). True when one was given now. Yours only. */
function _p1muPresents(only) {
  if (gpVisiting() || typeof GB2_WINGS === 'undefined') return false;
  const g = _gdG(), rows = gardenMuseumRows(), says = [];
  for (const G of _p1muRooms()) {
    if (G.kind === 'hall' || (only && G.id !== only)) continue;
    const lay = p1muLayout({ G });
    const give = (k, item, line) => { if (g.led[k] || !gardenDecor(item)) return; g.led[k] = { d: _gdToday(), k: 'mu', i: { ['decor:' + item]: 1 }, n: 0 }; says.push(line); };
    const room = lay.slots.filter(s => s.w === G.wing), extra = lay.slots.filter(s => s.w !== G.wing);
    if (G.present && room.length && room.every(s => rows.has(s.key))) give('p1mu.room.' + G.id, G.present, `${G.name} is full! ${G.keeper ? _gb2mWho(G.keeper) : 'Its keeper'} gives you ${gardenMuseumA(gardenDecor(G.present).name)} for your garden.`);
    if (G.extra && G.extra.present && extra.length && extra.every(s => rows.has(s.key))) give('p1mu.room.' + G.id + '.' + G.extra.w, G.extra.present, `Every polished stone in its drawer! Tam gives you ${gardenMuseumA(gardenDecor(G.extra.present).name)} for your garden.`);
    if (G.kind === 'stone' && typeof GP_FOSSILS !== 'undefined') for (const F of GP_FOSSILS) if (F.parts.every(P => rows.has('o.' + F.id + '-' + P[0]))) give('p1mu.skel.' + F.id, 'play-fos-' + F.id, `The ${F.name.toLowerCase()} stands up, whole! Tam gives you a model of it for your garden.`);
  }
  if (!says.length) return false;
  _gdSaveQuiet();
  const line = says.join(' ') + ' It is in your pockets.';
  setTimeout(() => { if (gardenP1InMuseum()) _grmSay(line, 9000); else p1Say(line, { icon: 'landmark', ms: 8000 }); }, 2200);
  return true;
}
document.addEventListener('opendash:garden', (e) => { try { if (e.detail && e.detail.kind === 'museum') _p1muPresents(''); } catch (err) { /* the next gift gives it */ } });
