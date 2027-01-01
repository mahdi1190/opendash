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
won-carousel|Ride the carousel|woncarousel|11|Went round and round in my own garden and got off where I got on, much improved.
won-bell|Hit the pad|wonbell|2.6|Rang my own bell at my own fair. The crowd, which was a beetle, went wild.
won-birds|Whistle to them|wonbirds|7|Whistled to the two on the branch. They took it from there.
won-plane|Take the stick|wonplane|7|Flew the paper aeroplane. It stayed where it was, and so, strictly speaking, did I.
won-moon-swing|Sit in the moon|wonmoon|12|Swung in the moon until the stars had stopped pretending not to look.
won-piano|Dance on the keys|wonpiano|9|Played the whole tune with my feet. My feet had not told me they could.
won-cat|Stroke the cat|woncat|6|Stroked the cat. It allowed this.
won-tins|Say something into the tin|wontins|6|Said hello into one tin, walked round, and listened at the other. Nobody had rung.
won-breaths|Run a hand along them|wonbreaths|6|Ran a hand along nine glass breaths. They all sighed, in order.
won-clock|Ask it the time|wonclock|6|Asked the clock the time. A goose came out and told me. It was four, apparently.
won-vase|Tap it, carefully|wonvase|2.4|Tapped the mended vase. It rang, and I did not breathe until it had finished.
won-pot|Get into the pot|wonpot|7|Spent a little while in a pot. It is very quiet in there, and nobody asks you anything.
won-tube|Send it|wontube|4|Sent myself a letter by pneumatic tube. It arrived before I had finished missing it.
won-safe|Open the safe|wonsafe|5|Opened the safe. Left, right, left, and there was the sandwich.
won-sign|Turn the sign round|wonsign|2|Turned the sign. It went round three times and came to a decision.
won-carpet|Sit on the carpet|woncarpet|11|Went for a flight on the carpet. Nobody would call it high, but nobody would call it the ground.
`.trim().split('\n').map(l => { const [kind, verb, sound, secs, first] = l.split('|'); return Object.freeze({ kind, verb, sound, ms: Math.round(Number(secs) * 1000), first }); }));
const WIN_PAIR = Object.freeze(`
won-snail|Climb on to the shell|Two of us on one snail. The view from the shell is better. It is the same view.|Is there a whip? There isn’t a whip. Good. I’d have felt dreadful.
won-carousel|Take the other one|The two of us went round for a whole tune. Neither of us was ever in front.|We have been chasing them for ages. They must be very quick.
won-plane|Be the passenger|Two of us in one paper aeroplane. The landing was perfect, because of the spring.|Are we there? It looks just like where we left.
won-moon-swing|There is room beside you|The two of us in the moon. Nobody said anything for a whole tune, and it was the right thing to say.|Push off gently. It is asleep.
won-piano|Take the low notes|We played the tune with four feet. Only two of them were any good.|You do the high ones. I have the heavier shoes.
won-tins|Take the other tin|We talked along a string, two steps apart. It was quite a good line.|Hello? Hello. Yes, I can see you. Over.
won-carpet|Get on behind|The two of us on one carpet, over our own garden, higher than a dog.|Do not look down. Well, you can. It is right there.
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
/* a small organ that turns with the carousel (a waltz of ours), a bell, and two birds who answer each other */
_gsSfx.woncarousel = (c, o, t) => { const q = .24, N = [7, 12, 16, 19, 16, 12, 14, 17, 21, 19, null, 16, 17, 14, 11, 12, 16, 19, 24, 19, 16, 14, 11, 7, 7, 12, 16, 19, 16, 12, 9, 14, 17, 11, 14, 19, 12, null, null, 12], B = [0, 7, 0, 7, 5, 7, 0, 7, 0, 7, 5, 7, 0, 0]; N.forEach((n, i) => { if (n != null) { const f = 262 * 2 ** (n / 12); _gsTone(c, o, t + .5 + i * q, { type: 'square', f, f2: f * 1.003, a: .02, d: q * .9, peak: .022, lp: 2300 }); _gsTone(c, o, t + .5 + i * q, { type: 'triangle', f: f / 2, f2: f / 2, a: .02, d: q * .9, peak: .03, lp: 1500 }); } const b = B[Math.floor(i / 3)], k = i % 3, g = 131 * 2 ** ((b + (k ? 4 : 0)) / 12); _gsTone(c, o, t + .5 + i * q, { type: 'triangle', f: k ? g : g / 2 * 1, f2: k ? g : g / 2, a: .01, d: k ? .1 : .18, peak: k ? .035 : .075, lp: 700 }); }); };
_gsSfx.wonbell = (c, o, t) => { _gsHiss(c, o, t + .8, { type: 'lowpass', f: 420, d: .09, peak: .16 }); for (let i = 0; i < 9; i++) _gsHiss(c, o, t + .86 + i * .035, { type: 'highpass', f: 2600, d: .012, peak: .03 }); for (const [m, p, d] of [[1, .1, 1.5], [2.01, .06, 1.1], [2.99, .04, .7], [4.2, .025, .4]]) _gsTone(c, o, t + 1.2, { type: 'sine', f: 1180 * m, f2: 1176 * m, a: .003, d, peak: p, lp: 9000 }); };
_gsSfx.wonbirds = (c, o, t) => { const tw = (at, f, g, d) => _gsTone(c, o, t + at, { type: 'sine', f, f2: g, a: .012, d, peak: .05, lp: 7000 }); [0, 1.75, 3.5].forEach((s, j) => { [[0, 2100, 2600, .12], [.17, 2600, 2300, .1], [.32, 2900, 2450, .2], [.6, 2450, 3100, .09], [.72, 2450, 3100, .09]].forEach(([a, f, g, d]) => tw(.45 + s + a, f * (1 + j * .06), g * (1 + j * .06), d)); [[0, 1650, 1950, .14], [.2, 1950, 1700, .12], [.38, 2200, 1650, .26]].forEach(([a, f, g, d]) => tw(1.3 + s + a, f, g, d)); }); for (let i = 0; i < 6; i++) { tw(5.3 + i * .15, 2450 + i * 90, 2750 + i * 90, .09); tw(5.37 + i * .15, 1650 + i * 60, 1850 + i * 60, .09); } };
/* wind under paper wings; a lullaby on a small harp; the piano for feet (the tune of TREAD in 65t-win-prizes-3.js, key by key); a cat; a voice that has gone along a string */
_gsSfx.wonplane = (c, o, t) => { for (let i = 0; i < 6; i++) _gsHiss(c, o, t + .2 + i * 1.1, { type: 'bandpass', f: 520 + (i % 2) * 260, q: 1.2, a: .45, d: .95, peak: .05 }); for (let i = 0; i < 26; i++) _gsHiss(c, o, t + .4 + i * .23 + (i % 3) * .03, { type: 'highpass', f: 3800, d: .014, peak: .018 }); for (let i = 0; i < 6; i++) _gsTone(c, o, t + .6 + i * 1.1, { type: 'triangle', f: 150, f2: 118, a: .03, d: .3, peak: .025, lp: 500 }); };
_gsSfx.wonmoon = (c, o, t) => { const q = .46, N = [[7, 2], [4, 1], [7, 2], [4, 1], [9, 1], [7, 1], [4, 1], [2, 3], [5, 2], [2, 1], [5, 2], [2, 1], [7, 1], [5, 1], [2, 1], [0, 3]], B = [[0, 7, 12], [0, 7, 12], [5, 9, 12], [7, 11, 14], [2, 9, 14], [7, 11, 14], [7, 11, 14], [0, 7, 16]]; let at = .6; for (const [n, d] of N) { _gsPluck(c, o, t + at, 523 * 2 ** (n / 12), .055, .2); _gsTone(c, o, t + at, { type: 'sine', f: 523 * 2 ** (n / 12), f2: 523 * 2 ** (n / 12), a: .02, d: d * q * .9, peak: .018, lp: 3000 }); at += d * q; } B.forEach((b, i) => b.forEach((n, j) => _gsPluck(c, o, t + .6 + (i * 3 + j) * q, 196 * 2 ** ((n + 5 - 5) / 12) * 4 / 3, .035, -.25))); };
_gsSfx.wonpiano = (c, o, t) => { const S = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], A = [0, 2, 4, 7, 4, 2, 5, 9, 7, 4, 2, 4, 0, 2, 4, 7, 9, 7, 4, 2, 0, 2, 0], L = [0, 4, 3, 4, 0, 4], q = .36; const key = (at, f, p) => { _gsPluck(c, o, t + at, f, p, 0); _gsTone(c, o, t + at, { type: 'triangle', f, f2: f, a: .004, d: q * 1.1, peak: p * .7, lp: 2200 }); }; A.forEach((n, i) => key(.5 + i * q, 262 * 2 ** (S[n] / 12), .07)); L.forEach((n, i) => [0, 2].forEach(h => key(.5 + (i * 4 + h) * q, 131 * 2 ** ((S[n] + h * 3.5) / 12), .05))); };
_gsSfx.woncat = (c, o, t) => { for (let i = 0; i < 96; i++) { const out = Math.floor(i / 24) % 2; _gsHiss(c, o, t + .7 + i * .05, { type: 'lowpass', f: out ? 210 : 290, d: .032, peak: out ? .085 : .11 }); } _gsTone(c, o, t + .3, { type: 'sawtooth', f: 430, f2: 610, a: .06, d: .2, peak: .028, lp: 1500 }); _gsTone(c, o, t + .5, { type: 'sawtooth', f: 610, f2: 380, a: .03, d: .24, peak: .022, lp: 1300 }); };
_gsSfx.wontins = (c, o, t) => { const say = (at, f, n, pan) => { for (let i = 0; i < n; i++) _gsTone(c, o, t + at + i * .15, { type: 'sawtooth', f: f * (1 + ((i * 7) % 5) * .05), f2: f * (1 + ((i * 3) % 4) * .06), a: .02, d: .11, peak: .035, lp: 900 + (i % 2) * 500 }); _gsPluck(c, o, t + at - .06, 880, .02, pan); }; say(.4, 190, 3, -.4); say(1.35, 250, 4, .4); say(2.4, 185, 5, -.4); say(3.4, 255, 2, .4); say(4.4, 200, 4, -.4); };
/* nine glasses; a clock that honks; a mended vase; a pot from inside; a canister on its way; three numbers and a door; a sign; a carpet with a slow tune of its own */
_gsSfx.wonbreaths = (c, o, t) => { [0, 4, 7, 9, 12, 14, 16, 19, 24].forEach((n, i) => { const f = 660 * 2 ** (n / 12); _gsTone(c, o, t + .3 + i * .22, { type: 'sine', f, f2: f, a: .004, d: 1.8, peak: .045, lp: 9000 }); _gsTone(c, o, t + .3 + i * .22, { type: 'sine', f: f * 2.76, f2: f * 2.75, a: .002, d: .5, peak: .014, lp: 12000 }); }); };
_gsSfx.wonclock = (c, o, t) => { for (let i = 0; i < 12; i++) _gsHiss(c, o, t + i * .48, { type: 'bandpass', f: i % 2 ? 1500 : 2100, q: 5, d: .02, peak: .08 }); _gsHiss(c, o, t + .55, { type: 'lowpass', f: 700, d: .07, peak: .12 }); for (let i = 0; i < 4; i++) { const a = t + 1.1 + i * .975; _gsTone(c, o, a, { type: 'sawtooth', f: 330, f2: 470, a: .03, d: .17, peak: .075, lp: 1500 }); _gsTone(c, o, a + .19, { type: 'sawtooth', f: 480, f2: 290, a: .02, d: .26, peak: .065, lp: 1300 }); } _gsHiss(c, o, t + 5.25, { type: 'lowpass', f: 600, d: .09, peak: .14 }); };
_gsSfx.wonvase = (c, o, t) => { for (const [m, p, d] of [[1, .08, 1.7], [2.32, .05, 1.1], [3.85, .03, .7], [5.1, .015, .4]]) _gsTone(c, o, t + .5, { type: 'sine', f: 540 * m, f2: 538 * m, a: .003, d, peak: p, lp: 9000 }); _gsTone(c, o, t + .5, { type: 'triangle', f: 811, f2: 806, a: .003, d: .35, peak: .02, lp: 2600 }); };
_gsSfx.wonpot = (c, o, t) => { for (let i = 0; i < 9; i++) _gsHiss(c, o, t + .5 + i * .62 + (i % 2) * .1, { type: 'lowpass', f: 260 + (i % 3) * 60, a: .05, d: .22, peak: .11 }); [[1.4, 196], [3.1, 220], [4.9, 165]].forEach(([a, f]) => { _gsTone(c, o, t + a, { type: 'triangle', f, f2: f * .94, a: .08, d: .55, peak: .05, lp: 480 }); _gsTone(c, o, t + a + .2, { type: 'triangle', f, f2: f * .94, a: .08, d: .5, peak: .018, lp: 420 }); }); };
_gsSfx.wontube = (c, o, t) => { _gsHiss(c, o, t + .25, { type: 'bandpass', f: 900, q: .8, a: .01, d: .09, peak: .16 }); _gsHiss(c, o, t + .5, { type: 'bandpass', f: 1300, q: 1.6, a: .5, d: 1.5, peak: .11 }); _gsTone(c, o, t + .55, { type: 'sine', f: 210, f2: 560, a: .2, d: 1.8, peak: .035, lp: 1200 }); for (let i = 0; i < 7; i++) _gsHiss(c, o, t + .7 + i * .24, { type: 'highpass', f: 2600, d: .014, peak: .04 }); [[2.5, .14], [2.86, .1], [3.0, .05]].forEach(([a, p]) => { _gsTone(c, o, t + a, { type: 'triangle', f: 330, f2: 210, a: .003, d: .09, peak: p, lp: 1400 }); }); _gsTone(c, o, t + 3.2, { type: 'sine', f: 1560, f2: 1556, a: .003, d: .7, peak: .045, lp: 8000 }); };
_gsSfx.wonsafe = (c, o, t) => { for (const [a, n] of [[.1, 7], [.5, 5], [.85, 6]]) for (let i = 0; i < n; i++) _gsHiss(c, o, t + a + i * .045, { type: 'highpass', f: 3000, d: .01, peak: .045 }); _gsHiss(c, o, t + 1.22, { type: 'lowpass', f: 420, d: .1, peak: .2 }); _gsTone(c, o, t + 1.35, { type: 'sawtooth', f: 190, f2: 262, a: .2, d: .6, peak: .018, lp: 900 }); _gsPluck(c, o, t + 2.3, 784, .05, 0); _gsPluck(c, o, t + 2.42, 988, .05, 0); _gsPluck(c, o, t + 2.54, 1175, .05, 0); _gsTone(c, o, t + 4.15, { type: 'sawtooth', f: 250, f2: 180, a: .15, d: .5, peak: .016, lp: 900 }); _gsHiss(c, o, t + 4.82, { type: 'lowpass', f: 300, d: .16, peak: .24 }); };
_gsSfx.wonsign = (c, o, t) => { for (let i = 0; i < 6; i++) _gsTone(c, o, t + .3 + i * .2, { type: 'sawtooth', f: 880 + (i % 2) * 210, f2: 760 + (i % 2) * 240, a: .03, d: .1, peak: .012, lp: 2400 }); _gsHiss(c, o, t + 1.6, { type: 'lowpass', f: 900, d: .05, peak: .12 }); };
_gsSfx.woncarpet = (c, o, t) => { for (let i = 0; i < 5; i++) _gsHiss(c, o, t + .3 + i * 2, { type: 'bandpass', f: 420 + (i % 2) * 160, q: .9, a: .9, d: 1.7, peak: .05 }); const N = [0, 1, 4, 5, 7, 5, 4, 1, 0, 4, 7, 8, 7, 5, 4, 5, 7, 8, 11, 12, 11, 8, 7, 5, 4, 1, 0]; N.forEach((n, i) => { const f = 294 * 2 ** (n / 12), a = t + .7 + i * .34; _gsPluck(c, o, a, f, .05, i % 2 ? .25 : -.25); if (i % 2 === 0) _gsTone(c, o, a, { type: 'triangle', f: f / 2, f2: f / 2, a: .04, d: .55, peak: .02, lp: 900 }); }); for (let i = 0; i < 5; i++) _gsTone(c, o, t + .7 + i * 1.9, { type: 'triangle', f: 73.5, f2: 73.5, a: .3, d: 1.7, peak: .04, lp: 300 }); };
