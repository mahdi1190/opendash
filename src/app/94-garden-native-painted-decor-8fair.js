/* Painted decorations from the travelling fair (src/app/94-garden-zz-8fair-*.js): the prizes of its quick games (a season set of four tiers
 * for each visit), its two medals, and what the souvenir stall sells. Fairground things: glossy, bright and a little silly, each on a foot
 * that meets the grass (a contact shadow, tufts), lit from the upper left. Sized against H (41 px): a horse on a post 1.4 H, a pinwheel 1 H,
 * a snow globe 0.6 H. Registry: 94-garden-native-painted-decor-0kit.js. */
GardenPaintedDecor.add('fair', (function () {
  const WOOD = ['#8a6a46', '#6a5034', '#b08c5e', '#3e3022'], RED = '#c8453a', CREAM = '#f6ecd6', GOLD = '#e2b03a', NAVY = '#2f4a6a', GREEN = '#3a7656', TEAL = '#2f8a8a';
  const gloss = (B, x, y, rx, ry) => B.f(B.ell(x, y, rx, ry), '#ffffff', .55).f(B.ell(x + rx * .2, y + ry * .1, rx * .45, ry * .4), '#ffffff', .5);
  const ground = (B, r, w, o) => { B.shadow(0, 1, w, w * .28, .26); B.tufts(r, 0, 2, w * 1.5, 5, o.season); };
  const stripePost = (B, x, top, bot, w, a, b) => { B.f(B.rect(x - w / 2, top, w, bot - top), a); for (let y = top + 3; y < bot; y += 8) B.f(`M${x - w / 2} ${y}l${w} -3v4l${-w} 3z`, b, .9); B.f(B.rect(x - w / 2, top, w * .3, bot - top), '#ffffff', .25).f(B.rect(x + w / 2 - w * .3, top, w * .3, bot - top), '#000000', .12); };
  const horse = (B, o, x, y, k, body, saddle, mane) => {
    const H = o.H, bt = H.pal(body);
    B.f(`M${x - 20 * k} ${y - 6 * k}q${-2 * k} ${-9 * k} ${8 * k} ${-10 * k}l${18 * k} 0q${8 * k} ${1 * k} ${8 * k} ${9 * k}q0 ${7 * k} ${-8 * k} ${8 * k}l${-18 * k} 0q${-8 * k} 0 ${-8 * k} ${-7 * k}z`, H.lit(B, x - 20 * k, x + 16 * k, body));
    B.f(`M${x - 14 * k} ${y - 14 * k}l${-8 * k} ${-12 * k}q${-2 * k} ${-4 * k} ${2 * k} ${-6 * k}l${7 * k} ${-2 * k}q${4 * k} 0 ${4 * k} ${4 * k}l${2 * k} ${13 * k}z`, bt[0]).f(`M${x - 22 * k} ${y - 33 * k}q${-6 * k} ${1 * k} ${-8 * k} ${6 * k}q0 ${3 * k} ${3 * k} ${3 * k}l${7 * k} ${-1 * k}z`, bt[0]);
    B.f(B.circ(x - 24 * k, y - 30.4 * k, .9 * k), '#1a1612').f(`M${x - 15 * k} ${y - 31 * k}q${4 * k} ${3 * k} ${3 * k} ${10 * k}q${3 * k} ${2 * k} ${2 * k} ${7 * k}q${-4 * k} ${-2 * k} ${-6 * k} ${-7 * k}q${-2 * k} ${-5 * k} ${1 * k} ${-10 * k}z`, mane);
    for (const [lx, a] of [[-16, -.6], [-12, -.2], [9, .5], [13, .2]]) B.s(`M${x + lx * k} ${y - 3 * k}l${Math.sin(a) * 12 * k} ${12 * k}`, bt[1], 3 * k);
    B.f(`M${x - 8 * k} ${y - 16 * k}q${6 * k} ${-5 * k} ${14 * k} 0l${-1 * k} ${6 * k}q${-6 * k} ${2 * k} ${-12 * k} 0z`, saddle).s(`M${x - 8 * k} ${y - 10 * k}q${7 * k} ${2 * k} ${13 * k} 0`, GOLD, .9 * k);
    B.f(`M${x + 14 * k} ${y - 9 * k}q${8 * k} ${-2 * k} ${9 * k} ${6 * k}q${-4 * k} ${-2 * k} ${-8 * k} 0z`, mane);
  };
  const blades = (cols) => ({ draw(B) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; B.cx.save(); B.cx.rotate(a); B.f('M0 0L12 -3L11 3z', cols[i % cols.length]).f('M0 0L12 -3L6 -1z', '#ffffff', .25); B.cx.restore(); } B.f(B.circ(0, 0, 1.8), GOLD); } });
  return {
    /* ---------- the May fair ---------- */
    'fair-windmill': { box: [-18, -46, 18, 6], draw(B, o) { const { r } = o; ground(B, r, 8, o); B.post(0, -32, 0, 2.2, WOOD); },
      anim: [Object.assign({ id: 'sails', x: 0, y: -34, kind: 'spin', speed: 1.6, box: [-14, -14, 14, 14] }, blades([RED, CREAM, GOLD, '#5a8fe0']))] },
    'fair-goldfish': { box: [-18, -30, 18, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 12, o);
      B.f(B.ell(0, -1, 11, 2.4), '#8a9aa0', .4);
      B.f('M-12 -14q0 -12 12 -12q12 0 12 12q0 13 -12 13q-12 0 -12 -13z', 'rgba(190,226,236,.5)').f(B.ell(0, -12, 11, 3), 'rgba(120,180,210,.35)');
      B.f(B.ell(0, -26, 8, 2), '#cfe6ee', .7).s(B.ell(0, -26, 8, 2), '#ffffff', .8, .7);
      H.glass(B, 'M-12 -14q0 -12 12 -12q12 0 12 12q0 13 -12 13q-12 0 -12 -13z', -12, -26, 24, 25, .1);
      B.f(B.ell(-6, -7, 2.2, 1), '#7a6a4a', .6).f(B.ell(5, -6, 1.6, .8), '#9a8a6a', .6);
    }, anim: [{ id: 'fish', x: 0, y: -12, kind: 'sway', speed: .9, amp: .5, box: [-8, -5, 8, 5], draw(B) { B.f('M-5 0q3 -4 8 -1q-2 1 0 2q-5 3 -8 -1z', '#f08a2a').f('M3 -1l4 -3v6z', '#e8742a').f(B.circ(-3, -0.6, .7), '#1a1612').f('M-4 -1q3 -2 6 -1', '#ffd08a', .6); } }] },
    'fair-tent-mini': { box: [-24, -40, 24, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 18, o);
      H.stripes(B, 'M-20 0Q-14 -18 0 -32Q14 -18 20 0z', -20, -32, 20, 0, RED, CREAM, 5);
      B.f('M-5 0q1 -10 5 -16q4 6 5 16z', '#3a2418', .8).s('M-20 0l-4 2M20 0l4 2', '#c8b48a', .7).f(B.rect(-.6, -38, 1.2, 7), WOOD[1]);
    }, anim: [{ id: 'flag', x: .6, y: -37, kind: 'flutter', speed: 3, box: [0, -3, 8, 3], draw(B) { B.f('M0 -2.4l7 2.4l-7 2.4z', GOLD); } }] },
    'fair-horse': { box: [-34, -64, 34, 6], draw(B, o) { const { r } = o; ground(B, r, 12, o); B.f(B.rr(-7, -4, 14, 5, 1.6), WOOD[1]).f(B.rect(-7, -4, 14, 1.6), WOOD[2], .8); stripePost(B, 0, -60, -3, 3.2, GOLD, '#fff4c8'); horse(B, o, 2, -22, .95, '#f4ecdc', RED, '#7a4a2a'); gloss(B, -6, -36, 3, 1.4); } },
    /* ---------- the Lammas fair ---------- */
    'fair-pinwheel': { box: [-18, -48, 18, 6], draw(B, o) { const { r } = o; ground(B, r, 7, o); stripePost(B, 0, -34, 0, 2.4, GREEN, CREAM); },
      anim: [Object.assign({ id: 'wheel', x: 0, y: -36, kind: 'spin', speed: 2.4, box: [-14, -14, 14, 14] }, blades([GREEN, GOLD, RED, CREAM]))] },
    'fair-fish-kite': { box: [-30, -68, 30, 6], draw(B, o) { const { r } = o; ground(B, r, 8, o); B.post(0, -60, 0, 2.4, WOOD); B.f(B.circ(0, -61, 2), GOLD); },
      anim: [{ id: 'kite', x: 0, y: -58, kind: 'sway', speed: .8, amp: .12, box: [-4, -6, 30, 12], draw(B) {
        B.f('M0 0q8 -6 20 -4q6 2 8 6q-2 4 -8 6q-12 2 -20 -4z', '#f08a2a').f('M0 0q8 -6 20 -4q-8 2 -20 4z', '#ffd08a', .6);
        B.f('M28 2l6 -6v14z', '#3f7fa8').f(B.circ(6, -1, 1.4), '#ffffff').f(B.circ(6.3, -1, .7), '#1a1612');
        for (const x of [12, 17, 22]) B.s(`M${x} -3q2 3 0 6`, '#c8453a', .8, .7);
      } }] },
    'fair-swingboat-mini': { box: [-30, -50, 30, 6], draw(B, o) {
      const { r } = o; ground(B, r, 22, o);
      for (const s of [-1, 1]) B.s(`M${s * 22} 0L${s * 4} -44`, WOOD[1], 2.6).s(`M${s * 21} -1L${s * 3.4} -43`, WOOD[2], .8, .7);
      B.f(B.rr(-6, -47, 12, 4, 1.6), WOOD[0]);
    }, anim: [{ id: 'boat', x: 0, y: -45, kind: 'sway', speed: .9, amp: .22, box: [-20, -2, 20, 36], draw(B) {
      B.s('M-10 0V26M10 0V26', '#7a7e82', .8);
      B.f('M-18 24q18 12 36 0l-2 -6h-32z', TEAL).f('M-18 24q18 6 36 0', '#ffffff', .2).f(B.rect(-16, 18, 32, 2), GOLD).f(B.rr(-6, 14, 12, 4, 1.4), RED);
    } }] },
    'fair-coconut-trophy': { box: [-22, -46, 22, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 14, o);
      B.f(B.rr(-12, -8, 24, 8, 1.6), WOOD[1]).f(B.rect(-12, -8, 24, 2), WOOD[2], .8).f(B.rr(-6, -5, 12, 3, .8), GOLD, .9);
      B.f('M-3 -8h6l1 -6h-8z', H.lit(B, -4, 4, GOLD)).f('M-14 -30q0 14 14 16q14 -2 14 -16z', H.lit(B, -14, 14, GOLD)).s('M-14 -27q-6 2 -4 8q2 3 5 1M14 -27q6 2 4 8q-2 3 -5 1', '#c89a2a', 2);
      B.f(B.circ(0, -34, 8), '#5a3a1e').f(B.circ(-1, -35, 6.6), '#7a5230').s('M-4 -37q2 -2 4 -2', '#3a2410', .8); gloss(B, -8, -25, 3, 1.4);
    } },
    /* ---------- the Goose fair ---------- */
    'fair-goose-vane': { box: [-26, -70, 26, 6], draw(B, o) { const { r } = o; ground(B, r, 8, o); B.post(0, -54, 0, 2.6, WOOD); B.s('M-14 -50h28M0 -50v-4', '#2a2e30', 1.2); B.text('N', 0, -58, 6, '#2a2e30'); },
      anim: [{ id: 'goose', x: 0, y: -62, kind: 'sway', speed: .5, amp: .25, box: [-22, -12, 22, 6], draw(B) { B.f('M-16 0q2 -6 10 -6q4 0 6 -4q2 -4 6 -2l-2 3q4 0 5 2l-6 0q0 7 -8 8q-8 1 -11 -1z', '#2a2e30').f('M-16 0q6 -3 14 -2', '#5a5e62', .6).s('M-18 4h36', '#2a2e30', 1); } }] },
    'fair-toffee-cart': { box: [-30, -40, 30, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 22, o);
      B.f(B.rr(-22, -24, 40, 16, 2), H.lit(B, -22, 18, RED)).f(B.rect(-22, -24, 40, 3), '#e8604a', .8).s('M-18 -16h32', GOLD, .8, .8);
      for (const x of [-12, 8]) B.f(B.circ(x, -4, 6), WOOD[3]).f(B.circ(x, -4, 4.4), WOOD[1]).f(B.circ(x, -4, 1.4), GOLD);
      B.s('M18 -14l10 6', WOOD[1], 2);
      for (let i = 0; i < 4; i++) { const x = -16 + i * 9; B.s(`M${x} -24v-7`, '#8a6a40', 1).f(B.circ(x, -33, 3.2), '#a8201a').f(B.circ(x - .8, -33.8, 2.6), '#d8352a').f(B.ell(x - 1.6, -35, 1, .6), '#ffffff', .6); }
      B.text('Toffee', -2, -16, 5.4, '#fbf0d8', 'Georgia, serif', 'italic 700');
    } },
    'fair-helter-mini': { box: [-24, -66, 24, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 16, o);
      B.f('M-9 0L-6 -50h12L9 0z', H.lit(B, -9, 9, CREAM)).f('M-8 -50L0 -62L8 -50z', RED).f(B.rect(-.6, -66, 1.2, 5), WOOD[1]);
      for (let k = 0; k < 4; k++) { const y = -8 - k * 12; B.f(`M-16 ${y}q16 -5 32 0v3q-16 -5 -32 0z`, k % 2 ? GOLD : RED).f(`M-16 ${y}q16 -5 32 0v1q-16 -5 -32 0z`, '#ffffff', .25); }
      B.f(B.rr(-3, -36, 6, 7, 1.4), NAVY);
    }, anim: [{ id: 'flag', x: .6, y: -66, kind: 'flutter', speed: 3, box: [0, -3, 8, 3], draw(B) { B.f('M0 -2.4l7 2.4l-7 2.4z', GOLD); } }] },
    'fair-golden-goose': { box: [-24, -40, 24, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 16, o);
      B.f(B.rr(-14, -6, 28, 6, 1.6), WOOD[1]).f(B.rect(-14, -6, 28, 1.6), WOOD[2], .8);
      B.f('M-14 -10q0 -12 12 -12q8 0 12 4q4 -10 2 -16q-2 -4 2 -5q4 0 4 4q2 8 -4 18q4 8 -6 12q-10 3 -18 0q-4 -1 -4 -5z', H.lit(B, -14, 18, GOLD)).f('M16 -29l6 1l-5 2z', '#e8742a').f(B.circ(15, -31, .9), '#1a1612');
      B.f('M-10 -14q8 -6 16 -2q-8 -1 -16 2z', '#c89a2a', .8); gloss(B, -6, -18, 4, 1.6);
    } },
    /* ---------- the Frost Fair ---------- */
    'fair-snowglobe': { box: [-16, -30, 16, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 11, o);
      B.f(B.rr(-11, -7, 22, 7, 1.6), WOOD[1]).f(B.rect(-11, -7, 22, 1.6), WOOD[2], .8).f(B.rr(-8, -5, 16, 2.6, .8), GOLD, .8);
      B.f(B.circ(0, -17, 11), 'rgba(206,232,240,.55)').f(B.ell(0, -9, 9, 2.4), '#f4f6f8').f('M-4 -9v-6h8v6z', RED).f('M-5 -15l5 -4l5 4z', '#5a3a2a').f('M3 -9v-10h1.6v10z', '#2a2e30');
      for (let i = 0; i < 10; i++) B.f(B.circ((r() - .5) * 16, -12 - r() * 12, .7), '#ffffff', .9);
      H.glass(B, B.circ(0, -17, 11), -11, -28, 22, 22, .05); gloss(B, -5, -23, 2.6, 1.6);
    } },
    'fair-sledge-sign': { box: [-26, -56, 26, 6], draw(B, o) { const { r } = o; ground(B, r, 8, o); B.post(-2, -40, 0, 3, WOOD); B.f('M-22 -50h34l6 6l-6 6h-34z', WOOD[2]).f('M-22 -50h34l6 6h-40z', '#ffffff', .2).text('Sledging', -4, -44, 6, '#5a2a1e', 'Georgia, serif', 'italic 700'); B.f(B.ell(-2, -51, 10, 2), '#f4f6f8', .9); } },
    'fair-skate-stand': { box: [-22, -42, 22, 6], draw(B, o) {
      const { r } = o; ground(B, r, 14, o);
      B.post(0, -36, 0, 2.6, WOOD); B.s('M-12 -34h24', WOOD[1], 2);
      for (const s of [-1, 1]) { const x = s * 9; B.s(`M${x} -34v4`, '#c8b48a', .8).f(`M${x - 4} -30h8v8q0 3 -3 3h-5z`, '#7a2a2a').f(`M${x - 6} -18h11`, '#c8d0d8').s(`M${x - 6} -17.4h11q2 0 2 -2`, '#e8eef2', 1.2); }
    } },
    'fair-frost-horse': { box: [-34, -64, 34, 6], draw(B, o) { const { r } = o; ground(B, r, 12, o); B.f(B.rr(-7, -4, 14, 5, 1.6), '#9ab0c0').f(B.rect(-7, -4, 14, 1.6), '#d8e6ee', .8); stripePost(B, 0, -60, -3, 3.2, '#c8d0d8', '#ffffff'); horse(B, o, 2, -22, .95, '#eef4f8', '#5a8ab0', '#c8d8e8'); B.f(GART.star(-14, -48, 6, 3, 1, 0), '#ffffff', .9).f(GART.star(14, -30, 6, 2.4, .8, 0), '#ffffff', .8); } },
    /* ---------- the medals ---------- */
    'fair-bell-medal': { box: [-18, -44, 18, 6], draw(B, o) {
      const { r, H } = o; ground(B, r, 8, o); B.post(0, -26, 0, 2.2, WOOD);
      B.f('M-6 -40l-2 -6h4zM6 -40l2 -6h-4z', RED).f(B.circ(0, -32, 9), H.lit(B, -9, 9, GOLD)).f(B.circ(0, -32, 6.4), '#f4dc8a').f('M-3 -30q0 -5 3 -6q3 1 3 6z', '#c89a2a').f(B.circ(0, -29.4, 1), '#8a6a2a'); gloss(B, -4, -36, 2.4, 1.4);
    } },
    'fair-ride-ribbon': { box: [-18, -44, 18, 6], draw(B, o) {
      const { r } = o; ground(B, r, 8, o); B.post(0, -30, 0, 2.2, WOOD);
      for (const s of [-1, 1]) B.f(`M${s * 2} -28l${s * 5} 14l${-s * 3} -2l${-s * 3} 3z`, s < 0 ? RED : GOLD);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, a2 = (i + 1) / 16 * Math.PI * 2; B.f(B.poly([[0, -34], [Math.cos(a) * 9, -34 + Math.sin(a) * 9], [Math.cos(a2) * 8.6, -34 + Math.sin(a2) * 8.6]]), i % 2 ? RED : GOLD); }
      B.f(B.circ(0, -34, 5), CREAM).text('★', 0, -33.6, 6, RED);
    } },
    /* ---------- the souvenir stall ---------- */
    'fair-bunting': { box: [-50, -60, 50, 6], draw(B, o) {
      const { r, H } = o;
      for (const s of [-1, 1]) { B.shadow(s * 42, 1, 6, 2, .24); stripePost(B, s * 42, -54, 0, 3, RED, CREAM); B.f(B.circ(s * 42, -55, 2.2), GOLD); B.tufts(r, s * 42, 1, 10, 4, o.season); }
      H.cord(B, 'M-42 -52Q0 -36 42 -52', .9, '#5a4630');
      const C = [RED, CREAM, GREEN, GOLD, NAVY];
      for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = -42 + t * 84, y = (1 - t) * (1 - t) * -52 + 2 * (1 - t) * t * -36 + t * t * -52; B.f(`M${x - 4} ${y}h8l-4 ${8 + (i % 2)}z`, C[(i + o.v) % C.length]).f(`M${x - 4} ${y}h3l-2 6z`, '#ffffff', .22); }
    } },
    'fair-lamps': { box: [-20, -72, 20, 6], glow: { w: 60, halo: -56, radius: 90 }, draw(B, o) {
      const { r, H } = o; ground(B, r, 9, o);
      B.f(B.rr(-5, -6, 10, 6, 1.6), '#5a5e62'); B.post(0, -58, -4, 3, ['#3a3a40', '#2a2a30', '#5a5a62']);
      B.s('M-14 -58q14 -10 28 0', '#3a3a40', 1.8).f(B.circ(0, -64, 2.4), GOLD);
      for (const [x, y] of [[-14, -56], [-7, -62], [0, -64], [7, -62], [14, -56]]) H.bulb(B, x, y + 4, 2.4, ['#ffe08a', '#ffb3c8', '#a8e0ff', '#ffe08a', '#ffd08a'][(x + 14) / 7], o.night);
    } },
    'fair-sign': { box: [-28, -60, 28, 6], draw(B, o) {
      const { r } = o; ground(B, r, 10, o);
      for (const s of [-1, 1]) B.post(s * 18, -40, 0, 3, WOOD);
      B.f(B.rr(-26, -56, 52, 18, 3), WOOD[1]).f(B.rr(-24, -54, 48, 14, 2.4), CREAM).f('M-24 -54h48v3h-48z', RED, .9);
      B.text('Fair Days', 0, -45.6, 8, '#5a2a1e', 'Georgia, serif', 'italic 700');
      for (const x of [-22, 22]) B.f(GART.star(x, -47, 5, 2.4, 1, 0), GOLD);
    } },
    'fair-garden-tent': { box: [-50, -78, 50, 8], draw(B, o) {
      const { r, H } = o; B.shadow(0, 2, 46, 8, .26); B.tufts(r, 0, 3, 90, 9, o.season);
      H.stripes(B, 'M-42 0Q-34 -36 0 -64Q34 -36 42 0z', -42, -64, 42, 0, RED, CREAM, 8);
      B.f('M-10 0q2 -20 10 -32q8 12 10 32z', '#3a2418', .85).f('M-10 0q2 -20 10 -32l-4 32z', H.shade(RED, .2), .5);
      B.s('M-42 0l-8 3M42 0l8 3', '#c8b48a', .9).f(B.rect(-51, 2, 2, 3), WOOD[1]).f(B.rect(49, 2, 2, 3), WOOD[1]).f(B.rect(-.8, -76, 1.6, 13), WOOD[1]);
    }, anim: [{ id: 'flag', x: .8, y: -75, kind: 'flutter', speed: 3, box: [0, -4, 12, 4], draw(B) { B.f('M0 -3.4l10 3.4l-10 3.4z', GOLD); } }] },
    'fair-horse-post': { box: [-34, -66, 34, 6], draw(B, o) { const { r } = o; ground(B, r, 12, o); B.f(B.rr(-8, -4, 16, 5, 1.6), WOOD[1]).f(B.rect(-8, -4, 16, 1.6), WOOD[2], .8); stripePost(B, 0, -62, -3, 3.4, NAVY, CREAM); horse(B, o, 2, -24, 1, '#f6f0e4', NAVY, '#e2b03a'); gloss(B, -6, -38, 3, 1.4); } },
  };
})());
