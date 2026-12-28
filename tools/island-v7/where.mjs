// WHERE THINGS BELONG. One written rule for every kind that stands on the map: beside what it may stand, and which way it looks. The generator mends by these rules (tidy.mjs)
// and tools/place-check.mjs counts what breaks them. A rule speaks of kinds and terrain, never of a named place.
// Units: x = cells, z = cells * .8; turn = degrees clockwise from above, 0 = front south.
import { KINDS } from './kinds.mjs'; import { inPoly } from './raster.mjs'; import { ZS, boxOf, parted, localTo, frontOf } from './place.mjs'; import { TRAM_FREE, tramAt, tramStopAt, railAt } from './routes.mjs';
/* kinds : where (any one of these will do) : how it looks : what else.
   wall    its back against a house or a landmark          door    a few steps from a door, never before it       kerb    on the kerb of a street, out of the carts' way
   square  in a square, a yard, a court or on a lawn        quay    on a stone edge over water                     shore   within a few steps of water
   way     beside a path                                    fork    where two ways meet, or at the end of one      garden  beside a house, in the open (a cottage garden)
   work    by a workshop, a shed, a barn or a mill          field   at the edge of a planted field, or in it       wood    among trees
   view    where the land falls away before it              camp    round a fire, a table or a stage               sight   close to a landmark, a hut or a house of the country    row  one of a row or a set of its own kind
   kit     with two others of its trade close by, or in a fold     hedge   between clipped hedges
   play    in a corner of swings and games                spot    in a room kept free for it (the plan's spots)
   church  by a chapel, an abbey or a ruin                  high    up on the hills                                water   in it
   looks   way: at people passing; open: not at a wall; -: it has no front */
