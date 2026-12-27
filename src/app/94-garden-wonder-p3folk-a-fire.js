/* ============================================================
   FOLK TO PLAY WITH, step 10: campfire stories. After dusk, at any fire (a campfire or a fire of the layout's, the Frost Fair's brazier, the
   winter's bonfire when it comes: by kind), E "Sit by the fire"; or on open grass or sand with room, E "Light a campfire": a ring of
   stones, crossed logs, flames, an ash circle on trodden grass, log seats round the back and sides (the front stays open to you) and a
   little log pile. A few of the folk who are up wander over and sit too.
   First the marshmallows: E holds yours over the fire, E again takes it out (pale, golden, toasty, burnt: Pip always burns his). Then
   stories, a turn each (you, friends, then the folk): a light tale you have heard told again (P3_FIRESIDE), or "Make one up" from three
   picture cards of things you really did (a fish you caught, a fox you saw, the rain the other day: P3_MAKE), or one of the folk's own
   (P3_TALES; a few point the way to a kind of place). The smoke throws shadow pictures that act it out while the lines come in the talk
   card. Each tale goes on the Journal's "Vale tales" list; a tale a friend told counts as heard for everyone there.
   The fire you lit burns until dawn, or until nobody has been near it for ten minutes. Lighting one costs nothing.
   - The session is folk3's engine game 'fire' (VALE_GAMES row, coop): the host referees (gm). gm|start carries the fire's place (l: its
     cell to a tenth, whether it was lit here), so a fire lit on open ground is drawn on each screen by the same rules from that place;
     gm|state's word is the round's state: phase, turn, the tale's code and its line (folkWord), so every screen tells the same words
     from its own tables; people rows carry each person's seat and marshmallow (n = seat * 10 + how it came out); a friend's own moves are
     gm|act (n: the marshmallow, 1 to 4; v: their tale's code).
   - Rule 17: a fire by kind, else open ground by terrain (grass, sand or snow, open land, off lanes, beds and doorways, clear of trunks
     and everything drawn, never near a mill); seats by free ground round the fire's own drawn footprint; tales name a kind of place and
     a way, never a place.
   Rewards: the engine's (+1 friendship with each villager there, once a day; XP for the day's first three rounds); each new tale 1 XP; the
   first golden marshmallow a toasting fork; five tales a story stone; ten a fireside bench (placeable, friends see them); the ribbon
   "Fireside". Saved: p3t.<tale> (heard: the day, and who made it up), p3mmg (a golden marshmallow).
   ============================================================ */
