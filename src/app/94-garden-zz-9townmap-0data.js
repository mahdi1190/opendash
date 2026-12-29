/* ============================================================
   THE TOWN MAP, 1: what is on it. Everything comes from the map's own data, the city's and the rides', and hangs on KINDS (what a house is used for, what a thing is),
   never on a name or a place written here. Points are { x, z } in the world's units (z = cell y * .8), so a picture of them has the vale's true shape.
     gardenMapPlaces()        everything with a name you can go to: { id, kind, name, say, x, y (cells: where you would stand), cat, icon, rank, town }
     gardenMapNear(x, y)      'Oakhollow', 'near Oakhollow' or the country's name
     gardenMapPins()          the pins of everybody here (rows 'pn.<id>' of 94-garden-found-0rules.js: saved, undone and shared like everything you build)
     gardenMapInk()           the lines and shapes to draw, once made, as Path2D
   The picture: 94-garden-zz-9townmap-1draw.js. The way there: -2way.js. The panel, the keys and the small map: -3panel.js.
   ============================================================ */
const _gtm = { open: false, places: null, placesN: -1, ink: null, img: new Map() };
const GTM_Z = .8;
/** Every use of a house: [what the map calls it, its picture, which list it is in, how early its picture shows (1 first)]. */
const GTM_USE = Object.freeze({
  school: ['School', 'school', 'sights', 3], gallery: ['Gallery', 'image', 'fun', 2], library: ['Library', 'library', 'fun', 2], antiques: ['Antiques', 'armchair', 'shops', 3], sweetshop: ['Sweet shop', 'cookie', 'shops', 3], clockmaker: ['Clockmaker', 'clock', 'shops', 3], 'garden-shop': ['Garden shop', 'sprout', 'shops', 1],
  cafe: ['Café', 'coffee', 'eat', 2], tea: ['Tea shop', 'coffee', 'eat', 3], post: ['Post office', 'mail', 'shops', 2], hotel: ['Hotel', 'bed', 'eat', 2], apothecary: ['Apothecary', 'pill', 'shops', 3], bookshop: ['Bookshop', 'book-open', 'shops', 2], bakery: ['Bakery', 'wheat', 'eat', 2], hatter: ['Hatter', 'shirt', 'shops', 3],
  'land-office': ['Land office', 'map', 'shops', 1], wine: ['Wine merchant', 'wine', 'eat', 2], cheesemonger: ['Cheesemonger', 'store', 'shops', 3], toyshop: ['Toy shop', 'puzzle', 'shops', 3], tailor: ['Tailor', 'scissors', 'shops', 3], inn: ['Inn', 'beer', 'eat', 1], barber: ['Barber', 'scissors', 'shops', 3], pawn: ['Pawnbroker', 'coins', 'shops', 3],
  music: ['Music shop', 'music', 'shops', 3], printer: ['Printer', 'newspaper', 'shops', 3], cooper: ['Cooper', 'hammer', 'shops', 4], smithy: ['Smithy', 'hammer', 'shops', 3], pottery: ['Pottery', 'palette', 'shops', 3], tavern: ['Tavern', 'beer', 'eat', 2], 'red-house': ['Red house', 'lamp', 'fun', 3], chandler: ['Tackle and boats', 'anchor', 'shops', 2],
  fishmonger: ['Fishmonger', 'fish', 'shops', 3], cabaret: ['Cabaret', 'party-popper', 'fun', 1], 'watch-house': ['Watch house', 'shield-check', 'sights', 3], 'night-cafe': ['Night café', 'moon', 'eat', 2], 'net-loft': ['Net loft', 'anchor', 'sights', 4], mission: ['Mission', 'hand-helping', 'sights', 3], grocer: ['Grocer', 'shopping-basket', 'shops', 3],
  bank: ['Bank', 'landmark', 'shops', 3], florist: ['Florist', 'flower-2', 'shops', 3], butcher: ['Butcher', 'utensils', 'shops', 3], hospital: ['Hospital', 'hospital', 'sights', 2], cinema: ['Cinema', 'film', 'fun', 1], bowling: ['Bowling', 'target', 'fun', 1], arcade: ['Arcade', 'gamepad-2', 'fun', 1], weaver: ['Weaver', 'shirt', 'shops', 4],
  mill: ['Mill', 'wheat', 'sights', 3], dairy: ['Dairy', 'droplet', 'shops', 4], candlemaker: ['Candlemaker', 'flame', 'shops', 4], records: ['Record shop', 'headphones', 'shops', 2], tattoo: ['Tattoos', 'pen-tool', 'shops', 3], vet: ['Vet', 'paw-print', 'shops', 3], brewery: ['Brewery', 'beer', 'eat', 2], carpenter: ['Carpenter', 'ruler', 'shops', 4],
  beekeeper: ['Beekeeper', 'flower', 'shops', 4], theatre: ['Theatre', 'mic', 'fun', 1], dance: ['Dance hall', 'music', 'fun', 1], smokehouse: ['Smokehouse', 'fish', 'eat', 3], tearoom: ['Tea room', 'coffee', 'eat', 2], glassworks: ['Glassworks', 'flask-conical', 'sights', 3], casino: ['Casino', 'gem', 'fun', 1], laundry: ['Laundry', 'shirt', 'shops', 4],
  surf: ['Surf shop', 'waves', 'shops', 2], bait: ['Bait', 'fish', 'shops', 3], icecream: ['Ice cream', 'cherry', 'eat', 2], chippy: ['Fish and chips', 'fish', 'eat', 2], herbalist: ['Herbalist', 'leaf', 'shops', 3], boathouse: ['Boathouse', 'ship', 'sights', 3], cannery: ['Cannery', 'factory', 'sights', 4], pavilion: ['Pavilion', 'tent', 'fun', 1],
  shebeen: ['Shebeen', 'beer', 'fun', 2], washhouse: ['Washhouse', 'droplets', 'sights', 4], boxing: ['Boxing', 'dumbbell', 'fun', 1], clinic: ['Clinic', 'stethoscope', 'sights', 3], chemist: ['Chemist', 'pill', 'shops', 3], 'soup-kitchen': ['Soup kitchen', 'utensils', 'eat', 3],
});
/** Landmarks and rides, by a word in their kind: [test, what it is called, its picture, list, how early]. The first that fits. */
const GTM_MARK = Object.freeze([
  [/station|tram-depot/, 'Station', 'train-front', 'sights', 2], [/cable-stop/, 'Cable car', 'mountain', 'sights', 2], [/helter|wheel|carousel/, 'Funfair ride', 'tent', 'fun', 1], [/theatre|bandstand/, 'Music and plays', 'music', 'fun', 2], [/pavilion/, 'Pavilion', 'tent', 'fun', 1],
  [/cathedral|church|chapel|abbey|cloister/, 'Church', 'landmark', 'sights', 2], [/baths|spa|steam|sauna/, 'Baths', 'waves', 'fun', 2], [/lighthouse/, 'Lighthouse', 'lightbulb', 'sights', 1], [/castle|chateau|guildhall|customs|clock-tower|cloth-hall|market-hall/, 'Landmark', 'landmark', 'sights', 1],
  [/observatory/, 'Observatory', 'telescope', 'sights', 1], [/windmill|mill/, 'Mill', 'wind', 'sights', 2], [/palm-house|tea-house|temple|gate-lodge|lonely/, 'Landmark', 'landmark', 'sights', 2], [/hotel/, 'Hotel', 'bed', 'eat', 1], [/hut|dairy|boathouse|hide/, 'Hut', 'house', 'sights', 3], [/wreck/, 'Wreck', 'anchor', 'sights', 2], [/./, 'Landmark', 'star', 'sights', 3],
]);
const GTM_MARK_NOT = /pylon|pier-deck|abbey-piers|footbridge|street-pump|koi|bridge/;
const GTM_RIDE = Object.freeze({ train: ['Station', 'train-front', '#7a3b2e'], tram: ['Tram stop', 'train-front', '#b3382f'], steamer: ['Steamer pier', 'ship', '#2f6b86'], ferry: ['Ferry pier', 'ship', '#2f6b86'], cable: ['Cable car', 'mountain', '#5b5470'], cart: ['Carter', 'truck', '#8a6a35'], 'ferry-raft': ['Boat', 'anchor', '#2f6b86'] });
/** What a pin can say. */
const GTM_PIN = Object.freeze([['pin', 'Pin', '#c0392f'], ['heart', 'Lovely', '#c74a74'], ['star', 'Good', '#c98a1b'], ['fish', 'Fishing', '#2f6b86'], ['flower-2', 'Flowers', '#7d5aa8'], ['house', 'Home', '#4a7330'], ['users', 'Meet here', '#b3602a'], ['circle-help', 'What is this?', '#5b5470']]);
const GTM_CATS = Object.freeze([['all', 'Everything'], ['towns', 'Towns'], ['travel', 'Travel'], ['fun', 'Fun'], ['eat', 'Eat and drink'], ['shops', 'Shops'], ['sights', 'Sights'], ['yours', 'Yours']]);

