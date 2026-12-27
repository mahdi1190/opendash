/* ============================================================
   THE NIGHT SKY, what is up there (docs: MODULES.md, "The sky"). Pure numbers: nothing here draws.
     gardenSkyStars()     the 1200 stars you can press: [right ascension, declination (degrees), brightness (small = bright), colour 0 blue .. 1 red]. Made once from a seed and FROZEN:
                          an index means the same star for everybody, for ever, because constellations are saved as indexes. Never change the recipe; only ever add at the end.
     gardenSkyPattern(id) the stars (indexes) of one of the twelve patterns of WD_STARS
     gardenSkyClock()     where the sky stands now, by the host's own clock: the same on every screen in that garden
     gardenSkyPlanets(n)  the wandering stars, n days after the March equinox
     gardenSkyPack / gardenSkyUnpack   the lines of a constellation <-> a short string (two letters a star)
     SKY_DEEP             what a telescope finds: clusters, clouds of light, double stars, with their places
   ============================================================ */
const SKY_V = 1, SKY_N = 1200, SKY_EDGES = 24, SKY_MINE = 24, SKY_SHARE = 12, SKY_NAME = 22;
/** The colours a constellation can have. The first is yours to begin with; a friend's is picked from the others by who they are. */
const SKY_TINTS = Object.freeze([['Candle gold', '#ffd98a'], ['Rose', '#ff9fb4'], ['Mint', '#8ff0c0'], ['Ice blue', '#93d2ff'], ['Lilac', '#c9b0ff'], ['Peach', '#ffb98c'], ['Pale lime', '#d4f08a'], ['Pearl', '#e8eeff']]);
const SKY_RA_SEASON = Object.freeze({ spring: 11.6, summer: 17.6, autumn: 23.7, winter: 5.7 }), SKY_WD_DEC = [50, 64, 54];
const _sky0 = { S: null, W: null };
function gardenSkyStars() {
  if (_sky0.S) return _sky0.S;
  const R = gardenRand('fleetwater-sky-1'), D = Math.PI / 180, out = [], vec = [], W = new Map(), seen = { spring: 0, summer: 0, autumn: 0, winter: 0 };
  const add = (ra, dec, mag, ci) => { ra = Math.round((((ra % 360) + 360) % 360) * 100) / 100; dec = Math.round(dec * 100) / 100; out.push([ra, dec, Math.round(mag * 100) / 100, Math.round(ci * 100) / 100]); const c = Math.cos(dec * D); vec.push([c * Math.cos(ra * D), c * Math.sin(ra * D), Math.sin(dec * D)]); return out.length - 1; };
  for (const r of WD_STARS) { const k = seen[r.season]++, ra0 = (SKY_RA_SEASON[r.season] + (k - 1) * 2) * 15, d0 = SKY_WD_DEC[k]; W.set(r.id, r.s.map(([x, y]) => { const dec = d0 - (30 - y) * .16; return add(ra0 + (x - 50) * .16 / Math.cos(dec * D), dec, 1.5 + R() * 1.1, R() < .25 ? .6 + R() * .3 : .1 + R() * .35); })); }
  const gp = [-.8677, -.1981, .4560];   // (the pole of the Milky Way: it is richer in stars along its belt)
  while (out.length < SKY_N) {
    let best = null, bs = -1;
    for (let t = 0; t < 7; t++) {
      const z = -.70 + 1.70 * R(), a = R() * 2 * Math.PI, c = Math.sqrt(1 - z * z), v = [c * Math.cos(a), c * Math.sin(a), z]; let near = 9; for (const q of vec) { const d = 2 - 2 * (q[0] * v[0] + q[1] * v[1] + q[2] * v[2]); if (d < near) near = d; }
      const b = v[0] * gp[0] + v[1] * gp[1] + v[2] * gp[2], s = Math.sqrt(near) * (.6 + R() * .8) * (.72 + .5 * Math.exp(-b * b * 12)); if (near > 5.2e-4 && s > bs) { bs = s; best = v; }
    }
    if (!best) continue; const n = out.length, u = R(); add(Math.atan2(best[1], best[0]) / D, Math.asin(best[2]) / D, n < 130 ? .1 + 2.3 * Math.pow(u, .55) : n < 460 ? 2.3 + 1.3 * u : 3.4 + 1.5 * u, R() < .16 ? .72 + R() * .28 : R() < .3 ? .5 + R() * .25 : R() * .45);
  }
  _sky0.W = W; return (_sky0.S = Object.freeze(out));
}
function gardenSkyPattern(id) { gardenSkyStars(); return _sky0.W.get(id) || []; }