const P3_FIRE_KINDS = Object.freeze(['campfire', 'fire', 'bonfire', 'brazier']);
/** The seats round a fire, out from its drawn footprint: [dx (a share of the half width past the ring), dy, kind] (W, E, then the back). */
const P3_FIRE_SEATS = Object.freeze([[-1, 0.14, 'round'], [1, 0.14, 'round'], [-0.72, -0.92, 'log'], [0.72, -0.92, 'log'], [0, -1.42, 'log']]);
const P3_FIRE_PEOPLE = Object.freeze([0, 1, 3, 2, 4]), P3_FIRE_FOLK = Object.freeze([2, 4, 3, 1, 0]);
const P3_FIRE_WEATHER = Object.freeze(['rain', 'snow', 'stars', 'wind']);
/** The games you can make a tale of, as a phrase. */
const P3_FIRE_GAMES = Object.freeze({ race: 'a race', seek: 'a game of hide and seek', hide: 'a game of hide and seek', stones: 'a game of skimming stones', hunt: 'a treasure hunt' });
/** A person's row number: their seat (9: none) and how their marshmallow came out (0 not yet, 1 to 4). */
function _p3aN(p) { return (p.seat == null || p.seat < 0 ? 9 : p.seat) * 10 + (p.mm || 0); }
const _p3a = { F: null, S: [], glow: false, show: null, stick: null, mm: null, pick: null, line: '', site: null, siteKey: '', siteT: 0, G: null, nearT: 0, seatMe: -1 };
/* ---------- the shadow pictures: one sprite above the fire, the smoke and up to three silhouettes painted once a line ---------- */
/** Silhouettes in a box about 30 across, feet at 0. m: how it moves in the smoke (leap, fly, walk, fall, bob, glow, sway). */
const P3_SHADOWS = Object.freeze({
  fish: { m: 'leap', d: 'M-14 -9C-8 -16 2 -16 7 -10L13 -15L12 -8L13 -1L7 -6C2 0 -8 0 -14 -7Z' },
  fox: { m: 'walk', d: 'M-14 -2C-14 -8 -9 -11 -3 -11L1 -12L3 -17L5 -12L8 -15L8 -10C11 -9 12 -7 11 -5L8 -5L6 -2V0H4V-3H-6V0H-8V-3C-11 -2 -13 -1 -14 -2ZM-14 -2C-18 -4 -19 -9 -16 -12C-15 -8 -13 -6 -11 -5Z' },
  heron: { m: 'sway', d: 'M-2 0V-9L-3 -9V0ZM2 0V-9H1V0ZM-6 -9C-8 -13 -4 -17 1 -16C3 -20 1 -25 4 -27C6 -28 8 -27 8 -25L15 -24L8 -23C5 -21 6 -18 5 -15C6 -12 3 -9 -1 -9Z' },
  frog: { m: 'leap', d: 'M-11 0C-13 -2 -12 -5 -9 -6C-10 -10 -6 -13 -3 -12C-2 -15 2 -15 3 -12C6 -13 10 -10 9 -6C12 -5 13 -2 11 0Z' },
  hare: { m: 'leap', d: 'M-12 0C-14 -4 -11 -10 -4 -10C-1 -12 1 -12 2 -10L1 -22C1 -24 3 -24 3 -22L5 -12L6 -23C7 -25 9 -24 8 -22L7 -10C11 -9 12 -6 10 -4L8 -4L6 0Z' },
  owl: { m: 'fly', d: 'M-8 0C-11 -4 -11 -12 -7 -16L-9 -21L-4 -17C-2 -18 2 -18 4 -17L9 -21L7 -16C11 -12 11 -4 8 0Z' },
  otter: { m: 'walk', d: 'M-15 -1C-17 -2 -16 -4 -14 -4C-10 -4 -8 -8 -3 -9C2 -10 7 -9 10 -11C12 -13 15 -12 15 -9C15 -7 13 -6 11 -6L9 -3L9 0H7L6 -3H-4L-5 0H-7L-7 -3Z' },
  badger: { m: 'walk', d: 'M-14 -2C-14 -9 -8 -12 0 -12C7 -12 11 -10 13 -6L16 -5C16 -3 14 -2 12 -2L10 -2V0H8V-2H-7V0H-9V-2Z' },
  mole: { m: 'walk', d: 'M-12 0C-14 -5 -9 -10 -2 -10C4 -10 9 -8 11 -4L14 -3L11 -2L9 0Z' },
  hedgehog: { m: 'walk', d: 'M-13 0L-12 -4L-14 -6L-11 -7L-12 -10L-8 -10L-8 -13L-4 -12L-3 -15L0 -12L2 -15L4 -12L7 -13L7 -10L10 -9L9 -6L12 -5L13 -2L15 -1L11 0Z' },
  snail: { m: 'walk', d: 'M-14 0C-14 -2 -12 -2 -10 -2C-10 -10 -4 -14 2 -13C8 -12 10 -6 7 -3H12C13 -6 13 -9 12 -11L14 -11C15 -8 15 -3 14 0Z' },
  boat: { m: 'bob', d: 'M-15 -4H15L11 0H-11ZM-1 -5V-26L12 -8H-1ZM-3 -5V-22L-12 -8H-3Z' },
  moon: { m: 'glow', d: 'M2 -26C-6 -25 -11 -18 -11 -12C-11 -5 -5 0 2 0C-3 -3 -5 -8 -5 -13C-5 -19 -2 -23 2 -26Z' },
  star: { m: 'glow', d: 'M0 -26L3 -17L12 -17L5 -11L8 -2L0 -8L-8 -2L-5 -11L-12 -17L-3 -17Z' },
  cloud: { m: 'bob', d: 'M-14 -4C-17 -4 -17 -10 -13 -10C-13 -15 -7 -17 -4 -14C-2 -19 6 -19 7 -13C11 -14 14 -11 13 -8C16 -8 16 -4 13 -4Z' },
  rain: { m: 'fall', d: 'M-12 -12C-15 -12 -15 -17 -11 -17C-11 -21 -6 -23 -3 -20C-1 -24 6 -24 7 -19C10 -20 13 -17 12 -14C14 -14 14 -12 12 -12ZM-8 -9L-10 -4H-8L-6 -9ZM0 -9L-2 -2H0L2 -9ZM8 -9L6 -4H8L10 -9Z' },
  snowflake: { m: 'fall', d: 'M-1 -24H1V0H-1ZM-11 -18L-10 -19L11 -6L10 -5ZM-11 -6L-10 -5L11 -18L10 -19ZM-4 -24L0 -20L4 -24L4 -22L0 -18L-4 -22Z' },
  tree: { m: 'sway', d: 'M-2 0V-8C-9 -8 -13 -13 -11 -18C-12 -24 -5 -28 0 -26C5 -28 12 -24 11 -18C13 -13 9 -8 2 -8V0Z' },
  bell: { m: 'sway', d: 'M-1 -26H1V-23C7 -22 9 -16 9 -10L12 -6H-12L-9 -10C-9 -16 -7 -22 -1 -23ZM-3 -5H3C3 -2 -3 -2 -3 -5Z' },
  boot: { m: 'sway', d: 'M-6 -24H4V-9L12 -6C14 -5 14 -2 13 0H-6Z' },
  hat: { m: 'sway', d: 'M-14 -4C-14 -7 -9 -7 -7 -7L-6 -16C-6 -19 6 -19 6 -16L7 -7C9 -7 14 -7 14 -4Z' },
  bee: { m: 'fly', d: 'M-8 -10C-8 -14 4 -14 6 -10C8 -9 8 -7 6 -6C4 -2 -8 -2 -8 -6ZM-3 -13C-6 -20 -1 -21 0 -14ZM1 -13C2 -20 7 -18 3 -13Z' },
  bird: { m: 'fly', d: 'M-12 -10C-8 -14 -4 -13 0 -9C4 -13 8 -14 12 -10C8 -11 4 -9 0 -5C-4 -9 -8 -11 -12 -10Z' },
  duck: { m: 'bob', d: 'M-12 -6C-12 -10 -6 -11 0 -9C1 -14 6 -16 9 -13L13 -12L9 -10C9 -8 8 -7 7 -6C8 -2 4 0 -2 0C-8 0 -12 -2 -12 -6Z' },
  goose: { m: 'walk', d: 'M-12 -6C-12 -10 -6 -11 -1 -10L1 -20C2 -24 7 -24 8 -21L12 -20L8 -18L5 -9C8 -7 7 -2 2 -1V0H0V-1H-4V0H-6V-1C-10 -2 -12 -4 -12 -6Z' },
  umbrella: { m: 'sway', d: 'M-14 -14C-12 -24 12 -24 14 -14C12 -16 9 -16 7 -14C5 -16 2 -16 0 -14C-2 -16 -5 -16 -7 -14C-9 -16 -12 -16 -14 -14ZM-1 -14H1V-2C1 1 -4 1 -4 -2H-3C-3 -1 -1 -1 -1 -2Z' },
  butterfly: { m: 'fly', d: 'M0 -12C-4 -22 -14 -22 -13 -14C-12 -9 -6 -9 -1 -11C-6 -9 -11 -4 -8 -1C-5 2 -1 -4 0 -9C1 -4 5 2 8 -1C11 -4 6 -9 1 -11C6 -9 12 -9 13 -14C14 -22 4 -22 0 -12ZM-.6 -15L-3 -21M.6 -15L3 -21' },
  beetle: { m: 'walk', d: 'M-10 -1C-11 -8 -6 -12 0 -12C6 -12 11 -8 10 -1ZM-1 -12C-1 -15 1 -15 1 -12ZM-10 -4L-14 -2M10 -4L14 -2M-8 -1L-11 2M8 -1L11 2M-2 -13L-5 -16M2 -13L5 -16' },
  // (places, for friend treasure's clue cards: the same hand)
  wave: { m: 'bob', d: 'M-15 -6C-11 -12 -7 -12 -3 -6C1 -12 5 -12 9 -6C11 -9 13 -10 15 -9V-3H-15Z' },
  bench: { m: 'sway', d: 'M-14 -10H14V-7H-14ZM-12 -7H-10V0H-12ZM10 -7H12V0H10ZM-14 -17H14V-14H-14ZM-12 -14H-10V-10H-12ZM10 -14H12V-10H10Z' },
  lamp: { m: 'glow', d: 'M-1 0V-20H1V0ZM-5 -20L-3 -28H3L5 -20ZM-2 -28L0 -31L2 -28ZM-4 0V-2H4V0Z' },
  well: { m: 'sway', d: 'M-11 0V-9H11V0ZM-10 -9V-22H-8V-9ZM8 -9V-22H10V-9ZM-13 -22L0 -28L13 -22Z' },
  sign: { m: 'sway', d: 'M-1 0V-18H1V0ZM-11 -22H8L12 -18.5L8 -15H-11Z' },
  stones: { m: 'sway', d: 'M-14 0L-13 -14H-8L-7 0ZM-4 0L-3 -20H3L4 0ZM7 0L8 -12H13L14 0Z' },
  shell: { m: 'bob', d: 'M0 -1L-12 -9C-11 -17 11 -17 12 -9ZM-3 -1H3V1H-3Z' },
  house: { m: 'sway', d: 'M-12 0V-12L0 -22L12 -12V0ZM6 -16V-22H9V-13.5Z' },
  gate: { m: 'sway', d: 'M-13 0V-16H-11V0ZM11 0V-16H13V0ZM-11 -14H11V-12H-11ZM-11 -7H11V-5H-11ZM-6 -12H-4V-7H-6ZM4 -12H6V-7H4Z' },
  lighthouse: { m: 'glow', d: 'M-6 0L-4 -22H4L6 0ZM-5 -22V-25H5V-22ZM-3 -25L0 -29L3 -25Z' },
  mill: { m: 'sway', d: 'M-6 0L-4 -16H4L6 0ZM0 -18L-12 -28L-11 -29L0 -19ZM0 -18L12 -28L13 -27L1 -18ZM0 -18L-11 -8L-12 -9L-1 -18ZM0 -18L11 -7L10 -6L0 -17Z' },
  apple: { m: 'sway', d: 'M0 -2C-8 -2 -10 -10 -7 -14C-5 -16 -2 -16 0 -14C2 -16 5 -16 7 -14C10 -10 8 -2 0 -2ZM0 -14L1 -19L3 -19L1 -14Z' },
});
function _p3aPics(pics, seed) {
  let s = '<g class="p3a-show" aria-hidden="true">';
  // warm light from the fire on the smoke, and the smoke itself rising (CSS moves it: nothing done per frame)
  s += '<ellipse cx="0" cy="-84" rx="40" ry="30" fill="#ffcf8a" opacity=".2"/><ellipse cx="0" cy="-88" rx="28" ry="21" fill="#f4e4cc" opacity=".22"/>';
  for (let i = 0; i < 5; i++) s += `<ellipse class="p3a-smoke" style="animation-delay:${(-i * 1.15).toFixed(2)}s" cx="${((i % 2 ? 1 : -1) * (2 + i * 1.6)).toFixed(1)}" cy="${(-46 - i * 12).toFixed(0)}" rx="${12 + i * 3}" ry="${8 + i * 2}" fill="#e4dccf" opacity=".2"/>`;
  const n = Math.min(3, (pics || []).length);
  for (let i = 0; i < n; i++) {
    const P = P3_SHADOWS[pics[i]]; if (!P) continue;
    const x = (i - (n - 1) / 2) * 26, y = -80 + (i % 2) * 5, flip = (valeHash(seed + '|' + i) % 2) ? -1 : 1;
    s += `<g transform="translate(${x.toFixed(1)} ${y}) scale(${(flip * 0.9).toFixed(2)} .9)"><g class="p3a-pic" style="animation-delay:${(i * 0.3).toFixed(1)}s"><g class="p3a-m-${P.m}" style="animation-delay:${(i * 0.4).toFixed(1)}s"><path d="${P.d}" fill="#ffdca8" opacity=".22" transform="translate(.8 .8)"/><path d="${P.d}" fill="#2a1e16" opacity=".62"/></g></g></g>`;
  }
  return s + '</g>';
}
/* ---------- the fire kit: the ring (a fire you lit), the seats, the log pile, a glow; drawn the same on every screen ---------- */
function _p3aRingSvg() {
  const A = GART, r = A.rng('p3a-ring');
  // trodden grass and the ash circle under it, a contact shadow; the ring of stones; crossed logs; the flames (CSS flickers them)
  let s = A.P('#5a5a3a', A.ell(0, 1, 34, 8.6), 0.3) + A.P('#7a6a4e', A.ell(0, 0.6, 28, 7.2), 0.42) + A.P('#5a5248', A.ell(0, 0, 21, 5.4), 0.55) + A.P('#3a3430', A.ell(0, -0.4, 15, 3.8), 0.6);
  for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * 58, h = 2.4 + r() * 3.4; s += A.S(r() < 0.5 ? '#5e7a40' : '#7a9a52', 0.9, `M${x.toFixed(1)} 2q${(r() - 0.5).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${(r() - 0.5).toFixed(1)} ${(-h).toFixed(1)}`, 0.75); }
  const back = [], front = [];
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + 0.2, x = Math.cos(a) * 20, y = Math.sin(a) * 5.2 - 1.4, c = ['#9a948a', '#a8a090', '#8a847a', '#b0a898'][i % 4], w = 4 + r() * 1.4; (y < -1.4 ? back : front).push(A.P(A.mix(c, '#2a2a2a', 0.38), A.ell(x + 0.6, y + 0.9, w + 0.3, 2.9)) + A.P(c, A.ell(x, y, w, 2.7)) + A.P('#ece6d8', A.ell(x - 1.3, y - 0.9, w * 0.36, 0.8), 0.5)); }
  s += back.join('');
  s += A.P('#c8401e', A.ell(0, -3, 12, 3.2), 0.9) + A.P('#ff8a3a', A.ell(-1, -3.6, 7, 1.8), 0.8);
  s += A.S('#3e2a1a', 4.6, 'M-13 -1L11 -11M-11 -11L13 -1') + A.S('#6a4a2e', 1.8, 'M-13 -2L11 -12M-11 -12L13 -2', 0.75) + A.P('#c8a070', A.ell(11.6, -11.4, 2.2, 2.6) + A.ell(13.4, -1.6, 2.2, 2.6)) + A.P('#a07a4e', A.ell(11.6, -11.4, 1, 1.2) + A.ell(13.4, -1.6, 1, 1.2), 0.8);
  s += `<g class="p3a-flame">${A.P('#e8602a', 'M-11 -5C-14 -17 -5 -22 -4 -34C2 -26 6 -31 8 -38C12 -28 13 -17 10 -5Z')}${A.P('#ffb23a', 'M-6 -5C-7 -13 -1 -16 0 -25C4 -19 6 -15 5 -5Z')}${A.P('#fff2c0', A.ell(0, -9, 2.6, 4), 0.9)}</g>`;
  s += `<g class="p3a-spark">${A.P('#ffd27a', A.circ(-3, -40, 0.9) + A.circ(4, -46, 0.7) + A.circ(-1, -52, 0.6), 0.85)}</g>`;
  s += front.join('');
  return s;
}
/** A log seat: an upright round of log (the sides) or a log lying on its side (the back), 0.3 H to the seat, its foot in the grass. */
function _p3aSeatSvg(kind, seed) {
  const A = GART, r = A.rng('p3a-seat' + seed), bark = ['#5a4028', '#7a5a3a', '#3e2a18'], cut = ['#c8a878', '#a08458', '#e2c89a'];
  let s = A.shadow(kind === 'log' ? 22 : 11, 3.2);
  if (kind === 'log') {
    s += A.P(bark[2], A.rrect(-20, -11.5, 40, 12, 5.6)) + A.P(bark[1], A.rrect(-20, -12.5, 38, 11, 5.4)) + A.S(bark[0], 0.8, 'M-16 -9.6h30M-14 -6h26', 0.6) + A.P('#a08060', A.rect(-18, -12, 34, 1.6), 0.55);
    s += A.P(cut[1], A.ell(18.6, -6.2, 3.8, 5.6)) + A.P(cut[0], A.ell(18.2, -6.4, 3.2, 5)) + A.S(cut[1], 0.5, 'M16.8 -6.4a1.6 2.6 0 1 0 3 0a1.6 2.6 0 1 0 -3 0', 0.8);
  } else {
    s += A.P(bark[2], A.rrect(-8, -12, 16, 12.4, 2)) + A.P(bark[1], A.rrect(-8, -12, 13, 12, 2)) + A.S(bark[0], 0.7, 'M-5 -9v7M-1 -10v8M3 -8v6', 0.6);
    s += A.P(cut[1], A.ell(0, -12, 8, 2.8)) + A.P(cut[0], A.ell(-0.3, -12.3, 7.2, 2.4)) + A.S(cut[1], 0.5, 'M-3.4 -12.3a3.4 1.1 0 1 0 6.8 0a3.4 1.1 0 1 0 -6.8 0', 0.8) + A.P(cut[2], A.ell(-2.6, -12.8, 2, 0.6), 0.6);
  }
  for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * (kind === 'log' ? 46 : 22), h = 2 + r() * 3; s += A.S(r() < 0.5 ? '#5e7a40' : '#7a9a52', 0.9, `M${x.toFixed(1)} 1.2q${(r() - 0.5).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${(r() - 0.5).toFixed(1)} ${(-h).toFixed(1)}`, 0.8); }
  return s;
}
function _p3aPileSvg() {
  const A = GART; let s = A.shadow(14, 3);
  const logs = [[-7, -4], [3, -4], [-2, -11]];
  for (const [x, y] of logs) s += A.P('#4a3420', A.rrect(x - 7, y - 3.4, 14, 6.4, 3)) + A.P('#7a5a3a', A.rrect(x - 7, y - 3.8, 13, 5.6, 2.8)) + A.P('#c8a878', A.ell(x + 6.4, y - 0.8, 2.2, 2.9)) + A.S('#a08458', 0.4, `M${x + 5.4} ${y - 0.8}a1 1.4 0 1 0 2 0a1 1.4 0 1 0 -2 0`, 0.8);
  return s + A.S('#7a9a52', 0.9, 'M-12 1.2q-.4 -2 .2 -3.6M10 1.2q.3 -2 -.4 -3.4', 0.8);
}
/** The fire's seats: out from its drawn footprint, only where a sitter fits (clear of everything drawn and of each other). */
function _p3aSeats(F) {
  const hw = Math.max(0.5, (F.w || 1) / 2), out = [];
  P3_FIRE_SEATS.forEach(([u, dy, kind], k) => {
    const dx = u * (hw + (kind === 'round' ? 1.05 : 0.55)), x = F.x + dx, y = F.y + dy;
    const ok = p3NoFolk(() => p3StandOk(x, y)) && !out.some(q => q && Math.hypot(q.x - x, (q.y - y) * 1.4) < 1.05);
    out.push(ok ? { k, x, y, kind } : null);
  });
  return out;
}
function _p3aKitUp(F) {
  _p3aKitDown();
  if (!F) return;
  try {
    if (F.lit) _p3a.S.push(wdSprite({ id: 'p3a-ring', x: F.x, y: F.y, still: true, ground: true, hit: 0.5, hitUp: 10, label: 'The campfire', svg: _p3aRingSvg(), lift: 0, update() { } }));
    for (const q of F.seats || []) if (q) _p3a.S.push(wdSprite({ id: 'p3a-seat' + q.k, x: q.x, y: q.y + 0.02, z: q.y - 0.08, still: true, ground: true, hit: 0, svg: _p3aSeatSvg(q.kind, q.k), lift: 0, update() { } }));
    if (F.lit) { const px = F.x + 2.35, py = F.y - 0.5; if (p3NoFolk(() => p3StandOk(px, py))) _p3a.S.push(wdSprite({ id: 'p3a-pile', x: px, y: py, still: true, ground: true, hit: 0, svg: _p3aPileSvg(), lift: 0, update() { } })); }
  } catch (e) { /* no stage */ }
  _p3a.glow = false; _p3aGlow();
  if (F.lit) p3SolidsChanged();
}
function _p3aGlow() {
  const F = _p3a.F || (_p3a.G && _p3a.G.F); if (!F || _p3a.glow) return;
  try { if (wdGlow('p3a-glow', '<ellipse cx="0" cy="-12" rx="78" ry="52" fill="#ffb45a" opacity=".13"/><ellipse cx="0" cy="-10" rx="36" ry="24" fill="#ffd27a" opacity=".2"/>', F.x, F.y)) _p3a.glow = true; } catch (e) { /* next tick */ }
}
function _p3aKitDown() {
  const had = _p3a.S.length > 0;
  for (const S of _p3a.S) { try { S.remove(); } catch (e) { /* gone */ } } _p3a.S = [];
  if (had) p3SolidsChanged();
  try { wdGlowOff('p3a-glow'); } catch (e) { /* none */ } _p3a.glow = false;
  _p3aShowOff(); _p3aStickOff();
}
p3On('solids', () => { const F = _p3a.F || (_p3a.G && _p3a.G.F); return F && F.lit && _p3a.S.length ? [{ x0: F.x - 0.5, y0: F.y - 0.26, x1: F.x + 0.5, y1: F.y + 0.12, src: 'the campfire' }] : []; });
/* ---------- where: a fire of the world's by kind, or room to light one by terrain ---------- */
function _p3aDusk(m) { return !!m && (m.tod === 'dusk' || m.tod === 'night'); }
function _p3aFires() {
  const now = performance.now(); if (_p3a.fires && now - _p3a.firesT < 3000) return _p3a.fires;
  let list = []; try { list = gardenAffordThings().concat(typeof gardenKitThings === 'function' ? gardenKitThings() : []); } catch (e) { list = []; }
  _p3a.fires = list.filter(t => t && P3_FIRE_KINDS.includes(t.kind)); _p3a.firesT = now; return _p3a.fires;
}
function _p3aThing(px, py, r) {
  let best = null, bd = r || 3;
  for (const t of _p3aFires()) { const d = Math.hypot(t.x - px, (t.y - py) * 1.3); if (d < bd) { bd = d; best = t; } }
  if (!best) return null;
  let B = { x: best.x, y: best.y, w: best.w || 1 }; try { if (typeof gardenAffordDrawnBase === 'function') B = gardenAffordDrawnBase(best) || B; } catch (e) { /* the plan's */ }
  return { x: B.x, y: B.y, w: Math.max(0.8, Math.min(3, B.w || 1)), kind: best.kind, thing: best.id, lit: false };
}
function _p3aGround(x, y) { try { return /^(open-grass|sand|snow)$/.test(gardenTerrainAt(x, y)); } catch (e) { return false; } }
function _p3aTrunks() { if (_p3a.trunks) return _p3a.trunks; let L = []; try { L = (typeof _gwPaintedTrunks === 'function' ? _gwPaintedTrunks(gardenIslandData()) : []) || []; } catch (e) { L = []; } _p3a.trunks = L.map(b => ({ x: (b.x0 + b.x1) / 2, y: b.y1 })); return _p3a.trunks; }
/** Room for a campfire here: a 3 by 2.5 cell patch free to the feet and clear of everything drawn, on grass, sand or snow in open land, off
 *  lanes, beds and doorways, 2.5 cells from tree trunks, ten from a mill. */