const _gtmData = () => gardenIslandData(), _gtmCity = () => window.GardenCity7 || {};
const _gtmBox = new WeakMap(), _gtmBoxOf = (P) => { let b = _gtmBox.get(P); if (!b) { b = [1e9, 1e9, -1e9, -1e9]; for (const p of P) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); } _gtmBox.set(P, b); } return b; };
const _gtmIn = (P, x, y) => { const B = _gtmBoxOf(P); if (x < B[0] || x > B[2] || y < B[1] || y > B[3]) return false; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const _gtmMid = (P) => { let x = 0, y = 0; for (const p of P) { x += p[0]; y += p[1]; } return [x / P.length, y / P.length]; };

/** Which town, or which country, a spot is in. */
function gardenMapNear(x, y) {
  const T = (_gtmCity().towns || []); for (const t of T) if (t.poly && _gtmIn(t.poly, x, y)) return t.name;
  let b = null, d = 26; for (const t of T) { const q = Math.hypot(t.at[0] - x, (t.at[1] - y) * GTM_Z); if (q < d) { d = q; b = t; } }
  if (b) return 'near ' + b.name; for (const r of _gtmData().regions || []) if ((r.polygons || []).some(p => _gtmIn(p, x, y))) return r.name; return 'the open country';
}
/** Where you stand to go into a house: just outside its door. */
function _gtmDoor(l) {
  const P = l.poly, e = l.door && l.door.e || 0, u = l.door && l.door.u != null ? l.door.u : .5, a = P[e], b = P[(e + 1) % P.length], m = _gtmMid(P), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
  let nx = (b[1] - a[1]), ny = -(b[0] - a[0]); const s = Math.hypot(nx, ny) || 1; nx /= s; ny /= s; if (nx * (x - m[0]) + ny * (y - m[1]) < 0) { nx = -nx; ny = -ny; } return [x + nx, y + ny];
}
/** The things that go somewhere, with where you get on: only those which run to a table, and the carters and boats that go when you do. */
function gardenMapRides() {
  const out = []; if (typeof _ride !== 'undefined') for (const R of _ride.rides.values()) if (!R.own && !R.open && R.stops.length > 1 && GTM_RIDE[R.kind]) out.push({ id: R.id, kind: R.kind, name: R.name, R, stops: R.stops.map(s => ({ id: s.id, name: s.name || R.name, x: s.x, y: s.z / GTM_Z })) });
  if (typeof gardenRides === 'function') for (const r of gardenRides()) if (GTM_RIDE[r.kind]) { const [a, b] = gardenRideEnds(r); out.push({ id: r.id, kind: r.kind, name: r.name, r, stops: [{ id: 'a', x: a[0], y: a[1] }, { id: 'b', x: b[0], y: b[1] }] }); } return out;
}
function _gtmStopName(g, s) {
  if (s.name && s.name !== g.name) return s.name; const T = (q) => gardenMapNear(q.x, q.y).replace(/^near /, ''), up = (n) => n[0].toUpperCase() + n.slice(1); if (g.r) return g.kind === 'cart' ? up(g.name) + ' to ' + T(g.stops.find(q => q !== s)) : up(g.name); return T(s) + ' ' + GTM_RIDE[g.kind][0];
}
function _gtmWorld() {   // what never changes while the page is open (but for the rides, which come with the 3D world)
  const n = typeof _ride !== 'undefined' ? _ride.rides.size : 0; if (_gtm.places && _gtm.placesN === n) return _gtm.places; _gtm.placesN = n; const out = _gtm.places = [], C = _gtmCity(), D = _gtmData(), had = new Set();
  const add = (o) => { const k = o.name + '|' + o.kind + '|' + Math.round(o.x / 9) + '|' + Math.round(o.y / 9); if (!o.name || had.has(k)) return; had.add(k); o.id = 'p' + out.length; o.town = gardenMapNear(o.x, o.y); out.push(o); };
  for (const t of C.towns || D.towns || []) add({ kind: 'Town', name: t.name, x: t.at[0], y: t.at[1], cat: 'towns', icon: 'building-2', rank: 0 });
  for (const g of gardenMapRides()) { const K = GTM_RIDE[g.kind]; for (const s of g.stops) add({ kind: K[0], name: _gtmStopName(g, s), x: s.x, y: s.y, cat: 'travel', icon: K[1], tint: K[2], rank: g.r ? 2 : 1, ride: g.id }); }
  for (const l of C.lots || []) { const U = GTM_USE[l.use]; if (!U || !l.name) continue; const d = _gtmDoor(l), m = _gtmMid(l.poly); add({ kind: U[0], name: l.name, x: d[0], y: d[1], at: m, cat: U[2], icon: U[1], rank: U[3] }); }
  for (const m of C.marks || []) { if (GTM_MARK_NOT.test(m.kind) || !m.name) continue; const K = GTM_MARK.find(q => q[0].test(m.kind)); add({ kind: K[1], name: m.name, x: m.at[0], y: m.at[1], at: m.at, cat: K[3], icon: _gtmHas(K[2]) ? K[2] : 'star', rank: K[4] }); }
  for (const s of D.static || []) { if (!s.name || s.kind === 'city-door' || !(s.tall >= 2)) continue; add({ kind: 'Landmark', name: s.name, x: s.cx != null ? s.cx : s.x, y: (s.cy != null ? s.cy : s.y) + 1, cat: 'sights', icon: 'star', rank: 3 }); }
  for (const p of C.places || []) { if (!p.name || !p.poly || /railway|path$|-road$/.test(p.id)) continue; const m = _gtmMid(p.poly); add({ kind: p.floor === 'grass' || p.lawn ? 'Green' : 'Square', name: p.name, x: m[0], y: m[1], cat: 'sights', icon: 'trees', rank: 4, quiet: 1 }); }
  return out;
}
/** What is yours and your friends': pins, land, houses you built, towns you founded. Asked again each time, it is short. */
function _gtmOurs() {
  const out = []; for (const p of gardenMapPins()) out.push(p); if (typeof foKeys !== 'function') return out;
  try { for (const e of foEstates()) out.push({ id: 'e.' + e.id, kind: 'Your land', name: e.name, x: (e.box[0] + e.box[2]) / 2, y: (e.box[1] + e.box[3]) / 2, cat: 'yours', icon: 'sprout', rank: 1, town: '' }); } catch (e) { /* none yet */ }
  try { for (const t of foTowns()) out.push({ id: 's.' + t.id, kind: 'Your town', name: t.row.n, x: t.x, y: t.y, cat: 'yours', icon: 'flag', rank: 0, town: '' }); } catch (e) { /* none yet */ }
  try { for (const k of foKeys('h.')) { const h = foGet(k); if (h.nm) out.push({ id: k, kind: 'Your house', name: h.nm, x: h.x / 100, y: h.y / 100, cat: 'yours', icon: 'house', rank: 2, town: '' }); } } catch (e) { /* none yet */ }
  for (const p of out) if (!p.town) p.town = gardenMapNear(p.x, p.y); return out;
}
function gardenMapPlaces() { return _gtmOurs().concat(_gtmWorld()); }
function gardenMapPins() { if (typeof foKeys !== 'function') return []; return foKeys('pn.').map(k => { const v = foGet(k), K = GTM_PIN.find(q => q[0] === v.i) || GTM_PIN[0]; return { id: k, pin: k, kind: 'Pin', name: v.n || K[1], x: v.x / 100, y: v.y / 100, cat: 'yours', icon: K[0], tint: K[2], rank: 0, by: v.b || '' }; }); }
/** A pin of yours: everybody in the garden sees it. */
function gardenMapPin(x, y, name, icon) { const n = foText(name || '', 24); return foEdit([[foUid('pn.'), { x: Math.round(x * 100), y: Math.round(y * 100), n, i: icon || 'pin', d: _gdToday(), b: foMe() }]], { label: 'the pin', sure: true }); }
function gardenMapUnpin(id) { return foEdit([[id, null]], { label: 'taking the pin away', sure: true }); }
/** Friends who are here. */
function gardenMapFriends() { const L = []; if (typeof _gll !== 'undefined' && _gll.actors) for (const [k, A] of _gll.actors) if (!A.away && !playHidden(k) && !A.unplaced && Number.isFinite(A.x) && A.x < GARDEN_WORLD.cols) L.push({ id: 'f' + k, friend: A, kind: 'Friend', name: A.n, x: A.x, y: A.y, cat: 'people', icon: 'user', rank: 0, town: gardenMapNear(A.x, A.y) }); return L; }

/* ---------- pictures of the app's own icon set, for a canvas ---------- */
function _gtmHas(n) { return !!document.getElementById('i-' + n); }
function _gtmIcon(name, tint) {
  const k = name + tint; let I = _gtm.img.get(k); if (I) return I.ok ? I.el : null; I = { ok: false, el: new Image() }; _gtm.img.set(k, I); const s = document.getElementById('i-' + name) || document.getElementById('i-star'); if (!s) return null;
  I.el.onload = () => { I.ok = true; _gtm.dirty = true; if (_gtm.wake) _gtm.wake(); };
  I.el.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="${s.getAttribute('viewBox') || '0 0 24 24'}" fill="none" stroke="${tint}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${s.innerHTML}</svg>`); return null;
}

/* ---------- the ink: every line and shape, sorted by how it is drawn ---------- */
function* _gtmInkMake() {
  const D = _gtmData(), C = _gtmCity(), I = { ways: [], walls: new Path2D(), terr: new Path2D(), bridges: [], lots: [], roofs: [], builds: [], pine: new Path2D(), leaf: new Path2D(), pineIn: new Path2D(), leafIn: new Path2D(), floors: new Path2D(), greens: new Path2D(), crops: [], names: [], streets: [], lines: [] };
  const line = (P, pts) => { pts.forEach((p, i) => (i ? P.lineTo(p[0], p[1] * GTM_Z) : P.moveTo(p[0], p[1] * GTM_Z))); return P; }, shape = (P, pts) => { line(P, pts); P.closePath(); return P; };
  const W = new Map(), way = (tier, w, pts) => { const k = tier + '|' + Math.round(w * 2) / 2; if (!W.has(k)) W.set(k, { tier, w: Math.max(tier === 'trail' ? .5 : 1, Math.round(w * 2) / 2), path: new Path2D() }); line(W.get(k).path, pts); }, had = new Set();
  let n = 0; for (const r of D.routes || []) { had.add(r.id); if (r.tier === 'plaza') continue; way(r.tier === 'main' ? 'main' : r.tier === 'lane' ? 'lane' : 'trail', r.widthCells || 1, r.points); if (++n % 40 === 0) yield; }
  for (const s of C.streets || []) { const L = s.line.map(p => [p[0], p[1]]); if (!had.has(s.id)) way(s.kind === 'main' ? 'main' : 'lane', s.w || 2, L); I.streets.push({ name: s.name, kind: s.kind, pts: L.map(p => [p[0], p[1] * GTM_Z]) }); } yield;
  I.ways = [...W.values()].sort((a, b) => a.w - b.w);
  for (const p of C.places || []) if (p.poly) shape(/grass|lawn|earth|meadow/.test(p.floor || '') ? I.greens : I.floors, p.poly); for (const p of D.presentation && D.presentation.plazas || []) { I.floors.moveTo(p.x + p.rx, p.y * GTM_Z); I.floors.ellipse(p.x, p.y * GTM_Z, p.rx, p.ry * GTM_Z, 0, 0, 7); } yield;
  const crop = { tulips: '#c96a7a', lavender: '#9a86bf', 'lavender-row': '#9a86bf', sunflowers: '#d9ab3a', flax: '#8aa6c9', 'yew-hedge': '#6d8a5a', espalier: '#7f9a5e' }, CR = new Map(); for (const p of C.plants || []) { if (!p.poly) continue; const c = crop[p.kind] || (p.tones && p.tones[0]) || '#a7b56a'; if (!CR.has(c)) CR.set(c, new Path2D()); shape(CR.get(c), p.poly); } I.crops = [...CR]; yield;
  for (const w of C.walls || []) line(w.kind === 'city-wall' ? I.walls : I.terr, w.line);
  for (const b of D.presentation && D.presentation.crossings || []) if (b.line) I.bridges.push([line(new Path2D(), b.line), Math.max(1.2, (b.w || 1.6))]); yield;
  // the houses, a colour of roof at a time; the half away from the light is darker
  const R = new Map(), roof = (k) => { if (!R.has(k)) R.set(k, { k, body: new Path2D(), dark: new Path2D() }); return R.get(k); }, hall = (P, key) => { const T = roof(key), Q = P.map(p => [p[0], p[1]]); shape(T.body, Q); if (Q.length === 4) { const e = (i) => Math.hypot(Q[i][0] - Q[(i + 1) % 4][0], (Q[i][1] - Q[(i + 1) % 4][1]) * GTM_Z), s = e(0) >= e(1) ? 0 : 1, h = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], A = h(Q[(s + 3) % 4], Q[s]), B = h(Q[s + 1], Q[(s + 2) % 4]), up = Q[s], S = up[0] + up[1] + Q[s + 1][0] + Q[s + 1][1] > 2 * (A[0] + A[1] + B[0] + B[1]) / 2 ? [Q[s], Q[s + 1], B, A] : [Q[(s + 3) % 4], Q[(s + 2) % 4], B, A]; shape(T.dark, S); } };
  n = 0; for (const l of C.lots || []) { hall(l.poly, l.tone % 5); if (++n % 60 === 0) yield; }
  const box = (x, y, t, f) => { const a = -(t || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[f[0], f[2]], [f[1], f[2]], [f[1], f[3]], [f[0], f[3]]].map(([u, v]) => [x + u * c + v * s, (y * GTM_Z - u * s + v * c) / GTM_Z]); };
  for (const m of C.marks || []) { if (!m.foot || /pylon|footbridge|bridge|arch|fountain|koi|pump|weir|lock|wreck|giant|book/.test(m.kind)) continue; const a = m.foot[0] / 2, b = m.foot[1] / 2; hall(box(m.at[0], m.at[1], m.turn, [-a, a, -b, b]), /pier-deck/.test(m.kind) ? 'deck' : 'mark'); } yield;
  const T = D.things, k = T.kinds.map(q => T.kind[q] || {}); n = 0;
  for (const r of T.rows) {
    if (++n % 260 === 0) yield; if (r[4]) continue; const name = T.kinds[r[0]], K = k[r[0]];
    if (K.cat === 'building' && name !== 'city-door' && K.foot) hall(box(r[1], r[2], r[3], K.foot), 'small');
    else if (K.cat === 'tree') { const x = r[1], z = r[2] * GTM_Z, q = .85 + ((r[1] * 13.7 + r[2] * 7.3) % 1) * .4, s = Math.min(1.5, .55 + (K.h || 4) * .11) * q; if (/spruce|larch|pine|mugo|yew|juniper|cypress|cedar/.test(name)) { const P = I.pine; P.moveTo(x, z - 2.1 * s); P.lineTo(x + .85 * s, z + .35 * s); P.lineTo(x - .85 * s, z + .35 * s); P.closePath(); I.pineIn.moveTo(x, z - 1.9 * s); I.pineIn.lineTo(x + .75 * s, z + .3 * s); I.pineIn.lineTo(x + .1 * s, z + .3 * s); I.pineIn.closePath(); } else { I.leaf.moveTo(x + s, z - .5 * s); I.leaf.arc(x, z - .5 * s, s, 0, 7); I.leafIn.moveTo(x + .9 * s, z - .1 * s); I.leafIn.arc(x + .22 * s, z - .3 * s, .7 * s, -.5, 2.4); I.leafIn.closePath(); } }
    else if (K.cat === 'line' && r[7]) line(I.terr, [[r[1] - Math.cos(r[3] * Math.PI / 180) * r[7] / 2, r[2] - Math.sin(r[3] * Math.PI / 180) * r[7] / 2 / GTM_Z], [r[1] + Math.cos(r[3] * Math.PI / 180) * r[7] / 2, r[2] + Math.sin(r[3] * Math.PI / 180) * r[7] / 2 / GTM_Z]]);
  } yield;
  I.roofs = [...R.values()]; const way1 = (kind, pts) => I.lines.push([kind, line(new Path2D(), pts)]);
  if (D.rail) way1('rail', D.rail.line); if (D.tram) way1('tram', D.tram.line); if (D.cable) way1('cable', [D.cable.from, D.cable.to]); for (const b of [D.steamer].concat(D.ferries || [])) if (b) way1('boat', b.line);
  // the names of waters and country
  for (const w of D.freshwater || []) if (w.name && w.boundary) { const m = _gtmMid(w.boundary), a = w.area || { w: 10 }; I.names.push({ name: w.name, x: m[0], z: m[1] * GTM_Z, kind: 'water', big: a.w > 34 ? 2 : a.w > 12 ? 1 : 0 }); }
  for (const r of D.regions || []) { const P = (r.polygons || []).slice().sort((a, b) => b.length - a.length)[0], t = (C.towns || []).some(q => q.name === r.name); if (P && !t) { const m = _gtmMid(P); I.names.push({ name: r.name, x: m[0], z: m[1] * GTM_Z, kind: 'land', big: 1 }); } }
  const seen = new Set(); for (const f of D.landforms || []) if (f.name && !seen.has(f.name) && f.polygon && f.name !== 'The mountain') { seen.add(f.name); const m = _gtmMid(f.polygon); I.names.push({ name: f.name, x: m[0], z: m[1] * GTM_Z, kind: 'land', big: 1 }); }
  return I;
}
/** The ink, made a little at a time the first time it is asked for (null until then), or at once. */
function gardenMapInk(now) { if (_gtm.ink) return _gtm.ink; const G = _gtm.inkG || (_gtm.inkG = _gtmInkMake()), t = performance.now(); for (;;) { const s = G.next(); if (s.done) { _gtm.inkG = null; return (_gtm.ink = s.value); } if (!now && performance.now() - t > (window.Vale3D && Vale3D.covered ? 24 : 4)) return null; } }
