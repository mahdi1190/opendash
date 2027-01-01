/* ============================================================
   THE PEOPLE OF THE CITY, 2c: TWO PAIRS OF HANDS. Beside whoever cooks, plays, reads, warms themselves... is a second place (C.twos, 67b-city-4folk2.js):
   it is there to take as soon as somebody is at the first one, a friend or one of the house. Each of the two has a part of their own, and the two parts
   make one thing. Nobody is asked anything: you walk up and take the other half; either of you begins it; a step or E ends your part, and that is no harm.
     TWO_PLAY[k]   one row for each kind of use: what the two of you do at it
         { name, a, b (what each does), secs, begin(T), view(T) -> html, tick(T, el), key(T, k) -> your moves from now on or null, done(T) -> 0..100 or null, bot(T) }
     T             { R, S, of (the use), k, part 'a' (the first place) | 'b', who (the other's name), bot (one of the house), t0 (its second of the shared clock), t, mine, theirs, rnd(key) }
   WHAT IS SHARED (coSet): 'tw.<room>.<use>' n: the second it began. 'tw.<room>.<use>.a' and '.b': the moves of each, a short word, written only by the one
   whose moves they are. All else is worked out from those three, so both pages come to the same end and nobody has to be the judge.
   A friend with an older version sees you stand there; they have no second place, and nothing breaks.
   ============================================================ */
const _tw = { T: null, el: null, sig: '', paid: '' };
const _twKey = (R, of) => 'tw.' + gardenHash(R.id).toString(36) + '.' + of;
const TWO_ID = /^[a-z0-9]{1,8}\.[A-Za-z0-9_-]{1,40}(?:\.[ab])?$/;
coOn('tw', { ok: (k, q) => (q.o === 'del' || q.o === 'set') && TWO_ID.test(k), on() { _tw.stale = true; } });
const _twNow = () => _gdNow() / 1000, _tw36 = (s) => Math.max(0, Math.min(1295, Math.round(s * 10))).toString(36).padStart(2, '0'), _twTimes = (v) => { const L = []; for (let i = 0; i + 1 < v.length; i += 2) L.push(parseInt(v.slice(i, i + 2), 36) / 10); return L; };
const _twB = (k, words, o) => `<button type="button" class="tw-b${o && o.main ? ' is-main' : ''}${o && o.cls ? ' ' + o.cls : ''}" data-k="${esc(String(k))}"${o && o.off ? ' disabled' : ''}${o && o.cap === '' ? '>' : `><kbd>${esc(o && o.cap || (k === ' ' ? 'Space' : String(k)))}</kbd>`}${esc(words)}</button>`;
const _twRow = (L) => '<div class="tw-row">' + L.join('') + '</div>', _twP = (t, c) => `<p class="tw-p${c ? ' ' + c : ''}">${esc(t)}</p>`;
const _twPickN = (T, key, n, m) => { const L = Array.from({ length: m }, (_, i) => i), out = []; for (let i = 0; i < n; i++) out.push(L.splice(Math.floor(T.rnd(key + i) * L.length), 1)[0]); return out; };
const _twTone = (L, o) => { try { gpTone(L, Object.assign({ force: true, len: .14, vol: .05 }, o)); } catch (e) { /* only a sound */ } };