function _p3aRoom(x, y, why) {
  const no = (k) => { if (why) why[k] = (why[k] || 0) + 1; return false; };
  try { if (gardenZoneLockAt(Math.floor(x), Math.floor(y))) return no('locked'); } catch (e) { /* open */ }
  if (!_p3aGround(x, y) || !_p3aGround(x - 1.6, y - 0.3) || !_p3aGround(x + 1.6, y - 0.3)) return no('ground');
  if (_p3aTrunks().some(t => Math.hypot(t.x - x, (t.y - y) * 1.2) < 2)) return no('trunk');
  // (the ring and its seats: 3.2 cells across, from the back seat to just in front of the fire)
  for (const dx of [-1.6, -0.8, 0, 0.8, 1.6]) for (const dy of [-1.5, -0.9, -0.3, 0.3]) {
    const px = x + dx, py = y + dy;
    if (!_p3aGround(px, py)) return no('ground');
    if (typeof _gwFree === 'function' && !_gwFree(px, py)) return no('feet');
    if (typeof _vfpBedAt === 'function' && _vfpBedAt(px, py)) return no('bed');
    if (typeof gardenKitCovers === 'function' && gardenKitCovers(px, py)) return no('kit');
  }
  let things = []; try { things = gardenAffordThings(); } catch (e) { things = []; }
  for (const t of things) {
    if (t.kind === 'mill' && Math.hypot(t.x - x, t.y - y) < 10) return no('mill');
    if (t.door && Math.hypot(t.door.x - x, t.door.y - y) < 2.2) return no('door');
    if (/tree/.test(String(t.kind || '')) && Math.hypot(t.x - x, (t.y - y) * 1.2) < 2) return no('tree');
  }
  for (const [dx, dy] of [[0, 0], [-1.2, 0], [1.2, 0], [0, -1.2], [-0.8, -0.9], [0.8, -0.9]]) if (!p3StandOk(x + dx, y + dy)) return no('drawn');
  return true;
}
/** Where you could light one from here (looked for at most twice a second, when you stand still): the fire's middle, or null. */
/** (in front of you first, so you sit on its west seat facing the fire; then round about) */
const P3_FIRE_TRY = Object.freeze([[1.6, -0.1], [1.6, 0.6], [-1.6, -0.1], [1.2, 1.5], [-1.2, 1.5], [0, 1.9], [2.2, -0.8], [-2.2, -0.8], [0, -2.2], [2.6, 0.9], [-2.6, 0.9]]);
function _p3aSiteNear(px, py, force) {
  const key = Math.round(px * 2) + ',' + Math.round(py * 2), now = performance.now();
  if (_p3a.siteKey !== key || (_p3a.siteDone && now - _p3a.siteT > 4000)) { if (!force && p3Walking()) return null; _p3a.siteKey = key; _p3a.siteK = 0; _p3a.siteDone = false; _p3a.site = null; }
  if (_p3a.siteDone) return _p3a.site;
  if (!force && (now - (_p3a.siteStepT || 0) < 150 || p3Walking())) return null;
  _p3a.siteStepT = now;
  for (let n = 0; n < (force ? P3_FIRE_TRY.length : 3) && _p3a.siteK < P3_FIRE_TRY.length; n++) {
    const [dx, dy] = P3_FIRE_TRY[_p3a.siteK++], x = px + dx, y = py + dy;
    if (p3NoFolk(() => _p3aRoom(x, y))) { _p3a.site = { x, y }; break; }
  }
  if (_p3a.site || _p3a.siteK >= P3_FIRE_TRY.length) { _p3a.siteDone = true; _p3a.siteT = now; }
  return _p3a.site;
}
/* ---------- the prompt's rows: light one, or sit by one ---------- */
p3On('rows', (px, py) => {
  const m = _p3.m; if (!m || (typeof gardenGameBusy === 'function' && gardenGameBusy())) return [];
  if (typeof _gw !== 'undefined' && (_gw.boat || _gw.inRoom)) return [];
  const F = _p3a.F;
  if (F && Math.hypot(F.x - px, (F.y - py) * 1.3) < 2.8) return [{ key: 'p3a-sit', act: 'p3', src: 'p3a:fire', run: () => _p3aStart(F), words: P3_FIRE_SAY.sit, x: F.x, y: F.y, promptY: F.y - 2.2, pri: 0.9 }];
  if (!_p3aDusk(m)) return [];
  const T = _p3aThing(px, py, 3);
  if (T) return [{ key: 'p3a-sit', act: 'p3', src: 'p3a:' + T.thing, run: () => _p3aStart(T), words: P3_FIRE_SAY.sit, x: T.x, y: T.y, promptY: T.y - 2.4, pri: 0.85 }];
  // (open grass is everywhere: it is offered once you have stood a while with nothing else to do here, never in front of a thing's own prompt)
  { const k = px.toFixed(1) + ',' + py.toFixed(1), now = performance.now(); if (_p3a.stillK !== k) { _p3a.stillK = k; _p3a.stillT = now; } if (now - _p3a.stillT < 5000) return []; }
  if (typeof gardenPlayActRows === 'function' && gardenPlayActRows(px, py).length || typeof gardenFolkActRows === 'function' && gardenFolkActRows(px, py).length) return [];
  if (!_p3aGround(px, py)) return [];
  if (gardenPlayThings().some(t => !t.layer && Math.hypot(t.x - px, t.y - py) < 6)) return [];   // (3.1: a fairground, a green, a playground is not open country)
  const site = _p3aSiteNear(px, py); if (!site) return [];
  if (typeof _gdigElse === 'function' && _gdigElse()) return [];   // (net, rod or basket in hand: E is theirs)
  return [{ key: 'p3a-light', act: 'p3', src: 'p3a:light', run: () => _p3aLight(site), words: P3_FIRE_SAY.light, x: px, y: py, promptY: py - 2.4, pri: -0.4 }];   // (it can be lit anywhere: whatever stands here comes first)
});
/** Light a campfire on open ground (one at a time: a new one is lit where you are and the old goes out), and sit by it. */
function _p3aLight(site) {
  const m = _p3.m;
  if (!_p3aDusk(m)) { p3Toast(P3_FIRE_SAY.day, 'flame'); return false; }
  if (!site || !p3NoFolk(() => _p3aRoom(site.x, site.y))) { p3Toast(P3_FIRE_SAY.nowhere, 'flame'); return false; }
  if (m && m.visit) return _p3aStart({ x: site.x, y: site.y, w: 1, kind: 'ring', lit: true, own: true });   // (a friend's garden: their page lights it, as the game's host)
  const F = { x: site.x, y: site.y, w: 1, kind: 'ring', lit: true, own: true, t0: performance.now() };
  F.seats = _p3aSeats(F);
  _p3a.F = F; _p3a.nearT = performance.now();
  _p3aKitUp(F);
  try { gardenSfx('dig'); } catch (e) { /* quiet */ }
  try { _glFx(F.x, F.y - 0.3, 'sparkle', { lift: 20 }); } catch (e) { /* quiet */ }
  p3Ambient(P3_FIRE_SAY.lit, 6000);
  setTimeout(() => _p3aStart(F), 500);
  return true;
}
/** Sit by a fire: the session starts (folk3's engine), with whoever of the folk is up and near. */
function _p3aStart(F) {
  const m = _p3.m; if (!F || !m) return false;
  if (!_p3aDusk(m) && !(F.own && _p3a.F === F)) { p3Toast(P3_FIRE_SAY.day, 'flame'); return false; }
  if (m.visit) { try { gardenValeGameStart('fire', { at: { x: F.x, y: F.y + 1.2 } }); } catch (e) { /* asked */ } return true; }
  if (!F.seats) F.seats = _p3aSeats(F);
  _p3a.pending = F;
  const folk = _p3aFolkFor(F, Math.min(3, F.seats.filter(Boolean).length - 1));
  const ok = gardenValeGameStart('fire', { folk, at: { x: F.x, y: F.y + 1.2 } });
  _p3a.pending = null;
  if (!ok) return false;
  try { const R = _vgm.R; if (R && R.game === 'fire') for (const id of R.folk) { const D = gardenFolkDriven(id), V = p3V(id); if (D && V) { D.gait = 'w'; D.speed = VALE_FOLK_SPEED * (V.row.speed || 1); } } } catch (e) { /* they hurry over */ }   // (they wander over: never a run at night)
  if (folk.length) setTimeout(() => p3Ambient(P3_FIRE_SAY.come, 5000), 1200);
  return true;
}
/** Up to n of the folk who are up and near, free, who get on with each other (Hollin never beside Quince or Thistle). */
function _p3aFolkFor(F, n) {
  if (!(n > 0) || typeof _vfr === 'undefined' || !_vfr.on) return [];
  const near = [];
  for (const V of _vfr.list || []) { if (!p3Out(V.id) || !gardenFolkFree(V.id, 'game') || !valeGamePlays(V.id, 'fire') || V.visit) continue; const d = Math.hypot(V.x - F.x, V.y - F.y); if (d < 22) near.push({ id: V.id, d }); }
  near.sort((a, b) => a.d - b.d);
  const out = [];
  for (const o of near) { if (out.length >= n) break; if (typeof valeGameFolkOk === 'function' && !valeGameFolkOk(out.concat(o.id))) continue; out.push(o.id); }
  return out;
}
/* ---------- the tales: what each code says (every screen works the words out from its own tables) ---------- */
function _p3aWay(F, kind) {
  let best = null, bd = 1e9; try { for (const t of gardenAffordThings()) { if (t.kind !== kind) continue; const d = Math.hypot(t.x - F.x, t.y - F.y); if (d > 3 && d < bd) { bd = d; best = t; } } } catch (e) { best = null; }
  if (!best || typeof _vghDir !== 'function') return '';
  return (typeof _vghFar === 'function' ? _vghFar(bd) + ' ' : '') + _vghDir(F, best) + ' of here';
}
/** The picture cards you could make a tale from: the newest of what you caught, saw and found, a game you won, the weather lately. */
function _p3aCards(m) {
  const out = [], g = _gdG();
  try { const L = Object.entries(g.fl || {}).filter(([id]) => { const d = gardenFishDef(id); return d && d.cat === 'fish'; }).sort((a, b) => String(b[1].l || '').localeCompare(String(a[1].l || ''))).slice(0, 2); for (const [id] of L) { const i = GARDEN_FISH.findIndex(f => f.id === id); if (i >= 0) out.push('f' + i); } } catch (e) { /* none */ }
  try { const L = Object.entries(g.bl || {}).sort((a, b) => String(b[1].l || '').localeCompare(String(a[1].l || ''))).slice(0, 1); for (const [id] of L) { const i = GARDEN_BUGS.findIndex(f => f.id === id); if (i >= 0) out.push('b' + i); } } catch (e) { /* none */ }
  try { const L = Object.entries(g.disc || {}).filter(([k]) => k.startsWith('lf.c.')).sort((a, b) => String(b[1]).localeCompare(String(a[1]))).slice(0, 2); for (const [k] of L) { const i = GARDEN_CREATURES.findIndex(c => c.id === k.slice(5)); if (i >= 0) out.push('c' + i); } } catch (e) { /* none */ }
  try { const ids = typeof _GSF_BY !== 'undefined' ? [..._GSF_BY.keys()] : []; const L = Object.entries(g.disc || {}).filter(([k]) => k.startsWith('td.')).sort((a, b) => String(b[1]).localeCompare(String(a[1]))).slice(0, 1); for (const [k] of L) { const i = ids.indexOf(k.slice(3)); if (i >= 0) out.push('d' + i); } } catch (e) { /* none */ }
  try { const W = _p3W(); const won = VALE_GAME_IDS.filter(id => P3_FIRE_GAMES[id] && Number(W['vr.' + id]) > 0).sort((a, b) => Number(W['vr.' + b]) - Number(W['vr.' + a])); if (won.length) out.push('g' + VALE_GAME_IDS.indexOf(won[0])); } catch (e) { /* none */ }
  let w = 3; try { if (m.season === 'winter' || (m.rain && m.rain.snow)) w = 1; else if (m.rain && (m.rain.now || (m.rain.last && m.now - m.rain.last < 3 * 86400000))) w = 0; else if (m.tod === 'night' || m.tod === 'dusk') w = 2; } catch (e) { w = 2; }
  out.push('w' + w);
  return out.slice(0, 6);
}
/** One card's thing and its picture: { k: the kind letter, thing, pic, art (a small picture for the card) }, or null. */
function _p3aCard(code) {
  const k = String(code || '').charAt(0), i = Number(String(code || '').slice(1));
  if (!/^[fbcdgw]$/.test(k) || !Number.isInteger(i) || i < 0) return null;
  try {
    if (k === 'f') { const d = GARDEN_FISH[i]; if (!d || d.cat !== 'fish') return null; return { k, thing: d.name.toLowerCase(), pic: 'fish', art: () => gardenCatchSvg('fish', d.id, 36, { uid: 'p3af' + d.id }) }; }
    if (k === 'b') { const d = GARDEN_BUGS[i]; if (!d) return null; return { k, thing: d.name.toLowerCase(), pic: /bee/.test(d.id) ? 'bee' : /butterfly|admiral|brimstone|cabbage|moth|dragonfly|damsel|firefly|blue/.test(d.id) ? 'butterfly' : 'beetle', art: () => gardenCatchSvg('bug', d.id, 36, { uid: 'p3ab' + d.id }) }; }
    if (k === 'c') { const d = GARDEN_CREATURES[i]; if (!d) return null; const pic = /fox/.test(d.id) ? 'fox' : /hedgehog/.test(d.id) ? 'hedgehog' : /frog/.test(d.id) ? 'frog' : /otter/.test(d.id) ? 'otter' : /rabbit/.test(d.id) ? 'hare' : /snail/.test(d.id) ? 'snail' : /bee/.test(d.id) ? 'bee' : /mallard|goose/.test(d.id) ? 'duck' : /butterfly|admiral|brimstone|cabbage|moth|dragonfly|firefly/.test(d.id) ? 'butterfly' : /ladybird|beetle/.test(d.id) ? 'beetle' : /cat/.test(d.id) ? 'fox' : 'bird'; return { k, thing: d.name.replace(/^(A very |The )/, '').toLowerCase(), pic, art: () => _p3aPicSvg(pic) }; }
    if (k === 'd') { const ids = typeof _GSF_BY !== 'undefined' ? [..._GSF_BY.keys()] : [], id = ids[i]; if (!id) return null; const d = gardenTideFindDef(id); return { k, thing: d ? d.name.toLowerCase() : 'shell', pic: 'boot', art: () => (typeof gardenTideFindSvg === 'function' ? gardenTideFindSvg(id, 36) : _p3aPicSvg('boot')) }; }
    if (k === 'g') { const id = VALE_GAME_IDS[i]; if (!id || !P3_FIRE_GAMES[id]) return null; return { k, thing: 'game', a: P3_FIRE_GAMES[id], pic: 'hare', art: () => _p3aPicSvg('hare') }; }
    const wk = P3_FIRE_WEATHER[i]; if (!wk) return null; return { k, w: wk, thing: wk, pic: wk === 'rain' ? 'rain' : wk === 'snow' ? 'snowflake' : wk === 'stars' ? 'star' : 'cloud', art: () => _p3aPicSvg(wk === 'rain' ? 'rain' : wk === 'snow' ? 'snowflake' : wk === 'stars' ? 'star' : 'cloud') };
  } catch (e) { return null; }
}
function _p3aPicSvg(pic) { const P = P3_SHADOWS[pic]; return P ? `<svg viewBox="-17 -29 34 32" width="36" height="34" aria-hidden="true"><path d="${P.d}" fill="#5a4630"/></svg>` : ''; }
function _p3aCardWords(c, role) {
  if (!c) return '';
  if (c.k === 'w') return P3_MAKE_WEATHER[c.w][role];
  const o = { thing: c.thing, a: c.a || p3A(c.thing) }, t = P3_MAKE[c.k][role];
  return _p3mFill(t, o);
}
/** A tale from its code: { key (heard), name, lines, pics } or null. h<i> a tale told again, v<i> the teller's own, m<card>x<card>x<card>. */
function _p3aTale(code, teller, F, who) {
  const s = String(code || '');
  if (/^h\d{1,2}$/.test(s)) { const T = P3_FIRESIDE[Number(s.slice(1))]; return T ? { key: 'h-' + T.id, name: T.name, lines: T.lines.slice(), pics: T.pics } : null; }
  if (/^v\d$/.test(s)) {
    const L = P3_TALES[teller], T = L && L[Number(s.slice(1))]; if (!T) return null;
    let lines = T.lines.slice(); if (T.hint) { const way = F ? _p3aWay(F, T.hint) : ''; lines = way ? lines.map(l => l.replace('{way}', way)) : T.alt.slice(); }
    return { key: 'v-' + teller + '-' + s.slice(1), name: T.name, lines, pics: T.pics };
  }
  const mm = /^m([fbcdgw]\d{1,3})x([fbcdgw]\d{1,3})x([fbcdgw]\d{1,3})$/.exec(s);
  if (mm) {
    const C = [mm[1], mm[2], mm[3]].map(_p3aCard); if (C.some(c => !c)) return null;
    return { key: 'm-' + s.slice(1), name: who === 'You' ? 'Your made-up tale' : (who ? who + '’s' : 'A') + ' made-up tale', mk: 1, lines: [_p3aCardWords(C[0], 'open'), _p3aCardWords(C[1], 'mid'), _p3aCardWords(C[2], 'end')], pics: C.map(c => [c.pic]) };
  }
  return null;
}
/** The tales you have heard that can be told again by a fire (their story heard, or heard at a fire before). */
function _p3aHeard() {
  const W = _p3W(), out = [];
  P3_FIRESIDE.forEach((T, i) => { const seen = (typeof wdTaleSeen === 'function' && wdTaleSeen(T.tale)) || !!W['p3t.h-' + T.id]; if (seen) out.push({ code: 'h' + i, T }); });
  return out;
}
/* ---------- the shadow show and your marshmallow ---------- */
function _p3aShow(F, pics, seed) {
  if (!F) return;
  const svg = _p3aPics(pics, seed);
  try {
    if (_p3a.show) { wdArt(_p3a.show, svg); return; }
    _p3a.show = wdSprite({ id: 'p3a-show', x: F.x, y: F.y + 0.06, still: true, ground: true, hit: 0, svg, lift: 0, update() { } });
  } catch (e) { /* only pictures */ }
}
function _p3aShowOff() { if (_p3a.show) { try { _p3a.show.remove(); } catch (e) { /* gone */ } _p3a.show = null; } }
const P3_MM_COL = Object.freeze(['#f6f2ea', '#f2e6c8', '#e8b45a', '#b8743a', '#3a2a20']);
/** The marshmallow on its stick, from your seat to the fire's edge (redrawn only when its colour changes). */
function _p3aStickSvg(F, seat, st) {
  const W = GARDEN_WORLD, dx = (F.x - seat.x) * W.cellW, dy = (F.y - seat.y) * W.cellH, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const hx = ux * 9, hy = uy * 4 - 20, tx = ux * Math.max(18, L - 16), ty = uy * Math.max(18, L - 16) - 26, c = P3_MM_COL[Math.max(0, Math.min(4, st))];
  let s = `<path d="M${hx.toFixed(1)} ${hy.toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="#6e4c2a" stroke-width="1.6" stroke-linecap="round"/><path d="M${(hx - 0.5).toFixed(1)} ${(hy - 0.5).toFixed(1)}L${(tx - 0.5).toFixed(1)} ${(ty - 0.5).toFixed(1)}" stroke="#a88456" stroke-width=".5" opacity=".7"/>`;
  s += `<ellipse cx="${tx.toFixed(1)}" cy="${(ty - 0.6).toFixed(1)}" rx="3.6" ry="3" fill="${c}"/><ellipse cx="${(tx - 1.1).toFixed(1)}" cy="${(ty - 1.6).toFixed(1)}" rx="1.4" ry=".8" fill="#ffffff" opacity="${st >= 4 ? 0.1 : 0.5}"/>`;
  if (st >= 4) s += `<g class="p3a-smoke"><ellipse cx="${(tx + 1).toFixed(1)}" cy="${(ty - 9).toFixed(1)}" rx="4" ry="3" fill="#8a8480" opacity=".35"/><ellipse cx="${(tx + 3).toFixed(1)}" cy="${(ty - 16).toFixed(1)}" rx="5" ry="3.6" fill="#a8a29c" opacity=".25"/></g>`;
  return s;
}
function _p3aStick(F, seat, st) {
  if (!F || !seat) return;
  const svg = _p3aStickSvg(F, seat, st);
  try { if (_p3a.stick) { wdArt(_p3a.stick, svg); return; } _p3a.stick = wdSprite({ id: 'p3a-stick', x: seat.x, y: seat.y + 0.03, still: true, ground: true, hit: 0, svg, lift: 0, update() { } }); } catch (e) { /* no stick */ }
}
function _p3aStickOff() { if (_p3a.stick) { try { _p3a.stick.remove(); } catch (e) { /* gone */ } _p3a.stick = null; } }
/** How a marshmallow came out after this long over the fire: 1 pale, 2 golden, 3 toasty, 4 burnt. */
function _p3aDone(secs) { return secs < 2.6 ? 1 : secs < 6.2 ? 2 : secs < 8.8 ? 3 : 4; }
function _p3aMmStart(seat, F) { if (_p3a.mm && _p3a.mm.t0) return; _p3a.mm = { t0: performance.now(), st: 0, seat, F }; _p3aStick(F, seat, 0); }
/** Each frame while yours is in the fire: its colour as it toasts; burnt after a while whatever you do. Returns the outcome when out. */
function _p3aMmFrame() {
  const M = _p3a.mm; if (!M || !M.t0 || M.out) return 0;
  const secs = (performance.now() - M.t0) / 1000, st = secs < 1 ? 0 : _p3aDone(secs) === 4 && secs < 9.4 ? 3 : _p3aDone(secs);
  if (st !== M.st) { M.st = st; _p3aStick(M.F, M.seat, st); }
  if (secs > 11.5) return _p3aMmOut();
  return 0;
}
function _p3aMmOut() {
  const M = _p3a.mm; if (!M || !M.t0 || M.out) return M && M.out || 0;
  M.out = _p3aDone((performance.now() - M.t0) / 1000);
  _p3aStick(M.F, M.seat, M.out);
  setTimeout(() => { if (_p3a.mm === M) _p3aStickOff(); }, 2600);
  p3Ambient(P3_FIRE_SAY.mm[M.out], 4200);
  try { wdSound(M.out === 4 ? [[220, 0.2, 'sawtooth', 0.012]] : [[660, 0.12, 'triangle', 0.025], [880, 0.16, 'triangle', 0.02, 0.1]]); } catch (e) { /* quiet */ }
  if (M.out === 2) { const W = _p3W(); if (!W.p3mmg) { W.p3mmg = _p3Today(); _p3Save(); } if (p3Grant('toasting-fork', { 'decor:p3-toasting-fork': 1 })) setTimeout(() => p3Toast(P3_FIRE_SAY.fork, 'gift'), 1800); }
  return M.out;
}
/* ---------- the line in the talk card, on every screen ---------- */
function _p3aSay(who, text, onGo) {
  try {
    const vill = VALE_FOLK_ROW.has(who);
    wdTalk({ name: vill ? p3Name(who) : who, art: vill ? p3Art(who) : '', lines: [text], actions: [], at: null, bye: 'Go on', p3fire: 1, onClose: onGo || null });
    if (_wd.talk) _wd.talk.o.p3fire = 1;
  } catch (e) { /* only words */ }
}
function _p3aSayOff() { try { if (typeof _wd !== 'undefined' && _wd.talk && _wd.talk.o && _wd.talk.o.p3fire) wdTalkClose(true); } catch (e) { /* closed */ } }
/** A tale heard (each screen its own): on the Vale tales list, 1 XP when new, and the story stone and the bench as they add up. */
function _p3aHeardOne(T, by) {
  if (!T || !T.key) return;
  const W = _p3W(), k = 'p3t.' + T.key; if (W[k]) return;
  W[k] = _p3Today() + (T.mk && by ? '|' + String(by).slice(0, 16) : ''); _p3Save();
  try { if (typeof _grGive === 'function') _grGive('p3.tale.' + T.key.slice(0, 40), { x: 1 }); } catch (e) { /* not ready */ }
  const n = Object.keys(W).filter(q => q.startsWith('p3t.')).length;
  if (n >= 5 && p3Grant('story-stone', { 'decor:p3-story-stone': 1 })) setTimeout(() => p3Toast(P3_FIRE_SAY.stone, 'gift'), 2200);
  if (n >= 10 && p3Grant('fireside-bench', { 'decor:p3-fireside-bench': 1 })) setTimeout(() => p3Toast(P3_FIRE_SAY.bench, 'gift'), 2600);
}
/* ---------- the session: folk3's engine game, the host's side ---------- */
function _p3aSeatOfFolk(R, id) { return R.data.folkSeat ? R.data.folkSeat.get(id) : null; }
function _p3aFreeSeat(R, order) {
  const taken = new Set([...R.data.folkSeat.values()].map(q => q.k).concat([...R.people.values()].filter(p => !p.left && p.seat != null).map(p => p.seat)));
  for (const k of order) { const q = R.F.seats[k]; if (q && !taken.has(k)) return k; }
  return -1;
}
/** E while you sit by the fire: your marshmallow in, then out (true when there was one to see to). */
function p3FireKey() {
  try {
    const R = _vgm.R, p = R && R.game === 'fire' && R.data && R.data.ph === 'm' ? R.people.get(_vgMeSlot()) : null;
    if (p) { if (p.mm) return false; _p3aMmPress(R, p, _gw.px, _gw.py); return true; }
    const G = _vgm.G; if (G && G.game === 'fire' && G.data && G.data.ph === 'm' && !G.data.mm) { _p3aMmPressGuest(G, _gw.px, _gw.py); return true; }
  } catch (e) { /* stand up */ }
  return false;
}
/** Sit down on your seat (walk there, then sit facing the fire). */
function _p3aSitMe(F, seat) {
  if (!F || !seat || typeof gartActRun !== 'function') return;
  const deg = Math.round(Math.atan2((F.y - seat.y) * 30, (F.x - seat.x) * 48) * 180 / Math.PI);
  const lift = typeof _gaSeatLift === 'function' ? _gaSeatLift({ seat: 0.32 }) : 6;
  try { gartActRun('sit', { act: 'sit', kind: 'log-seat', name: 'the log seat', x: seat.x, y: seat.y, stand: { x: seat.x, y: seat.y }, deg, seated: true, lift }); } catch (e) { /* standing is fine */ }
}
function _p3aState(R) {
  const D = R.data, turn = D.turn ? (D.turn.w != null ? 'p' + D.turn.w : 'v' + D.turn.v) : 'n';
  return [D.ph, D.k < 0 ? 0 : D.k, turn, D.tale ? D.code : 'n', Math.max(0, D.line)].join('_');
}
function _p3aNextTurn(R) {
  const D = R.data; D.tale = null; D.code = ''; D.line = -1; D.pick = null; _p3aSayOff();
  for (;;) {
    D.k++;
    if (D.k >= D.turns.length || D.told >= 4) { D.ph = 'e'; D.turn = null; R.dirty = true; return; }
    const t = D.turns[D.k];
    if (t.w != null) { const p = R.people.get(t.w); if (!p || p.left) continue; D.turn = t; D.pickT = performance.now(); R.dirty = true; if (t.w === _vgMeSlot()) _p3aPickMine(R); return; }
    if (!R.folk.includes(t.v)) continue;
    const L = P3_TALES[t.v]; if (!L) continue;
    const W = _p3W(), i = W['p3t.v-' + t.v + '-0'] && !W['p3t.v-' + t.v + '-1'] ? 1 : W['p3t.v-' + t.v + '-1'] && !W['p3t.v-' + t.v + '-0'] ? 0 : p3Seed(t.v, _p3Today()) % L.length;
    D.turn = t; _p3aBegin(R, 'v' + i); return;
  }
}
/** A tale starts (the host decides): its first line now, the rest as the host's clock says. */
function _p3aBegin(R, code) {
  const D = R.data, t = D.turn; if (!t) return false;
  const T = _p3aTale(code, t.v || '', R.F, t.w != null ? _vgName(t.w) : ''); if (!T) return false;
  D.tale = T; D.code = code; D.line = 0; D.lineT = performance.now(); D.told++; R.dirty = true;
  if (t.w != null) { const p = R.people.get(t.w); if (p) p.score = (p.score || 0) + 1; }
  for (const id of R.folk) { const Dv = gardenFolkDriven(id); if (Dv) { Dv.pose = id === t.v ? 'tell' : 'sit'; const V = p3V(id); if (V) V.drawn = ''; } }
  _p3aLine(R);
  return true;
}
function _p3aLine(R) {
  const D = R.data, T = D.tale; if (!T) return;
  const t = D.turn, who = t.v || (t.w === _vgMeSlot() ? 'You' : _vgName(t.w));
  _p3aShow(R.F, T.pics[D.line] || T.pics[0], T.key + D.line);
  _p3aSay(who, T.lines[D.line], () => { if (_vgm.R === R && R.data.tale === T && !_vgFriends()) R.data.lineT = performance.now() - 7000; });   // (alone: "Go on" moves it on)
  if (D.line === 0) _p3aHeardOne(T, t.w != null && t.w !== _vgMeSlot() ? _vgName(t.w) : t.w === _vgMeSlot() ? 'you' : '');
}
/** Your turn (host): the picker. A friend's turn: their screen shows theirs, and their pick comes as gm|act v. */
function _p3aPickMine(R) {
  if (_p3a.pick) return;
  _p3a.pick = { R };
  _p3aPicker((code) => {
    _p3a.pick = null;
    if (_vgm.R !== R || !R.data.turn || R.data.turn.w !== _vgMeSlot() || R.data.tale) return;
    if (!code || !_p3aBegin(R, code)) _p3aNextTurn(R);
  });
}
/** The picker (host or guest): a tale you have heard, or Make one up from your picture cards; done(code or ''). */
function _p3aPicker(done) {
  const m = _p3.m || _p3M(), heard = _p3aHeard();
  const pickTale = (T) => { T.say(P3_FIRE_SAY.tell, heard.slice(-4).map((h, k) => ({ label: h.T.name, primary: k === 0, run: () => { wdTalkClose(true); done(h.code); } })).concat([{ label: P3_FIRE_SAY.makeUp, run: (T2) => _p3aMakeUp(T2, done) }])); };
  const acts = [];
  if (heard.length) acts.push({ label: P3_FIRE_SAY.tell, primary: true, run: (T) => pickTale(T) });
  acts.push({ label: P3_FIRE_SAY.makeUp, primary: !heard.length, run: (T) => _p3aMakeUp(T, done) });
  try { wdTalk({ name: 'Your turn', art: '', lines: [P3_FIRE_SAY.yourTurn], actions: acts, at: null, bye: P3_FIRE_SAY.pass, onClose: () => done('') }); } catch (e) { done(''); }
  void m;
}
function _p3aMakeUp(T, done) {
  const m = _p3.m || _p3M(), cards = _p3aCards(m).map(c => ({ c, C: _p3aCard(c) })).filter(o => o.C);
  if (cards.length < 3) { T.say(P3_FIRE_SAY.noCards, [{ label: P3_FIRE_SAY.pass, run: () => { wdTalkClose(true); done(''); } }]); return; }
  const chain = [];
  T.o.onClose = () => done('');
  T.say(P3_FIRE_SAY.pick, []);
  const go = T.el.querySelector('.wd-talk-go'), box = document.createElement('div'); box.className = 'wd-give p3-give p3a-cards';
  for (const o of cards) {
    const label = o.C.k === 'w' ? P3_MAKE_WEATHER[o.C.w].card : _p3mFill(P3_MAKE[o.C.k].card, { thing: o.C.thing });
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wd-give-b p3a-card'; b.title = label; b.setAttribute('aria-label', label);
    try { b.innerHTML = o.C.art() + `<small>${esc(label)}</small>`; } catch (e) { b.textContent = label; }
    b.onclick = () => {
      if (chain.length >= 3 || chain.includes(o.c)) return;
      chain.push(o.c); b.disabled = true; b.classList.add('is-on'); b.dataset.n = String(chain.length);
      const t = T.el.querySelector('.wd-talk-t'); if (t) t.textContent = chain.length < 3 ? P3_FIRE_SAY.picked(chain.length) : 'There. Off you go.';
      if (chain.length === 3) { T.o.onClose = null; setTimeout(() => { wdTalkClose(true); done('m' + chain.join('x')); }, 500); }
    };
    box.appendChild(b);
  }
  go.parentNode.insertBefore(box, go);
}
/* ---------- your move at the fire, whichever way you press it: the prompt's E when you stand, or, sat on your log (where E would stand
   you up and the prompt rests), the little button above the toolbar and E for it ---------- */