/* ---------- where it all stands ---------- */
const _skyc = { k: '', o: null, cov: 0 };
/** How cloudy it is, 0..1, by the host's day: it changes slowly through three hour blocks, the same for everybody. */
function _skyCover(dn, h) { const t = (dn * 24 + h) / 3, i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f), one = (j) => { const a = (gardenHash('skycl|' + j) % 1000) / 1000, d = (gardenHash('skyday|' + Math.floor(j / 8)) % 1000) / 1000; return .22 + .40 * (a * .45 + d * .55); }; return one(i) + (one(i + 1) - one(i)) * u; }
function gardenSkyClock() {
  const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), m = gardenHere(), C = adClock({ visit: m.visit, now, today: m.today }), N = adNow(m), h = C.h + (now % 60000) / 3600000, dn = gtgDayNum(C.iso), y = Number(C.iso.slice(0, 4)), n = (Date.parse(C.iso + 'T12:00:00Z') - Date.UTC(y, 2, 21, 12)) / 86400000;   // clock-ok: whole days between two ISO days
  const full = N.moon.full && N.moon.row, age = _ad.dev.moon ? _WD_SYN / 2 : (((wdMoonAge(C.iso) + (h - 12) / 24) % _WD_SYN) + _WD_SYN) % _WD_SYN, dark = N.tod === 'night', o = _skyc.o || (_skyc.o = {});
  o.n = n; o.iso = C.iso; o.dn = dn; o.hour = h; o.age = age; o.south = !!N.south; o.T = (now / 1000) % 8640000; o.cover = _skyCover(dn, h); o.aurora = N.sky.aurora ? 1 : 0; o.comet = N.sky.comet || 0; o.shower = N.sky.shower ? 1 : 0; o.stars = !!N.sky.stars; o.dark = dark; o.tint = full ? '#' + (N.moon.row.tint >>> 0).toString(16).padStart(6, '0') : null; o.halo = window.GardenNightSky ? window.GardenNightSky.halo : 0;
  return o;
}
/* mean place in 2000 (degrees), days for one round, how far out (Earth = 1), how bright, colour */
const SKY_WANDER = Object.freeze([['mercury', 'Mercury', 252.3, 87.97, .387, .6, '#e8dcc8'], ['venus', 'Venus', 182, 224.7, .723, -4, '#fff6dc'], ['mars', 'Mars', 355.5, 686.98, 1.524, -.6, '#ff9a62'], ['jupiter', 'Jupiter', 34.4, 4332.6, 5.203, -2.4, '#ffe9c4'], ['saturn', 'Saturn', 49.9, 10759, 9.537, .3, '#f6dda0']]);
/** The planets n days after the equinox of the year of iso: [{ id, name, ra, dec, mag, col, lit (how much of it is lit), sun (its angle from the sun) }]. */
function gardenSkyPlanets(iso, h) {
  const T = (Date.parse(iso + 'T00:00:00Z') - Date.UTC(2000, 0, 1, 12)) / 86400000 + h / 24, D = Math.PI / 180, E = (100.5 + 360 * T / 365.26) * D, ex = Math.cos(E), ey = Math.sin(E), sl = Math.atan2(-ey, -ex), ob = 23.44 * D;   // clock-ok: days since the year 2000 of an ISO day
  return SKY_WANDER.map(([id, name, L0, P, a, mag, col]) => { const L = (L0 + 360 * T / P) * D, hx = a * Math.cos(L), hy = a * Math.sin(L), x = hx - ex, y = hy - ey, lo = Math.atan2(y, x), r = Math.hypot(x, y); return { id, name, ra: Math.atan2(Math.sin(lo) * Math.cos(ob), Math.cos(lo)) / D, dec: Math.asin(Math.sin(lo) * Math.sin(ob)) / D, mag, col, lit: (1 + (hx * x + hy * y) / (a * r)) / 2, east: Math.sin(lo - sl) > 0 ? 1 : -1, sun: Math.abs(Math.atan2(Math.sin(lo - sl), Math.cos(lo - sl))) / D }; });
}
/* ---------- lines ---------- */
const _sk36 = (n) => n.toString(36).padStart(2, '0');
function gardenSkyPack(edges) { return edges.slice(0, SKY_EDGES).map(([a, b]) => _sk36(Math.min(a, b)) + _sk36(Math.max(a, b))).join(''); }
function gardenSkyUnpack(s) { const out = []; if (typeof s !== 'string' || !/^([0-9a-z]{4}){1,24}$/.test(s)) return out; for (let i = 0; i < s.length; i += 4) { const a = parseInt(s.slice(i, i + 2), 36), b = parseInt(s.slice(i + 2, i + 4), 36); if (a < SKY_N && b < SKY_N && a !== b) out.push([a, b]); } return out; }
/* ---------- what a telescope finds: id, name, kind (0 cluster, 1 ball of stars, 2 bright cloud, 3 ring, 4 spiral, 5 double star, 6 dark cloud), ra (degrees), dec, how wide (degrees), two colours, what it is ---------- */
const SKY_DEEP = Object.freeze([
  ['beehive', 'The Spilt Sugar', 0, 172, 32, .9, '#fff2d0', '#bcd4ff', 'An open cluster: some two hundred young stars that were all born in the same cloud and have not yet moved out.'],
  ['daisy', 'The Daisy Chain', 0, 86, 28, 1.0, '#a9c9ff', '#ffffff', 'An open cluster of hot blue stars, still wearing a little of the mist they were made from.'],
  ['thistle', 'The Thistle Head', 1, 250, 36, .7, '#ffe6b8', '#ffd090', 'A globular cluster: half a million old stars in one ball, older than almost anything else you can see.'],
  ['burr', 'The Burr', 1, 322, 12, .6, '#ffe9c8', '#e8d0ff', 'A globular cluster. Near its middle the stars are so close that no night there would ever be dark.'],
  ['forge', 'The Forge', 2, 84, -5, 1.5, '#ff9aa8', '#8fd8e8', 'A cloud of glowing gas where new stars are being made this very minute.'],
  ['veil', 'The Washing Line', 2, 312, 31, 1.6, '#8fe0e0', '#ff8f9c', 'What is left of a star that burst thousands of years ago: long threads of gas, still flying outwards.'],
  ['rosehip', 'The Rosehip', 2, 98, 5, 1.2, '#ff8898', '#ffc8b0', 'A round cloud of gas, hollowed out from the inside by the wind of the young stars in it.'],
  ['ring', 'The Wedding Ring', 3, 283, 33, .35, '#7fe0d8', '#ff9c78', 'A planetary nebula: a star like our sun, at the end of its life, breathing out its last shell of gas.'],
  ['owl', 'The Owl’s Eye', 3, 168, 55, .4, '#9ff0c8', '#7fb8ff', 'A planetary nebula. It looks back at you with a small white eye: the bare core of the old star.'],
  ['whorl', 'The Snail Shell', 4, 202, 47, .8, '#cfe0ff', '#ffe0b0', 'A spiral galaxy: a hundred thousand million suns. The light you are seeing left it before there were people.'],
  ['mill', 'The Great Mill', 4, 11, 41, 2.4, '#ffe8c8', '#b8ccff', 'The nearest large galaxy, and the furthest thing you can ever see without a telescope.'],
  ['pair', 'The Lamplighter and the Moth', 5, 292.7, 28, .02, '#ffc070', '#80b8ff', 'A double star, one gold and one blue, slowly walking round each other.'],
  ['twins', 'The Two Kettles', 5, 113.6, 31.9, .016, '#ffffff', '#dfe8ff', 'A double star. Each of the two is itself a pair, and there is another pair further out: six suns in all.'],
  ['chimney', 'The Dark Chimney', 6, 278, -4, 1.8, '#0a0d1a', '#3a3040', 'Not a hole: a cloud of cold dust so thick that no star shines through. Stars will be made in it one day.'],
].map(r => Object.freeze(r)));