/* ---------- the pot: one stirs, one seasons ---------- */
const TWO_JARS = [['onion', 'the one that makes you cry'], ['salt', 'what the sea is full of'], ['pepper', 'the one that makes you sneeze'], ['honey', 'the one that somebody small was busy with all summer'], ['bay leaf', 'the one you put in only to take it out again'], ['garlic', 'the one that keeps the wrong guests away'], ['lemon', 'the one that pulls your mouth shut'], ['barley', 'the one that grows a beard'], ['butter', 'the one that was a cow’s idea'], ['mint', 'the one that feels like cold air'], ['mushroom', 'the one that wears a hat and has no head'], ['bread', 'the one that was up all night, rising']];
const TWO_BOIL = 6;
function _twPot(T) { const end = Math.max(0, T.t); let last = 0, boils = 0; for (const t of _twTimes(T.a)) if (t > last && t <= end) { boils += Math.floor((t - last) / TWO_BOIL); last = t; } const g = (end - last) / TWO_BOIL; return { boils: boils + Math.floor(g), heat: g % 1 }; }
/* ---------- the book: what is read is told with the face ---------- */
const TWO_FACES = [['laugh', 'Laugh'], ['cry', 'Cry'], ['cold', 'Shiver'], ['think', 'Think hard']];
const TWO_PAGES = [[0, 1, '“He had kept every letter she sent him, and she could not spell.”'], [0, 1, '“At the funeral the parrot said, in his voice: Who is next?”'], [0, 2, '“The ghost was polite, but it would not stop correcting his grammar.”'], [0, 2, '“The ice held until the tuba player.”'], [0, 3, '“Seven brothers, six hats, and each of them swore he had his own.”'], [0, 3, '“The detective had found the culprit. It was the detective.”'], [1, 2, '“The lamp in her window burned all that winter, for nobody.”'], [1, 2, '“The boat came home by itself.”'], [1, 3, '“In the last envelope was a key, and no word of what it opened.”'], [1, 3, '“She remembered the tune, and not who had sung it.”'], [2, 3, '“There were thirteen steps going down, and twelve going up.”'], [2, 3, '“The footprints went to the middle of the snow, and there were two sorts of them.”']];
const _twReader = (r) => r % 2 ? 'b' : 'a', _twPages = (T, r) => { const s = _twPickN(T, 'combo' + r, 3, 6).map((c, i) => c * 2 + (T.rnd('line' + r + i) < .5 ? 0 : 1)); return { L: s, n: Math.floor(T.rnd('page' + r) * 3) }; };
/** The moves of a round of the book: the faces of whoever reads, the page the other one chose ('' not yet). */
const _twBook = (T, r) => { const rd = _twReader(r), f = (rd === 'a' ? T.a : T.b).split('.').map(q => /^(\d)f(\d)$/.exec(q)).filter(q => q && +q[1] === r).map(q => +q[2]).slice(0, 2), p = (rd === 'a' ? T.b : T.a).split('.').map(q => /^(\d)p(\d)$/.exec(q)).find(q => q && +q[1] === r); return { f, p: p ? +p[2] : -1 }; };
/* ---------- the window ---------- */
const TWO_SEEN = ['a cat on a sill', 'a man with no umbrella', 'the one dark window', 'washing, still out', 'a child walking backwards', 'a lamp that flickers', 'two people not speaking', 'a red door', 'a pigeon with a plan', 'a letter on the pavement', 'smoke from one chimney', 'a bicycle with no owner', 'a ladder against nothing', 'somebody in a yellow coat', 'a dog waiting outside a shop', 'a hat in a tree', 'a clock that is wrong', 'an open gate', 'a boat on a cart', 'a tram with one passenger', 'a broom left standing', 'somebody waving at nobody', 'a puddle with the sky in it', 'a shop with its shutter half down'];
/* ---------- side by side: questions, and what the other one will say ---------- */
const TWO_ASKS = [['A free afternoon. Where?', 'by the water', 'up on the hill', 'in bed'], ['You find a key. What do you do?', 'try every door', 'hang it up', 'bury it again'], ['One pet, for ever.', 'a goose', 'a very old cat', 'something with a shell'], ['The last bun.', 'halves', 'mine', 'I never saw a bun'], ['It rains at a picnic.', 'stay and get wet', 'under the table', 'home, at once'], ['A boat with your name on it.', 'sail it', 'sleep in it', 'sell it'], ['You are late.', 'run', 'stroll, with an excuse', 'I am never late'], ['A ghost in the house.', 'make it tea', 'move out', 'charge it rent'], ['Which hour is yours?', 'very early', 'the middle of the day', 'long after dark'], ['A stranger asks for the way.', 'I walk them there', 'I point', 'I have no idea either'], ['Which part of a pie?', 'the crust', 'the filling', 'the corner nobody saw'], ['You may keep one sound.', 'rain on a roof', 'a fire', 'somebody laughing next door'], ['A letter for somebody else.', 'bring it round', 'hold it to the light', 'give it back to the post'], ['How do you fish?', 'with patience', 'with hope', 'from a shop']];
/* ---------- the story at the bedside ---------- */
const TWO_TALE = [
  ['Once there was a lighthouse keeper who could not sleep.', 'Once there was a goose who was mayor, and nobody had noticed.', 'Once there was a tailor who sewed only pockets.'], ['Every night somebody knocked, twice, at a door that was painted on the wall.', 'One morning all the clocks had gone out, and left a note.', 'In the cellar lived a very small storm, which had to be fed.'],
  ['So they packed a cheese, a rope and a candle, and went to ask the sea.', 'So they wrote to the moon, and used the good paper.', 'So they did nothing at all, as loudly as they could.'], ['On the way they met a bear who was late for something.', 'On the way the road got tired, and lay down.', 'On the way it began to rain upwards.'],
  ['“You have been holding it the wrong way round,” said the bear, or perhaps the road.', 'The answer was in the cheese, and it was short.', 'And there sat their grandmother, who had been expecting them since Tuesday.'], ['They went home by the long way, and it is said they are still laughing.', 'After that it was quiet, and the quiet was a friendly one.', 'And the door that was painted on the wall stood open. Good night.']];

/* ---------- work in turns: a beat that quickens, one of you on each side of it ---------- */
const TWO_BEATS = 24, _twBeat = (i) => 3.4 + i * .95 - i * i * .0095, _twHits = (v) => { const H = new Set(); let n = 0; for (const t of _twTimes(v)) { let b = -1, bd = .3; for (let i = 0; i < TWO_BEATS; i++) { const d = Math.abs(_twBeat(i) - t); if (d < bd) { bd = d; b = i; } } if (b >= 0) H.add(b); else n++; } return { H, n }; };
const _twBeatPlay = (name, a, b, press, sound) => ({
  name, a, b, secs: _twBeat(TWO_BEATS - 1) + 1, press, lead: 3,
  view(T) { const A = T.part === 'a', w = A ? press[0] : press[1]; return `<div class="tw-beat"><span class="tw-mark"></span>${Array.from({ length: TWO_BEATS }, (_, i) => `<i data-i="${i}" class="${(i % 2 === 0) === A ? 'is-mine' : ''}"></i>`).join('')}</div>` + _twP('The bright ones are yours. In turns, and it gets quicker.') + _twRow([_twB(' ', w, { main: 1 })]); },
  tick(T, el) { const hA = _twHits(T.a).H, hB = _twHits(T.b).H; for (const q of el.querySelectorAll('.tw-beat i')) { const i = +q.dataset.i, d = _twBeat(i) - T.t, on = d > -1.2 && d < 3.2; q.style.transform = on ? `translateX(${(d * 92).toFixed(1)}px)` : 'translateX(-999px)'; q.classList.toggle('is-hit', (i % 2 ? hB : hA).has(i)); } },
  key(T, k) { if (k !== ' ') return null; const mod = T.part === 'a' ? 0 : 1, i = Array.from({ length: TWO_BEATS }, (_, n) => n).filter(n => n % 2 === mod).sort((p, q) => Math.abs(_twBeat(p) - T.t) - Math.abs(_twBeat(q) - T.t))[0], good = Math.abs(_twBeat(i) - T.t) < .3; _twTone(good ? sound[mod] : [140], { type: 'triangle', len: good ? .16 : .08 }); T.hand = good ? 1 : 0; return T.mine.length < 76 ? T.mine + _tw36(T.t) : null; },
  done(T) { if (T.t < this.secs) return null; const a = _twHits(T.a), b = _twHits(T.b); let n = 0; for (let i = 0; i < TWO_BEATS; i++) if ((i % 2 ? b : a).H.has(i)) n++; return Math.max(0, Math.round(n / TWO_BEATS * 100) - Math.max(0, a.n + b.n - 2) * 3); },
  bot(T) { let v = ''; for (let i = T.part === 'a' ? 1 : 0; i < TWO_BEATS; i += 2) if (_twBeat(i) < T.t && T.rnd('hit' + i) < .9) v += _tw36(_twBeat(i)); return v; },
});

