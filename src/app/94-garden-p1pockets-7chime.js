/* ============================================================
   PHASE 1: WIND CHIMES FROM FOUND THINGS (FUN-ROADMAP theme F: "thread on what you find; it tells you which way the wind is").

   The hoop: any decoration of the kind `chime` that you thread (chime-hoop: an oak post, an iron arm, a wooden hoop). E "Thread something
   on": three to six things from your pockets that ring: shells, sea glass, driftwood, slate and pebbles, polished stones, and curios and
   finds of metal or glass (the little bell, the horseshoe, the key tag, the spoon, a farthing, a tin can off your line). Each has ONE note
   (p1NoteOf): sea glass rings high and thin, a whelk hums low, metal is deep and long, wood is a soft tock, stone a clack. Threaded things
   leave your pockets (a curio stays yours, kept on show) and come back when you take them off.
   One key, the real wind: every note is in one key (D major pentatonic over three octaves), so chimes near each other make one tune. They
   ring when the vale's REAL wind blows (the weather's wind: calm, a sway and no sound; a breeze, a note every few seconds; windy, livelier;
   a gale, all of them). Which chime rings when is worked out from the clock in steps of 0.75 s and the chime's own cell, so two screens
   ring the same notes at the same moment; on a visit, the host's wind (p1.wn). The old wind chimes and tin can chimes ring too.
   Who comes to listen: a high glass note brings a wren to the arm by day, a low hum a toad to its foot at dusk, metal a bat round it at
   night, wood a moth on summer evenings (the chime's own sprites). The first time each comes: a card and 3 XP.
   Sound: the garden's own sound (Effects volume, never the music), only chimes within ten cells, quieter further off, at most four notes a
   second, nothing while the page is hidden or sounds are off. Friends hear yours (p1.ch: the notes; p1.wn), and live, may thread one of
   their finds on your hoop as a gift (intent p1 / thread).
   SAVES: g.wd 'p1.ch.<uid>' [items] (what hangs on each hoop), 'p1.chc.<creature>' (first came), ledger lines.
   ============================================================ */
const P1CH = Object.freeze({ max: 6, reach: 1.6, ear: 10, step: 750, perStep: 3, firstXp: 5, creatureXp: 3 });
// D major pentatonic, D4 to B6: an index 0 to 14 (the note's name is index % 5)
const P1_SCALE = Object.freeze([293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98, 1760, 1975.53]);
const P1_NOTE_NAMES = Object.freeze(['D', 'E', 'F sharp', 'A', 'B']);
// things that ring, by kind: [lowest, highest] note and the sound (glass, shell, metal, wood, stone)
const P1_RING_CUR = Object.freeze({ bell: [11, 'metal'], horseshoe: [0, 'metal'], 'key-tag': [7, 'metal'], spoon: [5, 'metal'], farthing: [8, 'metal'], button: [6, 'metal'], 'tin-soldier': [3, 'metal'], marble: [12, 'glass'], stopper: [11, 'glass'], 'blue-bottle': [13, 'glass'] });
const P1_RING_FISH = Object.freeze({ 'tin-can': [4, 'metal'], 'old-key': [8, 'metal'], 'glass-float': [10, 'glass'] });
const _p1ch = { list: [], listAt: 0, step: -1, rang: new Map(), cr: new Map(), mod: false, played: 0 };

/** What a thing rings: { n (0 to 14), tb: 'glass' | 'shell' | 'metal' | 'wood' | 'stone' } or null when it does not ring. */
function p1NoteOf(item) {
  const s = String(item || ''), i = s.indexOf(':'), kind = s.slice(0, i), id = s.slice(i + 1), h = p1Hash('p1note|' + id);
  if (kind === 'sh') {
    const d = typeof gardenTideFindDef === 'function' ? gardenTideFindDef(id) : null; if (!d || d.storm || d.chest) return null;
    const shape = d.look && d.look.s;
    if (d.what === 'glass') return { n: 10 + h % 5, tb: 'glass' };
    if (d.what === 'wood') return { n: h % 4, tb: 'wood' };
    if (d.what === 'stone') return { n: 2 + h % 4, tb: 'stone' };
    if (shape === 'spire' || shape === 'auger' || shape === 'top') return { n: h % 4, tb: 'shell' };   // (a big whelk hums low)
    return { n: 5 + h % 5, tb: 'shell' };
  }
  if (kind === 'ts') return { n: h % 5, tb: 'stone' };
  if (kind === 'pb') return { n: 1 + h % 3, tb: 'stone' };
  if (kind === 'cur') { const r = P1_RING_CUR[id]; return r ? { n: r[0], tb: r[1] } : null; }
  if (kind === 'fish') { const m = /^([a-z0-9-]+)-[0-3]$/.exec(id), r = m && P1_RING_FISH[m[1]]; return r ? { n: r[0], tb: r[1] } : null; }
  return null;
}
/** A friend's wire: one character a thing, base 36, an index into every (note, sound) a find can make (append only), so a friend hears the
 *  very note and the very sound. A pair not in the table goes as the nearest note of the same sound. */
