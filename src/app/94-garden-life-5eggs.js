/* ============================================================
   GARDEN LIFE, the surprises (2.23). User request, 30 Oct 2026: "easter eggs, so many unique things that literally there is something cool every time we look".
   GARDEN_LIFE_EGGS is one row per surprise: a trigger and an effect, no engine code. docs/dev/GARDEN.md section 17 has the recipe.

     id, name, rarity     as in the creature rows; rarity also sets how often it is picked among what could happen now
     when                 {seasons, tod, weather (as creatures), from: 'MM-DD', to: 'MM-DD' (may wrap the new year), dow: 0-6, dom: 1-31, birthday: true, all: [selectors] (all of these stand in this garden), spot: {x, y, r} (you walked there)}
     always               every visit while `when` holds (date events), rather than a draw
     effect               {kind, ...}: a name in GARDEN_LIFE_EFFECTS: visitor (a creature row), thing (something placed), streak (a falling star), fireworks, whirl (leaves round you), rainbow, balloon
     hint, blurb, icon    for the Nature book (icon: a name in GL_THINGS, when the effect has no picture of its own)
   A thing: {art: name in GL_THINGS, n, where: 'near' | 'water' | 'spot' | 'sky', moves: 'unseen', click: {mark, sound, keep (a keepsake id), read: [lines]}, life (seconds)}.

   Restraint keeps it special: at most one surprise a visit, on about half of visits, never the same one twice running (GL_TUNE.eggs, 94-garden-life-3engine.js). The pick favours what you have not seen lately (a note per device, localStorage).
   Nothing is saved but the id once you have found it, so an unknown id from a newer version is harmless, and friends' gardens never run these.
   ============================================================ */