function _p3aMmPress(R, p, px, py) {
  const F = R.F; if (!F || !p || p.mm) return;
  if (_p3a.mm && _p3a.mm.t0) { const out = _p3aMmOut(); if (out) { p.mm = out; p.n = _p3aN(p); R.dirty = true; } }
  else _p3aMmStart(F.seats[p.seat] || { x: px, y: py }, F);
  _p3aActSync();
}
function _p3aMmPressGuest(G, px, py) {
  const D = G && G.data, F = G && G.F; if (!D || !F || D.mm) return;
  if (_p3a.mm && _p3a.mm.t0) { const out = _p3aMmOut(); if (out && !D.mm) { D.mm = out; try { gardenLiveFx('gm', 'act', { i: G.i, n: out }); } catch (e) { /* alone */ } } }
  else _p3aMmStart(F.seats[D.seat] || { x: px, y: py }, F);
  _p3aActSync();
}
/** What you can do at the fire right now: { label, run } or null. */
function _p3aActNow() {
  if (typeof _gw === 'undefined') return null;
  const R = typeof _vgm !== 'undefined' ? _vgm.R : null, G = typeof _vgm !== 'undefined' ? _vgm.G : null;
  if (R && R.game === 'fire' && !R.over && R.phase === 'play' && R.data) {
    const p = R.people.get(_vgMeSlot()), D = R.data; if (!p || p.left) return null;
    if (D.ph === 'm' && !p.mm) return { label: _p3a.mm && _p3a.mm.t0 ? P3_FIRE_SAY.takeOut : P3_FIRE_SAY.toast, run: () => _p3aMmPress(R, p, _gw.px, _gw.py) };
    if (D.ph === 't' && D.turn && D.turn.w === _vgMeSlot() && !D.tale && !_p3a.pick) return { label: P3_FIRE_SAY.tell, run: () => _p3aPickMine(R) };
    return null;
  }
  if (G && G.game === 'fire' && !G.over && G.joined && G.phase === 2 && G.data) {
    if (G.data.ph === 'm' && !G.data.mm) return { label: _p3a.mm && _p3a.mm.t0 ? P3_FIRE_SAY.takeOut : P3_FIRE_SAY.toast, run: () => _p3aMmPressGuest(G, _gw.px, _gw.py) };
    return null;
  }
  return null;
}
function _p3aActSync() { const A = _p3aActNow(); _p3aBar(A); }
/** The button above the toolbar (redrawn only when its words change), and E for it while it shows and no talk card is open. */
function _p3aBar(A) {
  _p3a.act = A || null;
  const box = typeof _ghBox === 'function' ? _ghBox() : null;
  if (!A || !box) { if (_p3a.bar) { _p3a.bar.remove(); _p3a.bar = null; } return; }
  let b = _p3a.bar;
  if (!b || !b.isConnected) { b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-primary p3a-actbar'; b.addEventListener('pointerdown', (ev) => ev.stopPropagation()); b.onclick = (ev) => { ev.stopPropagation(); if (_p3a.act) _p3a.act.run(); }; box.appendChild(b); _p3a.bar = b; b._t = ''; }
  if (b._t !== A.label) { b._t = A.label; b.innerHTML = esc(A.label) + ' <kbd>E</kbd>'; }
  if (!_p3a.keys) {
    _p3a.keys = true;
    window.addEventListener('keydown', (ev) => {
      if (!_p3a.act || !_p3a.bar || (ev.key !== 'e' && ev.key !== 'E') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const tg = ev.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
      if ((typeof _wd !== 'undefined' && _wd.talk) || (typeof gardenSceneBusy === 'function' && gardenSceneBusy())) return;   // (a talk card has the key: Go on)
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      ev.preventDefault(); ev.stopPropagation();
      if (!ev.repeat) _p3a.act.run();
    }, true);
  }
}
valeGameAdd('fire', {
  late: true,
  can(at) {
    const m = _p3.m || _p3M(); if (!m) return 'not here';
    const F = _p3a.pending || (_p3a.F && Math.hypot(_p3a.F.x - at.x, _p3a.F.y - at.y) < 4 ? _p3a.F : null);
    if (F) return '';
    if (!_p3aDusk(m)) return P3_FIRE_SAY.day;
    if (_p3aThing(at.x, at.y, 4)) return '';
    return p3NoFolk(() => _p3aRoom(at.x, at.y - 1.2) || !!_p3aSiteNear(at.x, at.y - 1.2, true)) ? '' : P3_FIRE_SAY.nowhere;
  },
  askAt() { return ''; },
  finding() { return 'Settling round the fire...'; },
  setup(R, done) {
    const at = { x: R.at.x, y: R.at.y - 1.2 };
    let F = _p3a.pending || (_p3a.F && Math.hypot(_p3a.F.x - at.x, _p3a.F.y - at.y) < 4 ? _p3a.F : null) || _p3aThing(at.x, at.y, 4);
    if (!F) { const s = p3NoFolk(() => _p3aRoom(at.x, at.y)) ? at : _p3aSiteNear(at.x, at.y, true); if (s) F = { x: s.x, y: s.y, w: 1, kind: 'ring', lit: true, own: true, t0: performance.now() }; }   // (a friend asked for one: lit where they are)
    if (!F) { done(false, P3_FIRE_SAY.nowhere); return; }
    if (!F.seats) F.seats = _p3aSeats(F);
    if (_p3a.F !== F || !_p3a.S.length) { _p3a.F = F; _p3aKitUp(F); }
    _p3a.nearT = performance.now();
    R.F = F; R.at = { x: F.x, y: F.y + 1.2 };
    R.data = { ph: 'r', k: -1, turns: [], turn: null, tale: null, code: '', line: -1, lineT: 0, told: 0, folkSeat: new Map(), mmT: 0, mmFolk: new Map() };
    R.folk.forEach((id, k) => { const kk = P3_FIRE_FOLK.find(s => F.seats[s] && ![...R.data.folkSeat.values()].some(q => q.k === s) && s !== 0); if (kk != null) R.data.folkSeat.set(id, F.seats[kk]); });
    for (const p of R.people.values()) { p.seat = _p3aFreeSeat(R, P3_FIRE_PEOPLE); p.n = _p3aN(p); }
    const me = R.people.get(_vgMeSlot()); if (me && me.seat >= 0) setTimeout(() => _p3aSitMe(F, F.seats[me.seat]), 200);
    done(true);
  },
  gather(R) { return R.folk.map(id => { const q = _p3aSeatOfFolk(R, id); return q ? { x: q.x, y: q.y } : _vgBeside(R.at, 1); }); },
  ready(R) {
    for (const id of R.folk) {
      const D = gardenFolkDriven(id), V = p3V(id), q = _p3aSeatOfFolk(R, id); if (!D || !V) continue;
      const sit = () => { const D2 = gardenFolkDriven(id); if (!D2) return; D2.pose = _vgm.R === R && R.data.ph === 'm' ? 'toast' : 'sit'; D2.face = { x: R.F.x, y: R.F.y }; D2.lift = q ? _vfrSeatLift(V, { seat: 0.32 }) : 0; V.drawn = ''; };
      if (q && Math.hypot(V.x - q.x, V.y - q.y) > 0.45) { gardenFolkDrive(id, { by: 'game', to: { x: q.x, y: q.y }, gait: 'w', pass: true, noTalk: true, face: { x: R.F.x, y: R.F.y }, then: sit }); continue; }   // (the last steps straight: a log seat is low, they step over the grass to it)
      sit();
    }
  },
  readyLine() { return { line: 'Everyone finds a seat round the fire.', big: '' }; },
  go(R) {
    const D = R.data; D.ph = 'm'; D.mmT = performance.now(); R.dirty = true;
    R.folk.forEach((id, k) => { const Dv = gardenFolkDriven(id); if (Dv && !Dv.to) Dv.pose = 'toast'; p3HoldProp(id, ''); D.mmFolk.set(id, { at: performance.now() + (4 + k * 2.2 + (p3Seed(id, _p3Today()) % 3)) * 1000, out: id === 'pip' ? 4 : 2 + (p3Seed('mm' + id, _p3Today()) % 3 === 0 ? 1 : 0) }); });
  },
  tick(R, dt, now) {
    const D = R.data;
    _p3aActSync();
    // late joiners get a seat; seats and marshmallows go out in the people rows
    for (const p of R.people.values()) { if (p.left) continue; if (p.seat == null || p.seat < 0) { p.seat = _p3aFreeSeat(R, P3_FIRE_PEOPLE); if (p.seat >= 0) { p.n = _p3aN(p); R.dirty = true; } } }
    if (D.ph === 'm') {
      for (const [id, f] of D.mmFolk) if (!f.done && now >= f.at) { f.done = true; const Dv = gardenFolkDriven(id); if (Dv) { Dv.pose = 'sit'; const V = p3V(id); if (V) V.drawn = ''; } if (id === 'pip' || p3Seed('mmsay' + id, _p3Today()) % 2 === 0) p3Ambient(`${p3Name(id)}: “${P3_MM_FOLK[id] || P3_MM_FOLK.tam}”`, 3800); }
      const me = R.people.get(_vgMeSlot());
      if (me && !me.left && _p3a.mm && _p3a.mm.t0 && !me.mm) { const out = _p3aMmFrame(); if (out) { me.mm = out; me.n = _p3aN(me); R.dirty = true; } }
      const people = [...R.people.values()].filter(p => !p.left), allIn = people.every(p => p.mm), folkIn = [...D.mmFolk.values()].every(f => f.done);
      if ((allIn && folkIn && now - D.mmT > 6000) || now - D.mmT > 26000) {
        D.ph = 't'; D.k = -1; D.turns = people.map(p => ({ w: p.w })).slice(0, 3).concat(R.folk.map(id => ({ v: id })));
        if (_p3a.mm && !_p3a.mm.out) _p3aMmOut();
        p3Ambient(P3_FIRE_SAY.tales, 3600); R.dirty = true;
        setTimeout(() => { if (_vgm.R === R && R.data.ph === 't' && R.data.k < 0) _p3aNextTurn(R); }, 2400);
      }
      return;
    }
    if (D.ph === 't') {
      if (D.k < 0) return;
      if (!D.tale) { if (D.turn && D.turn.w != null && now - D.pickT > 45000) _p3aNextTurn(R); return; }   // (thinking a long while: the next one goes)
      if (now - D.lineT > 7000) {
        if (D.line + 1 < D.tale.lines.length) { D.line++; D.lineT = now; R.dirty = true; _p3aLine(R); }
        else if (now - D.lineT > 8200) { for (const id of R.folk) { const Dv = gardenFolkDriven(id); if (Dv && Dv.pose === 'tell') { Dv.pose = 'sit'; const V = p3V(id); if (V) V.drawn = ''; } } _p3aNextTurn(R); }
      }
    }
  },
  done(R) { return R.data.ph === 'e' || !!R.giveUp; },
  result(R) {
    _p3aSayOff(); _p3aShowOff();
    const out = [];
    for (const p of R.people.values()) if (!p.left) out.push({ w: p.w, score: p.score || 0, place: 1, tie: true, words: (p.score || 0) === 1 ? '1 tale' : (p.score || 0) + ' tales' });
    for (const id of R.folk) out.push({ v: id, place: 1, tie: true, score: 0 });
    return out;
  },
  clear(R) { _p3aSayOff(); _p3aShowOff(); _p3aStickOff(); _p3a.mm = null; _p3aBar(null); if (_p3a.pick) { _p3a.pick = null; try { if (_wd.talk && _wd.talk.o && _wd.talk.o.name === 'Your turn') wdTalkClose(true); } catch (e) { /* closed */ } } if (R.F && !R.F.own) { _p3aKitDown(); if (_p3a.F === R.F) _p3a.F = null; } },
  line(R, me) {
    const D = R.data;
    if (D.ph === 'm') { const p = R.people.get(me); return p && p.mm ? P3_FIRE_SAY.mmWait : _p3a.mm && _p3a.mm.t0 ? P3_FIRE_SAY.mmHold : P3_FIRE_SAY.mmLine; }
    if (D.ph === 't') { if (D.turn && D.turn.w === me && !D.tale) return P3_FIRE_SAY.yourTurn; if (D.turn && !D.tale) return P3_FIRE_SAY.wait(D.turn.w != null ? _vgName(D.turn.w) : p3Name(D.turn.v)); return D.tale ? D.tale.name : P3_FIRE_SAY.tales; }
    return '';
  },
  big(R) { const D = R.data, me = R.people.get(_vgMeSlot()); if (D.ph === 'm') return me && me.mm ? P3_FIRE_SAY.mmBig[me.mm] : _p3a.mm && _p3a.mm.t0 ? P3_FIRE_SAY.mmBig[Math.max(1, _p3a.mm.st || 1)] : ''; return ''; },
  meter() { return 0; },
  rows(R, px, py, me) {
    const D = R.data, p = R.people.get(me), F = R.F; if (!p || !F) return [];
    if (D.ph === 'm' && !p.mm) return [{ key: 'p3a-mm', act: 'game', src: 'p3a', run: () => _p3aMmPress(R, p, px, py), words: _p3a.mm && _p3a.mm.t0 ? P3_FIRE_SAY.takeOut : P3_FIRE_SAY.toast, x: px, y: py, pri: 3 }];
    if (D.ph === 't' && D.turn && D.turn.w === me && !D.tale && !_p3a.pick) return [{ key: 'p3a-tell', act: 'game', src: 'p3a', run: () => _p3aPickMine(R), words: P3_FIRE_SAY.tell, x: px, y: py, pri: 3 }];
    return [];
  },
  /** A friend's move: n their marshmallow (1 to 4), v their tale's code. */
  act(R, w, ev) {
    const D = R.data, p = R.people.get(w); if (!p) return false;
    if (Number.isInteger(ev.n) && ev.n >= 1 && ev.n <= 4 && D.ph === 'm' && !p.mm) { p.mm = ev.n; p.n = _p3aN(p); return true; }
    if (typeof ev.v === 'string' && D.ph === 't' && D.turn && D.turn.w === w && !D.tale) { if (ev.v === 'pass' || !_p3aBegin(R, ev.v)) _p3aNextTurn(R); return true; }
    return false;
  },
  folkWord(R) { return _p3aState(R).slice(0, 64); },
  wire(R) { const F = R.F; return F ? [[0, Math.max(0, Math.min(9999, Math.round(F.x * 10))), F.lit ? 1 : 0], [1, Math.max(0, Math.min(9999, Math.round(F.y * 10))), Math.max(0, Math.min(99, Math.round((F.w || 1) * 10)))]] : null; },
  doneLine(R) { const L = P3_FIRE_SAY.done; return L[(p3Seed('fire', _p3Today()) + (R && R.data ? R.data.told : 0)) % L.length]; },
  doneWords() { return 'What a lovely evening.'; },
  reward() { return ''; },
  words(score) { return score === 1 ? '1 tale' : score + ' tales'; },
  /* ---------- a friend's screen ---------- */
  gStart(G, ev) {
    const l = Array.isArray(ev.l) ? ev.l : [], a = l.find(r => r[0] === 0), b = l.find(r => r[0] === 1);
    const F = a && b ? { x: a[1] / 10, y: b[1] / 10, w: (b[2] || 10) / 10, lit: !!a[2], kind: a[2] ? 'ring' : 'fire' } : { x: G.at.x, y: G.at.y - 1.2, w: 1, lit: true, kind: 'ring' };
    F.seats = _p3aSeats(F);
    G.F = F; G.data = { st: '', k: -2, code: '', line: -1, seat: -1, mm: 0, picked: -1 };
    _p3a.G = G; _p3aKitUp(F);
  },
  gState(G, ev) {
    const D = G.data, F = G.F; if (!D || !F) return;
    const mine = (G.people || []).find(r => r[0] === _vgMeSlot());
    if (mine) { const seat = Math.floor(mine[2] / 10), mm = mine[2] % 10; if (seat !== D.seat && F.seats[seat]) { D.seat = seat; _p3aSitMe(F, F.seats[seat]); } if (mm && !D.mm) D.mm = mm; }
    const st = String(ev.v || ''); if (st === D.st) return; D.st = st;
    const [ph, ks, turn, code, ls] = st.split('_'), k = Number(ks) || 0, line = Number(ls) || 0;
    D.ph = ph; D.turn = turn;
    if (ph === 't' && turn === 'p' + _vgMeSlot() && code === 'n' && D.picked !== k) { D.picked = k; _p3aPicker((c) => { try { gardenLiveFx('gm', 'act', { i: G.i, v: c || 'pass' }); } catch (e) { /* alone */ } }); }
    if (ph === 't' && code && code !== 'n' && (code !== D.code || line !== D.line || k !== D.k)) {
      const tv = turn.charAt(0) === 'v' ? turn.slice(1) : '', tw = turn.charAt(0) === 'p' ? Number(turn.slice(1)) : null;
      const who = tv || (tw === _vgMeSlot() ? 'You' : _vgName(tw)), T = _p3aTale(code, tv, F, tw != null ? _vgName(tw) : '');
      D.code = code; D.line = line; D.k = k;
      if (T) { _p3aShow(F, T.pics[line] || T.pics[0], T.key + line); _p3aSay(who, T.lines[Math.min(line, T.lines.length - 1)]); if (line === 0) _p3aHeardOne(T, tw != null && tw !== _vgMeSlot() ? _vgName(tw) : ''); }
    }
    if (ph === 'e') { _p3aSayOff(); _p3aShowOff(); }
  },
  gFrame() { const now = performance.now(); if (now - (_p3a.barT || 0) > 200) { _p3a.barT = now; _p3aActSync(); } const M = _p3a.mm, G = _p3a.G; if (!M || !G || !G.data) return; const out = _p3aMmFrame(); if (out && !G.data.mm) { G.data.mm = out; try { gardenLiveFx('gm', 'act', { i: G.i, n: out }); } catch (e) { /* alone */ } } },
  gRows(G, px, py) {
    const D = G.data, F = G.F; if (!D || !F) return [];
    if (D.ph === 'm' && !D.mm) return [{ key: 'p3a-mm', act: 'game', src: 'p3a', run: () => _p3aMmPressGuest(G, px, py), words: _p3a.mm && _p3a.mm.t0 ? P3_FIRE_SAY.takeOut : P3_FIRE_SAY.toast, x: px, y: py, pri: 3 }];
    return [];
  },
  gLine(G) { const D = G.data || {}; if (D.ph === 'm') return D.mm ? P3_FIRE_SAY.mmWait : P3_FIRE_SAY.mmLine; if (D.ph === 't') return D.turn === 'p' + _vgMeSlot() && D.code === 'n' ? P3_FIRE_SAY.yourTurn : P3_FIRE_SAY.listen; return VALE_GAMES.fire.rule; },
  gMeter() { return 0; },
  gEnd() { _p3aSayOff(); _p3aShowOff(); },
  gClear(G) { _p3aSayOff(); _p3aKitDown(); _p3a.mm = null; _p3aBar(null); if (_p3a.G === G) _p3a.G = null; },
});
/* ---------- the fire you lit: until dawn, or ten minutes with nobody near ---------- */
p3On('tick', (m, n) => {
  if (m.visit || n % 3 !== 1) return;
  const F = _p3a.F; if (!F) return;
  if (typeof gardenGameBusy === 'function' && gardenGameBusy() && _vgm.R && _vgm.R.F === F) { _p3a.nearT = performance.now(); return; }
  if (!F.own) { if (!(_vgm.R && _vgm.R.F === F)) { _p3aKitDown(); _p3a.F = null; } return; }
  let near = typeof _gw !== 'undefined' && Math.hypot(_gw.px - F.x, _gw.py - F.y) < 12;
  try { if (!near && typeof _gll !== 'undefined' && _gll.actors) for (const A of _gll.actors.values()) if (A && Number.isFinite(A.x) && Math.hypot(A.x - F.x, A.y - F.y) < 12) near = true; } catch (e) { /* alone */ }
  if (near) _p3a.nearT = performance.now();
  if (m.tod === 'dawn' || m.tod === 'day' || performance.now() - _p3a.nearT > 600000) { _p3aKitDown(); _p3a.F = null; p3SolidsChanged(); return; }
  if (!_p3a.S.length) _p3aKitUp(F); else if (!_p3a.glow) _p3aGlow();
});
p3On('end', () => { _p3aKitDown(); _p3a.F = null; _p3a.G = null; _p3a.mm = null; _p3a.pick = null; _p3a.trunks = null; _p3a.siteKey = ''; _p3aBar(null); });
p3On('facts', () => ({ p3Tales: Object.keys(_p3W()).filter(k => k.startsWith('p3t.')).length }));
/* ---------- the Journal: Vale tales (the Letters page, hook H20) ---------- */
function gardenValeTalesBox(el, m) {
  const W = _p3W(), keys = Object.keys(W).filter(k => k.startsWith('p3t.')).sort((a, b) => String(W[b]).localeCompare(String(W[a])));
  if (!keys.length) return;
  el.appendChild(_gdpEl('h4', 'wd-tale-h', P3_FIRE_SAY.journal));
  const box = el.appendChild(_gdpEl('div', 'p3a-tales'));
  for (const k of keys.slice(0, 24)) {
    const key = k.slice(4), [day, by] = String(W[k]).split('|');
    let T = null;
    if (key.startsWith('h-')) { const i = P3_FIRESIDE.findIndex(t => t.id === key.slice(2)); T = i >= 0 ? _p3aTale('h' + i, '', null, '') : null; }
    else if (key.startsWith('v-')) { const [, who, i] = key.split('-'); T = _p3aTale('v' + i, who, null, ''); if (T) T.name = T.name + ', told by ' + p3Name(who); }
    else if (key.startsWith('m-')) { T = _p3aTale('m' + key.slice(2), '', null, by && by !== 'you' ? by : ''); if (T && (!by || by === 'you')) T.name = 'A tale you made up'; }
    if (!T) continue;
    const row = box.appendChild(_gdpEl('div', 'p3a-tale'));
    row.appendChild(_gdpEl('b', null, T.name));
    row.appendChild(_gdpEl('span', 'gj-hand', '“' + T.lines[0] + '”'));
    row.appendChild(_gdpEl('small', 'muted', typeof _gjDay === 'function' ? _gjDay(day) : day));
  }
}
p3On('dev', (what) => {
  const m = _p3M();
  if (what === 'light') { _p3a.siteKey = ''; const s = _p3aSiteNear(_gw.px, _gw.py, true) || (p3NoFolk(() => _p3aRoom(_gw.px + 1.6, _gw.py)) ? { x: _gw.px + 1.6, y: _gw.py } : null); if (!s) return 'no room here'; return _p3aLight(s) ? JSON.stringify(s) : 'not lit'; }
  if (what === 'site') { _p3a.siteKey = ''; const t0 = performance.now(), s = _p3aSiteNear(_gw.px, _gw.py, true); return JSON.stringify({ site: s, ms: Math.round(performance.now() - t0) }); }
  if (what === 'why') { const why = {}; let ok = null; for (let r = 1; r < 26 && !ok; r += 1) for (let a = 0; a < 16 && !ok; a++) { const x = _gw.px + Math.cos(a / 16 * 6.283) * r, y = _gw.py + Math.sin(a / 16 * 6.283) * r * 0.7; if (p3NoFolk(() => _p3aRoom(x, y, why))) ok = { x: +x.toFixed(2), y: +y.toFixed(2), r }; } return JSON.stringify({ ok, why }); }
  if (what === 'cards') return JSON.stringify(_p3aCards(m).map(c => [c, (_p3aCard(c) || {}).thing]));
  if (what === 'heard') { const W = _p3W(); W['p3t.h-hats'] = _p3Today(); W['p3t.h-frogs'] = _p3Today(); _p3Save(); return 'two tales heard'; }
  const R = _vgm.R; return JSON.stringify({ fire: _p3a.F ? { x: _p3a.F.x, y: _p3a.F.y, lit: _p3a.F.lit, seats: (_p3a.F.seats || []).filter(Boolean).length } : null, game: R && R.game === 'fire' ? { phase: R.phase, st: _p3aState(R), folk: R.folk } : null });
}, 'fire');