const P1_CHIME_CODES = Object.freeze([
  ...[10, 11, 12, 13, 14].map(n => ['glass', n]), ...[0, 1, 2, 3].map(n => ['wood', n]), ...[0, 1, 2, 3, 4, 5].map(n => ['stone', n]),
  ...[0, 1, 2, 3, 5, 6, 7, 8, 9].map(n => ['shell', n]), ...[0, 3, 4, 5, 6, 7, 8, 11].map(n => ['metal', n]),
]);
function _p1chCode(item) {
  const N = p1NoteOf(item); if (!N) return '';
  let best = -1, bd = 99; P1_CHIME_CODES.forEach(([tb, n], i) => { if (tb !== N.tb) return; const d = Math.abs(n - N.n); if (d < bd) { bd = d; best = i; } });
  return best >= 0 ? best.toString(36) : '';
}
function _p1chDecode(c) { const v = parseInt(c, 36), r = Number.isInteger(v) ? P1_CHIME_CODES[v] : null; return r ? { n: r[1], tb: r[0] } : null; }
// the old chimes ring fixed notes: brass tubes high and long, tin cans low and clanky
const P1_CHIME_FIXED = Object.freeze({ 'wind-chimes': Object.freeze([{ n: 10, tb: 'metal' }, { n: 11, tb: 'metal' }, { n: 12, tb: 'metal' }, { n: 13, tb: 'metal' }, { n: 14, tb: 'metal' }]), 'can-chimes': Object.freeze([{ n: 3, tb: 'metal' }, { n: 5, tb: 'metal' }, { n: 6, tb: 'metal' }]) });

/* ---------- which chimes, what hangs on them ---------- */
function _p1chItems(uid) { const v = p1Get('ch.' + uid, null); return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, P1CH.max) : []; }
/** Every chime round here: [{ t, hoop (a hoop you thread), notes [{ n, tb }], items (yours: the very things) }], worked out at most every 2 s. */
function _p1chList() {
  const now = performance.now(); if (now - _p1ch.listAt < 2000) return _p1ch.list;
  _p1ch.listAt = now;
  const visit = p1Visiting(), P1 = visit ? p1Theirs() : null, out = [];
  for (const t of p1KindThings('chime')) {
    const hoop = t.decor === 'chime-hoop';
    let notes = [], items = [];
    if (hoop) {
      if (visit) { const row = P1 && Array.isArray(P1.ch) ? P1.ch.find(r => r[0] === t.cx && r[1] === t.cy) : null; notes = row ? [...String(row[2])].map(_p1chDecode).filter(Boolean) : []; }
      else { items = _p1chItems(t.id); notes = items.map(p1NoteOf).filter(Boolean); }
    } else notes = (P1_CHIME_FIXED[t.decor] || []).slice();
    out.push({ t, hoop, notes, items });
  }
  _p1ch.list = out;
  return out;
}
/** The wind's band now: 0 calm, 1 a breeze, 2 windy, 3 a gale (on a visit, the host's). With no weather known, a breeze. */
function _p1chBand() {
  if (p1Visiting()) { const P1 = p1Theirs(); return P1 && Number.isInteger(P1.wn) ? P1.wn : 1; }
  let w = null; try { w = typeof _gdWeather === 'function' ? _gdWeather() : null; } catch (e) { w = null; }
  if (!w || !w.current) return 1;
  const k = p1WindKmh(); return k < 5 ? 0 : k < 20 ? 1 : k < 40 ? 2 : 3;
}
const _P1CH_WIND_WORDS = Object.freeze(['There is no wind at all today: it hangs still, and waits.', 'A light breeze today: it rings now and then.', 'It is windy today: it hardly stops ringing.', 'A gale! It rings and rings, all its notes at once.']);