/* ---------- things' pictures: a function each, feet at 0,0 ---------- */
const GL_THINGS = {
  gnome() { const A = GART; return A.P('#000000', A.ell(0, 0.5, 8, 2), 0.16) + A.P('#3a64a0', 'M-6 -1C-6.4 -8 -5 -12 0 -12C5 -12 6.4 -8 6 -1C2 0 -2 0 -6 -1z') + A.P('#6a4a2a', A.rect(-6, -5, 12, 1.5)) + A.P('#f2f0ea', 'M-5 -11C-5.6 -7 -3 -3.4 0 -2.6C3 -3.4 5.6 -7 5 -11C2 -9.6 -2 -9.6 -5 -11z') + A.P('#eab89a', A.ell(0, -13.4, 4.2, 3.2)) + A.P('#d88a6e', A.circ(0, -12.4, 1.3)) + A.P('#1c1512', A.circ(-1.8, -14, 0.6) + A.circ(1.8, -14, 0.6)) + A.P('#c8362a', 'M-5.4 -14.6C-4 -20 -1 -27 2.4 -28C3.4 -22 4.4 -18 5.4 -14.6C2 -16.2 -2 -16.2 -5.4 -14.6z') + A.P('#ffffff', 'M-1.4 -21Q0.8 -24 2.6 -25Q1 -22.4 -0.4 -19.4z', 0.22); },
  bottle() { const A = GART; return `<g class="gl-bob">${A.P('#6ea88c', 'M-9 -4C-9 -7 -6 -8 -2 -8L4 -8.4L6 -9.6L10 -9.6L10 -6L6 -6L4 -4C0 -2.6 -9 -1.4 -9 -4z', 0.72)}${A.P('#b08a5a', A.rect(9.4, -10, 2.4, 4.4))}${A.P('#f2ead0', A.rect(-5.4, -7, 7, 3.6))}${A.P('#ffffff', 'M-7 -6.6Q-3 -7.6 2 -7.4Q-3 -6.8 -6.6 -5.4z', 0.5)}</g><ellipse class="gl-ring-soft" cx="0" cy="-2" rx="13" ry="3.4" fill="none" stroke="#ffffff" stroke-width="0.8"/>`; },
  'glade-ring': function () { const A = GART; let s = A.P('#7fbf5a', A.ell(0, 0, 40, 15), 0.28); const shroom = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${A.P('#f2e8d4', A.rect(-1.6, -5, 3.2, 5))}${A.P(c, 'M-6 -4.4Q-6 -10.4 0 -10.4Q6 -10.4 6 -4.4z')}${A.P('#ffffff', A.circ(-2.4, -6.6, 1) + A.circ(2.2, -7.8, 0.9))}</g>`; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; s += shroom(Math.round(Math.cos(a) * 36), Math.round(Math.sin(a) * 12), i % 3 ? 0.8 : 1.05, i % 2 ? '#c8453a' : '#e88a3a'); } return s; },
  pumpkin() { const A = GART, c = '#e6822a'; return A.P('#000000', A.ell(0, 0.5, 12, 2.6), 0.16) + A.P(A.dk(c, 0.2), A.ell(-6, -7, 6, 7) + A.ell(6, -7, 6, 7)) + A.P(c, A.ell(-2.6, -7.4, 5.6, 7.4) + A.ell(2.6, -7.4, 5.6, 7.4)) + A.S('#5a7a30', 2, 'M0 -14Q0.6 -17 3 -18') + A.P('#3a2410', 'M-6.2 -9.6L-3 -9.6L-4.6 -6.8zM6.2 -9.6L3 -9.6L4.6 -6.8zM-6 -4.6Q0 -1.4 6 -4.6Q4 -4 3 -5L1.6 -3.6L0 -5L-1.6 -3.6L-3 -5Q-4 -4 -6 -4.6z') + `<g class="gl-glow-soft">${A.P('#ffd24a', 'M-5.6 -9.2L-3.4 -9.2L-4.6 -7.4zM5.6 -9.2L3.4 -9.2L4.6 -7.4zM-5 -4.4Q0 -2 5 -4.4Q3.4 -3.8 3 -4.4L1.6 -3.2L0 -4.4L-1.6 -3.2L-3 -4.4Q-3.4 -3.8 -5 -4.4z')}</g>`; },
  snowman() { const A = GART, w = '#f6f8fb'; return A.P('#5a6a80', A.ell(0, 0.5, 14, 3), 0.22) + A.P(w, A.circ(0, -9, 10)) + A.P('#d9e2ec', 'M3 -1C8 -3 10 -8 9 -13C8 -7 5 -3 -2 -0.6z') + A.P(w, A.circ(0, -24, 7.4)) + A.P('#d9e2ec', 'M3 -18C6 -20 7.6 -24 6.6 -27C5.8 -23 4 -20 0 -17.6z') + A.P('#26211f', A.circ(-2.4, -26, 0.9) + A.circ(2.4, -26, 0.9) + A.circ(0, -13, 0.9) + A.circ(0, -8, 0.9)) + A.P('#ef8a2a', 'M0 -24.6L7 -23.4L0 -22.6z') + A.P('#c8362a', A.rrect(-7, -19, 14, 2.8, 1.2)) + A.P('#c8362a', A.rect(3, -18, 3.2, 8)) + A.P('#26211f', A.rect(-5, -37, 10, 7) + A.rrect(-7.4, -31, 14.8, 1.8, 0.8)) + A.S('#6a4a2a', 1.2, 'M-9 -15L-16 -21M-14 -19L-17 -18M9 -15L16 -20M14 -18.6L17 -18');
  },
  balloons() { const A = GART, b = (x, y, c) => A.S('#7a7a7a', 0.5, `M${x} ${y + 7}Q${x * 0.4} ${(y + 7) / 2} 0 -6`) + A.P(c, A.ell(x, y, 5, 6.4)) + A.P('#ffffff', A.ell(x - 1.8, y - 2.2, 1.2, 1.7), 0.5); return `<g class="gl-bob-slow">${b(-8, -36, '#e8506e') + b(2, -44, '#f2c43a') + b(10, -34, '#4a9ae0')}</g>` + A.P('#c8a070', A.rect(-5, -6, 10, 6)) + A.P('#f4ead8', A.rect(-5, -7.6, 10, 2)) + A.P('#e8506e', A.rect(-1, -7.6, 2, 7.6)); },
  'wish-star': function () { const A = GART; return `<g class="gl-twinkle">${A.P('#fff8c0', A.circ(0, 0, 13), 0.16)}${A.P('#fff1a8', A.star(0, 0, 4, 9, 1.8))}${A.P('#ffffff', A.circ(0, 0, 1.6))}</g>`; },
  clover() { const A = GART; return `<g class="gl-gift"><g class="gl-glint">${GL_MARKS.spark()}</g>${gardenKeepsakeSvg(GL_KEEPSAKE.get('clover'))}</g>`; void A; },
  'ico-rainbow': function () { const A = GART; return ['#e8504e', '#f2d44a', '#62b85a', '#4a8ae0'].map((c, i) => A.S(c, 2.4, `M${-16 + i * 2.6} 0A${16 - i * 2.6} ${16 - i * 2.6} 0 0 1 ${16 - i * 2.6} 0`)).join(''); },
  'ico-firework': function () { const A = GART; let d = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; d += `M${(Math.cos(a) * 5).toFixed(1)} ${(Math.sin(a) * 5).toFixed(1)}L${(Math.cos(a) * 14).toFixed(1)} ${(Math.sin(a) * 14).toFixed(1)}`; } return A.S('#e8506e', 1.4, d) + A.P('#ffd94a', A.circ(0, 0, 3)); },
  'ico-leaves': function () { const A = GART; return A.P('#c8782a', 'M-8 -8Q-3 -13 2 -8Q-3 -3 -8 -8z') + A.P('#b84a2a', 'M2 -2Q7 -7 12 -2Q7 3 2 -2z') + A.P('#d8a83a', 'M-5 4Q0 -1 5 4Q0 9 -5 4z') + A.S('#8a6a44', 0.6, 'M-10 8Q0 12 12 6', 0.6); },
  'balloon-far': function () { const A = GART; return `<g class="gl-bob-slow">${A.P('#e8644a', 'M-16 -30C-16 -44 16 -44 16 -30C16 -22 6 -14 4 -10L-4 -10C-6 -14 -16 -22 -16 -30z')}${A.P('#f4d04a', 'M-6 -42C-8 -32 -5 -18 -2 -10L2 -10C5 -18 8 -32 6 -42C2 -43 -2 -43 -6 -42z')}${A.P('#7a4a2a', A.rect(-4, -5, 8, 5))}${A.S('#7a4a2a', 0.5, 'M-4 -10L-3.6 -5M4 -10L3.6 -5')}</g>`; },
};
const _GL_BOTTLE_NOTES = Object.freeze(['Whoever finds this: the fish by the pier are bigger than they look.', 'It is calm out here. Hope you are having a good day.', 'If you can read this, you are nearer the shore than I was.', 'Water your thirsty ones. They do notice.', 'Dear garden, I think of you often. Yours, a duck.', 'Nothing urgent. Just saying hello.']);

const GARDEN_LIFE_EGGS = Object.freeze([
  { id: 'shooting-star', name: 'A shooting star', rarity: 'uncommon', when: { tod: ['night'], weather: ['clear'] }, effect: { kind: 'streak', keep: 'wish-star' }, hint: 'Look up on a clear night. Be quick: click it to wish.', blurb: 'You wished. It is not telling you whether it worked.' },
  { id: 'wandering-gnome', name: 'The gnome that moves', rarity: 'uncommon', when: {}, effect: { kind: 'thing', art: 'gnome', where: 'near', moves: 'unseen', click: { mark: 'spark', sound: 'pop' } }, hint: 'He was not there a minute ago. Look away and look back.', blurb: 'You have never once seen him move. You are sure he has.' },
  { id: 'message-in-a-bottle', name: 'A message in a bottle', rarity: 'uncommon', when: { tod: ['dawn', 'day', 'dusk'] }, effect: { kind: 'thing', art: 'bottle', where: 'water', drift: true, click: { read: _GL_BOTTLE_NOTES, keep: 'bottle-note', sound: 'pop', gone: true } }, hint: 'Something is bobbing near the shore.', blurb: 'Someone, somewhere, had something to say.' },
  { id: 'hidden-glade', name: 'The hidden glade', rarity: 'rare', when: { spot: { x: 37.5, y: 20.5, r: 1.6 } }, effect: { kind: 'thing', art: 'glade-ring', where: 'spot', life: 90, cheer: true, click: { mark: 'spark', sound: 'twinkle', keep: 'toadstool-cap' } }, hint: 'Somewhere along the lane by the reeds, past the last building. Stand in the right spot.', blurb: 'A ring of toadstools that was not there when you got here.' },
  { id: 'halloween', name: 'Pumpkins and bats', rarity: 'rare', always: true, when: { from: '10-24', to: '11-02' }, effect: { kind: 'thing', art: 'pumpkin', n: 3, where: 'near', guests: { id: 'bat', n: 3, tod: ['dusk', 'night'] }, click: { mark: 'bang', sound: 'pop' } }, hint: 'The last week of October.', blurb: 'They were not carved by anyone you know.' },
  { id: 'winter-snowman', name: 'A snowman nobody built', rarity: 'rare', always: true, when: { from: '12-10', to: '02-10' }, effect: { kind: 'thing', art: 'snowman', snow: true, where: 'near', click: { mark: 'heart' } }, hint: 'Deep winter. Who made it?', blurb: 'His nose is your carrot.' },
  { id: 'new-year-fireworks', name: 'New Year fireworks', rarity: 'epic', always: true, when: { from: '12-31', to: '01-01', tod: ['dusk', 'night'] }, icon: 'ico-firework', effect: { kind: 'fireworks', shots: 14 }, hint: 'See the year out in the garden.', blurb: 'Happy New Year. Your pet disapproves.' },
  { id: 'bonfire-night', name: 'Bonfire Night', rarity: 'rare', always: true, when: { from: '11-05', to: '11-05', tod: ['dusk', 'night'] }, icon: 'ico-firework', effect: { kind: 'fireworks', shots: 8 }, hint: 'Remember, remember.', blurb: 'From somewhere over the hedge.' },
  { id: 'birthday', name: 'Many happy returns', rarity: 'epic', always: true, when: { birthday: true }, effect: { kind: 'thing', art: 'balloons', where: 'near', cheer: true, click: { mark: 'heart', sound: 'twinkle' } }, hint: 'One day a year. It is yours.', blurb: 'The whole garden knew.' },
  { id: 'bench-pond-lamp', name: 'An evening guest', rarity: 'rare', when: { all: ['effect:sit', 'effect:light'], tod: ['dusk', 'night'] }, effect: { kind: 'visitor', id: 'otter' }, hint: 'A seat and a lamp, and somewhere to swim. Then an evening with nothing to do.', blurb: 'Word gets round about a nice garden.' },
  { id: 'friday-thirteenth', name: 'Friday the thirteenth', rarity: 'rare', always: true, when: { dow: 5, dom: 13 }, effect: { kind: 'visitor', id: 'black-cat' }, hint: 'Only on one kind of Friday.', blurb: 'It crossed your path, on purpose.' },
  { id: 'white-stag', name: 'The white stag', rarity: 'legendary', when: { tod: ['dawn'] }, effect: { kind: 'visitor', id: 'white-stag' }, hint: 'A very long shot, at dawn.', blurb: 'Gone before you could tell anybody.' },
  { id: 'moon-moth', name: 'The moon moth', rarity: 'legendary', when: { tod: ['night'], seasons: ['spring', 'summer', 'autumn'] }, effect: { kind: 'visitor', id: 'moon-moth' }, hint: 'A long shot, on a still night.', blurb: 'It is real. You saw it.' },
  { id: 'rainbow', name: 'A rainbow', rarity: 'uncommon', when: { weather: ['wet'], tod: ['day', 'dawn', 'dusk'] }, icon: 'ico-rainbow', effect: { kind: 'rainbow' }, hint: 'When the rain stops and the sun comes out.', blurb: 'One end is in the veg patch. You checked.' },
  { id: 'four-leaf-clover', name: 'A four-leaf clover', rarity: 'rare', when: { seasons: ['spring', 'summer', 'autumn'], tod: ['day'] }, effect: { kind: 'thing', art: 'clover', where: 'near', click: { keep: 'clover', sound: 'twinkle', gone: true } }, hint: 'Keep your eyes on the grass.', blurb: 'They say it is lucky. It is certainly small.' },
  { id: 'leaf-whirl', name: 'A whirl of leaves', rarity: 'common', when: { seasons: ['autumn'], tod: ['day', 'dusk'] }, icon: 'ico-leaves', effect: { kind: 'whirl' }, hint: 'A windy autumn day.', blurb: 'They follow you for a bit, then lose interest.' },
  { id: 'hot-air-balloon', name: 'A balloon going over', rarity: 'rare', when: { tod: ['dawn', 'day'], weather: ['clear'] }, icon: 'balloon-far', effect: { kind: 'balloon' }, hint: 'Look up on a still, clear day.', blurb: 'They waved. You think they waved.' },
]);
const GL_EGG = new Map(GARDEN_LIFE_EGGS.map(e => [e.id, e]));

/* ---------- triggers ---------- */
function _glMd(iso) { return String(iso || '').slice(5); }
function _glEggOk(e, W) {
  const w = e.when || {};
  if (!_glWhenOk(w, W)) return false;
  const md = _glMd(W.day);
  if (w.from && w.to) { const inside = w.from <= w.to ? md >= w.from && md <= w.to : md >= w.from || md <= w.to; if (!inside) return false; }
  if (w.dow != null || w.dom != null) { const d = new Date(W.day + 'T12:00:00Z'); if (w.dow != null && d.getUTCDay() !== w.dow) return false; if (w.dom != null && d.getUTCDate() !== w.dom) return false; }   // clock-ok: the weekday of an ISO date
  if (w.birthday) { const b = typeof APP_CONFIG !== 'undefined' && APP_CONFIG && typeof APP_CONFIG.birthday === 'string' ? APP_CONFIG.birthday.slice(-5) : ''; if (!b || b !== md) return false; }
  if (w.all && !w.all.every(s => W.find(s).length)) return false;
  if (w.spot) return false;   // only by walking there (_glEggFrame)
  return true;
}
/* ---------- what you have seen lately: a note on this device ---------- */
const GL_SEEN_KEY = 'opendash.garden.life.seen';
function _glSeenMap() { try { const o = JSON.parse(localStorage.getItem(GL_SEEN_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function _glSeenMark(id) { try { const o = _glSeenMap(); o[id] = Date.now(); localStorage.setItem(GL_SEEN_KEY, JSON.stringify(o)); } catch (e) { /* a private window forgets */ } }   // clock-ok: a local note, not a date anyone reads
const _glE = { nextT: 0, session: new Set(), things: new Set(), spotCool: 0, whirlT: 0, fwT: 0, fwN: 0, active: new Set(), at: new Map(), fx: new Map(), W: null, syT: 0 };
function _glEggsBegin(W) { void W; const T = GL_TUNE.eggs; _glE.nextT = _glR(T.firstAfter[0], T.firstAfter[1]); _glE.lucky = Math.random() < T.chance; _glE.fired = 0; _glE.session = new Set(); _glE.things = new Set(); _glE.active = new Set(); _glE.at.clear(); _glE.fx.clear(); }
/** The surprise you saw last on this device: it never comes twice running. */
function _glEggLast() { const seen = _glSeenMap(); let id = '', at = 0; for (const k of Object.keys(seen)) if (seen[k] > at && GL_EGG.has(k)) { at = seen[k]; id = k; } return id; }
function _glEggsEnd() { for (const S of [..._glE.things]) { try { S.remove(); } catch (e) { /* gone */ } } _glE.things = new Set(); _glE.active = new Set(); _glE.at.clear(); _glE.fx.clear(); const n = _glE.note; if (n && n.remove) n.remove(); _glE.note = null; }
/** Once a second: is it time for something? Date events first, then a draw favouring what has not been seen lately. */
function _glEggTick(W) {
  if (W.still || gardenFun() === 'off') return;
  if (_gl.dev.noEggs || (_glE.fired || 0) >= GL_TUNE.eggs.perVisit) return;
  const seen = _glSeenMap(), now = Date.now(), last = _glEggLast();   // clock-ok: comparing with the note above
  // a date's own event (a birthday, Halloween) comes on the first look of the day, whatever the draw says, and counts as this visit's surprise
  for (const e of GARDEN_LIFE_EGGS) { if (e.always && !_glE.session.has(e.id) && _glEggOk(e, W) && !(seen[e.id] && now - seen[e.id] < 16 * 3600000)) { _glEggFire(e, W); return; } }
  _glE.nextT -= 1;
  if (_glE.nextT > 0 || !_glE.lucky) return;
  const pool = []; let total = 0;
  for (const e of GARDEN_LIFE_EGGS) {
    if (e.always || _glE.session.has(e.id) || e.id === last || !_glEggOk(e, W)) continue;
    const ago = seen[e.id] ? (now - seen[e.id]) / 3600000 : 1e6;
    if (ago < (e.again == null ? 6 : e.again)) continue;
    // "rarity" is how often, and the longer since you saw it the likelier (an old favourite comes back; a new one wins)
    const w = (GL_RARITY_ODDS[e.rarity] || 0.3) * Math.min(4, 1 + ago / 48);
    pool.push([e, w]); total += w;
  }
  _glE.nextT = _glR(130, 280);
  if (!pool.length) return;
  // rare things only if the draw says so
  let r = Math.random() * Math.max(total, 0.6), pick = null;
  for (const [e, w] of pool) { r -= w; if (r <= 0) { pick = e; break; } }
  if (pick) _glEggFire(pick, W);
}
/** Every frame: did somebody walk onto a secret, and is everything there that the garden says is there. */
function _glEggFrame(dt, W) {
  if ((_glE.syT -= dt) <= 0 || _glE.W !== W) _glEggSync(W);
  if (W.still || !W.own) return;
  _glE.spotCool -= dt; if (_glE.spotCool > 0) return; _glE.spotCool = 0.4;
  if ((_glE.fired || 0) < GL_TUNE.eggs.perVisit) for (const e of GARDEN_LIFE_EGGS) { const sp = e.when && e.when.spot; if (!sp || _glE.session.has(e.id)) continue; if (_glPeople(W).some(P => _glDist(P.x, P.y, sp.x, sp.y) < (sp.r || 1.5))) _glEggFire(e, W); }
}
/** You, and the friends who walk here with you. */
function _glPeople(W) { const L = [], P = W.player(); if (P) L.push(P); if (coLinked()) for (const A of _gll.actors.values()) if (!A.away && !A.rm && Number.isFinite(A.x)) L.push(A); return L; }
function _glEggFire(e, W) {
  _glE.session.add(e.id);
  const fn = GARDEN_LIFE_EFFECTS[e.effect && e.effect.kind];
  if (!fn) return;
  let ok = false;
  try { ok = fn(e, e.effect, W) !== false; } catch (err) { console.error('[garden life] egg', e.id, err); }
  if (!ok) return;
  _glE.fired = (_glE.fired || 0) + 1;
  _glSeenMark(e.id);
  if (!coAll('eg').some(([k]) => k.startsWith(e.id + '-'))) _glEggSay(e.id + '-on', _glPeople(W)[0] || { x: 0, y: 0 }, 120);   // (a visitor or the like: a friend has seen it too)
  if (typeof gardenLifeFound === 'function' && !e.effect.foundOnClick) gardenLifeFound('e', e.id);
}
/* ---------- a thing put in the world ---------- */
function _glThingSpot(cfg, W, i) {
  const v = W.view(), G = GARDEN_WORLD;
  if (cfg.where === 'spot' && cfg.at) return cfg.at;
  /* on even ground (not on the rim of a fountain), and what is made of snow only where snow lies */
  const even = (x, y) => { try { const V = Vale3D, h = V.stand(x, y); return [[.6, 0], [-.6, 0], [0, .75], [0, -.75]].every(q => Math.abs(V.stand(x + q[0], y + q[1]) - h) < .2); } catch (e) { return true; } };
  const clear = (x, y) => (!cfg.snow || typeof _snoLies === 'function' && _snoLies(x, y)) && even(x, y) && W.free(x, y, 0.45) && !W.water(x, y) && !(typeof gardenPropAt === 'function' && gardenPropAt(Math.floor(x), Math.floor(y)));
  if (cfg.where === 'water') {
    // near a shore, so you can get to it
    for (let k = 0; k < 80; k++) {
      const x = _glR(Math.max(1, v.x0 + 1), Math.min(G.cols - 1, v.x1 - 1)), y = _glR(Math.max(1, v.y0), Math.min(G.rows - 1, v.y1));
      if (W.water(x, y) && !W.water(x, y - 1.2) && W.water(x + 0.6, y) && W.water(x - 0.6, y)) return { x, y };
    }
    return null;
  }
  // near you, not on you, in view if it can be, never on top of anything
  const P = W.player() || { x: (v.x0 + v.x1) / 2, y: (v.y0 + v.y1) / 2 };
  for (let k = 0; k < 40; k++) {
    const a = Math.random() * 6.283, r = _glR(2.2, 5.5) + (i || 0) * 0.3, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.65;
    if (x > 0.5 && y > 0.5 && clear(x, y) && _glInView({ x, y }, v, -0.5)) return { x, y };
  }
  return cfg.snow ? null : _glFreeAround(W, P.x + 2, P.y + 1, 0.4, 5);
}
/* ---------- one surprise for everybody ----------
   A surprise is the garden's: 'eg.<id>-<which>' in the shared world (94-garden-live-8co.js) says where it is and when it began, and every page
   makes it from that: friends beside you, a friend who comes later, and you when you come back into the garden while it lasts. The page whose garden
   it is picks and places; whoever clicks it clicks it for both. Which: a number (a thing that stands there), fx (something that passes), on (it was seen). */
const _GL_FX_S = Object.freeze({ streak: 11, fireworks: 45, whirl: 16, balloon: 115 }), _GL_EG = /^([a-z-]{2,40})-(\d|fx|on)$/, _glEgNow = () => Math.floor(gardenSeconds() * 10) % 1e9;
function _glEggSay(k, at, ttl, n) { coSet('eg.' + k, n == null ? _glEgNow() : n, { v: Math.max(0, at.x).toFixed(2) + ',' + Math.max(0, at.y).toFixed(2), ttl }); }
const _glEgAge = (r) => { let d = _glEgNow() - r.n; if (d < -5e8) d += 1e9; return d / 10; };
const _glEgAt = (r) => { const a = /^(\d{1,3}\.\d\d),(\d{1,3}\.\d\d)$/.exec(r.v || ''); return a ? { x: Math.min(GARDEN_WORLD.cols - 1, +a[1]), y: Math.min(GARDEN_WORLD.rows - 1, +a[2]) } : null; };
/** Make here what the garden says there is, and take away what it says is gone. */
function _glEggSync(W) {
  _glE.syT = 0.3; if (_glE.W !== W) { _glE.W = W; _glE.at.clear(); _glE.fx.clear(); } if (gardenFun() === 'off' || coLinked() && _owAway() && !_ow.ready) return;
  const want = new Set();
  for (const [k, r] of coAll('eg')) {
    const m = _GL_EG.exec(k), e = m && GL_EGG.get(m[1]), at = e && _glEgAt(r); if (!at || !e.effect) continue; const cfg = e.effect;
    if (_glE.fx.get(k + '|') !== r.n && !W.own) { _glE.fx.set(k + '|', r.n); _glSeenMark(e.id); if (!cfg.foundOnClick) gardenLifeFound('e', e.id); }   // (what comes to the garden you are both in is seen by both)
    if (m[2] === 'on') continue;
    if (m[2] === 'fx') { if (_glE.fx.get(k) === r.n) continue; const age = _glEgAge(r), run = _GL_RUN[cfg.kind]; if (age < 0) continue; _glE.fx.set(k, r.n); if (run && !W.still && age < (_GL_FX_S[cfg.kind] || 60)) try { run(W, { k, e, cfg, at, age, n: r.n, seed: k + r.n }); } catch (err) { console.error('[garden life] egg', e.id, err); } continue; }
    want.add(k); const S = _glE.at.get(k); if (S) { if (S.sayAt !== r.v) { S.sayAt = r.v; S.x = S.x0 = at.x; S.y = at.y; } } else _glThingMake(k, e, cfg, W, at, r);
  }
  for (const [k, S] of _glE.at) if (!want.has(k)) { _glE.at.delete(k); _glE.things.delete(S); S.remove(); }
}
coOn('eg', { ok: () => false, on: (k, r, mine) => { if (!mine) _glE.syT = 0; } });   // (a friend may take one away, never put one there)
coBothOn('egc', (k) => { const S = _glE.at.get(k), m = _GL_EG.exec(k), e = m && GL_EGG.get(m[1]); if (e && m[2] === 'fx') _glWished(e, S || _glE.wish); else if (e && S) _glThingDid(e, e.effect, S); });
/** Put it there for everybody. */
function _glPlaceThing(e, cfg, W, i) { const at = GL_THINGS[cfg.art] && _glThingSpot(cfg, W, i); if (!at) return null; _glEggSay(e.id + '-' + i, at, cfg.life || 14400); return at; }
function _glThingMake(k, e, cfg, W, at, r) {
  const draw = GL_THINGS[cfg.art]; if (!draw) return null; const C = cfg.click;
  const spec = {
    id: 'egg-' + k, svg: `<g class="gl-thing">${draw()}</g>`, x: at.x, x0: at.x, y: at.y, sayAt: r.v, lift: 0, ground: false, label: C ? e.name : '', cursor: 'hand', hit: C ? (cfg.hit || 0.7) : 0, offT: 0,
    update(dt, S) {
      if (S.node && S.boundThing !== S.node) { S.boundThing = S.node; S.node.setAttribute('class', 'gd-sprite gl-c gl-thing-s'); }
      if (cfg.drift) S.x = S.x0 + 0.17 * (1 - Math.cos(gardenSeconds() * 0.17 % 6.28318));
      if (cfg.moves !== 'unseen' || !W.own) return;   // (the garden's own page says where he has got to)
      // he moves when nobody is looking, not you and not a friend: while a panel is open, when you were away from the tab, or as soon as he is out of view (he goes to somewhere just past the edge of it)
      const now = performance.now(), v = W.view(), away = now - (S.lastT || now) > 3000, panel = typeof _gdp !== 'undefined' && !!_gdp.pop, seen = (x, y) => coLinked() && [..._gll.actors.values()].some(A => !A.away && !A.rm && _glDist(A.x, A.y, x, y) < 13);
      S.lastT = now; if (panel) S.wasAway = true; if (seen(S.x, S.y)) { S.offT = 0; S.wasAway = false; return; }
      if (away || (!panel && S.wasAway)) { S.wasAway = false; const q = _glThingSpot({ where: 'near' }, W, 0); if (q) _glEggSay(k, q, 14400, r.n); return; }
      if (_glInView({ x: S.x, y: S.y }, v, 0.2)) S.offT = 0;
      else if ((S.offT += dt) > 0.8) {
        S.offT = 0;
        for (let j = 0; j < 24; j++) { const x = _glR(v.x0 - 5, v.x1 + 5), y = _glR(v.y0 - 3, v.y1 + 3); if (!_glInView({ x, y }, v, 0.5) && !seen(x, y) && x > 0.5 && y > 0.5 && W.free(x, y, 0.45) && !W.water(x, y)) { _glEggSay(k, { x, y }, 14400, r.n); break; } }
      }
    },
  };
  if (C) spec.onClick = () => { coBoth('egc', k); _glThingDid(e, cfg, S); if (C.gone) { _glE.at.delete(k); _glE.things.delete(S); S.remove(); coDel('eg.' + k); } };
  const S = W.add(spec); _glE.things.add(S); _glE.at.set(k, S);
  if (cfg.cheer && _glEgAge(r) < 4) { const P = _glPeople(W)[0] || at; _glFx(P.x, P.y, 'sparkle', { lift: 20 }); _glSound('twinkle'); }
  return S;
}
/** It was clicked, by you or by a friend: the same for both. */
function _glThingDid(e, cfg, S) {
  const C = cfg.click || {};
  if (C.mark) _glMark({ S, def: { markY: cfg.markY || 34 } }, C.mark);
  if (C.sound) _glSound(C.sound);
  if (C.keep && typeof gardenLifeFound === 'function') gardenLifeFound('k', C.keep, { userAction: true });
  if (C.read) _glNote(C.read[gardenHash(e.id + '|' + (S.sayAt || '')) % C.read.length]);
  if (C.gone) _glFx(S.x, S.y, 'sparkle', { lift: 6 });
}
/** A little paper note over the garden: click anywhere to put it down. */
function _glNote(text) {
  const box = typeof _gw !== 'undefined' && _gw.root ? _gw.root.querySelector('.gd-stagebox') : null; if (!box) return;
  if (_glE.note) _glE.note.remove();
  const n = document.createElement('button'); n.type = 'button'; n.className = 'gl-note'; n.textContent = String(text); n.setAttribute('aria-label', 'A note. ' + text + ' Press to put it down.');
  n.onclick = () => { n.remove(); _glE.note = null; };
  box.appendChild(n); _glE.note = n; try { n.focus({ preventScroll: true }); } catch (e) { /* fine */ }
}
/* ---------- the effects: one function each. A new kind of surprise is one more here; a new surprise of an old kind is only a row. ---------- */
const GARDEN_LIFE_EFFECTS = {
  visitor(e, cfg, W) { const n = cfg.n || 1; let any = false; for (let i = 0; i < n; i++) if (gardenLifeSpawn(cfg.id)) any = true; void W; return any; },
  thing(e, cfg, W) {
    const c2 = cfg.where === 'spot' ? Object.assign({}, cfg, { at: e.when.spot }) : cfg;
    let any = false;
    for (let i = 0; i < (cfg.n || 1); i++) if (_glPlaceThing(e, c2, W, i)) any = true;
    if (cfg.guests && (!cfg.guests.tod || cfg.guests.tod.includes(W.tod))) for (let i = 0; i < cfg.guests.n; i++) gardenLifeSpawn(cfg.guests.id);
    return any;
  },
  /* a star falls, and leaves a glint you can click to wish on */
  streak(e, cfg, W) { const P = W.own && (_glPeople(W)[0] || _glMid(W)); if (!P) return false; const x = P.x + _glR(-4.5, 4.5), y = P.y + _glR(-3.5, 1.5), at = _glFreeAround(W, x, y, 0.3, 3) || { x, y }; return _glPass(e, at); },
  fireworks(e, cfg, W) { const P = _glPeople(W)[0] || _glMid(W); return _glPass(e, { x: P.x, y: P.y - 9 }); },
  whirl(e, cfg, W) { const P = _glPeople(W)[0]; return P ? _glPass(e, P) : false; },
  rainbow(e, cfg, W) {
    if (_gl3()) return !!W.own;   // (the arc over the land: 88c-rainbow.js, on the foot that 94-garden-zz-afterdark-6rain.js puts down for everybody)
    const G = GARDEN_WORLD, v = W.view(), cx = (v.x0 + v.x1) / 2 * G.cellW, top = _glStage(0, v.y0).y, span = (v.x1 - v.x0) * G.cellW * 0.44, cols = ['#e8504e', '#f09a3e', '#f2d44a', '#62b85a', '#4a8ae0', '#7a5ac0'];
    const g = _glSvgEl('gl-fx gl-rainbow'); g.setAttribute('transform', `translate(${_glF(cx)} ${_glF(top + span * 0.72)})`);
    g.innerHTML = cols.map((c, i) => `<path fill="none" stroke="${c}" stroke-width="5" d="M${-span + i * 5} 0A${span - i * 5} ${span * 0.68 - i * 5} 0 0 1 ${span - i * 5} 0"/>`).join('');
    _glFxAdd(g, 21500);
    return true;
  },
  balloon(e, cfg, W) { const P = _glPeople(W)[0] || _glMid(W); return _glPass(e, { x: Math.max(1, P.x - 14), y: Math.max(1, P.y - _glR(4, 8)) }); },
};
const _gl3 = () => typeof window !== 'undefined' && !!window.Vale3D, _glMid = (W) => { const v = W.view(); return { x: (v.x0 + v.x1) / 2, y: (v.y0 + v.y1) / 2 }; };
/** Something that passes: said once, begins on every screen at the same moment. */
function _glPass(e, at) { const k = e.id + '-fx'; _glEggSay(k, at, _GL_FX_S[e.effect.kind] || 60, (_glEgNow() + 6) % 1e9); _glE.syT = 0.65; return true; }
function _glWished(e, S) { if (e.effect.keep) gardenLifeFound('k', e.effect.keep); if (S && !S.wished) { S.wished = true; _glFx(S.x, S.y, 'sparkle'); _glSound('twinkle'); _glE.things.delete(S); S.remove(); } _glE.wish = null; }
/** What a passing thing does here, from the word about it: q = { k, e, cfg, at, age (seconds since it began), n, seed }. */
const _GL_RUN = {
  streak(W, q) {
    const V = _gl3() ? window.Vale3D : null; if (q.age < 1) { if (V && V.sky && V.sky.meteor) V.sky.meteor({ seed: q.seed, big: 1, az: (coRand(q.seed, 'a') - 0.5) * 2.4, alt: 0.45 + coRand(q.seed, 'b') * 0.5 }); else { const s = _glStage(q.at.x, q.at.y), g = _glSvgEl('gl-fx gl-streak'); g.setAttribute('transform', `translate(${_glF(s.x - 170)} ${_glF(s.y - 58)})`); g.innerHTML = '<path class="gl-streak-in" fill="none" stroke="#fff6c8" stroke-width="2.2" stroke-linecap="round" d="M0 0L170 58"/>'; _glFxAdd(g, 1200); } }
    const t0 = performance.now() - q.age * 1000, up = () => {
      if (_gl.W !== W || _glE.fx.get(q.k) !== q.n) return;
      const Sp = W.add({ id: 'egg-wish', svg: `<g class="gl-thing">${GL_THINGS['wish-star']()}</g>`, x: q.at.x, y: q.at.y, lift: 0, z: 999, hit: 0.9, label: 'Make a wish', cursor: 'hand', ground: false,
        update(dt, S) { if (performance.now() - t0 > 10000) { _glE.things.delete(S); if (_glE.wish === S) _glE.wish = null; S.remove(); } },
        onClick() { if (Sp.wished) return; coBoth('egc', q.k); _glWished(q.e, Sp); },
      });
      _glE.things.add(Sp); _glE.wish = Sp;
    };
    if (q.age < 9) setTimeout(up, Math.max(0, 1000 - q.age * 1000));
  },
  fireworks(W, q) {
    const t0 = performance.now() - q.age * 1000, n = q.cfg.shots || 8, R = (i, c) => coRand(q.seed + i, c), three = _gl3() && typeof _eve !== 'undefined';
    for (let i = 0; i < n; i++) {
      const at = t0 + 1500 + i * 1500 + R(i, 't') * 900, left = at - performance.now(), x = q.at.x + (R(i, 'x') - 0.5) * 26, y = Math.max(1, q.at.y + (R(i, 'y') - 0.5) * 10); if (left < -200) continue;
      if (three) _eve.more.push({ x, y, h: 13 + R(i, 'h') * 8, k: [0, 2, 4, 3, 5][Math.floor(R(i, 'k') * 5)], r: 6 + R(i, 'r') * 5, c: EVE_FIRE[Math.floor(R(i, 'c') * 8)], c2: EVE_FIRE[Math.floor(R(i, 'd') * 8)], s: q.seed + i, at, near: 1, up: 1, bang: 1 });
      setTimeout(() => { if (_gl.W !== W) return; if (three) gardenSfx('evboom', { k: 0.5 }); else { _glFirework(x, y, (c) => R(i, c)); _glSound('pop'); } }, Math.max(0, left));
    }
  },
  whirl(W, q) {
    const t0 = performance.now() - q.age * 1000, a0 = coRand(q.seed, 'a') * 6.283; let leafT = 0;
    const S = W.add({ id: 'egg-whirl', svg: '', x: q.at.x, y: q.at.y, lift: 0, hit: 0, ground: false,
      update(dt, Sp) { const t = (performance.now() - t0) / 1000; if (t > 15) { _glE.things.delete(Sp); Sp.remove(); return; } const r = 0.7 + t * 0.32, a = a0 + t * 0.55; Sp.x = q.at.x + Math.cos(a) * r; Sp.y = q.at.y + Math.sin(a) * r * 0.7; if (!_gl3() && (leafT -= dt) <= 0) { leafT = 0.22; _glWhirlLeaf(Sp.x, Sp.y); } } });
    _glE.things.add(S);
  },
  balloon(W, q) {
    const t0 = performance.now() - q.age * 1000;
    const S = W.add({ id: 'egg-balloon', svg: `<g class="gl-thing" transform="scale(1.1)">${GL_THINGS['balloon-far']()}</g>`, x: q.at.x + q.age * 0.38, y: q.at.y, lift: 0, z: 999, ground: false,
      update(dt, Sp) { const t = (performance.now() - t0) / 1000; Sp.x = q.at.x + t * 0.38; if (t > 112 || Sp.x > GARDEN_WORLD.cols) { _glE.things.delete(Sp); Sp.remove(); } } });
    _glE.things.add(S);
  },
};
function _glFirework(x, y, R) {
  const s = _glStage(x, y), cols = ['#ff6a6a', '#ffd94a', '#6ad0ff', '#c88aff', '#7aff9a'], c = cols[Math.floor(R('c') * cols.length)];
  const g = _glSvgEl('gl-fx gl-firework'); g.setAttribute('transform', `translate(${_glF(s.x)} ${_glF(s.y)})`);
  let h = ''; const n = 22;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 38 + R('r' + i) * 28; h += `<circle class="gl-spark-fw" r="1.7" fill="${c}" style="--dx:${_glF(Math.cos(a) * r)}px;--dy:${_glF(Math.sin(a) * r)}px"/>`; }
  g.innerHTML = h;
  _glFxAdd(g, 1250);
}
function _glWhirlLeaf(x, y) {
  const a = Math.random() * 6.283, s = _glStage(x + Math.cos(a) * _glR(0.6, 1.5), y + Math.sin(a) * 0.7, _glR(4, 36)), c = ['#c8782a', '#b84a2a', '#d8a83a', '#8a5a2a'][Math.floor(Math.random() * 4)];
  const g = _glSvgEl('gl-fx gl-leaf'); g.setAttribute('transform', `translate(${_glF(s.x)} ${_glF(s.y)})`);
  g.innerHTML = `<path class="gl-leaf-in" fill="${c}" d="M-3.4 0Q0 -3.4 3.4 0Q0 3.4 -3.4 0z" style="--dx:${_glF(_glR(-46, 46))}px;--dy:${_glF(_glR(-30, -6))}px;--dr:${Math.round(_glR(-500, 500))}deg"/>`;
  _glFxAdd(g, 1500);
}
