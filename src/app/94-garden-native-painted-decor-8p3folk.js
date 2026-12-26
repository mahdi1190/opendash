/* Painted decorations from living with the vale's folk (the p3folk lane): the keepsakes each one brings to your door as you become
 * friends (P3_KEEP, 94-garden-p3folk-0rules.js), the small builds they really use (an owl perch Wick sits on, Bramble's map table...),
 * and the things the chores, birthdays and swap day give. The rows are GARDEN_DECOR's (94-garden-0catalog.js), so friends see them once
 * they are put out. In the house style: lit from the upper left, soft shade below, no outlines, a contact shadow and grass or worn soil
 * round every foot (rule 13). Sized against H (the player's height, about 52 units here: decorations are drawn at 0.8): see each row.
 * Also the plate rack's picture for your kitchen wall (HOUSE_ART, the room kit's hand). Registry: 94-garden-native-painted-decor-0kit.js. */
GardenPaintedDecor.add('p3folk', (function () {
  const WOOD = ['#8a6a46', '#6a5034', '#b08c5e', '#4a3420'], OAK = ['#7a5a3a', '#5a4028', '#a07c52', '#3e2a18'], PALE = ['#c8a878', '#a08458', '#e2c89a', '#7a6040'];
  const STONE = ['#a8a090', '#868070', '#c8c2b0', '#6a6458'], SLATE = ['#8a929a', '#646c74', '#b4bcc4'], IRON = ['#4a4e52', '#2e3236', '#7a8086'], BRASS = ['#c8a050', '#8a6a2a', '#f0d890'];
  const SOIL = ['#6a4a30', '#4a3220', '#8a6a48'], MOSS = ['#5e7a40', '#7a9a52'], RED = ['#c8442e', '#8e2a1a', '#e86a48'], CREAM = ['#f4ecd8', '#d8ccb2', '#fffaf0'];
  // the foot of anything: a soft contact shadow, a worn patch of soil (optional), grass tufts round it
  const foot = (B, r, w, o, soil) => { B.shadow(1, 1, w, w * .26, .28); if (soil) B.f(B.ell(0, 1, w * .8, w * .18), '#7a6244', .32); B.tufts(r, -w * .55, 2, w * .7, 4, o.season).tufts(r, w * .55, 2, w * .7, 4, o.season); };
  // a short tree stump with its rings on top and roots into the ground
  const stump = (B, r, x, w, h) => {
    B.f(`M${x - w / 2 - 3} 1q2 -3 3 -${h * .2}L${x - w / 2} ${-h}h${w}l0 ${h * .8}q1 ${h * .2 - 2} 3 ${h * .2 + 2}z`, OAK[1]).f(B.rect(x - w / 2, -h, w * .62, h), OAK[0]).f(B.rect(x - w / 2, -h, w * .16, h), OAK[2], .5);
    B.f(B.ell(x, -h, w / 2, w * .2), PALE[0]).s(`M${x - w * .32} ${-h}a${w * .32} ${w * .12} 0 1 0 ${w * .64} 0a${w * .32} ${w * .12} 0 1 0 ${-w * .64} 0`, PALE[1], .6, .6).f(B.ell(x - w * .1, -h - w * .04, w * .12, w * .05), PALE[2], .7);
    for (let i = 0; i < 3; i++) B.s(`M${x - w / 2 + 2 + r() * (w - 4)} ${-h + 3 + r() * (h - 6)}v${2 + r() * 3}`, OAK[3], .6, .5);
    return B;
  };
  // a stake driven into the ground (a sharpened top hidden in the thing it holds)
  const stake = (B, x, top, w) => B.post(x, top, 0, w || 3, WOOD).f(B.ell(x, 0, (w || 3) * .9, 1), SOIL[1], .4);
  // a glass jar: its glass, a lit streak, the lid
  const jar = (B, x, y, w, h, fill, lid) => { B.f(B.rr(x - w / 2, y - h, w, h, w * .2), 'rgba(206,232,236,.55)'); if (fill) fill(); B.f(B.rr(x - w / 2 + 1, y - h + 2, w * .2, h - 4, 1), '#ffffff', .45).f(B.rr(x - w / 2 - .6, y - h - 2.6, w + 1.2, 3, 1), lid || '#8a8478').f(B.rect(x - w / 2 - .6, y - h - 2.6, w + 1.2, 1), '#ffffff', .3); return B; };
  const letter = (B, x, y, w, h, rot, c) => { B.cx.save(); B.cx.translate(x, y); B.cx.rotate(rot || 0); B.f(B.rect(-w / 2, -h, w, h), c || CREAM[0]).f(B.poly([[-w / 2, -h], [0, -h * .5], [w / 2, -h]]), CREAM[1], .9).f(B.rect(w * .18, -h + 1, w * .22, h * .3), '#c8442e', .8); B.cx.restore(); return B; };
  return {
    /* ---------- Tam: the lucky trowel (0.5 H), a jar of worms (0.45 H), the molehill door (0.5 H) ---------- */
    'p3-lucky-trowel': { box: [-20, -32, 20, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 16, 4, .26);
      B.f(o.D.blob(r, 0, -2, 15, 6, 9, .35), SOIL[1]).f(o.D.blob(r, -2, -3.4, 12, 4.6, 8, .35), SOIL[0]).f(o.D.blob(r, -5, -5, 5, 1.8, 6, .4), SOIL[2], .7);
      B.cx.save(); B.cx.translate(1, -4); B.cx.rotate(.16);
      B.f('M-4 0L-4.6 8Q0 13 4.6 8L4 0z', SLATE[1]).f('M-3.4 0L-3.8 7.4Q0 11 1 8L1 0z', SLATE[0]).f(B.rect(-4, -1, 8, 2.2), IRON[0]);
      B.f(B.rr(-1.6, -20, 3.2, 19, 1.4), '#a8442e').f(B.rr(-1.6, -20, 1.2, 19, .6), '#d86a48', .7).f(B.rect(-2, -2.4, 4, 1.6), BRASS[0]);
      B.cx.restore();
      for (const [x, y] of [[-10, -1], [9, -1.6]]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .4; B.f(B.ell(x + Math.cos(a) * 1.6, y - 3 + Math.sin(a) * 1.4, 1.5, 1.2), '#5e8a3a'); }
      B.tufts(r, -14, 1, 6, 3, o.season).tufts(r, 14, 1, 6, 3, o.season);
    } },
    'p3-worm-jar': { box: [-18, -30, 18, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 15, 4, .26);
      B.stone(r, 0, -2.6, 14, 4, STONE, MOSS);
      jar(B, 0, -5, 15, 19, () => { B.f(B.rr(-6.6, -18, 13.2, 13, 2.6), SOIL[1]).f(B.rr(-6.6, -18, 13.2, 3.6, 2), SOIL[2], .8); for (let i = 0; i < 3; i++) { const x = -4 + i * 4, y = -14 + (i % 2) * 4; B.s(`M${x} ${y}q2 -2 4 0t4 0`, '#d88a8a', 1.6).s(`M${x} ${y}q2 -2 4 0`, '#f0b0a8', .6, .7); } }, '#8a6a46');
      B.f(B.rr(-4, -15, 8, 5, 1), CREAM[0], .9).text('WORMS', 0, -12.4, 2.6, '#6a4a30', 'Georgia, serif', '700');
      B.tufts(r, 0, 2, 30, 7, o.season);
    } },
    'p3-molehill-door': { box: [-30, -32, 30, 6], draw(B, o) {
      const { r } = o; B.shadow(2, 1, 26, 6, .28);
      B.f(o.D.blob(r, 0, -8, 26, 12, 11, .3), SOIL[1]).f(o.D.blob(r, -4, -11, 20, 10, 10, .3), SOIL[0]).f(o.D.blob(r, -10, -16, 8, 4, 7, .4), SOIL[2], .7);
      for (let i = 0; i < 9; i++) B.f(B.circ((r() - .5) * 36, -2 - r() * 14, .9 + r() * 1.2), SOIL[r() < .5 ? 1 : 2], .8);
      // the little round door in the front of the heap, its frame of stones, a knob and a step
      B.f(B.ell(2, -6.4, 9.6, 9.8), SOIL[1]).f(B.ell(2, -6.6, 8.2, 8.6), '#5a7a3a').f(B.ell(.6, -8, 6.8, 7.2), '#7a9a4a');
      for (let k = -3; k <= 3; k++) B.s(`M${2 + k * 2.2} -14.6v${16 - Math.abs(k) * 1.6}`, '#4a6a2e', .6, .6);
      B.f(B.circ(6.4, -6, 1.3), BRASS[0]).f(B.circ(6, -6.4, .5), BRASS[2]);
      for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; B.stone(r, 2 + Math.cos(a) * 10.4, -6.6 + Math.sin(a) * 10.6, 2.4, 1.8, STONE, null); }
      B.f(B.rr(-6, -1.4, 16, 3, 1.2), STONE[1]).f(B.rr(-6, -1.4, 15, 1.4, .8), STONE[2], .8);
      B.tufts(r, -24, 1, 8, 4, o.season).tufts(r, 26, 1, 8, 4, o.season);
    } },
    /* ---------- Wick: the spare quill (0.6 H), a star chart (0.9 H), the owl perch (1.8 H) ---------- */
    'p3-spare-quill': { box: [-16, -46, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); stump(B, r, 0, 18, 16);
      B.f(B.rr(-4.4, -24, 8.8, 8, 2.4), '#2a3a4a').f(B.rr(-4.4, -24, 3, 8, 1.4), '#4a6a8a', .7).f(B.ell(0, -24, 4.4, 1.4), '#1a2228').f(B.ell(0, -24, 2.4, .8), '#101418');
      B.s('M0 -24Q2 -34 9 -43', '#e8dcc0', 1).f('M1 -27Q3 -35 10 -44Q4 -38 3 -30z', '#c8b490').f('M1.6 -28Q4.6 -36 10 -44Q7.4 -36 5 -29z', '#e8dcc0');
      for (let i = 0; i < 4; i++) B.s(`M${2.4 + i * 1.6} ${-29 - i * 3.2}l2 -1`, '#8a6a44', .6, .7);
    } },
    'p3-star-chart': { box: [-22, -54, 22, 6], draw(B, o) {
      const { r } = o; foot(B, r, 14, o, true);
      B.s('M-12 0L-3 -42M12 0L3 -42M0 -38L1 0', WOOD[1], 2.2).s('M-12.6 -.6L-3.6 -42.6', WOOD[2], .7, .6);
      B.f(B.rr(-15, -46, 30, 24, 1.6), '#1e2a48').f(B.rr(-15, -46, 30, 2, 1), '#3a4a6a').s(B.rr(-15, -46, 30, 24, 1.6), '#c8b490', 1.2);
      const st = [[-9, -40], [-4, -36], [2, -41], [7, -35], [10, -30], [-6, -28], [1, -30]];
      B.s('M-9 -40L-4 -36L2 -41M2 -41L7 -35L10 -30M-4 -36L-6 -28L1 -30L7 -35', '#a8b8d8', .5, .7);
      for (const [x, y] of st) B.f(B.circ(x, y, 1.1), '#fff4c8').f(B.circ(x, y, .4), '#ffffff');
      B.f(B.circ(-11, -26, 1.6), '#f0e0a0', .8).f(B.rect(-14, -23.4, 28, 2.4), WOOD[0]);
    } },
    'p3-owl-perch': { box: [-28, -100, 28, 6], draw(B, o) {
      const { r } = o; foot(B, r, 14, o, true);
      for (const [x, y] of [[-6, -1], [5, 0], [7, -2]]) B.stone(r, x, y, 3.4, 2, STONE, MOSS);
      B.post(0, -88, 0, 5.2, OAK);
      for (let i = 0; i < 5; i++) B.s(`M${-1.6 + (i % 2) * 2.4} ${-12 - i * 14}h${3}`, OAK[3], .7, .5);
      B.f(B.rr(-22, -92, 44, 5, 2.2), OAK[1]).f(B.rr(-22, -92, 42, 3.6, 1.8), OAK[0]).f(B.rect(-22, -92, 44, 1.2), OAK[2], .7);
      B.f('M-4 -88l-6 4h3l3 -2zM4 -88l6 4h-3l-3 -2z', OAK[1]);
      // a little roof over the bar, a feather caught on it, pellets of moss
      B.f('M-18 -104L0 -112L18 -104L16 -101L0 -108L-16 -101z', '#6a5a48').f('M-18 -104L0 -112L0 -108L-16 -101z', '#8a7a66');
      B.s('M-1 -108v16', OAK[1], 1.6);
      B.f('M12 -86q4 5 2 12q-3 -5 -2 -12z', '#c8b490').s('M12.4 -86q2 6 1.4 12', '#8a6a44', .5);
      B.f(o.D.blob(r, -12, -92.6, 5, 1.6, 6, .5), MOSS[0], .8);
    } },
    /* ---------- Quince: honey with a saying (0.7 H), a bee bath (0.45 H), the bee bole (1.2 H) ---------- */
    'p3-honey-saying': { box: [-18, -44, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 9, o, true); stake(B, 0, -24, 3.6);
      B.f(B.rr(-12, -26, 24, 3.6, 1), WOOD[1]).f(B.rr(-12, -26, 23, 2.4, 1), WOOD[0]).f('M-8 -22.4l3 4h2l-1 -4zM8 -22.4l-3 4h-2l1 -4z', WOOD[1]);
      jar(B, 0, -26, 13, 13, () => { B.f(B.rr(-5.6, -37, 11.2, 10.6, 2.4), '#e8a028').f(B.rr(-4.6, -36, 3, 8, 1.4), '#ffe08a', .8); }, '#f4ecd8');
      B.f(B.ell(0, -40, 7.8, 2.2), '#f4ecd8').f(B.ell(0, -40.6, 6, 1.4), '#ffffff', .6).s('M-7 -39.4q7 2 14 0', '#c84a3a', .8);
      B.f(B.rr(-5, -33, 10, 5.4, .8), CREAM[2]).text('A slow bee', 0, -31.4, 2.1, '#6a4a30', 'Georgia, serif', '600').text('is a fat bee', 0, -29.2, 2.1, '#6a4a30', 'Georgia, serif', '600');
      B.f(B.ell(11, -40, 2, 1.4), '#3a2a1a').f(B.ell(11.6, -40, 1.6, 1.1), '#e8b830').f(B.ell(10.4, -41.6, 1.4, .8), '#e8f0f4', .8);
    } },
    'p3-bee-bath': { box: [-24, -32, 24, 6], draw(B, o) {
      const { r } = o; foot(B, r, 16, o, false);
      B.f('M-6 0q-1 -8 2 -14h8q3 6 2 14z', B.lin(-6, 0, 6, 0, [[0, STONE[2]], [1, STONE[3]]]));
      B.f(B.ell(0, -15, 18, 5), STONE[1]).f(B.ell(0, -16.4, 18, 5), STONE[0]).f(B.ell(0, -16.4, 14.6, 3.6), '#78a4ae').f(B.ell(-4, -17, 6, 1.2), '#cfe6ea', .8);
      for (const [x, y, s] of [[-7, -16, 2.2], [3, -15.6, 2.6], [8, -17, 1.8], [-1, -17.4, 1.6]]) B.stone(r, x, y, s, s * .6, STONE, null);
      B.f(B.ell(5, -21, 1.8, 1.3), '#3a2a1a').f(B.ell(5.6, -21, 1.5, 1), '#e8b830').f(B.ell(4.6, -22.6, 1.4, .7), '#e8f0f4', .8);
      B.flowers(r, -16, 1, 8, 4, ['#a86ad8', '#f2f0e8']).tufts(r, 0, 2, 34, 8, o.season);
    } },
    'p3-bee-bole': { box: [-28, -70, 28, 6], draw(B, o) {
      const { r } = o; foot(B, r, 22, o, false);
      // a dry-stone pillar with an arched niche, a stone lintel and a flat top with turf
      for (let row = 0; row < 9; row++) for (let i = 0; i < 4; i++) { const x = -15 + i * 10 + (row & 1) * 5 - (row & 1 ? 5 : 0), y = -3 - row * 6.6; if (row >= 2 && row <= 6 && x > -10 && x < 10) continue; B.f(o.D.blob(r, x, y, 5.4, 3.2, 6, .3), r() < .5 ? STONE[0] : STONE[1]).f(o.D.blob(r, x - 1.4, y - 1, 3, 1.4, 6, .3), STONE[2], .6); }
      B.f('M-9 -14V-40Q0 -50 9 -40V-14z', '#3a3228').f('M-8 -15V-39.4Q0 -48 8 -39.4V-15z', '#4a4036');
      B.f(B.rr(-20, -60, 40, 5, 1.4), STONE[1]).f(B.rr(-20, -60, 38, 3, 1.2), STONE[0]).f(o.D.blob(r, -4, -61, 16, 3, 9, .5), MOSS[0]).f(o.D.blob(r, -8, -62, 8, 1.8, 7, .5), MOSS[1], .85);
      // the skep in the niche: coiled straw, a dark door at its foot, two bees
      B.f(B.ell(0, -15.4, 7.4, 1.6), '#2a2218', .5).f('M-7 -15Q-8 -32 0 -34Q8 -32 7 -15z', '#b8904a').f('M-6 -15Q-7 -31 -1 -33Q-2 -24 -3 -15z', '#d8b060', .8);
      for (let k = 0; k < 6; k++) B.s(`M-7 ${-17 - k * 2.9}q7 1.6 14 0`, '#8a6a32', .6, .7);
      B.f(B.ell(0, -16, 2, 1.2), '#2a1e12');
      for (const [x, y] of [[12, -32], [15, -26]]) B.f(B.ell(x, y, 1.8, 1.3), '#3a2a1a').f(B.ell(x + .6, y, 1.5, 1), '#e8b830').f(B.ell(x - .4, y - 1.6, 1.4, .7), '#e8f0f4', .8);
      B.flowers(r, -20, 1, 6, 3, ['#f2f0e8', '#e8c84a']).flowers(r, 20, 1, 6, 3, ['#c86aa0', '#f2f0e8']);
    } },
    /* ---------- Pip: a river stone (0.3 H), the paddle post (1.3 H), the otter chute (1 H high) ---------- */
    'p3-river-stone': { box: [-20, -22, 20, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 16, 4, .26);
      B.f(o.D.blob(r, 0, -3, 15, 4.4, 9, .4), MOSS[0]).f(o.D.blob(r, -3, -4, 10, 3, 8, .4), MOSS[1], .8);
      B.f(B.ell(1, -9, 10.4, 6.4), '#5a6a72').f(B.ell(.4, -9.6, 9.6, 5.8), '#7a8a92');
      for (const [y, c] of [[-11.6, '#c8c0b0'], [-9, '#a8b4b8'], [-6.6, '#d8d0c0']]) B.s(`M-8 ${y}q8 -1.6 17 .4`, c, 1.1, .8);
      B.f(B.ell(-3, -12.4, 3.6, 1.4), '#ffffff', .45);
      for (const [x, s] of [[-12, 2], [11, 2.4], [14, 1.6]]) B.stone(r, x, -1.6, s, s * .6, SLATE, null);
    } },
    'p3-paddle-post': { box: [-18, -76, 34, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); B.post(0, -64, 0, 4.4, OAK);
      B.cx.save(); B.cx.translate(1, -54); B.cx.rotate(-.14);
      B.f(B.rr(-2, -2, 20, 4, 1.6), WOOD[1]).f(B.rr(-2, -2, 19, 2.8, 1.2), WOOD[0]);
      B.f('M16 -7Q30 -8 32 0Q30 8 16 7z', '#3f7fa8').f('M16 -7Q30 -8 32 0L16 0z', '#6a9ac8', .7).s('M17 -6.4Q29 -7 31 0Q29 7 17 6.4', '#c8442e', 1.2);
      B.cx.restore();
      B.f(B.ell(0, -64, 3, 1.2), OAK[2]).s('M-1.4 -40h2.8M-1.4 -26h2.8', OAK[3], .6, .5).f(B.rr(-3.6, -36, 7.2, 4, 1), '#c8442e', .85).f(B.rr(-3.6, -31, 7.2, 4, 1), '#f4ecd8', .9);
    } },
    'p3-otter-chute': { box: [-44, -60, 44, 6], draw(B, o) {
      const { r } = o; B.shadow(0, 1, 40, 7, .26).f(B.ell(0, 1, 34, 4), '#7a6244', .2);
      // the ladder up to the top, the platform, the chute down and away, its runners and a splash board
      for (const x of [-34, -24]) B.post(x, -48, 0, 3.2, WOOD);
      for (let i = 0; i < 4; i++) B.beam(-35, -10 - i * 10, 12, 2.4, WOOD);
      B.f(B.rr(-36, -50, 18, 4, 1.4), WOOD[1]).f(B.rr(-36, -50, 17, 2.6, 1), WOOD[0]);
      B.f('M-20 -50L38 -6L38 -1L-20 -44z', WOOD[1]).f('M-20 -50L38 -6L36 -5L-20 -47z', '#b8a07a').s('M-19 -51L39 -7', PALE[2], 1.2, .8).s('M-20 -45L38 -1', WOOD[3], 1.4, .7);
      B.s('M-6 -39L10 -27M10 -27L24 -16', '#cfe6ea', 1, .55);
      for (const [x, y] of [[8, -29], [30, -12]]) B.post(x, y, 0, 2.8, WOOD);
      B.f(B.ell(40, -1, 6, 2), '#78a4ae', .6).tufts(r, -30, 1, 14, 5, o.season).tufts(r, 18, 1, 20, 5, o.season);
    } },
    /* ---------- Bramble: a compass post (1 H), a map case (0.6 H), the map table (top 0.7 H, two cells) ---------- */
    'p3-compass-post': { box: [-16, -60, 16, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); B.post(0, -40, 0, 4.4, OAK);
      B.f(B.ell(0, -44, 13, 5.4), WOOD[1]).f(B.ell(0, -45, 12.4, 5), PALE[0]).f(B.ell(0, -45, 10, 4), CREAM[0]);
      B.f('M0 -49L1.6 -45L0 -41L-1.6 -45z', '#c8442e').f('M-6 -45L0 -46.4L6 -45L0 -43.6z', '#3a3a3a', .75).f(B.circ(0, -45, .9), BRASS[0]);
      B.text('N', 0, -50.6, 3.6, '#5a3a22', 'Georgia, serif', '700');
      B.s('M-1.4 -30h2.8M-1.4 -16h2.8', OAK[3], .6, .5);
    } },
    'p3-map-case': { box: [-20, -38, 20, 6], draw(B, o) {
      const { r } = o; foot(B, r, 14, o, true);
      B.s('M-10 0L-6 -18M10 0L6 -18', WOOD[1], 2).f(B.rr(-12, -20, 24, 3, 1), WOOD[0]);
      B.cx.save(); B.cx.translate(0, -24); B.cx.rotate(-.08);
      B.f(B.rr(-15, -5, 30, 10, 4.6), '#7a4a2a').f(B.rr(-15, -5, 30, 4, 2.6), '#a86a3e', .8).f(B.ell(-15, 0, 2.6, 5), '#5a3420').f(B.ell(15, 0, 2.6, 5), '#8a5a32');
      B.s('M-7 -5v10M7 -5v10', '#5a3420', 1.4).f(B.rr(-2, -1, 4, 2.4, .6), BRASS[0]);
      B.f(B.ell(-16.6, 0, 1.8, 3.6), '#efe4c4');
      B.cx.restore();
    } },
    'p3-map-table': { box: [-62, -48, 62, 6], draw(B, o) {
      const { r } = o; B.shadow(0, 1, 54, 7, .28).f(B.ell(0, 1, 46, 4), '#7a6244', .22);
      for (const x of [-44, 44]) { B.f(B.rect(x - 3, -32, 6, 32), WOOD[1]).f(B.rect(x - 3, -32, 2, 32), WOOD[2], .5); B.s(`M${x - 6} 0L${x + 2} -28M${x + 6} 0L${x - 2} -28`, WOOD[1], 2.2, .8); }
      B.f(B.rr(-56, -38, 112, 7, 1.6), WOOD[1]).f(B.rr(-56, -38, 108, 5, 1.4), WOOD[0]).f(B.rect(-56, -38, 112, 1.4), WOOD[2], .7);
      // the map, pinned at its corners, a little curled; a pencil and a compass
      B.f('M-38 -41L30 -43L32 -37L-40 -35z', '#c8b88a').f('M-37 -42L29 -44L31 -38.4L-39 -36.4z', '#efe4c4');
      B.s('M-30 -39q10 -3 20 0t20 -1M-22 -37.6l8 -.4M10 -40.6q4 2 8 0', '#8a6a44', .7, .8).f(B.circ(-2, -39.6, 1.6), '#5a8a5a', .7).f(B.circ(18, -38.4, 1.2), '#4a7aa8', .7);
      for (const [x, y] of [[-37, -42], [29, -44], [31, -38.4], [-39, -36.4]]) B.f(B.circ(x, y, .9), '#c8442e');
      B.s('M36 -39.4l12 -1.6', '#e8c070', 1.4).s('M46 -41l2 -.2', '#3a3a3a', 1.4);
      B.f(B.circ(-48, -40, 3), BRASS[1]).f(B.circ(-48, -40.4, 2.4), CREAM[0]).s('M-48 -42v3.4', '#c8442e', .6);
      B.tufts(r, -50, 2, 12, 5, o.season).tufts(r, 50, 2, 12, 5, o.season);
    } },
    /* ---------- Thistle: her second-best ladle (0.8 H), a frog stone (0.4 H), the leaf house (0.8 H) ---------- */
    'p3-soup-ladle': { box: [-18, -48, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true);
      B.s('M0 0Q-2 -22 1 -40Q4 -44 8 -41', WOOD[1], 3).s('M-.8 -1Q-2.8 -22 .2 -40', WOOD[2], 1, .6).f(B.circ(8, -41, 1.6), WOOD[1]);
      B.s('M8 -40v6', IRON[0], .8).s('M8 -34Q9 -22 8 -16', '#a8a8a0', 1.6).f(B.ell(8, -13, 5.6, 4.4), '#9a9a92').f(B.ell(8, -14, 4.6, 3.2), '#c8c8c0').f(B.ell(6.6, -15, 1.6, 1), '#ffffff', .6);
      B.f(o.D.blob(r, -9, -2, 6, 2.4, 6, .5), '#a85a6a', .5).flowers(r, -10, 1, 6, 3, ['#e8607a', '#f2f0e8']);
    } },
    'p3-frog-stone': { box: [-20, -28, 20, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 17, 4.4, .26);
      B.stone(r, 0, -6, 15, 7, STONE, MOSS);
      // a little green frog sitting on top, its eye catching the light
      B.f(B.ell(2, -14.6, 5.6, 3.4), '#3a6a2a').f(B.ell(1.4, -15.2, 4.6, 2.6), '#5a9a3a').f(B.ell(-2.4, -14, 2.2, 1.4), '#4a7a32');
      B.f(B.circ(5.4, -17.6, 1.6), '#5a9a3a').f(B.circ(5.6, -17.8, .8), '#1a1a10').f(B.circ(5.3, -18.1, .3), '#ffffff');
      B.f(B.ell(-4, -12, 2.2, .9), '#3a6a2a').f(B.ell(6, -12, 2, .9), '#3a6a2a');
      B.tufts(r, -14, 1, 8, 4, o.season).tufts(r, 14, 1, 8, 4, o.season);
    } },
    'p3-leaf-house': { box: [-32, -48, 32, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 28, 6, .28);
      const L = ['#8a4a1e', '#c45a26', '#e0a040', '#a87a2a', '#6a3a1a'];
      B.f(o.D.blob(r, 0, -16, 27, 18, 12, .2), L[4]).f(o.D.blob(r, -2, -19, 24, 16, 12, .25), L[0]);
      for (let i = 0; i < 26; i++) { const a = Math.PI + r() * Math.PI, rr = 6 + r() * 16, x = Math.cos(a) * rr * 1.1, y = -12 + Math.sin(a) * rr * .9; B.f(o.D.blob(r, x, y, 4 + r() * 2, 2.4 + r(), 6, .4), L[1 + (i % 3)], .9); }
      B.f('M-8 0V-10Q0 -20 8 -10V0z', '#2a1a10').f('M-6.4 0V-9.4Q0 -17 6.4 -9.4V0z', '#3a2616');
      B.s('M-8 -10Q0 -20 8 -10', '#5a3a1a', 1.4).f(B.ell(-12, -22, 3, 1.4), '#f4d880', .5);
      B.f(B.ell(0, 1, 9, 1.6), '#7a6244', .3).tufts(r, -24, 1, 8, 4, o.season).tufts(r, 24, 1, 8, 4, o.season);
    } },
    /* ---------- the angler: a jar of floats (0.5 H), a net hoop (1 H), the rod rest (0.6 H) ---------- */
    'p3-float-jar': { box: [-16, -32, 16, 6], draw(B, o) {
      const { r } = o; foot(B, r, 12, o, false);
      B.f(B.rr(-12, -9, 24, 9, 1.2), PALE[1]).f(B.rr(-12, -9, 23, 7.4, 1), PALE[0]).s('M-12 -4.4h24', PALE[3], .6, .6);
      jar(B, 0, -9, 14, 16, () => { for (let i = 0; i < 6; i++) { const x = -4 + (i % 3) * 4, y = -14 - Math.floor(i / 3) * 5; B.f(B.ell(x, y, 1.6, 2.4), i % 2 ? '#c8442e' : '#f4ecd8').f(B.ell(x, y - 1.2, 1.6, 1.2), i % 2 ? '#f4ecd8' : '#c8442e').s(`M${x} ${y - 3}v-1.6`, '#3a3a3a', .4); } }, '#3a4a3a');
    } },
    'p3-net-hoop': { box: [-18, -60, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); stake(B, 0, -30, 3.4);
      B.s(B.ell(0, -42, 13, 13), WOOD[1], 2.4).s(B.ell(-.6, -42.6, 13, 13), WOOD[2], .7, .5);
      B.cx.save(); B.cx.beginPath(); B.cx.arc(0, -42, 12, 0, Math.PI * 2); B.cx.clip();
      for (let k = -14; k <= 14; k += 3.4) { B.s(`M${k} -56L${k + 12} -28`, '#e8e0cc', .5, .75); B.s(`M${k} -56L${k - 12} -28`, '#e8e0cc', .5, .75); }
      B.cx.restore();
      B.f(B.ell(9, -30, 2, 1.2), '#c8442e').s('M9 -31v-3', '#e8e0cc', .4);
    } },
    'p3-rod-rest': { box: [-26, -38, 44, 6], draw(B, o) {
      const { r } = o; foot(B, r, 12, o, true);
      B.s('M0 0L0 -20M0 -20L-5 -28M0 -20L5 -27', WOOD[1], 2.4).s('M-.6 -1V-20', WOOD[2], .7, .5);
      B.s('M-22 -6L42 -32', '#6e4c2a', 1.8).s('M-22 -6.6L42 -32.6', '#a88456', .6, .7).f(B.circ(-16, -8.6, 2.4), '#3a3a3a').f(B.circ(-16, -8.6, 1.2), '#8a8a80');
      B.s('M42 -32Q46 -16 44 2', '#f4f4ea', .5, .8);
      B.f(B.rr(10, -6, 12, 6, 1.4), '#5a6a5a').f(B.rr(10, -6, 12, 2, 1), '#7a8a7a').f(B.circ(16, -3, 1), BRASS[0]);
    } },
    /* ---------- Hollin: woodwork only (a chopping block, wedge and maul, a whittled spoon, the log bench) ---------- */
    'p3-chopping-block': { box: [-22, -28, 22, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 19, 4.6, .28);
      for (let i = 0; i < 8; i++) B.f(B.rr((r() - .5) * 34 - 1.6, -1 - r() * 2, 3.2, 1.6, .6), PALE[r() < .5 ? 0 : 2], .9);
      stump(B, r, 0, 28, 16);
      B.s('M-3 -16l8 -1.6', OAK[3], 1.2).s('M-3 -16.6l8 -1.6', PALE[2], .5, .7);
      B.tufts(r, -16, 1, 6, 3, o.season).tufts(r, 16, 1, 6, 3, o.season);
    } },
    'p3-wedge-and-maul': { box: [-22, -38, 22, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 18, 4.4, .26);
      stump(B, r, -4, 18, 10);
      B.s('M8 0L-1 -30', WOOD[1], 2.6).s('M7.4 -.4L-1.6 -30', WOOD[2], .8, .6);
      B.f(B.rr(-7, -36, 12, 7, 1.4), IRON[0]).f(B.rr(-7, -36, 12, 2.4, 1), IRON[2], .7);
      for (const [x, y] of [[-10, -11], [-2, -11.4]]) B.f(`M${x} ${y}l3 -5l3 5z`, IRON[1]).f(`M${x + .6} ${y}l2.4 -4.4l.6 4.4z`, IRON[2], .7);
      B.tufts(r, 14, 1, 8, 4, o.season);
    } },
    'p3-whittled-spoon': { box: [-14, -38, 14, 6], draw(B, o) {
      const { r } = o; foot(B, r, 8, o, true); stake(B, 0, -20, 3.4);
      B.f(B.rr(-9, -22, 18, 3.4, 1), WOOD[1]).f(B.rr(-9, -22, 17, 2.2, 1), WOOD[0]);
      B.cx.save(); B.cx.translate(0, -26); B.cx.rotate(-.3);
      B.f(B.rr(-1.2, -2, 2.4, 14, 1.2), PALE[0]).f(B.ell(0, -5, 3.4, 4.6), PALE[0]).f(B.ell(-.6, -5.6, 2.2, 3.2), PALE[1]).f(B.ell(-1.2, -6.4, 1, 1.4), PALE[2], .7);
      B.s('M-.6 4h1.4M-.6 7h1.4', PALE[3], .5, .6);
      B.cx.restore();
      for (let i = 0; i < 4; i++) B.f(B.rr(-10 + r() * 20, -1.4, 2.4, 1.2, .5), PALE[2], .8);
    } },
    'p3-log-bench': { box: [-60, -26, 60, 6], draw(B, o) {
      const { r } = o; B.shadow(0, 1, 52, 6, .28).f(B.ell(0, 1, 44, 3.4), '#7a6244', .2);
      for (const x of [-34, 34]) { B.f(B.rr(x - 7, -11, 14, 11, 2), OAK[1]).f(B.rr(x - 7, -11, 10, 11, 2), OAK[0]).f(B.ell(x, -11, 7, 2), PALE[0]); }
      // the split log: its flat top a pale face with the grain, its round back in bark
      B.f('M-54 -12Q-54 -18 -48 -18H48Q54 -18 54 -12L52 -8H-52z', OAK[1]).f(B.rr(-54, -20, 108, 5, 2), PALE[0]).f(B.rect(-54, -20, 108, 1.6), PALE[2], .8);
      for (let i = 0; i < 6; i++) B.s(`M${-46 + i * 17} -18.4q6 -.6 12 0`, PALE[1], .6, .7);
      B.f(B.ell(-54, -14, 2.4, 4.6), PALE[0]).f(B.ell(54, -14, 2.4, 4.6), PALE[1]).s('M-54 -16.4a1 2 0 1 0 0 4', PALE[3], .5, .7);
      B.s('M-28 -8h2M22 -8h3', OAK[3], 1, .6).tufts(r, -48, 1, 10, 4, o.season).tufts(r, 48, 1, 10, 4, o.season);
    } },
    /* ---------- Perpetua: a post satchel (0.8 H), a shell planter (0.5 H), a letter rack (0.8 H), the little post box (1 H) ---------- */
    'p3-post-satchel': { box: [-18, -48, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); B.post(0, -40, 0, 4, OAK).f(B.ell(0, -40, 2.4, 1), OAK[2]);
      B.s('M-1 -36Q-9 -30 -7 -18M1 -36Q9 -30 7 -18', '#6a4a2a', 1.2);
      B.f(B.rr(-10, -20, 20, 15, 3), '#a8763e').f(B.rr(-10, -20, 20, 6, 2.6), '#c8945a').f(B.circ(0, -14.6, 1.2), BRASS[0]);
      letter(B, -3, -19.4, 8, 5, -.2);
    } },
    'p3-shell-planter': { box: [-24, -36, 24, 6], draw(B, o) {
      const { r } = o; foot(B, r, 16, o, false);
      B.f(B.ell(0, -10, 16, 10), '#a86a3e').f(B.ell(-1, -11, 15, 9), '#c8883e');
      let sp = ''; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * Math.PI * 3.6, rr = 13 * (1 - t * .82); sp += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (-10 + Math.sin(a) * rr * .7).toFixed(1); }
      B.s(sp, '#8a4a22', 1.4, .75).s(sp, '#e8b070', .5, .55).f(B.ell(-5, -16, 4, 2), '#ffffff', .3);
      o.H.blooms(B, r, 8, -20, 16, 12, ['#e8607a', '#f2f0e8', '#a86ad8', '#e8c84a'], o.season);
    } },
    'p3-letter-rack': { box: [-18, -48, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); B.post(0, -26, 0, 4, OAK);
      B.f(B.rr(-13, -34, 26, 10, 1.4), WOOD[1]).f(B.rr(-12, -33, 24, 8, 1), WOOD[3]);
      letter(B, -6, -31, 7, 11, -.08, CREAM[0]); letter(B, 0, -30, 7, 10, .05, '#e8e0f0'); letter(B, 6, -31, 7, 12, .12, CREAM[2]);
      B.f(B.rr(-13, -27, 26, 3, 1), WOOD[0]).f(B.rect(-13, -27, 26, 1), WOOD[2], .7);
    } },
    'p3-little-postbox': { box: [-16, -62, 16, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); B.post(0, -28, 0, 4.4, OAK);
      B.f(B.rr(-10, -48, 20, 22, 3), RED[1]).f(B.rr(-10, -48, 18, 21, 3), RED[0]).f(B.rr(-10, -48, 4, 21, 2), RED[2], .6);
      B.f('M-11 -48Q0 -58 11 -48z', RED[1]).f('M-10 -48.6Q0 -57 8 -49z', RED[0]);
      B.f(B.rr(-6, -42, 12, 2.4, 1), '#2a1a10').f(B.rr(-6, -38, 12, 7, 1), RED[1], .5).text('POST', 0, -35, 3, '#f4d8a0', 'Georgia, serif', '700');
      B.s('M10 -42h4v-8', IRON[0], 1).f('M14 -50h6l-1.4 2.4l1.4 2.4h-6z', '#e8b830');
    } },
    /* ---------- prizes and firsts ---------- */
    'p3-birthday-bunting': { box: [-94, -102, 94, 6], draw(B, o) {
      const { r } = o, H = 88, SAG = 12, cols = ['#d8352a', '#fbf5ec', '#3a6a4a', '#f2c43a', '#3f7fa8', '#d87aa8'];
      for (const x of [-86, 86]) { B.shadow(x, 1, 8, 2.6, .26).post(x, -H, 0, 4.4, OAK).f(B.circ(x, -H - 1.4, 3), OAK[2]); B.f(B.ell(x, 0, 5, 1.4), SOIL[1], .4); B.tufts(r, x, 1, 10, 4, o.season); }
      B.s(`M-86 ${-H + 4}Q0 ${-H + 4 + SAG * 2} 86 ${-H + 4}`, '#5a4630', 1.2, .9);
      for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10, x = -86 + 172 * t, y = -H + 4 + SAG * 4 * t * (1 - t), c = cols[i % cols.length]; B.f(`M${x - 6} ${y}L${x + 6} ${y}L${x + (r() - .5) * 2} ${y + 12}z`, c).f(`M${x - 6} ${y}L${x + 1} ${y}L${x - .8} ${y + 11}z`, '#ffffff', .22); }
    } },
    'p3-party-lanterns': { box: [-94, -102, 94, 6], glow: { w: 60, halo: -70 }, draw(B, o) {
      const { r } = o, H = 88, SAG = 14, cols = ['#f2a65a', '#f2d06a', '#e8806a', '#f4e4a8', '#d8a0c8'];
      for (const x of [-86, 86]) { B.shadow(x, 1, 8, 2.6, .26).post(x, -H, 0, 4.4, OAK).f(B.circ(x, -H - 1.4, 3), OAK[2]); B.f(B.ell(x, 0, 5, 1.4), SOIL[1], .4); B.tufts(r, x, 1, 10, 4, o.season); }
      B.s(`M-86 ${-H + 4}Q0 ${-H + 4 + SAG * 2} 86 ${-H + 4}`, '#5a4630', 1.2, .9);
      for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7, x = -86 + 172 * t, y = -H + 4 + SAG * 4 * t * (1 - t), c = cols[i % cols.length]; B.s(`M${x} ${y}v3`, '#3a2a1c', .6); if (o.night) B.f(B.circ(x, y + 10, 12), B.rad(x, y + 10, 12, [[0, 'rgba(255,214,140,.5)'], [1, 'rgba(255,214,140,0)']])); B.f(B.ell(x, y + 10, 5.4, 7), c).f(B.ell(x - 1.6, y + 8, 1.8, 3), '#fff8e0', o.night ? .9 : .5).s(`M${x - 4} ${y + 6}h8M${x - 4} ${y + 14}h8`, '#3a2a1c', .5, .5); }
    } },
    'p3-mason-stone': { box: [-20, -30, 20, 6], draw(B, o) {
      const { r } = o; foot(B, r, 14, o, false);
      B.f('M-14 0V-20L-10 -24H14V-4L10 0z', STONE[1]).f('M-14 -20L-10 -24H14L10 -20z', STONE[2]).f('M-14 0V-20H10V0z', STONE[0]).f(B.rect(-14, -20, 24, 2), STONE[2], .5);
      B.s('M-8 -14l4 -3l4 3l-4 3zM-4 -17v6', STONE[3], .9, .8).f(o.D.blob(r, 8, -22, 4, 1.4, 6, .5), MOSS[0], .7);
    } },
    'p3-toy-duck': { box: [-14, -18, 14, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 10, 2.6, .24);
      B.f(B.ell(0, -5, 8.4, 5), '#e0a820').f(B.ell(-1, -6, 7.4, 4.2), '#f2c43a').f(B.circ(5, -11, 4), '#f2c43a').f(B.circ(4.4, -11.6, 3.2), '#f8d860');
      B.f('M8.6 -11l4 .6l-4 1.6z', '#e8602a').f(B.circ(6, -12.4, .8), '#1a1a10').f(B.ell(-3, -6.4, 3.6, 2), '#e8b830', .8).f(B.ell(-4, -8, 2, .8), '#ffffff', .5);
      B.tufts(r, 0, 2, 20, 5, o.season);
    } },
    'p3-cider-jug': { box: [-14, -26, 14, 6], draw(B, o) {
      const { r } = o; foot(B, r, 9, o, false);
      B.f('M-7 0Q-10 -10 -6 -16Q-4 -18 -4 -20H4Q4 -18 6 -16Q10 -10 7 0z', '#a86a3e').f('M-6 -1Q-9 -10 -5.4 -15.6Q-3.6 -17.4 -3.4 -19.6H0V-1z', '#c8884e', .9).f(B.rect(-8, -10, 16, 3), '#e8d8b0', .85);
      B.s('M6 -15q6 2 4 8q-1 3 -4 3', '#a86a3e', 1.6).f(B.rr(-3, -23, 6, 4, 1), '#c8a070').f(B.ell(-3, -12, 1.2, 3), '#ffffff', .25);
    } },
    'p3-log-stack': { box: [-34, -52, 34, 6], draw(B, o) {
      const { r } = o; B.shadow(1, 1, 30, 6, .28);
      const rows = [[5, 0], [4, 1], [3, 2], [2, 3]];
      for (const [n, k] of rows) for (let i = 0; i < n; i++) { const x = -((n - 1) * 11) / 2 + i * 11 + k * 1.2, y = -6 - k * 10.4, rr = 5.4 + r() * .6; B.f(B.circ(x + .6, y + .6, rr), OAK[1]).f(B.circ(x, y, rr), PALE[0]).s(`M${x - rr * .5} ${y}a${rr * .5} ${rr * .5} 0 1 0 ${rr} 0a${rr * .5} ${rr * .5} 0 1 0 ${-rr} 0`, PALE[1], .6, .7).f(B.circ(x - rr * .3, y - rr * .3, rr * .25), PALE[2], .6); }
      B.f(o.D.blob(r, -6, -44, 6, 1.6, 6, .5), MOSS[0], .6).tufts(r, -28, 1, 8, 4, o.season).tufts(r, 28, 1, 8, 4, o.season);
    } },
    'p3-odd-job-sign': { box: [-30, -64, 30, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true); B.post(1, -46, 0, 4.4, OAK);
      B.cx.save(); B.cx.translate(1, -44); B.cx.rotate(-.12);
      B.f(B.rr(-24, -14, 48, 24, 2), WOOD[1]).f(B.rr(-23, -13, 46, 22, 1.6), CREAM[0]);
      B.text('BACK IN 5', 0, -7, 6.4, '#a8442e', 'Georgia, serif', '700').text('gone fishing', 0, .6, 4.6, '#3a4a6a', 'Georgia, serif', 'italic 600').text('signed, the post', 0, 6, 3.2, '#5a3a22', 'Georgia, serif', 'italic');
      B.f(B.circ(-20, -10, 1), IRON[0]).f(B.circ(20, -10, 1), IRON[0]);
      B.cx.restore();
    } },
    /* ---------- campfire stories and friend treasure (builder 2): a toasting fork (0.8 H), a story stone (0.6 H), a carved fireside
       bench (seat at 0.3 H, two cells), the treasure tin on its stone (0.35 H) ---------- */
    'p3-toasting-fork': { box: [-18, -56, 18, 6], draw(B, o) {
      const { r } = o; foot(B, r, 10, o, true);
      B.stone(r, 5, -2.4, 9, 3.4, STONE, MOSS);
      B.cx.save(); B.cx.translate(-3, 0); B.cx.rotate(-.1);
      B.f(B.ell(0, 0, 2.6, 1), SOIL[1], .5).f(B.rr(-1.7, -31, 3.4, 31, 1.4), WOOD[1]).f(B.rr(-1.7, -31, 1.5, 31, .7), WOOD[2], .7);
      for (let i = 0; i < 3; i++) B.s(`M-1.2 ${-26 + i * 9}h2.4`, WOOD[3], .6, .6);
      B.f(B.rect(-2.1, -35, 4.2, 4), BRASS[0]).f(B.rect(-2.1, -35, 1.4, 4), BRASS[2], .7);
      B.s('M0 -35V-40M0 -40Q-4.6 -41.4 -4.6 -51M0 -40Q4.6 -41.4 4.6 -51', IRON[0], 1.3).s('M-.4 -40Q-4.2 -41.6 -4.2 -50', IRON[2], .4, .7);
      B.f(B.ell(4.6, -47.6, 3.6, 3), '#d89a4a').f(B.ell(4.4, -48.2, 3, 2.4), '#e8b45a').f(B.ell(3.4, -49, 1.3, .7), '#ffffff', .55);
      B.cx.restore();
    } },
    'p3-story-stone': { box: [-22, -40, 22, 6], draw(B, o) {
      const { r } = o; foot(B, r, 15, o, false);
      for (const [x, y, w] of [[-12, -1.4, 4.6], [11, -1.2, 4], [7, -.6, 3]]) B.stone(r, x, y, w, w * .55, STONE, null);
      B.f('M-11 0C-13 -12 -10 -29 -1 -32C8 -33 13 -22 12 -10L11 0Z', STONE[1]).f('M-11 0C-13 -12 -10 -29 -1 -32C2 -32.4 4 -31 4 -29C-4 -25 -6 -12 -5 0Z', STONE[0], .9);
      B.s('M-7 -27C-3 -31 2 -31.4 6 -29', STONE[2], 1, .7).s('M9 -24C11 -18 11 -10 10 -3', STONE[3], .8, .5);
      // the carved flame and the tally of tales under it
      B.f('M1 -11C-3.4 -14 -2.4 -18 .4 -23C1 -19 4.6 -17.6 3.4 -13.4C4.6 -12.6 2.4 -10.4 1 -11Z', STONE[3], .75).f('M1.2 -12.4C-.6 -14.4 0 -16.6 1.2 -18.6C1.6 -16.6 2.8 -15.4 2.2 -13.6Z', STONE[2], .5);
      B.s('M-5 -6.6v3.6M-3 -6.6v3.6M-1 -6.6v3.6M1 -6.6v3.6M3 -6.6v3.6M-6 -3.6l10.4 -3.4', STONE[3], .6, .65);
      B.f(o.D.blob(r, -9, -1.6, 7, 2, 7, .4), MOSS[0], .8).f(o.D.blob(r, 9, -2, 5, 1.6, 6, .4), MOSS[1], .7);
      B.tufts(r, -16, 1, 8, 4, o.season).tufts(r, 16, 1, 8, 4, o.season);
    } },
    'p3-fireside-bench': { box: [-62, -30, 62, 6], draw(B, o) {
      const { r } = o; B.shadow(0, 1, 54, 6.4, .28).f(B.ell(0, 1, 46, 3.6), '#7a6244', .2);
      // two upright rounds of log for legs, a split log for the seat, tales carved down its face (little pictures in a row)
      for (const x of [-36, 36]) { B.f(B.rr(x - 8, -12, 16, 12, 2), OAK[1]).f(B.rr(x - 8, -12, 11, 12, 2), OAK[0]).f(B.ell(x, -12, 8, 2.2), PALE[0]).s(`M${x - 3} -12a3 .9 0 1 0 6 0a3 .9 0 1 0 -6 0`, PALE[1], .5, .8); }
      B.f('M-56 -13Q-56 -20 -50 -20H50Q56 -20 56 -13L54 -8H-54z', OAK[1]).f(B.rr(-56, -22, 112, 5.4, 2), PALE[0]).f(B.rect(-56, -22, 112, 1.6), PALE[2], .8);
      B.f(B.rr(-50, -17, 100, 6.4, 1.4), OAK[0], .55);
      const pics = ['M0 -2l3 -3l3 3l-3 1z', 'M0 -5a2.4 2.4 0 1 0 .1 0z', 'M-3 -1h6l-3 -5z', 'M-3 -3q3 -4 6 0q-3 2 -6 0z', 'M0 -6l1 2.6h2.6l-2 1.6l.8 2.6l-2.4 -1.6l-2.4 1.6l.8 -2.6l-2 -1.6h2.6z'];
      for (let i = 0; i < 10; i++) { const x = -44 + i * 9.8; B.cx.save(); B.cx.translate(x, -11.4); B.f(pics[i % pics.length], OAK[3], .7); B.cx.restore(); }
      for (let i = 0; i < 6; i++) B.s(`M${-48 + i * 17} -20.4q6 -.6 12 0`, PALE[1], .6, .7);
      B.f(B.ell(-56, -15.4, 2.4, 4.8), PALE[0]).f(B.ell(56, -15.4, 2.4, 4.8), PALE[1]);
      B.tufts(r, -50, 1, 10, 4, o.season).tufts(r, 50, 1, 10, 4, o.season).tufts(r, 0, 1, 16, 4, o.season);
    } },
    'p3-treasure-tin': { box: [-20, -24, 20, 6], draw(B, o) {
      const { r } = o; foot(B, r, 14, o, true);
      B.stone(r, 0, -3, 15, 4.6, STONE, MOSS);
      // a small tin box with a hinged lid, a little dented, names scratched on the lid
      B.f(B.rr(-9, -15.6, 18, 9.4, 1.4), SLATE[1]).f(B.rr(-9, -15.6, 16, 8.6, 1.4), SLATE[0]).f(B.rect(-9, -12, 18, 1.2), SLATE[1], .8);
      B.f(B.rr(-9.6, -18.4, 19.2, 3.6, 1.6), SLATE[2]).f(B.rr(-9.6, -18.4, 19.2, 1.2, .8), '#ffffff', .35).f(B.rect(-1.6, -15.4, 3.2, 3), BRASS[0]).f(B.rect(-1.6, -15.4, 1, 3), BRASS[2], .7);
      B.s('M-7 -17.2l2 -.4l1.6 .6M-2.6 -17.4l1.4 .2M3 -17.2l2.4 -.6l1 .4', '#4a5058', .45, .8).s('M6 -10l1.6 1.4', '#ffffff', .5, .45);
      B.f(B.ell(-8, -6.2, 2.2, .8), '#8a6a3e', .45);
    } },
  };
}()));
/* The plate rack for your kitchen wall (the room kit's hand: room px round its foot, the player about 88 tall indoors). Nine plates in two
   rows, each in its villager's colours: Tam's green, Bramble's brick, Pip's blue, Thistle's rose, Wick's barred brown, Quince's gold,
   Hollin's moss, the angler's waxed green, Perpetua's post red. */