/* ---------- drawing what hangs on a hoop ---------- */
function _p1chThingSvg(N, item) {
  let c = '#c8bca0', c2 = '#8a7a5a';
  try { const s = String(item || ''); if (s.startsWith('sh:')) { const d = gardenTideFindDef(s.slice(3)); if (d && d.look) { c = d.look.c || c; c2 = d.look.c2 || c2; } } else if (s.startsWith('ts:')) { const r = p1TumbleRow(s); if (r) { c = r.c; c2 = r.c3; } } } catch (e) { /* the plain colours */ }
  if (N.tb === 'glass') return `<path d="M-2 0l2 -3.6l2.2 .8l.4 3.6l-2.2 1.6z" fill="${item ? c : '#8ac4a0'}" opacity=".88"/><path d="M-1.2 -.4l1.6 -2.4" stroke="#ffffff" stroke-width=".6" opacity=".8"/>`;
  if (N.tb === 'metal') return N.n >= 9 ? '<path d="M-2.2 1.4q0 -4.6 2.2 -4.6q2.2 0 2.2 4.6z" fill="#d8a840"/><circle cy="2" r=".6" fill="#8a6020"/><path d="M-1.2 -1.6q.4 -1 1.2 -1" stroke="#fff4c0" stroke-width=".5" fill="none"/>' : N.n <= 1 ? '<path d="M-2.4 -2.6q0 4.4 2.4 4.4q2.4 0 2.4 -4.4" stroke="#6a6e72" stroke-width="1.3" fill="none"/>' : '<rect x="-1.6" y="-3" width="3.2" height="4.6" rx=".6" fill="#9aa2a6"/><rect x="-1.6" y="-3" width="1" height="4.6" fill="#d0d8dc" opacity=".7"/>';
  if (N.tb === 'wood') return `<rect x="-.9" y="-4.4" width="1.8" height="6" rx=".8" fill="${item ? c : '#c4b498'}" transform="rotate(14)"/><path d="M-.4 -3.6v4.4" stroke="#ffffff" stroke-width=".4" opacity=".4" transform="rotate(14)"/>`;
  if (N.tb === 'stone') return `<ellipse cy="-.6" rx="2.2" ry="1.7" fill="${item ? c : '#8a8478'}"/><ellipse cx="-.6" cy="-1.2" rx=".9" ry=".5" fill="#ffffff" opacity=".5"/>`;
  return N.n <= 4 ? `<path d="M0 2l-1.6 -4.2q1.6 -1.6 3.2 0z" fill="${item ? c : '#d8c8a8'}"/><path d="M-.8 -.6h1.6M-.5 .7h1" stroke="${item ? c2 : '#9a8462'}" stroke-width=".4"/>` : `<path d="M-2.4 .4q0 -3.6 2.4 -3.8q2.4 .2 2.4 3.8z" fill="${item ? c : '#e8dcc4'}"/><path d="M0 -3.4v3.8M-1.4 -2.8l.8 3.2M1.4 -2.8l-.8 3.2" stroke="${item ? c2 : '#b8a07a'}" stroke-width=".35"/>`;
}
/** The hoop's threaded things, each on its thread from a hook on the ring, swinging with the wind (the band's own swing). */
function _p1chHoopSvg(C, band, f) {
  const R = P1_CHIME_RING; let s = '';
  C.notes.forEach((N, i) => {
    const a = Math.PI * (.12 + (i + (C.notes.length < 4 ? 1 : 0)) * .152), hx = R.x + Math.cos(a) * R.rx, hy = R.y + Math.sin(a) * R.ry + 1.6, L = 6 + (p1Hash('p1chl|' + i + C.t.id) % 6);
    s += `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})"><g class="p1-sw${band}" style="animation-delay:${(-i * .37 - (p1Hash(C.t.id) % 9) * .11).toFixed(2)}s"><path d="M0 0V${L + 1}" stroke="#d8ccb0" stroke-width=".4" opacity=".9"/><g transform="translate(0 ${L + 4.2}) scale(1.45)">${_p1chThingSvg(N, C.items[i])}</g></g></g>`;
  });
  return `<g transform="scale(${.8 * f} .8)">${s}</g>`;
}
/* who comes to listen (the chime's own sprites) */
const P1CH_CREATURES = Object.freeze({
  wren: { name: 'A wren', when: tod => tod === 'day' || tod === 'dawn', note: N => N.tb === 'glass' || N.n >= 10, words: 'A wren came to the arm to listen to the high notes, its tail cocked, and sang one back.' },
  toad: { name: 'A toad', when: tod => tod === 'dusk', note: N => N.n <= 4 && N.tb !== 'metal', words: 'A toad came out at dusk and sat at the foot of the post, listening to the low hum with its eyes shut.' },
  bat: { name: 'A bat', when: tod => tod === 'night', note: N => N.tb === 'metal', words: 'A bat came to circle the chime in the dark, as if the metal notes were moths.' },
  moth: { name: 'A moth', when: (tod, season) => (tod === 'dusk' || tod === 'night') && season === 'summer', note: N => N.tb === 'wood', words: 'A moth came to flutter round the hoop on the summer evening, drawn by the soft wooden tocks.' },
});
function _p1chCreatureSvg(id) {
  if (id === 'wren') return '<g class="ad-peck"><ellipse cx="0" cy="-3" rx="3.4" ry="2.4" fill="#8a6a44"/><circle cx="2.6" cy="-4.6" r="1.7" fill="#9a7a50"/><path d="M4 -4.8l1.6 .3l-1.6 .5z" fill="#3a2a1a"/><circle cx="3" cy="-5" r=".4" fill="#1a1a1a"/><path d="M-3 -4l-1.6 -3.2l1.2 -.2l1.6 2.6z" fill="#6a4e30"/><path d="M-1 -2.6q1 1 2.4 0" stroke="#e8d8b8" stroke-width=".6" fill="none"/><path d="M0 -.8v1M1 -.8v1" stroke="#5a4a3a" stroke-width=".4"/></g>';
  if (id === 'toad') return '<ellipse cx="0" cy=".6" rx="4.4" ry="1.1" fill="#1e1a12" opacity=".3"/><g class="ad-bob"><ellipse cx="0" cy="-2.2" rx="4" ry="2.6" fill="#7a6a3e"/><circle cx="-1.8" cy="-4.2" r="1.2" fill="#8a7a4a"/><circle cx="1.8" cy="-4.2" r="1.2" fill="#8a7a4a"/><circle cx="-1.8" cy="-4.4" r=".5" fill="#2a2010"/><circle cx="1.8" cy="-4.4" r=".5" fill="#2a2010"/><path d="M-1.6 -2.4q1.6 .8 3.2 0" stroke="#4a3e22" stroke-width=".4" fill="none"/></g>';
  if (id === 'bat') return '<g class="ad-swoop"><path d="M0 -1q-2 -3 -6 -2q2 1 1.6 3q2 -1.6 4.4 -1q2.4 -.6 4.4 1q-.4 -2 1.6 -3q-4 -1 -6 2z" fill="#2a2430"/><circle cy="-1.4" r="1.1" fill="#3a3040"/></g>';
  return '<g class="ad-swoop"><path d="M0 0q-2.6 -2.4 -3 .4q1.6 1.2 3 -.4q2.6 -2.4 3 .4q-1.6 1.2 -3 -.4z" fill="#e8dcc0" opacity=".95"/><circle r=".6" fill="#8a7a5a"/></g>';
}
function _p1chShow() {
  const keep = new Set(), band = _p1chBand(), m = gardenHere(), now = performance.now();
  for (const C of _p1chList()) {
    if (!C.hoop || !C.notes.length) continue;
    const f = C.t.src === 'decor' && typeof _p1tbFlip === 'function' ? _p1tbFlip(C.t) : 1, key = 'ch:' + C.t.id; keep.add(key);
    p1Spr(key, { x: C.t.x, y: C.t.y, z: C.t.y + .012, lift: 4, svg: () => _p1chHoopSvg(C, band, f) }, band + '|' + f + '|' + (C.items.length ? C.items.join(',') : C.notes.map(N => N.n + N.tb).join(',')));
  }
  // who came to listen: while a note of theirs rang in the last twenty seconds, at their time of day (to a hoop: they perch on its own arm and post)
  for (const C of _p1chList()) {
    if (!C.hoop) continue;
    for (const [id, cr] of Object.entries(P1CH_CREATURES)) {
      const ck = 'chc:' + C.t.id + ':' + id, seen = _p1ch.cr.get(ck), rang = _p1ch.rang.get(C.t.id + ':' + id) || 0;
      const want = (seen && now < seen.until) || (now - rang < 20000 && cr.when(m.tod, m.season));
      if (!want) { _p1ch.cr.delete(ck); continue; }
      if (!seen) { _p1ch.cr.set(ck, { until: now + 40000 }); _p1chCame(id); }
      keep.add(ck);
      const f = C.t.src === 'decor' && typeof _p1tbFlip === 'function' ? _p1tbFlip(C.t) : 1, R = P1_CHIME_RING;
      const at = id === 'wren' ? { dx: 4 * .8 * f, lift: 4 + 90.6 * .8 } : id === 'toad' ? { dx: 6 * f * .8, lift: 1 } : { dx: R.x * .8 * f, lift: 4 + 70 * .8 };
      p1Spr(ck, { x: C.t.x + at.dx / GARDEN_WORLD.cellW, y: C.t.y + (id === 'toad' ? .08 : 0), z: C.t.y + .013, lift: at.lift, svg: _p1chCreatureSvg(id) }, id);
    }
  }
  p1SprKeep('ch', keep);
}
/** The first time each comes: a card and a little XP. */
function _p1chCame(id) {
  if (p1Visiting() || p1Get('chc.' + id, '')) return;
  p1Set('chc.' + id, _gdToday()); p1Once('ch.cr.' + id, { x: P1CH.creatureXp });
  setTimeout(() => p1Say(P1CH_CREATURES[id].words + ` (Came to listen: a new card for your Field Journal. +${P1CH.creatureXp} XP.)`, { icon: 'music', ms: 8000 }), 900);
}