const TWO_PLAY = {
  cook: {
    name: 'The pot', a: 'You stir. Not too early, and never too late.', b: 'You have the shelf. The cook tells you what it wants, in the way of cooks.', secs: 75,
    asks: (T) => Array.from({ length: 5 }, (_, r) => { const L = _twPickN(T, 'jar' + r, 4, TWO_JARS.length); return { L, n: Math.floor(T.rnd('want' + r) * 4) }; }),
    picks: (T) => { const L = []; for (let i = 0; i + 2 < T.b.length; i += 3) L.push({ n: +T.b[i], t: parseInt(T.b.slice(i + 1, i + 3), 36) / 10 }); return L.slice(0, 5); },
    view(T) {
      const Q = this.asks(T), P = this.picks(T), r = P.length, q = Q[r], was = P[r - 1], ok = was && was.n === Q[r - 1].n, said = was ? (ok ? `In went the ${TWO_JARS[Q[r - 1].L[was.n]][0]}. Right.` : `That was ${TWO_JARS[Q[r - 1].L[was.n]][0]}. It is soup with a story now.`) : '';
      if (!q) return _twP('Lid on.'); const clue = TWO_JARS[q.L[q.n]];
      return `<div class="tw-gauge"><b></b><i></i></div>` + (said ? _twP(said, 'is-soft') : '') + (T.part === 'a' ? _twP(`${r + 1} of 5. You ask for the ${clue[0]}. What you say is: “${clue[1]}”.`) + _twRow([_twB(' ', 'Stir', { main: 1 })]) : _twP(`${r + 1} of 5. ${T.who} says: “Now ${clue[1]}.”`) + _twRow(q.L.map((j, i) => _twB(i + 1, TWO_JARS[j][0]))));
    },
    tick(T, el) { const H = _twPot(T), g = el.querySelector('.tw-gauge'); if (g) { g.style.setProperty('--v', H.heat.toFixed(3)); g.classList.toggle('is-ready', H.heat > .55); } if (H.boils !== T.boils) { if (T.boils != null && H.boils > T.boils) { _twTone([180, 150], { type: 'sawtooth', gap: .08, vol: .03 }); _grmSay('Over the rim it goes, and hisses on the stove.', 2600); } T.boils = H.boils; } },
    key(T, k) {
      if (T.part === 'a') { if (k !== ' ') return null; const H = _twPot(T); if (H.heat < .55) { _twTone([300], { len: .05, vol: .025 }); return null; } _twTone([392, 494], { gap: .07 }); return T.mine.length < 78 ? T.mine + _tw36(T.t) : null; }
      const n = Number(k) - 1, r = this.picks(T).length, q = this.asks(T)[r]; if (!(n >= 0 && n < 4) || !q) return null; _twTone(n === q.n ? [523, 659] : [233, 208], { gap: .08 }); gardenRoomDo('reach', 800, true); return T.mine + n + _tw36(T.t);
    },
    done(T) { const P = this.picks(T); if (P.length < 5 && T.t < this.secs) return null; if (T.end == null) T.end = P.length === 5 ? P[4].t : this.secs; const Q = this.asks(T), ok = P.filter((p, i) => p.n === Q[i].n).length, t0 = T.t; T.t = T.end; const boils = _twPot(T).boils; T.t = t0; return Math.max(0, ok * 16 + Math.max(0, 20 - 7 * boils)); },
    bot(T) { let v = ''; if (T.part === 'b') for (let t = 4.6; t < T.t; t += 4.6) v += _tw36(t); else this.asks(T).forEach((q, r) => { const t = 6 + r * 7; if (t < T.t) v += (T.rnd('right' + r) < .85 ? q.n : (q.n + 1) % 4) + _tw36(t); }); return v; },
  },
  play: {
    name: 'Four hands', a: 'You have the lower half.', b: 'You have the upper half.', secs: 34, lead: 3, steady: 1,
    begin(T) {
      const STEP = .43, i0 = Math.ceil((T.t0 + 3.2) / STEP / 3) * 3, mk = (b) => { const L = []; for (let k = 0; k < 66; k++) { const beat = k % 3; if (b ? beat === 0 && T.rnd('u' + k) < .35 || beat && T.rnd('u' + k) < .45 : beat ? T.rnd('l' + k) < .62 : T.rnd('l' + k) < .1) continue; const N = _ctuTune(T.R, (i0 + k) % 24), m = b ? N[N.length - 1][0] : N[0][0] + (beat ? 0 : 12); L.push({ t: (i0 + k) * STEP - T.t0, m }); } const ord = [...new Set(L.map(q => q.m))].sort((p, q) => p - q); for (const q of L) q.lane = Math.min(3, Math.floor(ord.indexOf(q.m) / Math.max(1, ord.length) * 4)); return L.slice(0, 60); };
      T.N = { a: mk(false), b: mk(true) }; this.secs = 66 * STEP + 5;
    },
    view(T) { return `<div class="tw-keys">${[0, 1, 2, 3].map(l => `<span class="tw-lane">${T.N[T.part].map((q, i) => q.lane === l ? `<i data-i="${i}"></i>` : '').join('')}</span>`).join('')}</div>` + _twRow([0, 1, 2, 3].map(l => _twB(l + 1, '', { cls: 'is-key' }))) + _twP('Press the key as the note reaches it. What you miss stays silent, for both of you.', 'is-soft'); },
    tick(T, el) { const N = T.N[T.part]; for (const q of el.querySelectorAll('.tw-lane i')) { const n = N[+q.dataset.i], d = n.t - T.t, on = d > -.35 && d < 2.2; q.style.transform = on ? `translateY(${(-d * 62).toFixed(1)}px)` : 'translateY(-999px)'; q.classList.toggle('is-hit', T.mine[+q.dataset.i] === '1'); } const o = T.N[T.part === 'a' ? 'b' : 'a'], L = T.theirs; for (let i = T.far || 0; i < L.length; i++) if (L[i] === '1' && Math.abs(o[i].t - T.t) < .9) _twTone([440 * Math.pow(2, (o[i].m - 69) / 12)], { type: 'triangle', len: .5, vol: .05 }); T.far = L.length; },
    key(T, k) { const l = Number(k) - 1; if (!(l >= 0 && l < 4)) return null; const N = T.N[T.part]; let b = -1, bd = .26; N.forEach((q, i) => { const d = Math.abs(q.t - T.t); if (q.lane === l && T.mine[i] !== '1' && d < bd) { bd = d; b = i; } }); if (b < 0) { _twTone([110 + l * 8], { type: 'square', len: .05, vol: .018 }); return null; } _twTone([440 * Math.pow(2, (N[b].m - 69) / 12)], { type: 'triangle', len: .55, vol: .07 }); return T.mine.padEnd(b, '0').slice(0, b) + '1' + T.mine.slice(b + 1); },
    done(T) { if (T.t < this.secs) return null; const n = (v, N) => N.filter((q, i) => v[i] === '1').length; return Math.round((n(T.a, T.N.a) + n(T.b, T.N.b)) / Math.max(1, T.N.a.length + T.N.b.length) * 100); },
    bot(T) { return T.N[T.part === 'a' ? 'b' : 'a'].map((q, i) => q.t < T.t ? (T.rnd('key' + i) < .9 ? '1' : '0') : '').join(''); },
  },
  read: {
    name: 'Without a word', a: 'In turns: one reads, and may only pull faces. The other finds the page.', b: 'In turns: one reads, and may only pull faces. The other finds the page.', rounds: 4,
    at(T) { let r = 0; while (r < this.rounds && _twBook(T, r).p >= 0) r++; return r; },
    view(T) {
      const r = this.at(T); let h = ''; if (r) { const w = _twPages(T, r - 1), q = _twBook(T, r - 1); h += _twP(q.p === w.n ? 'Yes. That was the page.' : 'No, it was ' + TWO_PAGES[w.L[w.n]][2], 'is-soft'); } if (r >= this.rounds) return h;
      const g = _twPages(T, r), q = _twBook(T, r), rd = _twReader(r) === T.part, seen = q.f.map(i => TWO_FACES[i][1].toLowerCase()).join(', then ');
      h += _twP(rd ? `${r + 1} of ${this.rounds}. You read the marked line. Show ${T.who} how it is: two faces.` : `${r + 1} of ${this.rounds}. ${T.who} reads one of these. ${seen ? 'They ' + seen + '.' : 'Watch their face.'}`);
      if (rd) return h + `<ol class="tw-pages">${g.L.map((n, i) => `<li class="${i === g.n ? 'is-it' : ''}">${esc(TWO_PAGES[n][2])}</li>`).join('')}</ol>` + (q.f.length < 2 ? _twRow(TWO_FACES.map((f, i) => _twB(i + 1, f[1], { off: q.f.includes(i) }))) : _twP(`${T.who} is thinking.`, 'is-soft'));
      return h + `<div class="tw-pages">${g.L.map((n, i) => _twB(i + 1, TWO_PAGES[n][2], { off: !q.f.length, cls: 'is-page' })).join('')}</div>`;
    },
    key(T, k) { const n = Number(k) - 1, r = this.at(T); if (r >= this.rounds || !(n >= 0)) return null; const q = _twBook(T, r), add = (s) => (T.mine ? T.mine + '.' : '') + s; if (_twReader(r) === T.part) { if (n > 3 || q.f.length >= 2 || q.f.includes(n)) return null; try { gardenRoomEmote(TWO_FACES[n][0]); } catch (e) { /* only seen */ } return add(r + 'f' + n); } if (n > 2 || !q.f.length) return null; _twTone(n === _twPages(T, r).n ? [523, 659] : [233, 208], { gap: .08 }); return add(r + 'p' + n); },
    done(T) { if (this.at(T) < this.rounds) return null; let n = 0; for (let r = 0; r < this.rounds; r++) if (_twBook(T, r).p === _twPages(T, r).n) n++; return Math.round(n / this.rounds * 100); },
    bot(T) { const me = T.part === 'a' ? 'b' : 'a', out = []; for (let r = 0; r < this.rounds; r++) { const g = _twPages(T, r), L = TWO_PAGES[g.L[g.n]]; if (_twReader(r) === me) { if (r && _twBook(Object.assign({}, T, { [me]: T.botV || '' }), r - 1).p < 0) break; out.push(r + 'f' + L[0], r + 'f' + L[1]); } else { const q = _twBook(T, r); if (q.f.length < 2) break; out.push(r + 'p' + (T.rnd('guess' + r) < .8 ? g.L.findIndex(n => q.f.includes(TWO_PAGES[n][0]) && q.f.includes(TWO_PAGES[n][1])) : g.n)); if (/-/.test(out[out.length - 1])) out[out.length - 1] = r + 'p0'; } } return (T.botV = out.join('.')); },
  },
  look: {
    name: 'The same thing', a: 'You both look out. Choose what you think the other one will choose.', b: 'You both look out. Choose what you think the other one will choose.', rounds: 5,
    at: (T) => Math.min(T.a.length, T.b.length), things: (T, r) => _twPickN(T, 'seen' + r, 4, TWO_SEEN.length).map(i => TWO_SEEN[i]),
    view(T) {
      const r = this.at(T); let h = ''; if (r) { const L = this.things(T, r - 1), m = L[+T.mine[r - 1]], o = L[+T.theirs[r - 1]]; h += _twP(m === o ? `You both saw ${m}.` : `You saw ${m}. ${T.who} saw ${o}.`, 'is-soft'); } if (r >= this.rounds) return h;
      const on = T.mine.length > r; return h + _twP(on ? `${r + 1} of ${this.rounds}. ${T.who} is still looking.` : `${r + 1} of ${this.rounds}. Out there are four things. One of them is the one.`) + _twRow(this.things(T, r).map((w, i) => _twB(i + 1, w, { off: on, cls: on && +T.mine[r] === i ? 'is-on' : '' })));
    },
    key(T, k) { const n = Number(k) - 1, r = this.at(T); if (!(n >= 0 && n < 4) || T.mine.length > r || r >= this.rounds) return null; _twTone([587], { len: .1 }); return T.mine + n; },
    done(T) { if (this.at(T) < this.rounds) return null; let n = 0; for (let r = 0; r < this.rounds; r++) if (T.a[r] === T.b[r]) n++; return n * 20; },
    bot(T) { let v = ''; for (let r = 0; r < T.mine.length; r++) v += T.rnd('same' + r) < .45 ? T.mine[r] : Math.floor(T.rnd('see' + r) * 4); return v; },
  },
  warm: {
    name: 'Keep it in', a: 'You lay the wood on.', b: 'You have the bellows.', secs: 33,
    flame(T, t) { let w = .55 * Math.exp(-t / 9), a = .5 * Math.exp(-t / 2.6); for (const q of _twTimes(T.a)) if (q <= t) w += .42 * Math.exp(-(t - q) / 9); for (const q of _twTimes(T.b)) if (q <= t) a += .3 * Math.exp(-(t - q) / 2.6); return Math.min(1, Math.min(1.4, w) * (.28 + .62 * Math.min(1.4, a))); },
    view(T) { return '<div class="tw-gauge is-fire"><b></b><i></i></div>' + _twP('Keep the flame between the lines, together: wood without air only smokes, and air without wood is a wind.') + _twRow([_twB(' ', T.part === 'a' ? 'A log on' : 'Blow', { main: 1 })]); },
    tick(T, el) { const g = el.querySelector('.tw-gauge'), f = this.flame(T, Math.max(0, T.t)); if (g) { g.style.setProperty('--v', f.toFixed(3)); g.classList.toggle('is-ready', f > .4 && f < .75); } },
    key(T, k) { if (k !== ' ' || T.mine.length > 76 || T.hit && T.t - T.hit < (T.part === 'a' ? .6 : .3)) return null; T.hit = T.t; _twTone(T.part === 'a' ? [130, 98] : [70], { type: T.part === 'a' ? 'triangle' : 'sawtooth', len: .18, gap: .06, vol: .035 }); return T.mine + _tw36(T.t); },
    done(T) { if (T.t < this.secs) return null; let n = 0, m = 0; for (let t = 3; t < this.secs; t += .5) { const f = this.flame(T, t); m++; if (f > .4 && f < .75) n++; } return Math.round(n / m * 100); },
    bot(T) { let v = ''; const step = T.part === 'a' ? 1.5 : 4.6; for (let t = 1; t < T.t; t += step) v += _tw36(t); return v.slice(0, 78); },
  },
  wash: _twBeatPlay('Jug and hands', 'You scrub.', 'You pour.', ['Scrub', 'Pour'], [[392], [659, 784]]),
  work: _twBeatPlay('In turns', 'You strike.', 'You hold it, and turn it between the blows.', ['Strike', 'Turn it'], [[196, 392], [294]]),
  sit: {
    name: 'How well do you know me', a: 'In turns one of you answers, and the other one says what they will answer.', b: 'In turns one of you answers, and the other one says what they will answer.', rounds: 6,
    at: (T) => Math.min(T.a.length, T.b.length), ask: (T, r) => TWO_ASKS[_twPickN(T, 'ask', 6, TWO_ASKS.length)[r]],
    view(T) {
      const r = this.at(T), own = (n) => (n % 2 ? 'b' : 'a') === T.part; let h = ''; if (r) { const q = this.ask(T, r - 1), a = q[1 + +T.mine[r - 1]], o = q[1 + +T.theirs[r - 1]]; h += _twP(a === o ? (own(r - 1) ? `${T.who} knew: ${a}.` : `You knew: ${a}.`) : own(r - 1) ? `${T.who} thought: ${o}. No: ${a}.` : `You thought: ${a}. No: ${o}.`, 'is-soft'); } if (r >= this.rounds) return h;
      const q = this.ask(T, r), on = T.mine.length > r; return h + _twP(`${r + 1} of ${this.rounds}. ` + (own(r) ? q[0] : `What will ${T.who} say? ${q[0]}`)) + _twRow(q.slice(1).map((w, i) => _twB(i + 1, w, { off: on, cls: on && +T.mine[r] === i ? 'is-on' : '' }))) + (on ? _twP(`${T.who} is thinking.`, 'is-soft') : '');
    },
    key(T, k) { const n = Number(k) - 1, r = this.at(T); if (!(n >= 0 && n < 3) || T.mine.length > r || r >= this.rounds) return null; _twTone([494], { len: .1 }); return T.mine + n; },
    done(T) { if (this.at(T) < this.rounds) return null; let n = 0; for (let r = 0; r < this.rounds; r++) if (T.a[r] === T.b[r]) n++; return Math.round(n / this.rounds * 100); },
  },
  lie: {
    name: 'A story', a: 'You lie there. In turns you each say how it goes on.', b: 'You sit on the edge. In turns you each say how it goes on.', quiet: 1,
    tale(T) { const L = []; for (let i = 0; i < TWO_TALE.length; i++) { const v = (i % 2 ? T.a : T.b)[i >> 1]; if (v == null) break; L.push(TWO_TALE[i][+v] || TWO_TALE[i][0]); } return L; },
    view(T) { const L = this.tale(T), i = L.length, mine = (i % 2 ? 'a' : 'b') === T.part; return `<div class="tw-tale">${L.map(q => `<p>${esc(q)}</p>`).join('')}</div>` + (i >= TWO_TALE.length ? '' : mine ? `<div class="tw-pages">${TWO_TALE[i].map((q, n) => _twB(n + 1, q, { cls: 'is-page' })).join('')}</div>` : _twP(`${T.who} thinks about how it goes on.`, 'is-soft')); },
    key(T, k) { const n = Number(k) - 1, i = this.tale(T).length; if (!(n >= 0 && n < 3) || i >= TWO_TALE.length || (i % 2 ? 'a' : 'b') !== T.part) return null; _twTone([440, 554], { gap: .1, vol: .03 }); return T.mine + n; },
    done(T) { return this.tale(T).length >= TWO_TALE.length ? 100 : null; },
  },
};
/** What it was, in words: by how well it went. */
const TWO_END = { cook: ['It is food. Nobody will ask further.', 'A good pot. It wants nothing but bread.', 'That is the best thing that ever came out of this kitchen, and there were two cooks.'], play: ['It was music in places.', 'They will hum it on the stairs tomorrow.', 'Four hands, one tune. Downstairs somebody puts a cup down, and claps.'], read: ['You could try it with words.', 'You know each other’s faces rather well.', 'Every page, and not one word.'], look: ['You live in two different streets.', 'You see much the same street.', 'One pair of eyes, and two people behind them.'], warm: ['It smokes, and it is warm on one side.', 'A good fire. It will last till supper.', 'It burns as if it had been painted.'], wash: ['A good half of it is on the floor.', 'Clean, and nearly dry.', 'Clean to the elbow, and not a drop beside.'], work: ['It holds. Do not lean on it.', 'Good work. Somebody will use it.', 'You could both be taken on tomorrow.'], sit: ['You have met somewhere before, surely.', 'You know each other, with a few doors still shut.', 'Nobody in this town knows anybody better.'], lie: ['', '', 'So that is how it went. Nobody else knows it.'] };

