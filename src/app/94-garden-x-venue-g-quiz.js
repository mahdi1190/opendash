/* ============================================================
   QUIZ NIGHT AT THE SILVER EEL (cinema): the question is on the screen, the four answers are four lit squares of floor, and you answer with your feet.
   When the bell goes the wrong squares open. (There is a mattress. It is an old mattress.) Every third question is about a short silent film you have just been shown.
     VQZ.pads       where the four squares are, in the hall's units        VQZ_ASK  [the question, the right answer, three wrong ones]
     vnQuizOf(R, n) -> { film: null | { ducks, drop, clock, ... }, q, a: [4 answers], ok: which }      the same on every page, from the round's own number
     R.st           { n (which question), ph (0 the film, 1 asking, 2 the floor opens), at (since when), p: per seat { x, z, v, on (which square, -1), since (ms into the asking they settled), run (right in a row) }, was: [the seats that fell] as bits }
   ============================================================ */
const VQZ = Object.freeze({ x: 5.5, z0: -4.75, z1: -.5, v: 3.0, pads: [[-3.45, -3.35], [-1.15, -3.35], [1.15, -3.35], [3.45, -3.35]], pw: 1.02, pd: .78, film: 10500, ask: 13500, show: 5200, lead: 2400 });
const VQZ_ASK = [
  ['How many hearts does an octopus have?', 'Three', 'One', 'Two', 'Eight'], ['Which is the only mammal that can truly fly?', 'The bat', 'The flying squirrel', 'The lemur', 'The aunt'],
  ['Which planet is closest to the sun?', 'Mercury', 'Venus', 'Mars', 'Earth'], ['What is a group of crows called?', 'A murder', 'A gossip', 'A council', 'A shame'],
  ['How many strings has a violin?', 'Four', 'Five', 'Six', 'Three'], ['What is the capital of Portugal?', 'Lisbon', 'Porto', 'Madrid', 'Faro'],
  ['Which metal is liquid at room temperature?', 'Mercury', 'Tin', 'Lead', 'Zinc'], ['In which city is the Rialto bridge?', 'Venice', 'Rome', 'Florence', 'Naples'],
  ['What colour is a polar bear’s skin, under the fur?', 'Black', 'White', 'Pink', 'Grey'], ['Which nut is marzipan made of?', 'The almond', 'The hazelnut', 'The walnut', 'The chestnut'],
  ['What does a cooper make?', 'Barrels', 'Chicken houses', 'Copper pans', 'Coats'], ['What does a fletcher make?', 'Arrows', 'Flutes', 'Feather beds', 'Butter'],
  ['What did a chandler sell first of all?', 'Candles', 'Chains', 'Charcoal', 'Chairs'], ['What does a milliner make?', 'Hats', 'Flour', 'Gloves', 'Millstones'],
  ['What is a young hare called?', 'A leveret', 'A kit', 'A harelet', 'A pup'], ['What is a young swan called?', 'A cygnet', 'A gosling', 'A swanling', 'A squab'],
  ['Which bird leaves its eggs in other birds’ nests?', 'The cuckoo', 'The magpie', 'The swift', 'The wren'], ['Which of these has no brain?', 'A jellyfish', 'A crab', 'A squid', 'A trout'],
  ['Which is the largest organ of the body?', 'The skin', 'The liver', 'The lungs', 'The heart'], ['How many bones has a grown person?', '206', '106', '312', '94'],
  ['What does a hygrometer measure?', 'Damp in the air', 'Water depth', 'Speed', 'Sugar in wine'], ['What does a barometer measure?', 'The weight of the air', 'Heat', 'Wind', 'Drinks sold'],
  ['How many keys has a full piano?', '88', '76', '100', '64'], ['What is sauerkraut made from?', 'Cabbage', 'Turnip', 'Onion', 'Regret'],
  ['Which spice is picked out of a crocus?', 'Saffron', 'Turmeric', 'Paprika', 'Nutmeg'], ['Which city did the tango grow up in?', 'Buenos Aires', 'Seville', 'Havana', 'Lisbon'],
  ['Which river runs through Paris?', 'The Seine', 'The Loire', 'The Rhone', 'The Rhine'], ['Which river runs through Vienna?', 'The Danube', 'The Rhine', 'The Elbe', 'The Po'],
  ['How many minutes are there in a day?', '1,440', '1,240', '2,400', '3,600'], ['What is the sign for gold in chemistry?', 'Au', 'Go', 'Gd', 'Ag'],
  ['What is Calvados made from?', 'Apples', 'Grapes', 'Plums', 'Potatoes'], ['What is grappa made from?', 'What is left of the grapes', 'Rye', 'Honey', 'Olives'],
  ['Which drink gets its taste from juniper?', 'Gin', 'Rum', 'Whisky', 'Vermouth'], ['How many sides has a heptagon?', 'Seven', 'Six', 'Eight', 'Nine'],
  ['In which play does a man called Bottom get a donkey’s head?', 'A Midsummer Night’s Dream', 'Twelfth Night', 'The Tempest', 'Macbeth'], ['Which composer went deaf and carried on?', 'Beethoven', 'Mozart', 'Bach', 'Vivaldi'],
  ['Which honey bee cannot sting?', 'The male', 'The queen', 'The oldest', 'They all can'], ['Which is the longest bone you have?', 'The thigh', 'The shin', 'The upper arm', 'The spine'],
  ['What is a gathering of owls called?', 'A parliament', 'A wisdom', 'A hoot', 'A library'], ['What is a gathering of larks called?', 'An exaltation', 'A rising', 'A chorus', 'A nuisance'],
  ['In poker, which of these beats a full house?', 'Four of a kind', 'A flush', 'A straight', 'Three of a kind'], ['At sea, which side is port?', 'Left', 'Right', 'The front', 'The one with the bar'],
  ['At sea, what is a knot a measure of?', 'Speed', 'Depth', 'Distance', 'Rope'], ['How long does sunlight take to get here?', 'About eight minutes', 'About a second', 'About a day', 'About an hour'],
  ['In music, what does pianissimo mean?', 'Very softly', 'Very fast', 'On the piano', 'With feeling'], ['What do you study if you study oenology?', 'Wine', 'Eggs', 'Owls', 'Ones'],
  ['Which bird can fly backwards?', 'The hummingbird', 'The swallow', 'The lapwing', 'The robin'], ['What is a gathering of foxes called?', 'A skulk', 'A slyness', 'A pack', 'A brush'],
  ['Whose fingerprints are easily taken for a person’s?', 'A koala’s', 'A cat’s', 'An otter’s', 'A crow’s'], ['Strictly speaking, what is Big Ben?', 'The bell', 'The tower', 'The clock', 'The architect'],
  ['How many years make a ruby wedding?', 'Forty', 'Twenty-five', 'Thirty', 'Fifty'], ['How many years make a silver wedding?', 'Twenty-five', 'Twenty', 'Forty', 'Ten'],
  ['What do honey bees do in winter?', 'Huddle and shiver', 'Fly south', 'Sleep till spring', 'Die, every one'], ['What is a snail’s shell mostly made of?', 'Chalk, more or less', 'Bone', 'Horn', 'Dried slime'],
  ['Which of these flowers comes up first in the year?', 'The snowdrop', 'The tulip', 'The foxglove', 'The dahlia'], ['What is the smallest prime number?', 'Two', 'One', 'Three', 'Nought'],
  ['What is a farrier’s work?', 'Shoeing horses', 'Running a ferry', 'Judging fairs', 'Curing fur'], ['Which of these is not a fish?', 'The whale', 'The eel', 'The ray', 'The seahorse'],
  ['What does a sundial say at midnight?', 'Nothing', 'Twelve', 'Six', 'Go home'], ['How many legs has a lobster, claws and all?', 'Ten', 'Eight', 'Six', 'Twelve'],
  ['Which wood floats lowest, or not at all?', 'Ebony', 'Pine', 'Poplar', 'Balsa'], ['What makes bread rise?', 'Gas from the yeast', 'Steam from the salt', 'The heat of the flour', 'Faith'],
  ['Which of these is a stringed instrument?', 'The hurdy-gurdy', 'The bassoon', 'The cornet', 'The celesta'], ['Which way round do storms turn, north of the equator?', 'Against the clock', 'With the clock', 'They do not', 'It depends on the storm'],
];
const VQZ_DROP = ['a sausage', 'an umbrella', 'a letter', 'a fish'], VQZ_NUM = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
/** A film of ten seconds: how many ducks cross, which wear hats, what the constable drops, what the church clock says. */
function vnFilm(seed) { const R = gardenRand('film' + seed), n = 3 + Math.floor(R() * 5), ducks = Array.from({ length: n }, (_, i) => ({ t: 1.4 + i * (4.4 / n) + R() * .3, v: .3 + R() * .04, hat: R() < .45 ? 1 : 0, y: R() })); if (!ducks.some(d => d.hat)) ducks[Math.floor(R() * n)].hat = 1; return { ducks, drop: Math.floor(R() * 4), clock: 1 + Math.floor(R() * 12), cat: R() < .5 ? 1 : -1, what: Math.floor(R() * 4) }; }
const _vqzMemo = new Map();
function vnQuizOf(R, n) {
  const key = R.r + '.' + n; if (_vqzMemo.has(key)) return _vqzMemo.get(key); if (_vqzMemo.size > 60) _vqzMemo.clear(); const r = gardenRand('quiz' + key); let film = null, q, all;
  if (n % 3 === 2) { film = vnFilm(key); const c = film.ducks.length, h = film.ducks.filter(d => d.hat).length, near = (v, lo) => { const L = [v, v + 1, v - 1 >= lo ? v - 1 : v + 3, v + 2]; return L.map(x => VQZ_NUM[Math.min(9, x)]); };
    if (film.what === 0) { q = 'How many ducks crossed the road?'; all = near(c, 1); } else if (film.what === 1) { q = 'How many of the ducks wore a hat?'; all = near(h, 0); } else if (film.what === 2) { q = 'What did the constable drop?'; const L = VQZ_DROP.slice(), w = L.splice(film.drop, 1)[0]; all = [w, ...L]; } else { q = 'What time was it by the church?'; const t = film.clock, f = (v) => VQZ_HOUR[(v + 11) % 12]; all = [f(t), f(t + 3), f(t + 6), f(t + 9)]; } }
  else { const o = gardenRand('order' + R.r), L = VQZ_ASK.map((_, i) => [o(), i]).sort((a, b) => a[0] - b[0]), A = VQZ_ASK[L[n][1]]; q = A[0]; all = A.slice(1); }
  const P = [0, 1, 2, 3].map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), out = { film, q, a: P.map(i => all[i]), ok: P.indexOf(0) }; _vqzMemo.set(key, out); return out;
}
const VQZ_HOUR = ['One o’clock', 'Two o’clock', 'Three o’clock', 'Four o’clock', 'Five o’clock', 'Six o’clock', 'Seven o’clock', 'Eight o’clock', 'Nine o’clock', 'Ten o’clock', 'Eleven o’clock', 'Twelve o’clock'];
const vnPadAt = (x, z) => VQZ.pads.findIndex(p => Math.abs(p[0] - x) < VQZ.pw && Math.abs(p[1] - z) < VQZ.pd);
const _vqzHome = (N, n) => ({ x: (n - (N - 1) / 2) * 1.15, z: -1.0 });
const _vqzNew = (R) => ({ n: 0, ph: vnQuizOf(R, 0).film ? 0 : 1, at: _vnNow() + VQZ.lead, was: 0, p: R.seats.map((s, n) => Object.assign({ v: 0, f: Math.PI, on: -1, since: 0, run: 0 }, _vqzHome(R.seats.length, n))) });
function _vqzGo(R, ph) { const S = R.st; S.ph = ph; S.at = _vnNow(); vnDirty(R); _vqzHeard(R); }
vnAdd('quiz', {
  setup(R) { R.st = _vqzNew(R); R.th = R.seats.map(() => null); }, blank: (R) => _vqzNew(R), late: true,
  state(R) { const S = R.st, now = _vnNow(); return [S.n, S.ph, (now - S.at) / 4, S.was, ...S.p.flatMap(p => [p.x * 1000, p.z * 1000, p.on, p.run])]; },
  read(R, b) { const S = R.st, now = _vnNow(), me = vnMe(R), was = S.ph + S.n * 4, at = now - b[2] * 4; S.n = b[0]; S.ph = b[1]; if (was !== S.ph + S.n * 4 || Math.abs(at - S.at) > 250) S.at = at; S.was = b[3]; R.seats.forEach((q, n) => { const i = 4 + n * 4, p = S.p[n] || (S.p[n] = Object.assign({ v: 0, f: Math.PI, on: -1, since: 0, run: 0 }, _vqzHome(R.seats.length, n))); p.tx = b[i] / 1000; p.tz = b[i + 1] / 1000; if (n !== me) p.on = b[i + 2]; else if (R.born > now - 900) { p.x = p.tx; p.z = p.tz; } p.run = b[i + 3]; }); if (was !== S.ph + S.n * 4) _vqzHeard(R); },
  act(R, s, k, a) { const p = R.st.p[s]; if (!p || k !== 'at') return null; p.tx = clamp0(a[0] / 1000, -VQZ.x, VQZ.x); p.tz = clamp0(a[1] / 1000, VQZ.z0, VQZ.z1); return { now: 1, quiet: 1 }; },
  tick(R, dt) {
    const S = R.st, now = _vnNow(), t = now - S.at, Q = vnQuizOf(R, S.n), me = vnMe(R); let moved = false; S.p.forEach((p, n) => {
      const q = R.seats[n]; if (q.w < 0) { const T = R.th[n] || (R.th[n] = {}), id = vnFolkId(R, n), wit = .42 + (gardenHash('wit' + id) % 40) / 100; if (S.ph === 1 && t > 0 && T.n !== S.n) { T.n = S.n; T.go = 1200 + Math.random() * 4200; T.to = Math.random() < wit ? Q.ok : Math.floor(Math.random() * 4); T.doubt = Math.random() < .28 ? T.go + 2600 + Math.random() * 3000 : 0; T.dx = (Math.random() - .5) * 1.2; T.dz = (Math.random() - .5) * .8; }
        if (S.ph === 1 && T.doubt && t > T.doubt) { T.doubt = 0; const c = [0, 0, 0, 0]; S.p.forEach(o => { if (o.on >= 0) c[o.on]++; }); T.to = Math.random() < .6 ? c.indexOf(Math.max(...c)) : Math.floor(Math.random() * 4); }
        const H = _vqzHome(R.seats.length, n); if (S.ph === 2 && S.was >> n & 1 && t > 2600 && T.up !== S.n) { T.up = S.n; p.x = H.x; p.z = H.z; } const go = S.ph === 1 && T.n === S.n && t > T.go || S.ph === 2 && t < 2400, X = go ? VQZ.pads[T.to][0] + T.dx : H.x, Z = go ? VQZ.pads[T.to][1] + T.dz : H.z, dx = X - p.x, dz = Z - p.z, d = Math.hypot(dx, dz); if (d > .06 && !(S.ph === 2 && t < 2600)) { const v = Math.min(d, 2.3 * dt); p.x += dx / d * v; p.z += dz / d * v; moved = true; } }
      else if (n !== me && p.tx != null) { const k = 1 - Math.exp(-dt * 10); p.x += (p.tx - p.x) * k; p.z += (p.tz - p.z) * k; }
      if (S.ph === 1) { const on = vnPadAt(p.x, p.z); if (on !== p.on) { p.on = on; p.since = Math.max(0, t); moved = true; } }
    });
    for (let i = 0; i < S.p.length; i++) for (let j = i + 1; j < S.p.length; j++) { const a = S.p[i], b = S.p[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d > .42 || d < .001) continue; const k = (.42 - d) / d * .5; if (R.seats[i].w < 0 || i === me) { a.x -= dx * k; a.z -= dz * k; } if (R.seats[j].w < 0 || j === me) { b.x += dx * k; b.z += dz * k; } }
    if (S.ph === 0 && t > VQZ.film) _vqzGo(R, 1); else if (S.ph === 1 && t > VQZ.ask) { let fell = 0; S.p.forEach((p, n) => { if (p.on === Q.ok) { p.run++; R.seats[n].sc += 10 + Math.round(5 * Math.max(0, 1 - p.since / VQZ.ask)) + (p.run > 2 ? 3 : 0); } else { p.run = 0; if (p.on >= 0) fell |= 1 << n; } }); S.was = fell; _vqzGo(R, 2); }
    else if (S.ph === 2 && t > VQZ.show) { if (S.n + 1 >= R.u) { vnEnd(R); return; } S.n++; S.was = 0; S.p.forEach((p) => { p.on = -1; p.since = 0; }); _vqzGo(R, vnQuizOf(R, S.n).film ? 0 : 1); } if (moved && now - (R.told || 0) > 130) { R.told = now; vnDirty(R); }
  },
  robot(R, s) { const S = R.st, p = S && S.p[s]; if (!p || S.ph !== 1) return; const m = VQZ.pads[vnQuizOf(R, S.n).ok]; p.x += Math.sign(m[0] - p.x) * Math.min(.05, Math.abs(m[0] - p.x)); p.z += Math.sign(m[1] - p.z) * Math.min(.05, Math.abs(m[1] - p.z)); p.tx = p.x; p.tz = p.z; const now = _vnNow(); if (R.guest && now - (R.toldAt || 0) > 130) { R.toldAt = now; vnAct(R.i, 'at', [p.x * 1000, p.z * 1000]); } },
  frame(R, me, dt) {
    const S = R.st, now = _vnNow(); if (!S || R.ph !== 'play') return; if (R.guest) S.p.forEach((q, n) => { if (n !== me && q.tx != null) { const k = 1 - Math.exp(-dt * 9); q.x += (q.tx - q.x) * k; q.z += (q.tz - q.z) * k; } }); const p = S.p[me]; if (!p) return; const fell = S.ph === 2 && S.was >> me & 1, t = now - S.at;
    let x = (vnHeld('ArrowRight', 'd') ? 1 : 0) - (vnHeld('ArrowLeft', 'a') ? 1 : 0), z = (vnHeld('ArrowDown', 's') ? 1 : 0) - (vnHeld('ArrowUp', 'w') ? 1 : 0); if (x || z) R.hop = null; else if (R.hop != null) { const m = VQZ.pads[R.hop], dx = m[0] - p.x, dz = m[1] + .1 - p.z; if (Math.hypot(dx, dz) < .12) R.hop = null; else { x = dx; z = dz; } }
    if (S.ph === 2 && t < 2600) x = z = 0; if (fell && t > 2600 && !R.up) { R.up = 1; const H = _vqzHome(R.seats.length, me); p.x = H.x; p.z = H.z; } if (!fell) R.up = 0; const l = Math.hypot(x, z); if (l) { x /= l; z /= l; } p.v = l ? VQZ.v : 0; p.x = clamp0(p.x + x * VQZ.v * dt, -VQZ.x, VQZ.x); p.z = clamp0(p.z + z * VQZ.v * dt, VQZ.z0, VQZ.z1); p.tx = p.x; p.tz = p.z; if (R.guest && S.ph === 1) p.on = vnPadAt(p.x, p.z);
    const sig = Math.round(p.x * 50) * 1000 + Math.round(p.z * 50); if (now - (R.toldAt || 0) > 130 && sig !== R.sig) { R.toldAt = now; R.sig = sig; if (R.guest) vnAct(R.i, 'at', [p.x * 1000, p.z * 1000]); else vnDirty(R); }
  },
  key(R, me, k, down, rep) { const n = '1234'.indexOf(k); if (n < 0 || k.length !== 1) return false; if (down && !rep && R.st.ph === 1) R.hop = n; return true; },
  mouse(R, me, t, ev) { if (t !== 'down' || !window.Vale3D || !Vale3D.venuePoint || R.st.ph !== 1) return false; const q = Vale3D.venuePoint(ev.clientX, ev.clientY, 0), n = q ? vnPadAt(q.x, q.z) : -1; if (n < 0) return false; R.hop = n; return true; },
  chip: (R, n) => `${R.seats[n].sc}${R.st && R.st.p[n] && R.st.p[n].run > 1 ? ' ×' + R.st.p[n].run : ''}`,
  hud(R, me) { const S = R.st, p = S && S.p[me]; if (!p) return {}; const t = _vnNow() - S.at, Q = vnQuizOf(R, S.n); if (S.ph === 0) return { say: 'Watch the film. There will be a question.' }; if (S.ph === 1) return { say: t < 0 ? `Question ${S.n + 1} of ${R.u}` : p.on >= 0 ? `You are standing on “${Q.a[p.on]}”.` : 'Stand on your answer before the bell.', keys: [['WASD', 'walk'], ['1 to 4', 'go to a square']] }; return { say: p.on === Q.ok ? p.run > 2 ? `Right again. That is ${p.run} in a row.` : 'Right.' : p.on < 0 ? `You stood on nothing. It was “${Q.a[Q.ok]}”.` : `Down you go. It was “${Q.a[Q.ok]}”.` }; },
});
function _vqzHeard(R) { const S = R.st; if (!vnHere(R)) return; if (S.ph === 0) gardenSfx('vnreel'); else if (S.ph === 1) gardenSfx('vncue'); else { gardenSfx('vnwhistle'); const me = vnMe(R), p = S.p[me], ok = p && p.on === vnQuizOf(R, S.n).ok; setTimeout(() => { if (!R.dead) gardenSfx(ok ? 'vnclaps' : 'vntrap', { k: .5 }); }, 900); } }
_gsSfx.vnreel = (c, o, t) => { for (let i = 0; i < 70; i++) _gsHiss(c, o, t + i * .085, { type: 'bandpass', f: 1900, q: 3, a: .001, d: .014, peak: .02 }); };
_gsSfx.vntrap = (c, o, t) => { _gsTone(c, o, t, { type: 'triangle', f: 190, f2: 70, a: .002, d: .16, peak: .22, lp: 700 }); _gsTone(c, o, t + .06, { type: 'sine', f: 900, f2: 180, a: .02, d: .55, peak: .05 }); _gsHiss(c, o, t + .62, { type: 'lowpass', f: 420, q: .6, a: .004, d: .22, peak: .2 }); };
vnHall('cinema', { name: 'The Silver Eel', w: 14, bg: '#0e0c12', walk: { x0: -5.6, x1: 5.6, z0: -5.0, z1: -.35 }, blocks: [[5.9, -.55, .55, .35]], units: [{ n: 1, g: 'quiz', x: 0, z: -2.0, tip: 'Join quiz night' }], say: 'The Silver Eel. Films on weekdays, questions the rest of the time.', how: 'Go into the middle and click for quiz night. The film itself is in Screen One, through the doors on the right.' });