/* ---------- the sound: one tune, worked out from the clock ---------- */
function _p1chBell(N, vol, at) {
  try {
    if (!(typeof _gmG === 'function' && _gmG().prefs.sounds) || document.hidden) return;
    const bus = typeof gardenSoundBus === 'function' ? gardenSoundBus() : null; if (!bus) return;
    const ac = bus.ac, f = P1_SCALE[Math.max(0, Math.min(14, N.n))], t0 = ac.currentTime + .02 + (at || 0);
    const D = { glass: [2.2, 'sine', [[2.0, .3], [3.01, .14]]], shell: [1.1, 'triangle', [[2.01, .12]]], metal: [3.2, 'sine', [[2.76, .4], [5.4, .18]]], wood: [.32, 'triangle', [[3.2, .2]]], stone: [.18, 'square', [[2.3, .2]]] }[N.tb] || [1, 'sine', []];
    const out = ac.createGain(); out.gain.value = 1; out.connect(bus.out);
    const one = (freq, peak, len, type) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + len); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + len + .05); };
    one(f, vol * (N.tb === 'stone' ? .45 : 1), D[0], D[1]);
    for (const [k, p] of D[2]) one(f * k, vol * p, D[0] * .6, 'sine');
  } catch (e) { /* no sound here */ }
}
/** Each 0.75 s step of the clock: which chimes in earshot ring, and what. The same on every screen for the same clock and cells. */
function _p1chFrame() {
  if (typeof _gw === 'undefined' || !_gw.on) return;
  const now = typeof _gdNow === 'function' ? _gdNow() : Date.now(), step = Math.floor(now / P1CH.step);   // clock-ok: the shared step of the tune
  if (step === _p1ch.step) return; _p1ch.step = step;
  const band = _p1chBand(); if (!band) return;
  const p = [0, .22, .45, .7][band], px = _gw.px, py = _gw.py;
  let n = 0;
  for (const C of _p1chList()) {
    if (!C.notes.length) continue;
    const d = Math.hypot(C.t.x - px, C.t.y - py); if (d > P1CH.ear) continue;
    const h = p1Hash('p1ring|' + step + '|' + C.t.cx + ',' + C.t.cy); if ((h % 1000) / 1000 >= p) continue;
    const N = C.notes[(h >>> 10) % C.notes.length];
    _p1chBell(N, .07 * Math.pow(1 - d / P1CH.ear, 1.5), ((h >>> 4) % 5) * .06);
    for (const [id, cr] of Object.entries(P1CH_CREATURES)) if (cr.note(N)) _p1ch.rang.set(C.t.id + ':' + id, performance.now());
    if (++n >= P1CH.perStep) break;
  }
}