if (typeof HOUSE_ART !== 'undefined' && !HOUSE_ART['hf-p3-plate-rack']) HOUSE_ART['hf-p3-plate-rack'] = { box: [-50, -66, 50, 6], draw(T) {
  T.soft(0, -30, 46, 32, .3);
  _hsWood(T, -46, -60, 6, 58, '#8a5a32', true); _hsWood(T, 40, -60, 6, 58, '#8a5a32', true);
  _hsWood(T, -46, -62, 92, 5, '#7a4a2a', false); _hsWood(T, -42, -30, 84, 4, '#7a4a2a', false); _hsWood(T, -42, -4, 84, 4, '#7a4a2a', false);
  const cols = [['#6e8a4e', '#f4ecd8'], ['#8a4a34', '#e6dcc4'], ['#3f7fa8', '#f4f0e6'], ['#a85a6a', '#efe4d0'], ['#8a6a44', '#e4d4b8'], ['#d8b84a', '#f2ead8'], ['#4f6a3a', '#c8b894'], ['#5f6a4a', '#e2d8c0'], ['#c8442e', '#fbf0e0']];
  cols.forEach(([c, c2], i) => {
    const row = i < 5 ? 0 : 1, k = row ? i - 5 : i, n = row ? 4 : 5, x = -34 + k * (68 / (n - 1)) + (row ? 8 : 0) * 0, y = row ? -8 : -34;
    T.ell(x, y - 12, 8.4, 12, '#2a1a10', .25); T.ell(x, y - 12.6, 8, 11.6, c2); T.ell(x, y - 12.6, 6, 8.8, c); T.ell(x, y - 12.6, 3.6, 5.4, c2);
    T.ell(x - 2.6, y - 17, 1.6, 3, '#ffffff', .4);
  });
  T.rect(-46, -62, 92, 1.4, '#e8c898', .5);
} };
/* The Moments book's framed pressings for your cottage wall (the room kit's hand): five of the book's flowers pressed under glass on a cream
   mount, each a few strokes; the first in a gilt frame, the second in oak. */
