/* ============================================================
   MEN AND WOMEN IN THE TOWN'S OWN MODELS. V.folkSpec('man', colours, seed) and the old angler used to be made like the animals, with a head of their own;
   they are people like all the others now, from the wardrobe (41-wardrobe.js), so a passenger on the tram and the player are the same kind of being.
   ============================================================ */
{
const was = V.folkSpec, SKINS = ['s1', 's2', 's3', 's4', 's6', 's8', 's10'], HAIRS = ['h0', 'h1', 'h2', 'h3', 'h5', 'h7'], WOOL = ['#6b3a34', '#3c5262', '#5b6a3e', '#96702c', '#5d4a63', '#7a5236', '#3f5d54', '#8c4a34'], LINEN = ['#efe4cb', '#ddd0b4', '#cfd6c4', '#e3c9a8'], HOT = ['#b83a2a', '#d29a28', '#2f7590', '#6f8a3a', '#a8486a'];
const HATS = { cap: 'flatcap', wide: 'sunhat', straw: 'strawhat', scarf: 'headscarf', bowler: 'fedora', none: 'none' };
/** The old cloth colours were for dim, grained cloth: the same hue, clearer. */
const clear = (q) => { const h = {}, k = new THREE.Color(q); k.getHSL(h); return '#' + k.setHSL(h.h, Math.min(.62, h.s * 1.45 + .03), clamp(h.l * 1.12 + .05, .2, .8)).getHexString(); };
/** colours: { style, hat, main, trim, fur (the skin), shirt, legs, prop }, as for the animals; what is not said comes from the seed. */
V.manSpec = (c, seed) => {
  c = c || {}; const R = rng('man' + (seed == null ? '' : seed)), p = (l) => l[Math.floor(R() * l.length)], style = c.style || p(['coat', 'waistcoat', 'jumper', 'dress', 'apron']), she = style === 'dress' || (style !== 'waistcoat' && R() < .4), main = clear(c.main || c.coat || p(WOOL)), hot = c.trim || p(HOT), linen = c.shirt || p(LINEN);
  const v = { skin: c.fur || p(SKINS), hairCol: p(HAIRS), eyes: p(['round', 'almond', 'dot', 'happy']), eyeCol: p(['brown', 'dark', 'hazel', 'green', 'blue']), brows: p(['soft', 'thick', 'arched']), mouth: p(['smile', 'smile', 'small', 'grin']), marks: p(['blush', 'rosy', 'freckles', 'none']), build: p(['average', 'average', 'slim', 'stout', 'broad']),
    hair: p(she ? ['bun', 'bob', 'wavy', 'braids', 'long'] : ['short', 'curly', 'side', 'crop', 'wavy']), facial: she ? 'none' : p(['none', 'none', 'moustache', 'beard', 'stubble']), hat: HATS[c.hat || p(['none', 'cap', 'straw', 'none'])] || 'none', hatCol: hot, shoes: p(['boot', 'shoe', 'chelsea']), shoesCol: '#6b4526', top2Col: linen, scarf: 'none' };
  if (style === 'dress') Object.assign(v, { dress: 'tea', dressCol: main }); else Object.assign(v, { top: style === 'jumper' ? 'jumper' : 'shirt', topCol: style === 'jumper' ? main : linen, bottom: 'trousers', bottomCol: clear(c.legs || p(['#4c443a', '#5a4f3f', '#3d4148', '#6a5a44'])), outer: { coat: 'trench', waistcoat: 'gilet', apron: 'apron' }[style] || 'none', outerCol: main });
  if (c.prop === 'basket' || c.prop === 'book') Object.assign(v, { bag: 'satchel', bagCol: '#9a6a40' });
  return V.personSpec(v, { id: 'folk-man' + (seed == null ? '' : seed), sex: she ? 'f' : 'm' });
};
V.folkSpec = (species, colours, seed) => species === 'man' || species === 'person' ? V.manSpec(colours, seed) : was(species, colours, seed);

/* The old angler: a waxed coat, a battered hat stuck with flies, a white beard, the creel at his side and his rod on his back. */
const old = V.personSpec({ skin: 's2', eyes: 'happy', eyeCol: 'blue', brows: 'bushy', mouth: 'small', facial: 'long', marks: 'rosy', hair: 'short', hairCol: 'h6', top: 'jumper', topCol: '#a8583a', outer: 'raincoat', outerCol: '#5f6e42', bottom: 'trousers', bottomCol: '#54503f', shoes: 'wellies', shoesCol: '#39402f', hat: 'anglerhat', hatCol: '#8a6d42', bag: 'satchel', bagCol: '#a8854a', build: 'average' }, { id: 'angler', age: 76, sex: 'm' }), steps = old.steps;
old.steps = function* (a, K) {
  yield* steps.call(this, a, K); yield;
  V.carve.bit(a, a.J.torso, 'rod', 0, 0, 0, (d) => d.group({ x: -.05, y: .1, z: -.19, rx: -.08, rz: .3 }, () => {
    d.tube([[0, -.3, 0], [0, .1, 0], [0, .5, 0], [.02, .82, -.02]], [.017, .014, .009, .004], '#8a5a30', { seg: 6 }); d.tube([[0, -.31, 0], [0, -.12, 0]], .021, '#d9b06a', { seg: 7 }); d.cyl(.036, .036, .034, '#c9983c', { x: .02, y: -.08, rz: Math.PI / 2, seg: 12 }); d.ball(.021, '#e0483c', { x: .04, y: .5, z: -.02, seg: 9, rows: 7 }); d.ball(.0165, '#f6eed9', { x: .04, y: .487, z: -.02, seg: 9, rows: 7 }); }));
  V.carve.alive(a, (q) => { q.bits.rod.visible = !q.held.R && !/fish|cast|reel|swim|lie/.test(q.s.pose); });
};
V.FOLK.angler = old;
}