const TABLE = `
gas-lamp gas-lamp-twin street-lamp promenade-lamp ld-lamp ld-vlamp : kerb square quay way door : -
wall-lamp street-name wall-letter-box wall-clock : wall : -
iron-bench stone-bench-long stone-bench long-bench bench-double mossy-bench log-seat driftwood-seat ld-seat ld-vseat-1 ld-vseat-2 ld-vseat-3 ld-vseat-4 ld-vseat-7 : kerb square quay way camp spot view shore art : open
litter-bin : kerb square quay : -
bollard-chain bollard-iron bollard-stone : kerb square quay way spot : -
quay-bollard rope-coil lobster-pots fish-crates quay-crane capstan lifebuoy-post net-poles crab-pots net-winch fish-scales old-anchor dock-crane : quay shore : -
lifeguard-chair deckchair windbreak beach-things beach-parasol beach-hut : shore square spot : open
menu-board : table door sight : way
tavern-table cafe-set cafe-parasol cafe-table planter-tub : table spot door wall : -
stall-fruit stall-vegetables stall-fish stall-bread stall-cheese stall-flowers stall-cloth stall-pots stall-books stall-toys stall-nuts stall-sausages stall-wine stall-sweets market-stall craft-bench : square kerb spot : open
crates-fruit crates-vegetables crates-fish crates-bread crates-cheese crates-flowers crates-cloth crates-pots crates-books crates-toys crates-wine crates-parcels baskets barrels-stacked hand-cart sack-barrow : stall work wall quay : -
pillar-box post-box notice-frame poster-column street-clock drinking-fountain news-kiosk flower-kiosk notice-board swap-box : kerb square door quay sight : open
street-pump horse-trough hand-pump ld-pump : square kerb garden work way : -
tree-grate tree-bench : tree : -
games-table chess-table draughts-table : square spot garden camp kerb : -
finger-post ld-finger milestone ld-mile signpost : fork way : -
buskers-pitch puppet-theatre puppet-booth barrel-organ : square spot kerb quay : open
grave : church row : -
standing-stone : ring church : -
cairn-small snow-pole ld-cairn : high way shore : -
swing see-saw roundabout rocking-horse skittles quoits hoop-toss coconut-shy maypole croquet ball : garden square spot play : open
tree-swing hammock : wood garden play sight : open
rowing-boat swan-boat pedalo boat toy-boat : water shore : -
leaf-boat-dock rope-swing lock-paddle tide-post jetty-post old-angler boat-sand boat-hull drift-pile ld-hull ld-driftwood : shore : -
telescope coin-viewer periscope tripod-camera camera-tripod ld-toposcope : view : open
bell ships-bell bell-pull handbells gong mill-bell : church work door quay spot square sight : open
piano gramophone music-stand wind-harp xylo-fence : stage square spot camp : open
loom spinning-wheel kiln potters-wheel anvil grindstone mangle printing-press forge mill-hoist windlass crank-box cider-press ld-press crate-push barrel-roll churn-dasher ld-churn ladder-carry millstone yard-sacks yard-barrels yard-wain chopping-block log-stack woodpile cold-frame ld-barrels tavern-barrel : work wall yard sight table kit : -
street-sledge : high work : -
log-pile : work wall yard seats sight : -
scarecrow : field work : -
hop-poles bean-poles cabbage-row cloche-row corn-stook : field row : -
hen-coop haystack trough wheelbarrow cart beehive bee-skep ld-boles ld-bee-boles feeding-table bird-bath bug-hotel hurdle : work field garden yard sight seats kit : -
campfire brazier brazier-street : way square sight spot shore wood high seats : -
smoker : work sight shore : -
stocks photo-board peep-box hanging-sign magic-lantern weather-house letter-box pigeon-loft : square kerb spot door : open
candle-rack : church : open
confession-chair : church hedge : open
wish-well ld-wish echo-stone stone-chimes orrery moon-dial sundial rain-gauge wind-chimes marble-run speaking-tube typewriter dolls-house try-door mine-cart pull-chain statue urn ld-statue ld-frog wishing-tree ld-cross ld-stones ld-pippin ld-beacon : square church sight spot high row : open
picnic-blanket : square wood shore spot : -
stool planter-box : wall : -`;
export const RULES = new Map(); for (const l of TABLE.trim().split('\n')) { const [k, w, look] = l.split(' : ').map(s => s.trim()); for (const id of k.split(/\s+/)) RULES.set(id, { at: w.split(/\s+/), look }); }
/** What was put up to be looked at: it wants paving or a path under your feet, a seat that looks at it, and something your hands can do. */
export const ART = new Set('statue ld-statue ld-frog confession-chair piano gramophone typewriter dolls-house rocking-horse try-door mine-cart photo-board candle-rack music-stand orrery moon-dial sundial wind-harp stone-chimes xylo-fence echo-stone periscope gong handbells wish-well ld-wish magic-lantern barrel-organ marble-run speaking-tube peep-box puppet-booth stocks pull-chain ld-cross maypole ld-toposcope'.split(' '));
const SEAT = /bench|seat|sofa|chair$|^(tavern-table|cafe-set|cafe-parasol|log-seat|hammock|swing)$/, TABLES = /^(tavern-table|cafe-(set|parasol|table)|deckchair)$/, STALL = /^(stall-|market-stall|craft-bench|hand-cart|crates-|yard-)/, LAMPS = /lamp/, WORK = /^(ld-(barn|mill|smoke|woodshed|woodhut|hut|bothy|quince-house|press|clamp|house|boathouse|churn)|stable|boat-shed|hop-kiln|greenhouse|potting-shed|potting-shed-big|dovecote-tower|eel-house|salt-hut|cottage-low|haystack|fk-burrow|yard-)/, WORKMARK = /mill|shed|works|hut|dairy|boathouse|clamp|chateau|cellar|lodge|depot|kiln/, CHURCH = /chapel|abbey|church|cathedral|cloister|ruin|temple/;
/** Kinds that come in rows or crowds: many beside each other are meant. */
const CROWD = /^(tree-|reeds|street-name|gas-lamp|wall-lamp|promenade-lamp|street-lamp|ld-vlamp|ld-lamp|quay-bollard|bollard|gatepost|dry-wall|hedge|yew|box-|ruin-wall|rail-fence|fence|iron-rail|hop-poles|snow-pole|cairn-small|standing-stone|grave|tavern-table|cafe|bench-double|iron-bench|long-bench|stone-bench|log-seat|deckchair|beach-hut|tree-grate|city-door|rose-bush|rhododendron|bracken|fern|gorse|heather|boulder|rock|urn|stall|crates|big-trunk|viaduct|wind-chimes|litter-bin|planter-tub|bee|pier|low-row|street-sledge|mushroom|log-pile|haystack|lilac|bramble|fallen-log|menu-board|stump|mossy|shrub|hydrangea|elder|juniper|flower-patch|picnic|bunting|ladder|crypt|cellar|rowing-boat|pedalo|lifebuoy|scarecrow|games-table|finger-post)/;
const NATURE = /^(tree-|reeds|bracken|fern|gorse|heather|boulder|rock-|cliff-rock|bramble|rose-bush|rhododendron|hydrangea|lilac|juniper|elder|shrub|box-|yew-topiary|flower-patch|fallen-log|stump|mushroom|drift-pile|shell-heap|great-oak|big-trunk|reed-bank)/, BOUND = /^(hedge|yew-hedge|dry-wall|fence|rail-fence|iron-rail|ruin-wall|quay-wall|gatepost)/;
const THROUGH = /market-hall|bandstand|temple|court-arch|bridge|pier-deck|lonely-arch|lock$|weir|visitors-book|cable-pylon|koi-basin|abbey-piers|cloister|castle-ruin|shipwreck/;
/** Who was there first: the town, then what the country was drawn with, then what was put out to play with. */
export const rank = r => ({ city: 0, named: 1, country: 2, street: 3, seat: 3, play: 4, laid: 5 })[r.src] ?? 3;
const U = p => [p[0], p[1] * ZS], seg = (a, b, q) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), p = [a[0] + dx * t, a[1] + dz * t]; return { d: Math.hypot(q[0] - p[0], q[1] - p[1]), p }; };
const onLine = (L, q, closed) => { let b = { d: 1e9 }; for (let i = 0; i < L.length - (closed ? 0 : 1); i++) { const n = seg(L[i], L[(i + 1) % L.length], q); if (n.d < b.d) b = n; } return b; };
const corners = b => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x + i * b.hx * b.c + j * b.hz * b.s, b.z - i * b.hx * b.s + j * b.hz * b.c]);
const gap = (A, B) => { let best = -1e9; for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const a = P[i], c = P[(i + 1) % P.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of A) { const v = p[0] * nx + p[1] * nz; a0 = Math.min(a0, v); a1 = Math.max(a1, v); } for (const p of B) { const v = p[0] * nx + p[1] * nz; b0 = Math.min(b0, v); b1 = Math.max(b1, v); } best = Math.max(best, b0 - a1, a0 - b1); } return best; };
/** Everything a rule may ask about the map. rows: [{ kind, k, x, y, turn, layer, id, w }] in cells; C: the plan of the towns (city-v7.json); D: the land (land.mjs); solids: mark-solids.json; walls: walls-v7.json; acts: kinds your hands can use. */
export class World {
  constructor({ D, C, rows, solids = {}, walls = null, acts = new Set() }) {
    Object.assign(this, { D, G: D.G, C, acts, cells: new Map(), rows: [] }); const add = (P, q) => { const X = P.map(p => p[0]), Z = P.map(p => p[1]); Object.assign(q, { P }); for (let i = Math.floor(Math.min(...X) / 6); i <= Math.floor(Math.max(...X) / 6); i++) for (let j = Math.floor(Math.min(...Z) / 6); j <= Math.floor(Math.max(...Z) / 6); j++) { const k = i * 1000 + j; (this.cells.get(k) || this.cells.set(k, []).get(k)).push(q); } return q; }; this.add = add;
    this.lots = C.lots.map(l => { const P = l.poly.map(U); add(P, { t: 'house', id: l.id, l }); for (const d of [l.door, ...(l.doors || [])].filter(Boolean)) { const a = P[d.e], b = P[(d.e + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], m = [a[0] + (b[0] - a[0]) * d.u, a[1] + (b[1] - a[1]) * d.u]; let n = [-u[1], u[0]]; if (inPoly(m[0] + n[0] * .2, m[1] + n[1] * .2, P)) n = [-n[0], -n[1]]; add(corners({ x: m[0] + n[0] * .75, z: m[1] + n[1] * .75, hx: .5, hz: .7, c: u[0], s: -u[1] }), { t: 'door', id: l.id, p: m, n, use: l.use }); } return P; });
    for (const m of C.marks) { const [w, d] = m.foot || [3, 3], x = m.at[0], y = m.at[1], S = solids[m.kind.slice(5)], base = { x, y, turn: m.turn }; m.box = boxOf([-w / 2, w / 2, -d / 2, d / 2], x, y, m.turn); add(corners(m.box), { t: 'markfoot', id: m.id, kind: m.kind }); void base;
      if (S) for (const s of S) { const f = Array.isArray(s) ? [s[0] - s[2], s[0] + s[2], s[1] - s[3], s[1] + s[3]] : [s.x - s.r, s.x + s.r, s.z - s.r, s.z + s.r]; add(corners(boxOf(f, x, y, m.turn)), { t: 'mark', id: m.id, kind: m.kind }); } else if (!THROUGH.test(m.kind)) add(corners(m.box), { t: 'mark', id: m.id, kind: m.kind }); }
    for (const s of C.stairs) { const a = U(s.from), b = U(s.to), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; add(corners({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: l / 2 + .7, hz: s.w / 2, c: u[0], s: -u[1] }), { t: 'stair', id: s.id }); }
    for (const w of C.walls) { const L = w.line.map(U); if (w.kind === 'city-wall' || w.kind === 'terrace') for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], h = w.kind === 'city-wall' ? .9 : .16; const at = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((w.gates || []).some(g => Math.hypot(g.at[0] - at[0], g.at[1] * ZS - at[1]) < (g.w || 4) / 2 + l / 2)) continue; add(corners({ x: at[0], z: at[1], hx: l / 2, hz: h, c: u[0], s: -u[1] }), { t: w.kind, id: w.id }); } for (const g of w.gates || []) add(corners(boxOf([-(g.w || 4) / 2, (g.w || 4) / 2, -2.4, 2.4], g.at[0], g.at[1], g.turn)), { t: 'gate', id: g.id }); }
    this.edges = C.walls.filter(w => /quay|river|canal/.test(w.kind)).map(w => w.line.map(U)).concat(C.channels.map(c => [...c.poly, c.poly[0]].map(U))); this.streets = C.streets.map(s => ({ s, L: s.line.map(U) })); this.places = C.places.map(p => ({ p, P: p.poly.map(U) })); this.fields = (C.plants || []).filter(p => p.poly && !/reedbed|meadow|alpine/.test(p.kind)).map(p => p.poly.map(U)).concat((C.plants || []).filter(p => p.line).map(p => p.line.map(U))); this.trees = C.trees.map(t => [t[1], t[2] * ZS]);
    if (walls) for (const [x, z, h, a, up] of walls.lines) { const c = Math.cos(a), s = Math.sin(a), q = add([[x - c * h, z - s * h], [x + c * h, z + s * h]], { t: 'drawn', id: 'wall drawn ' + x.toFixed(1) + ',' + z.toFixed(1), up }); void q; }
    this.ways = D.ways.map(w => ({ w, L: w.line.map(U), b: (() => { const X = w.line.map(p => p[0]), Z = w.line.map(p => p[1] * ZS); return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; })() })); for (const r of rows) this.take(r); }
  shape(r) { const f = r.w && r.k.cat !== 'tree' ? [-r.w / 2, r.w / 2, r.k.foot[2], r.k.foot[3]] : r.k.foot; r.b = boxOf(f, r.x, r.y, r.turn); r.f = f; r.p = [r.b.x, r.b.z]; r.solid = r.k.body !== 'none'; return r; }
  take(r) { this.shape(r); const f = r.f; if (r.layer) return r; this.rows.push(r); this.add(corners(r.b), { t: 'row', r, id: r.id || r.kind }); if (r.k.door && r.kind !== 'city-door') { const d = localTo(r.x, r.y, r.turn, (f[0] + f[1]) / 2 + (r.doorX || 0), f[3] + .7); this.add(corners(boxOf([-.5, .5, -.6, .6], d[0], d[1], r.turn)), { t: 'door', id: r.id, own: r, p: [d[0], d[1] * ZS] }); } return r; }
  drop(r) { r.gone = 1; }
  *near(p, R) { const seen = new Set(); for (let i = Math.floor((p[0] - R) / 6); i <= Math.floor((p[0] + R) / 6); i++) for (let j = Math.floor((p[1] - R) / 6); j <= Math.floor((p[1] + R) / 6); j++) for (const q of this.cells.get(i * 1000 + j) || []) if (!seen.has(q) && !(q.r && q.r.gone) && !(q.own && q.own.gone)) { seen.add(q); yield q; } }
  h(p) { return this.G.at(this.D.H, p[0], p[1] / ZS); }
  wet(p) { const i = this.G.idx(p[0], p[1] / ZS); return (this.D.wet[i] || this.D.sea[i] < .1) && !this.D.deck[i]; }
  way(p, max = 12) { let b = null; for (const q of this.ways) { if (p[0] < q.b[0] - max || p[0] > q.b[2] + max || p[1] < q.b[1] - max || p[1] > q.b[3] + max) continue; const n = onLine(q.L, p), d = n.d - q.w.w / 2; if (d < max && (!b || d < b.d)) b = { d, p: n.p, w: q.w }; } for (const { s, L } of this.streets) { const n = onLine(L, p), d = n.d - s.w / 2; if (d < max && (!b || d < b.d)) b = { d, p: n.p, w: s }; } return b; }
  place(p) { let b = null; for (const a of this.D.plazas || []) if (((p[0] - a.x) / a.rx) ** 2 + ((p[1] / ZS - a.y) / a.ry) ** 2 < 1) b = { p: { id: a.id, floor: a.surface } }; for (const q of this.places) if (inPoly(p[0], p[1], q.P)) b = q; return b; }
  house(p, R = 9) { let b = null; for (const q of this.near(p, R)) { if (!(q.t === 'house' || q.t === 'mark' || q.t === 'markfoot' && THROUGH.test(q.kind) || q.t === 'row' && q.r.k.cat === 'building' && q.r.kind !== 'city-door')) continue; const d = inPoly(p[0], p[1], q.P) ? 0 : onLine(q.P, p, true).d; if (d < R && (!b || d < b.d)) b = { d, q }; } return b; }
  mates(r, R, re) { const o = []; for (const q of this.near(r.p, R)) if (q.r && q.r !== r && re.test(q.r.kind)) { const d = Math.hypot(q.r.p[0] - r.p[0], q.r.p[1] - r.p[1]); if (d < R) o.push({ r: q.r, d }); } return o.sort((a, b) => a.d - b.d); }
  front(r) { const f = frontOf(r.turn); return [f[0], f[1] * ZS]; }
  /** Does the land fall away, or water lie, before it? */
  view(p, dir) { let open = 0, n = 0; const h = this.h(p); for (const a of [-.45, 0, .45]) { const c = Math.cos(a), s = Math.sin(a), d = [dir[0] * c - dir[1] * s, dir[0] * s + dir[1] * c]; for (let t = 4; t <= 26; t += 2) { const q = [p[0] + d[0] * t, p[1] + d[1] * t]; if (q[0] < 1 || q[1] < 1 || q[0] > 383 || q[1] > 306) { open++; n++; continue; } n++; const g = this.h(q); if (g > h + 1.6) break; if (this.wet(q) || g < h - .9) open++; } } return open / 36; }
  /** How much higher the ground may be on one side of its foot than on the other before it shows. */
  slack(r) { const small = Math.max(r.b.hx, r.b.hz) * 2 < 1.3; return r.k.cat === 'tree' ? .75 : r.k.cat === 'building' ? 1.6 : BOUND.test(r.kind) || /^bollard-chain|^snow-pole|boulder|rock|gorse/.test(r.kind) ? 9 : NATURE.test(r.kind) ? .8 : /^cairn|^standing|slipway/.test(r.kind) ? .45 : small ? .25 : .33; }
  /** A seat with a tree, a rock or a fence before its knees. */
  shut(r, any) { if (!r.k.face || !/bench|seat/.test(r.kind)) return false; const F = corners(boxOf([r.f[0] + .2, r.f[1] - .2, r.f[3] + .02, r.f[3] + .62], r.x, r.y, r.turn)); for (const q of this.near(r.p, 3)) if (q.r && q.r !== r && q.r.solid && !q.r.k.over && (any || NATURE.test(q.r.kind) || BOUND.test(q.r.kind)) && gap(F, q.P) < -.02) return true; return false; }
  /** Is this word of the rule true of the thing? */
  is(word, r) { const { p } = r, D = this.D, half = Math.max(r.b.hx, r.b.hz);
    if (word === 'wall') { const f = this.front(r), back = [p[0] - f[0] * (r.b.hz + .25), p[1] - f[1] * (r.b.hz + .25)]; const h = this.house(back, 1.2); return !!h && h.d < .75; }
    if (word === 'door') { for (const q of this.near(p, 6)) if (q.t === 'door' && Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 5) return true; return false; }
    if (word === 'kerb') { for (const { s, L } of this.streets) { const d = onLine(L, p).d; if (d < s.w / 2 + .9 && (s.kind === 'quay' || s.w < 3.4 || d > s.w / 2 - Math.max(s.pave || 0, .95) - .1)) return true; } return false; }
    if (word === 'square') return !!this.place(p) || D.pz && !!D.pz[this.G.idx(p[0], p[1] / ZS)];
    if (word === 'quay') return this.edges.some(L => onLine(L, p).d < 2.6 + half);
    if (word === 'shore') { for (let a = 0; a < 16; a++) for (const R of [1, 2, 3.2, 4.4, 5.6]) if (this.wet([p[0] + Math.cos(a / 16 * 6.283) * (R + half), p[1] + Math.sin(a / 16 * 6.283) * (R + half)])) return true; return false; }
    if (word === 'water') return this.wet(p);
    if (word === 'way') { const w = this.way(p, 5); return !!w && w.d < 2 + half; }
    if (word === 'fork') { const S = new Set(); for (const q of this.ways) if (onLine(q.L, p).d < q.w.w / 2 + 2.4) S.add(q.w.id); for (const { s, L } of this.streets) if (onLine(L, p).d < s.w / 2 + 1.6) S.add(s.id); return S.size > 1; }
    if (word === 'garden') { const h = this.house(p, 7); return !!h && h.d > .2; }
    if (word === 'work') { for (const q of this.near(p, 9)) if (q.t === 'row' && q.r !== r && WORK.test(q.r.kind) || q.t === 'markfoot' && WORKMARK.test(q.kind) || q.t === 'house' && /smith|carpent|boat|cooper|potter|brew|glass|mill|works|dairy|yard|weaver|net|forge|cannery|candle|wine|press|farm/.test(q.l.use + ' ' + (q.l.name || ''))) if (onLine(q.P, p, true).d < 7) return true; return this.is('yard', r); }
    if (word === 'yard') return this.C.spots.some(s => /yard|crane|slip|nets/.test(s.kind) && Math.hypot(s.at[0] - p[0], s.at[1] * ZS - p[1]) < s.r + 2.6);
    if (word === 'field') return this.fields.some(P => P.length > 2 && inPoly(p[0], p[1], P) || onLine(P, p, P.length > 2).d < 4);
    if (word === 'wood') return this.mates(r, 6, /^tree-/).length > 1 || this.trees.filter(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < 6).length > 1;
    if (word === 'tree') return this.trees.some(t => Math.hypot(t[0] - p[0], t[1] - p[1]) < .6) || this.mates(r, .8, /^tree-(?!grate|bench)/).length > 0;
    if (word === 'view') return Math.max(this.view(p, this.front(r)), r.k.face ? 0 : Math.max(...[0, 60, 120, 180, 240, 300].map(a => this.view(p, [Math.sin(a / 57.3), Math.cos(a / 57.3)])))) > .38;
    if (word === 'camp') return this.mates(r, 4.6, /^(campfire|brazier|buskers-pitch|puppet|games-table|chess-table|bandstand|maypole|statue|tavern-table|piano|music-stand|xylo|great-oak|ld-)/).length > 0 || this.C.marks.some(m => /bandstand|fountain/.test(m.kind) && Math.hypot(m.box.x - p[0], m.box.z - p[1]) < Math.max(...m.foot) / 2 + 5);
    if (word === 'row') return this.mates(r, 5, new RegExp('^' + r.kind + '$')).length > 1; if (word === 'play') return this.mates(r, 9, /^(swing|see-saw|roundabout|tree-swing|hammock|rocking-horse|skittles|quoits|hoop-toss|coconut-shy|maypole)$/).length > 1; if (word === 'art') return [...this.mates(r, 7.5, /./)].some(m => ART.has(m.r.kind));
    if (word === 'sight') { for (const q of this.near(p, 9)) if (q.t === 'markfoot' && !/pylon/.test(q.kind) || q.t === 'row' && q.r !== r && (q.r.k.cat === 'building' && q.r.kind !== 'city-door' || /^ld-(?!v?seat|v?lamp|wood|mile|stump|cairn|barrels)|^(great-oak|bandstand|dovecote)/.test(q.r.kind))) if (onLine(q.P, p, true).d < 8) return true; return false; }
    if (word === 'kit') return this.mates(r, 3.6, /^(?!tree-|reeds|gorse|bracken|heather)/).length > 1; if (word === 'hedge') return (this.C.plants || []).some(q => q.kind === 'yew-hedge' && q.line && onLine(q.line.map(U), p).d < 3);
    if (word === 'stage') return this.C.marks.some(m => /bandstand/.test(m.kind) && Math.hypot(m.box.x - p[0], m.box.z - p[1]) < 8) || this.mates(r, 8, /^bandstand/).length > 0;
    if (word === 'spot') return this.C.spots.some(s => Math.hypot(s.at[0] - p[0], s.at[1] * ZS - p[1]) < s.r + 1.6);
    if (word === 'table') return this.mates(r, 4.4, TABLES).length > 0 || /table|cafe/.test(r.kind) && this.C.spots.some(s => /cafe|tables/.test(s.kind) && Math.hypot(s.at[0] - p[0], s.at[1] * ZS - p[1]) < s.r + 2);
    if (word === 'stall') return this.mates(r, 4.4, STALL).length > 0;
    if (word === 'seats') return this.mates(r, 5, SEAT).length > 0;
    if (word === 'church') { for (const q of this.near(p, 13)) if ((q.t === 'markfoot' || q.t === 'row' && q.r !== r && !/ruin-wall/.test(q.r.kind)) && CHURCH.test(q.kind || q.r.kind) && onLine(q.P, p, true).d < 12) return true; return false; }
    if (word === 'ring') return this.mates(r, 9, /^standing-stone|ld-stones/).length > 3; if (word === 'high') return this.h(p) > 9;
    throw Error('no such place word: ' + word); }
  /** Everything that is wrong with it: [[cause, by how much or with what], ...]. */
  faults(r) { const out = [], no = (c, w = '', bad = 1) => out.push([c, w, bad]), { D, G } = this, k = r.k, P = corners(r.b), rule = RULES.get(r.kind), made = !NATURE.test(r.kind) && !BOUND.test(r.kind), hung = /^(wall-lamp|street-name|wall-)/.test(r.kind), over = k.over || /bunting/.test(r.kind), R = Math.hypot(r.b.hx, r.b.hz) + 1.4; if (r.layer) return out;
    /* 1 in something else */
    if (r.solid && !over) for (const q of this.near(r.p, R)) { if (q.r === r || q.own === r) continue; if (q.t === 'row') { if (!q.r.solid || q.r.k.over || hung) continue; if (r.run && r.run === q.r.run && r.run !== 'street' || r.by && (r.by === q.r.id || r.by === q.r.by) || q.r.by && q.r.by === r.id) continue; if (BOUND.test(r.kind) && BOUND.test(q.r.kind)) continue; if (/^tree-(grate|bench|guard)/.test(r.kind) && /^tree-/.test(q.r.kind) || /^tree-(grate|bench|guard)/.test(q.r.kind) && /^tree-/.test(r.kind)) continue; const g = gap(P, q.P); if (g < -.03) no('in another thing', q.r.id || q.r.kind, -g); else if (g < .12 && made && !BOUND.test(q.r.kind) && !(r.spot && q.r.spot) && !CROWD.test(r.kind)) no('touching another thing', q.r.id || q.r.kind, .12 - g); }
      else if (/^(house|mark|terrace|city-wall)$/.test(q.t)) { const g = gap(P, q.P); if (g < (hung ? -.3 : -.02)) no('in a wall', q.id, -g); }
      else if (q.t === 'drawn' && !hung) { const a = q.P[0], b = q.P[1], m = [[.02, 0], [.5, 0], [.98, 0]].map(([t]) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); const inn = v => { const dx = v[0] - r.b.x, dz = v[1] - r.b.z; return Math.abs(dx * r.b.c - dz * r.b.s) < r.b.hx - .1 && Math.abs(dx * r.b.s + dz * r.b.c) < r.b.hz - .1; }; if (m.some(inn) && !m.every(inn)) if (k.cat !== 'building' && !/^(ld-|gate|low-row|bandstand|lake-|great-oak|hatch|pier|grand-stair|notice-board|market-stall|craft-bench|big-trunk|viaduct)/.test(r.kind)) no('in a wall', q.id, .1); } }
    /* 2 in the way */
    if (r.solid && !hung && !over && !k.door) { for (const q of this.near(r.p, R)) if (/^(door|stair|gate)$/.test(q.t) && q.own !== r && gap(P, q.P) < -.05 && !(q.t === 'gate' && /^gate/.test(r.kind))) no('blocks a ' + q.t, q.id, 1);
      if (k.on !== 'way' && !/^(gate|lane-gate|hatch|pier|ld-bridge|bollard|tram-)/.test(r.kind)) { let deep = 0; for (const c of [...P, r.p]) { const i = G.idx(c[0], c[1] / ZS); if (D.inCity[i]) continue; for (const q of this.ways) { if (c[0] < q.b[0] - 3 || c[0] > q.b[2] + 3 || c[1] < q.b[1] - 3 || c[1] > q.b[3] + 3) continue; const e = q.w.w / 2 - onLine(q.L, c).d; if (e > deep) deep = e; } } if (deep > (this.place(r.p) ? .75 : .3)) no('on a path', '', deep); for (const { s, L } of this.streets) { if (s.w < 3 || s.kind === 'quay' || s.kind === 'lane' || !s.pave && s.kind !== 'main') continue; let e = 0; for (const c of P) e = Math.max(e, s.w / 2 - Math.max(s.pave || 0, .7) - onLine(L, c).d); if (e > .25 && !this.place(r.p)) { no('in the carts’ way', s.id, e); break; } } }
      if (!/^tram-/.test(r.kind)) { const t = Math.min(...P.concat([r.p]).map(c => tramAt(c[0], c[1] / ZS))); if (t < TRAM_FREE) no('on the tram line', '', 2 - t); else if (tramStopAt(r.x, r.y) < 1.1 && !LAMPS.test(r.kind)) no('in a tram stop', '', 1); } if (railAt(r.x, r.y) < 1.7 + Math.min(r.b.hx, r.b.hz) && !/crossing/.test(r.id || '')) no('on the railway', '', 1);
      if (made) for (const q of this.near(r.p, 3)) if (q.r && q.r !== r && q.r.k.face && /bench|seat/.test(q.r.kind) && !/^(litter|menu)/.test(r.kind)) { const b = boxOf([q.r.f[0] + .2, q.r.f[1] - .2, q.r.f[3] + .02, q.r.f[3] + .62], q.r.x, q.r.y, q.r.turn); if (gap(P, corners(b)) < -.02) no('blocks a seat', q.r.id || q.r.kind, 1); } }
    if (this.shut(r)) no('a seat with something right before it', '', 1);
    /* 3 on the ground */
    if (!hung && !over && k.on !== 'cliff' && !/^(pier|gate|ld-bridge|grand-stair|viaduct|ladder|low-row|ld-falls|hatch|lamp-19|cave|mine|crypt|cellar|trapdoor|reed)/.test(r.kind)) { let lo = 1e9, hi = -1e9, wet = 0, n = 0; for (const c of [...P, r.p]) { const h = this.h(c); lo = Math.min(lo, h); hi = Math.max(hi, h); n++; if (this.wet(c)) wet++; } const span = hi - lo, lim = this.slack(r); if (!wet && span > lim) no('on a slope: one side in the air, one in the ground', span.toFixed(2), span / lim); if (wet && !/water|shore|any/.test(k.on) && !/seamark|canoe/.test(r.kind) && !/^(quay|rope|lifebuoy|pier|boat|rowing|pedalo|tide|jetty|swan|toy)/.test(r.kind) && wet > n / 3) no('in water', '', wet); }
    if (!made) return out;
    /* 4 it looks at a wall */
    if ((k.face || SEAT.test(r.kind)) && !hung && rule && rule.look !== '-') { const b = boxOf([(r.f[0] + r.f[1]) / 2 - .3, (r.f[0] + r.f[1]) / 2 + .3, r.f[3] + .05, r.f[3] + 1.5], r.x, r.y, r.turn), F = corners(b); let w = ''; for (const q of this.near([b.x, b.z], 3)) if (/^(house|mark|terrace|city-wall)$/.test(q.t) || q.t === 'row' && q.r !== r && q.r.solid && q.r.k.h > .95 && q.r.k.body !== 'round') if (!(q.t === 'row' && (/table|cafe|stall|fire|games|piano|music/.test(q.r.kind)))) if (gap(F, q.P) < -.02) { w = q.id; break; } if (w) no('looks at a wall', w, 1); const hf = this.h([r.p[0] + this.front(r)[0] * 1.6, r.p[1] + this.front(r)[1] * 1.6]) - this.h(r.p); if (hf > .9) no('looks at a bank', hf.toFixed(1), hf); }
    /* 5 it belongs here */
    if (rule && !rule.at.some(w => this.is(w, r))) no('does not belong there', rule.at.join('/'), 1); else if (!rule && !hung && !k.door && !this.way(r.p, 4) && !this.place(r.p) && !this.house(r.p, 8)) no('alone in the middle of nowhere', '', 1);
    /* 6 again and again */
    if (!CROWD.test(r.kind) && !(/^swing/.test(r.kind) && this.is('play', r)) && !/^city-door|^ld-|^gate|^p?ier/.test(r.kind) && !hung) { const m = this.mates(r, r.play || ART.has(r.kind) ? 34 : 9, new RegExp('^' + r.kind + '$')).filter(q => rank(q.r) < rank(r) || rank(q.r) === rank(r) && q.r.x < r.x); if (m.length) no('the same again close by', (m[0].r.id || m[0].r.kind) + ' ' + m[0].d.toFixed(0), 1 / m[0].d); }
    if (/^(campfire|brazier)/.test(r.kind) && !this.is('seats', r)) no('fire: no seat by it', '', 1);
    if (ART.has(r.kind)) { const m = this.mates(r, 9, /./).filter(q => ART.has(q.r.kind) && (rank(q.r) < rank(r) || rank(q.r) === rank(r) && q.r.x < r.x)); if (m.length > 2) no('too many curios in one place', String(m.length + 1), m.length); else if (m.length && m[0].d < 2) no('two curios on one spot', m[0].r.id || m[0].r.kind, 1); }
    /* 7 art */
    if (ART.has(r.kind) && r.id !== 'bell') { const w = this.way(r.p, 6), paved = !!this.place(r.p) || w && w.d < 1.3 + Math.max(r.b.hx, r.b.hz); if (!paved) no('art: no path and no paving', w ? w.d.toFixed(1) : '', 1); if (!this.mates(r, 7.5, SEAT).some(({ r: s }) => { if (!s.k.face && !/bench/.test(s.kind)) return true; const f = this.front(s), d = [r.p[0] - s.p[0], r.p[1] - s.p[1]], l = Math.hypot(...d); return (f[0] * d[0] + f[1] * d[1]) / l > .5 || /double/.test(s.kind); })) no('art: no seat that looks at it', '', 1); if (!this.acts.has(r.kind) && !this.acts.has(r.id)) no('art: nothing to do there', '', 1); }
    return out; }
}