/* ---------- threading ---------- */
function _p1chRings(item) { return !!p1NoteOf(item); }
function _p1chThread(t) {
  if (p1Visiting()) { _p1chVisit(t); return; }
  const band = _p1chBand();
  const say = () => { const it = _p1chItems(t.id), N = it.map(p1NoteOf).filter(Boolean), names = [...new Set(N.map(x => P1_NOTE_NAMES[x.n % 5]))]; return it.length ? `${it.length === 1 ? 'One thing' : it.length + ' things'} on it, ringing ${names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]}. ${_P1CH_WIND_WORDS[band]}` : `Nothing on it yet. ${_P1CH_WIND_WORDS[band]}`; };
  const ringers = () => p1PocketList(_p1chRings, 14);
  const open = (line) => {
    const it = _p1chItems(t.id), list = it.length < P1CH.max ? ringers() : [];
    const acts = it.length ? [{ label: 'Take one off', run: () => _p1chOff(t) }] : [];
    const T = p1Choose({ name: 'Your chime', art: _p1chArt(), line: line || (say() + (list.length && it.length < P1CH.max ? ' Thread something on?' : it.length >= P1CH.max ? ' It is full.' : ' (Shells, sea glass, driftwood, stones and things of metal ring.)')), verb: 'Thread', list, actions: acts, bye: 'Done',
      pick(c) { _p1chOn(t, c.item); open(`On it goes: ${p1ItemA(c.item)}. ${_p1chNoteWords(c.item)} ${_p1chItems(t.id).length < P1CH.max ? 'Another?' : 'Now it is full.'}`); } });
    void T;
  };
  open('');
}
function _p1chNoteWords(item) { const N = p1NoteOf(item); if (!N) return ''; return { glass: 'It rings high and thin.', shell: N.n <= 4 ? 'It hums, low.' : 'It rings like a little cup.', metal: 'It rings deep and long.', wood: 'It goes tock, softly.', stone: 'It clacks.' }[N.tb] + ` (${P1_NOTE_NAMES[N.n % 5]})`; }
function _p1chArt() { return '<g transform="translate(0 4) scale(.62)"><rect x="-14" y="-96" width="5" height="96" fill="#8a6a46"/><path d="M-10 -90H22" stroke="#3a3e40" stroke-width="2.2"/><path d="M20 -90V-84" stroke="#3a3e40" stroke-width="1.2"/><ellipse cx="20" cy="-66" rx="13" ry="4.2" fill="none" stroke="#8a6a46" stroke-width="2.6"/><path d="M12 -63V-52M20 -62V-48M28 -63V-54" stroke="#d8ccb0" stroke-width=".6"/><path d="M10 -52l2 -4l2.4 1l.4 4z" fill="#8ac4a0"/><path d="M18 -48q0 -4 2 -4q2 0 2 4z" fill="#e8dcc4"/><ellipse cx="28" cy="-53" rx="2.4" ry="1.8" fill="#8a8478"/></g>'; }
function _p1chOn(t, item) {
  const it = _p1chItems(t.id); if (it.length >= P1CH.max || !p1NoteOf(item) || p1Has(item) < 1) return;
  const keep = /^cur:/.test(item), next = it.concat([item]);
  p1Move(keep ? {} : { [item]: -1 }, 'Threaded on the chime', { wd: ['ch.' + t.id], before: () => { _gdG().wd['p1.ch.' + t.id] = next; } });
  _p1chChanged();
  const N = p1NoteOf(item); _p1chBell(N, .08, 0);
  if (next.length >= 3) { if (p1Once('ch.three', { x: P1CH.firstXp })) setTimeout(() => p1Say(`Your first chime with three things on it. +${P1CH.firstXp} XP. Now wait for the wind.`, { icon: 'music' }), 400); }
  if (_p1chTune() >= 5 && !p1Had('ch.tune')) { p1Once('ch.tune', {}); setTimeout(() => p1Say('All five notes on one chime: D, E, F sharp, A and B. It is in tune with the whole vale. (The ribbon In tune is yours.)', { icon: 'music', ms: 8000 }), 900); }
}
function _p1chOff(t) {
  const it = _p1chItems(t.id); if (!it.length) return;
  p1Choose({ name: 'Your chime', art: _p1chArt(), line: 'Take which one off?', verb: 'Take off', list: it.map(item => ({ item, n: 1, name: typeof gardenB2Name === 'function' ? gardenB2Name(item) : item })), bye: 'Leave them',
    pick(c, T) {
      const cur = _p1chItems(t.id), i = cur.indexOf(c.item); if (i < 0) return;
      const next = cur.slice(0, i).concat(cur.slice(i + 1)), keep = /^cur:/.test(c.item);
      p1Move(keep ? {} : { [c.item]: 1 }, 'Taken off the chime', { wd: ['ch.' + t.id], before: () => { const W = _gdG().wd; if (next.length) W['p1.ch.' + t.id] = next; else delete W['p1.ch.' + t.id]; } });
      _p1chChanged();
      T.p1row.remove(); T.say(`You take ${p1ItemA(c.item)} off. It is back in your pockets.`, []);
    } });
}
function _p1chChanged() {
  _p1ch.listAt = 0;
  try { if (typeof _gb2m !== 'undefined') _gb2m.rev++; if (typeof _gb2 !== 'undefined') { _gb2.wallet = null; _gb2.rev++; } } catch (e) { /* the pockets look again */ }
  p1Snap();
}
/** The most different note names on any one of your chimes (the ribbon In tune: all five). */
function _p1chTune() { let best = 0; for (const [k, v] of Object.entries(_gdG().wd)) if (k.startsWith('p1.ch.') && Array.isArray(v)) best = Math.max(best, new Set(v.map(p1NoteOf).filter(Boolean).map(N => N.n % 5)).size); return best; }
/* a friend's chime */
function _p1chVisit(t) {
  const who = typeof _gscFirst === 'function' ? _gscFirst(p1TheirFid()) : 'your friend', C = _p1chList().find(c => c.t.id === t.id), band = _p1chBand();
  const line = (C && C.notes.length ? `${who}’s chime, ${C.notes.length === 1 ? 'one thing' : C.notes.length + ' things'} on it. ` : `${who}’s chime, waiting for something to ring. `) + _P1CH_WIND_WORDS[band];
  const can = p1Live() && C && C.hoop && C.notes.length < P1CH.max, list = can ? p1PocketList(_p1chRings, 12) : [];
  if (!list.length) { try { wdTalk({ own: 1, name: `${who}’s chime`, art: _p1chArt(), lines: [line + (p1Live() || !C || !C.hoop ? '' : ' (Play together to thread one of your finds on.)')], actions: [], at: { x: t.x, y: t.y } }); } catch (e) { p1Say(line); } return; }
  p1Choose({ name: `${who}’s chime`, art: _p1chArt(), line: line + ' Thread one of yours on, as a present?', verb: 'Thread', list,
    pick(c, T) { const enc = c.item.replace(':', '_'); try { _gdvDo('p1', { item: 'thread', x: t.cx, y: t.cy, p: enc }, c.item); } catch (e) { _p1Err('thread send', e); } T.p1row.remove(); T.say(`You thread ${p1ItemA(c.item)} on ${who}’s chime. ${_p1chNoteWords(c.item)}`, []); } });
}
function _p1chHost(ev, put) {
  const t = p1KindThings('chime').find(q => q.cx === ev.x && q.cy === ev.y && q.decor === 'chime-hoop'); if (!t) return 'That chime is not here any more';
  const m = /^(sh|ts|pb|cur|fish)_([a-z0-9-]{1,40})$/.exec(String(ev.p || '')), item = m ? m[1] + ':' + m[2] : ''; if (!item || !p1NoteOf(item)) return 'That would not ring';
  const it = _p1chItems(t.id); if (it.length >= P1CH.max) return 'It is full';
  _gdG().wd['p1.ch.' + t.id] = it.concat([item]); _gdSaveQuiet(); _p1chChanged();
  setTimeout(() => { try { p1Say(`${typeof _gscFirst === 'function' ? _gscFirst(ev.f) : 'A friend'} threaded ${p1ItemA(item)} on your chime.`, { icon: 'music' }); } catch (e) { /* quiet */ } }, 0);
  return put([], { noUndo: true, item: 'thread' });
}