/* ---------- finding each other ---------- */
const _twFirst = (S, id) => S && S.P && (S.P.uses || []).find(u => u.id === id) || null, _twAll = (S) => { const C3 = window.Vale3D && Vale3D.rooms3; return S && S.P && C3 && C3.twos ? C3.twos(S.P) : []; };
const _twFolk = { cook: /^stir$/, warm: /^warm$/, look: /^look$/, work: /^hammer$/ };
/** Who is at the first place: { Q } a friend, { f } one of the house who is doing just that, or null. */
function _twAtFirst(S, u) { if (!u) return null; for (const Q of _grm.m.values()) if (!Q.off && Q.use === u.id) return { Q }; const re = _twFolk[u.k], f = re && u.stand && (S.folk || []).find(o => o.stand === u.stand && o.act !== 'sleep' && re.test(o.pose)); return f ? { f } : null; }
const _twName = (W) => { if (W.f) return cityFirst(cityResident(W.f.id)); const A = typeof _gll !== 'undefined' && _gll.actors && _gll.actors.get(W.Q.w); return A && A.n ? String(A.n).split(/\s+/)[0].slice(0, 18) : 'Your friend'; };
/** Two in chairs near each other: the lower number is the first of them, and the game is the room's. */
function _twSat(S) { const u = _ctuOf(S, S.use), M = _grm.me, me = _ctuSlot(); if (!u || !/^(sit|drink)$/.test(u.k)) return null; let b = null; for (const Q of _grm.m.values()) { const q = !Q.off && _ctuOf(S, Q.use); if (q && /^(sit|drink)$/.test(q.k) && Math.hypot(q.x - u.x, (q.y - u.y) * 1.3) < 330 && (!b || Q.w < b.w)) b = Q; } void M; return b ? { of: 'sit', k: 'sit', part: me < b.w ? 'a' : 'b', W: { Q: b } } : null; }
/** With whom you share a thing just now: { of, k, part, W } or null. */
function _twPair(S) { if (!S || !S.use) return null; const sat = _twSat(S); if (sat) return sat; const g = /^g([12])-/.exec(S.use); if (g) { const u = _ctuOf(S, S.use), o = (g[1] === '1' ? 'g2-' : 'g1-') + S.use.slice(3); if (u) for (const Q of _grm.m.values()) if (!Q.off && Q.use === o) return { of: 'g1-' + S.use.slice(3), k: u.k.replace(/2$/, ''), part: g[1] === '1' ? 'a' : 'b', W: { Q } }; return null; } const two = _twAll(S).find(q => q.id === S.use), u = _twFirst(S, two ? two.of : S.use); if (!u || !TWO_PLAY[u.k]) return null; if (two) { const W = _twAtFirst(S, u); return W ? { of: u.id, k: u.k, part: 'b', W } : null; } const t2 = _twAll(S).find(q => q.of === u.id); if (!t2) return null; for (const Q of _grm.m.values()) if (!Q.off && Q.use === t2.id) return { of: u.id, k: u.k, part: 'a', W: { Q } }; return null; }

