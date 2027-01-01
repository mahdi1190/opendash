/* ============================================================
   PRIZES YOU RIDE, WIND UP OR SET OFF once they stand in the garden. Each is a thing to play with like the map's own (94-garden-zz-7act-5play.js), found where you have placed it:
   a friend sees you on it, takes the second place, hears it. WIN_PLAY: kind | words | sound | secs | the line in your journal. WIN_PAIR: the second place.
     What it does besides moving (a battery of rockets) is in _wonDo, by kind: done by whoever uses it, told to the other.
   ============================================================ */
const WIN_PLAY = Object.freeze(`
won-snail|Ride the snail|wood|5|Rode the rocking snail. Arrived exactly where I had set out from, a little later than hoped.
won-rockets|Light the fuse|tick|3|Lit the fuse and walked away the way they do in films, only faster.
won-frogs|Wind them up|wonfrogs|8|Wound up the trio. The one in the middle bowed before they had started.
won-duck|Press the duck|wonduck|1.2|Pressed the golden duck. It is not solid.
`.trim().split('\n').map(l => { const [kind, verb, sound, secs, first] = l.split('|'); return Object.freeze({ kind, verb, sound, ms: Math.round(Number(secs) * 1000), first }); }));
const WIN_PAIR = Object.freeze(`
won-snail|Climb on to the shell|Two of us on one snail. The view from the shell is better. It is the same view.|Is there a whip? There isn’t a whip. Good. I’d have felt dreadful.
`.trim().split('\n').map(l => { const [kind, verb, first, say] = l.split('|'); return Object.freeze({ kind, verb, first, say }); }));
for (const r of WIN_PLAY) { GARDEN_PLAY.set(r.kind, r); GARDEN_ACTS['p-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: r.ms, sound: r.sound, first: r.first, play: r.kind, wire: 'look', enter: {} }); }
for (const r of WIN_PAIR) { const P = GARDEN_PLAY.get(r.kind); GARDEN_PAIR.set(r.kind, r); GARDEN_ACTS['p2-' + r.kind] = Object.freeze({ verb: r.verb, dir: 'n', ms: P.ms, sound: P.sound, first: r.first, play: r.kind, two: 1, wire: 'look', enter: {} }); }

const _wonP = { at: 0, sig: '', list: [], base: null, all: [], lit: new Map() }, _WON_KIND = new Set(WIN_PLAY.map(r => r.kind));
/** The ones that stand in this garden now (yours, or the friend's you are with): rows like the map's own. The same list until something changes. */
function gardenWonThings() {
  const now = performance.now(); if (now < _wonP.at) return _wonP.list; _wonP.at = now + 500; const L = []; let sig = '';
  try { for (const k of foKeys('t.')) { const s = foGet(k); if (!s || !_WON_KIND.has(String(s).split('|', 1)[0])) continue; const o = foThing(s); if (!o) continue; sig += k + s + ';'; L.push({ id: k, kind: o.kind, x: o.x / 100, y: o.y / 100, turn: o.turn || 0, layer: 0, name: '', v: o.v || 0, placed: 1 }); } } catch (e) { return _wonP.list; }
  if (sig !== _wonP.sig) { _wonP.sig = sig; _wonP.list = L; } return _wonP.list;
}
/** Nine of them go up from the crate, over eleven seconds. Their noise is ours to make when no great evening is on (that one makes its own). */
function _wonRockets(x, y, seed) {
  _evBattery(x, y, seed); const evening = (() => { try { return eveNow(); } catch (e) { return null; } })(); if (evening) return; const k = Math.max(.1, 1 / (1 + _plD(x, y, _gw.px, _gw.py) * .03));
  for (let i = 0; i < 9; i++) { setTimeout(() => { if (_gw.on) gardenSfx('evrise', { k }); }, 1600 + i * 1100); setTimeout(() => { if (_gw.on) gardenSfx('evboom', { k: k * .7, kind: i % 5 }); }, 2600 + i * 1100); }
}
{ /* eslint-disable no-func-assign */
  const things0 = gardenPlayThings, rows0 = gardenPlayActRows, did0 = gardenPlayDid, fire0 = _play.on.evfire;
  gardenPlayThings = function () { const A = things0(), B = gardenWonThings(); if (!B.length) return A; if (_wonP.base !== A || _wonP.of !== B) { _wonP.base = A; _wonP.of = B; _wonP.all = A.concat(B); } return _wonP.all; };
  gardenPlayActRows = function (px, py) { const n = performance.now(); return rows0(px, py).filter(r => r.kind !== 'won-rockets' || !(n < (_wonP.lit.get(r.src) || 0))); };   // (while they are going up there is no fuse to light)
  gardenPlayDid = function (kind) {
    if (kind === 'won-rockets') { const t = gardenPlayNear(kind, _gw.px, _gw.py); if (t) { const seed = Math.floor(gardenHash(t.id + Math.round(gardenSeconds())) % 30000); _wonP.lit.set(t.id, performance.now() + 14000); _wonRockets(t.x, t.y, seed); playTell('evfire', [t.x * 80, t.y * 80, 1, seed]); } }
    did0(kind);
  };
  /* eslint-enable no-func-assign */
  _play.on.evfire = function (w, a) { if (a.length >= 4 && a[2] === 1) { const t = gardenPlayNear('won-rockets', a[0] / 80, a[1] / 80); if (t) _wonP.lit.set(t.id, performance.now() + 14000); _wonRockets(a[0] / 80, a[1] / 80, a[3]); return; } fire0(w, a); };
}
/* what they sound like: a tune on three tin throats (an old round, by nobody), and a duck */
_gsSfx.wonfrogs = (c, o, t) => {
  _gsHiss(c, o, t, { type: 'bandpass', f: 1900, q: 3, a: .02, d: .5, peak: .05 }); for (let i = 0; i < 6; i++) _gsHiss(c, o, t + i * .09, { type: 'highpass', f: 3200, d: .02, peak: .05 });
  const N = [[0, 1], [2, 1], [4, 1], [5, 1], [4, 1], [2, 1], [0, 2], [4, 1], [5, 1], [7, 1], [9, 1], [7, 1], [5, 1], [4, 2]], q = .235; let at = .75;   // (Frère Crapaud: going up and coming down again)
  for (const [n, d] of N) { const f = 196 * 2 ** (n / 12); _gsTone(c, o, t + at, { type: 'square', f: f * .97, f2: f, a: .012, d: d * q * .8, peak: .035, lp: 1100 }); _gsPluck(c, o, t + at, f * 2, .05, .4); at += d * q; }
  at = .75; for (let i = 0; i < 16; i++) { _gsTone(c, o, t + at, { type: 'triangle', f: i % 2 ? 147 : 98, f2: i % 2 ? 140 : 92, a: .01, d: .13, peak: .09, lp: 500 }); at += q; }
  for (const [n, d] of [[7, 0], [4, .1], [0, .2], [12, .34]]) _gsPluck(c, o, t + at + d, 392 * 2 ** (n / 12), .06, .8);
};
_gsSfx.wonduck = (c, o, t) => { _gsTone(c, o, t + .1, { type: 'sawtooth', f: 520, f2: 760, a: .015, d: .13, peak: .07, lp: 2100 }); _gsHiss(c, o, t + .1, { type: 'bandpass', f: 2200, q: 2, a: .01, d: .12, peak: .04 }); _gsTone(c, o, t + .42, { type: 'sawtooth', f: 690, f2: 430, a: .02, d: .2, peak: .05, lp: 1800 }); };