/* ---------- the Field Journal: who came to listen ---------- */
function _p1chShelf(left) {
  if (!Object.keys(P1CH_CREATURES).some(id => p1Get('chc.' + id, '')) && !p1Had('ch.three')) return;
  const h = left.appendChild(document.createElement('div')); h.className = 'gj-ptitle'; h.innerHTML = '<h3>Came to listen</h3><i class="gj-hand">to the chimes, when the wind blew</i>';
  const shelf = left.appendChild(document.createElement('div')); shelf.className = 'gj-grid gj-shelf p1-shelf';
  for (const [id, cr] of Object.entries(P1CH_CREATURES)) { const day = p1Get('chc.' + id, ''), c = shelf.appendChild(document.createElement('div')); c.className = 'gj-card' + (day ? ' is-caught' : ' is-unheard'); c.innerHTML = `<span class="gj-cart${day ? '' : ' gj-sil'} p1-odd-art"><svg viewBox="-8 -9 16 11" aria-hidden="true">${_p1chCreatureSvg(id).replace(/ class="ad-[a-z]+"/g, '')}</svg></span>` + (day ? `<b>${esc(cr.name)}</b><small>${esc(typeof _gjDay === 'function' ? _gjDay(day) : day)}</small>` : '<b class="gj-q">? ? ?</b><small class="gj-clue">“Listen for the right note.”</small>'); }
}