/* ---------- one of these being played ---------- */
function _twRead(R, S) {
  const p = _twPair(S); if (!p) { if (_tw.T) { const T = _tw.T; _tw.T = null; if (S && S.use && T.live && !T.over && T.was === 'two') _grmSay(T.who + ' has left it to you.', 3500); } return null; }
  const K = _twKey(R, p.of), r = coGet(K), live = !!r && r.n > 0, name = _twName(p.W), id = K + p.part + (r ? r.n : 0); let T = _tw.T;
  if (!T || T.id !== id) { T = _tw.T = { id, K, R, S, of: p.of, k: p.k, part: p.part, live, was: p.W.Q ? 'two' : 'bot', a: '', b: '', mine: '', theirs: '', t: 0, over: false, score: 0 }; if (live) { const s = _twNow(), e = Math.floor(s / 1e8) * 1e8; T.t0 = e + r.n; if (T.t0 - s > 5e7) T.t0 -= 1e8; T.rnd = (k) => coRand(K + '|' + r.n + '|' + k); const G = TWO_PLAY[T.k]; if (G.begin) G.begin(T); } _tw.sig = ''; }
  T.who = name; T.W = p.W; T.bot = !!p.W.f; if (!T.live) return T; T.t = Math.max(0, _twNow() - T.t0); const me = coGet(K + '.' + T.part), you = coGet(K + '.' + (T.part === 'a' ? 'b' : 'a')), of = (q) => q && q.n === r.n ? String(q.v || '') : ''; T.mine = of(me); T[T.part] = T.mine; T.theirs = T.bot && TWO_PLAY[T.k].bot ? TWO_PLAY[T.k].bot(T) : of(you); T[T.part === 'a' ? 'b' : 'a'] = T.theirs; return T;
}
/** Either of you begins it: it starts for both at the same second of the clock. */
function _twBegin(T) { if (T.live && !T.over) return; const was = coGet(T.K), n = Math.floor(_twNow()) % 1e8 || 1; if (was && was.n === n) return; coSet(T.K, n, { ttl: 240 }); _twTone([392, 523], { gap: .1 }); }
/** A press on the card itself. */
function _twTap(k) { if (k === 'up') { if (_grm.S && _grm.S.use) _ctuEnd(_grm.R, _grm.S); } else _twPress(k); }
/* Enter comes as the signal 'e' (94-garden-0use.js): with somebody it is the move itself, as Space is; you leave with Esc, by walking on, or on the card */
function _twPress(k) {
  if (k === 'e' || k === 'Enter') k = ' ';
  const S = _grm.S, T = S && _twRead(_grm.R, S); if (!T) return false; const G = TWO_PLAY[T.k]; if (!T.live || T.over) { if (k === ' ') { _twBegin(T); return true; } return /^[1-9]$/.test(k); } if (k !== ' ' && !/^[1-9]$/.test(k)) return false;
  if (G.lead && T.t < G.lead) return true; const v = G.key(T, k); if (v != null && v !== T.mine && v.length <= 80) { coSet(T.K + '.' + T.part, coGet(T.K).n, { v, ttl: 240 }); _tw.sig = ''; } return true;
}
/** The end of one: the same words and the same reward for both. */
function _twEnd(T, score) {
  T.over = true; T.score = score; _tw.sig = ''; const L = TWO_END[T.k] || ['', '', ''], i = score >= 85 ? 2 : score >= 50 ? 1 : 0; T.word = L[i]; T.won = TWO_PLAY[T.k].win ? TWO_PLAY[T.k].win(T) : 0; _twTone(i === 2 ? [523, 659, 784, 1047] : i ? [523, 659, 784] : [392, 440], { gap: .11, len: .3 }); if (_tw.paid === T.id) return; _tw.paid = T.id;
  // (coins and things of its own, each page for its own player: 94-garden-win-0rules.js)
  if (typeof gardenWin === 'function') try { gardenWin({ game: 'room-' + T.k, round: T.bot ? undefined : T.K + '.' + (coGet(T.K) || { n: 0 }).n, good: score / 100, won: T.won > 0 || undefined, with: T.bot ? undefined : [T.W.Q.w] }); } catch (e) { console.error('[two]', e); }
}
/** You stand at it: then a friend's other half comes before the bench, the cupboard or the neighbour that is a step nearer. */
const _twNearMe = (t) => { const M = _grm.me; return !!M && Math.hypot(M.x - t.x, M.y - t.y) < 64; };
function _twHud(R, S) {
  const box = typeof _gw !== 'undefined' && _gw.on && _gw.box || null, T = box && !_wd.talk && _twRead(R, S); let el = _tw.el; if (!T) { if (el) { el.remove(); _tw.el = null; _tw.sig = ''; } return; } const G = TWO_PLAY[T.k];
  if (!el || !el.isConnected) { if (el) el.remove(); el = _tw.el = document.createElement('div'); el.className = 'tw'; el.setAttribute('role', 'group'); el.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-k]'); if (!b) return; ev.preventDefault(); ev.stopPropagation(); if (!b.disabled) _twTap(b.dataset.k); }); el.addEventListener('click', (ev) => { ev.stopPropagation(); const b = ev.target.closest('[data-k]'); if (b && !ev.detail && !b.disabled) _twTap(b.dataset.k); }); box.appendChild(el); _tw.sig = ''; }
  if (T.live && !T.seen) { T.seen = true; if (G.done(T) != null) T.live = false; }   // (one that was over before you came)
  if (T.live && !T.over) { const q = G.done(T); if (q != null) { if (T.doneAt == null) T.doneAt = performance.now(); if (performance.now() - T.doneAt > 900) _twEnd(T, G.done(T)); } }   // (a moment, so that the other one's last move has come)
  const wait = T.live && !T.over && G.lead && T.t < G.lead ? Math.ceil(G.lead - T.t) : 0, sig = [T.id, T.who, T.over, T.score, wait, G.steady || G.press || T.k === 'warm' ? '' : T.a + '/' + T.b].join('|');
  if (sig !== _tw.sig) {
    const had = document.activeElement && el.contains(document.activeElement); _tw.sig = sig; el.setAttribute('aria-label', G.name); const head = `<div class="tw-head"><b>${esc(G.name)}</b><span>with ${esc(T.who)}</span></div>`, up = _twB('up', 'Leave it', { cap: G.cap ? '' : 'Esc', cls: 'is-up' }); let h;
    if (!T.live) h = _twP(G[T.part]) + _twRow([_twB(' ', 'Begin', { main: 1, cap: G.cap }), up]); else if (T.over) h = (T.k === 'lie' ? G.view(T) : '') + (T.word ? _twP(T.word) : '') + (G.win ? _twP(T.won > 0 ? 'You won.' : T.won < 0 ? T.who + ' won.' : 'Nobody won, and nobody lost.', 'is-score') : G.quiet ? '' : _twP(`${T.score} of 100, the two of you.`, 'is-score')) + _twRow([_twB(' ', 'Once more', { main: 1, cap: G.cap }), up]); else h = (wait ? `<div class="tw-count">${wait}</div>` : '') + G.view(T); el.innerHTML = head + h; if (had) { const b = el.querySelector('.is-main'); if (b) b.focus({ preventScroll: true }); }
  }
  if (T.live && !T.over && G.tick) G.tick(T, el);
}