function _p3HouseFlower(T, k, x, y) {
  const st = (d, c, w) => T.stroke(d, c, w || 0.7, 0.9);
  if (k === 'maple') { st(`M${x} ${y + 7}V${y + 1}`, '#8a5a2a', 0.8); T.fill(`M${x} ${y + 1}l-1.6 -2.4l-4 1.4l1.4 -3.4l-3.6 -2l3.4 -1.2l-1 -3.6l3 2l.8 -4l1.6 3.2l1.6 -3.2l.8 4l3 -2l-1 3.6l3.4 1.2l-3.6 2l1.4 3.4l-4 -1.4z`, '#c8602e'); return; }
  if (k === 'forget') { st(`M${x} ${y + 7}Q${x - 1} ${y + 2} ${x + 1} ${y - 4}`, '#5e7a40'); for (const [dx, dy] of [[1, -5], [-2.6, -2.4], [3, -1.6], [-0.6, 0.6]]) { T.ell(x + dx, y + dy, 1.7, 1.7, '#6a98d8'); T.ell(x + dx, y + dy, 0.5, 0.5, '#f2d050'); } return; }
  if (k === 'daisy') { st(`M${x} ${y + 7}V${y - 1}`, '#5e7a40'); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; T.ell(x + Math.cos(a) * 3.2, y - 3 + Math.sin(a) * 3.2, 1.6, 1.6, '#fbf8ec'); } T.ell(x, y - 3, 1.6, 1.6, '#e8b828'); return; }
  if (k === 'marigold') { st(`M${x} ${y + 7}V${y - 1}`, '#4e6a34'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; T.ell(x + Math.cos(a) * 2.6, y - 3 + Math.sin(a) * 2.6, 2.2, 2.2, '#f2c41e'); } T.ell(x, y - 3, 1.3, 1.3, '#e89a1a'); return; }
  if (k === 'dandelion') { st(`M${x} ${y + 7}V${y - 1}`, '#6a8a44'); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; T.stroke(`M${x} ${y - 4}l${(Math.cos(a) * 4.4).toFixed(2)} ${(Math.sin(a) * 4.4).toFixed(2)}`, '#d8d4c8', 0.35, 0.9); } T.ell(x, y - 4, 0.8, 0.8, '#a89a6a'); return; }
  if (k === 'blossom') { st(`M${x - 4} ${y + 6}Q${x} ${y + 1} ${x + 2} ${y - 2}`, '#6a4a30', 1); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; T.ell(x + 1 + Math.cos(a) * 2.4, y - 3 + Math.sin(a) * 2.4, 1.9, 1.9, '#fbf2f2'); } T.ell(x + 1, y - 3, 1, 1, '#c87a8a'); return; }
  if (k === 'clover') { st(`M${x} ${y + 7}V${y}`, '#5e7a40'); T.ell(x + 3, y + 3, 1.6, 1.4, '#5e8a3a'); T.ell(x + 4.4, y + 1.6, 1.6, 1.4, '#5e8a3a'); T.ell(x + 1.8, y + 1.4, 1.6, 1.4, '#5e8a3a'); T.ell(x, y - 2.4, 2.8, 2.8, '#f0d0dc'); T.ell(x - 0.6, y - 3, 1.2, 1.2, '#fbecf0'); return; }
  if (k === 'buttercup') { st(`M${x} ${y + 7}Q${x} ${y + 2} ${x - 1} ${y - 1}`, '#5e7a40'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; T.ell(x - 1 + Math.cos(a) * 2.2, y - 3 + Math.sin(a) * 2.2, 2, 2, '#f8d020'); } T.ell(x - 1, y - 3, 0.9, 0.9, '#c8a018'); return; }
  if (k === 'violet') { st(`M${x} ${y + 7}V${y}`, '#5e7a40'); T.ell(x - 1.6, y - 4.6, 1.6, 2.4, '#7a4aa8'); T.ell(x + 1.6, y - 4.6, 1.6, 2.4, '#7a4aa8'); T.ell(x - 2.2, y - 1.8, 1.8, 1.3, '#8a5ab8'); T.ell(x + 2.2, y - 1.8, 1.8, 1.3, '#8a5ab8'); T.ell(x, y - 0.4, 1.8, 1.6, '#9a6ac8'); return; }
  if (k === 'snowdrop') { st(`M${x - 1} ${y + 7}Q${x - 1} ${y - 3} ${x + 3} ${y - 5}`, '#5e7a40'); T.fill(`M${x + 3} ${y - 4.4}q-2.4 2 -1.8 5q1.2 -1 1.8 -1.6q.6 .6 1.8 1.6q.6 -3 -1.8 -5z`, '#fbfbf6'); return; }
}
function _p3HousePressing(T, keys, gilt) {
  T.soft(0, -24, 30, 26, 0.3); T.stroke('M-14 -50L0 -58L14 -50', '#3a3a3a', 0.8, 0.7); T.ell(0, -58, 1.5, 1.5, '#2a2a2a');
  T.rect(-31, -50, 62, 50, gilt ? T.lin(-31, -50, 31, 0, [[0, '#f0d080'], [0.4, '#c8963e'], [1, '#7a5420']]) : T.lin(-31, -50, 31, 0, [[0, '#a87a4a'], [0.5, '#7a5432'], [1, '#4a3220']]));
  T.rect(-26, -45, 52, 40, '#f6efdc'); T.rect(-26, -45, 52, 40, T.lin(-26, -45, 26, -5, [[0, '#ffffff', 0.25], [1, '#d8c8a0', 0.25]]));
  T.rect(-22, -41, 44, 32, '#efe4c6', 0.6);
  keys.forEach((k, i) => { const x = -17 + i * 8.5, y = -24 + (i % 2 ? 3 : -2); _p3HouseFlower(T, k, x, y); });
  T.rect(-26, -45, 52, 40, T.lin(-26, -45, 26, -5, [[0, '#ffffff', 0.2], [0.35, '#ffffff', 0]]));
  T.rect(-31, -50, 62, 2, gilt ? '#fff4c8' : '#c8a070', 0.6);
}
if (typeof HOUSE_ART !== 'undefined' && !HOUSE_ART['hf-p3-moments-1']) HOUSE_ART['hf-p3-moments-1'] = { box: [-34, -60, 34, 6], draw(T) { _p3HousePressing(T, ['maple', 'forget', 'daisy', 'marigold', 'dandelion'], true); } };
if (typeof HOUSE_ART !== 'undefined' && !HOUSE_ART['hf-p3-moments-2']) HOUSE_ART['hf-p3-moments-2'] = { box: [-34, -60, 34, 6], draw(T) { _p3HousePressing(T, ['blossom', 'clover', 'buttercup', 'violet', 'snowdrop'], false); } };