/* ---------- the feature ---------- */
p1Feature({
  id: 'chime',
  boot() { if (!_p1ch.mod && typeof wdMod === 'function') { _p1ch.mod = true; wdMod({ id: 'p1-chimes', fun: false, visit: true, frame() { try { _p1chFrame(); } catch (e) { _p1Err('chime frame', e); } } }); } },
  tick() { try { _p1chShow(); } catch (e) { _p1Err('chime show', e); } },
  painted() { _p1ch.listAt = 0; p1SprKeep('ch', new Set()); },
  end() { p1SprKeep('ch', new Set()); _p1ch.cr.clear(); _p1ch.rang.clear(); _p1ch.listAt = 0; },
  rows(px, py, out) {
    const E = p1NearestEdge(p1KindThings('chime'), px, py, P1CH.reach); if (!E) return; const t = E.t;   // (measured as Pick up is: its own use comes first)
    const visit = p1Visiting(), hoop = t.decor === 'chime-hoop';
    const words = !hoop ? 'Listen to the chimes' : visit ? (p1Live() ? 'Thread one of yours on' : 'Listen to their chime') : _p1chItems(t.id).length ? 'Thread something on' : 'Thread something on';
    out.push({ key: 'p1:ch:' + t.id, src: 'p1:ch:' + t.id, act: 'p1-chime', words, x: E.x, y: E.y, promptY: t.y - 2.6, pri: .55, run: () => { if (hoop) _p1chThread(t); else { try { wdTalk({ own: 1, name: 'The chimes', art: _p1chArt(), lines: [_P1CH_WIND_WORDS[_p1chBand()]], actions: [], at: { x: t.x, y: t.y } }); } catch (e) { /* only words */ } } return true; } });
  },
  wire(o) {   // what hangs on each hoop (as notes), and the wind, so friends hear the same tune
    if (p1Visiting()) return;
    const rows = [];
    for (const t of p1KindThings('chime')) { if (t.decor !== 'chime-hoop') continue; const code = _p1chItems(t.id).map(_p1chCode).join('').slice(0, 6); if (code) rows.push([t.cx, t.cy, code]); if (rows.length >= 8) break; }
    if (rows.length) o.ch = rows;
    o.wn = _p1chBand();
  },
  kept(out) { for (const [k, v] of Object.entries(_gdG().wd)) { if (!k.startsWith('p1.ch.') || !Array.isArray(v)) continue; for (const it of v) if (/^cur:/.test(it)) out[it] = (out[it] || 0) + 1; } },
  host: { thread: (ev, put) => _p1chHost(ev, put) },
  done: { thread() { _p1ch.listAt = 0; } },
  diary: { thread(e, n, who) { return `${who} threaded something on your chime`; } },
  facts(out) { out.p1Tune = _p1chTune(); },
  shelf(left) { _p1chShelf(left); },
});