/* ---------- into the rooms ---------- */
Object.assign(_CTU, {
  cook2: { does: 'Take the shelf and help', up: 'Leave it' }, warm2: { does: 'Take the bellows', up: 'Hang them up' }, play2: { does: 'Take the upper half', up: 'Stop playing' }, read2: { does: 'Be read to', up: 'Enough for today' }, look2: { does: 'Look out together', up: 'Turn back' }, wash2: { does: 'Pour for them', up: 'Put the jug down' }, work2: { does: 'Hold it for them', up: 'Let go' }, lie2: { does: 'Sit on the edge of the bed', up: 'Get up' },
});
/* eslint-disable no-func-assign */
Promise.resolve().then(function cityTwos() {
  if (typeof CITY_PLAY === 'undefined') return; const P0 = CITY_PLAY, spots0 = P0.spots, key0 = P0.key, frame0 = P0.frame, begin0 = P0.begin;
  P0.begin = function (R, S) { begin0.call(this, R, S); const leave0 = S.leave; S.leave = () => { if (leave0) leave0(); _tw.T = null; if (_tw.el) { _tw.el.remove(); _tw.el = null; _tw.sig = ''; } }; };
  P0.spots = function (R, S) { const out = spots0.call(this, R, S); if (S.use || !S.P) return out; for (const t of _twAll(S)) { if (!_ctuFree(R, S, t)) continue; const W = _twAtFirst(S, _twFirst(S, t.of)); if (W) out.push({ id: 'use:' + t.id, x: t.x, y: Math.max(t.y, 500), w: 56, h: 100, lead: _twNearMe(t) ? 200 : 14, tip: _CTU[t.k].does + ', with ' + _twName(W), art: '' }); } return out; };
  P0.key = function (R, S, k) { if (S.use && _twPress(k)) return true; return key0 ? key0.call(this, R, S, k) : false; };
  P0.frame = function (R, S, dt) { frame0.call(this, R, S, dt); try { _twHud(R, S); } catch (e) { if (!_tw.bad) { _tw.bad = 1; console.error('[two]', e); } } };
});
