/* What bodies sound like, read off the figures as they are drawn: hands that meet, feet that land, arms that pull through water.
   BEATS: a pose -> [a number that goes up by one at each beat, the sound, how loud]. The numbers follow the pose's own drawing
   (40-people.js), so the clap is heard when the hands meet. The sounds: src/app/94-garden-zz-9zbody.js. */
{
const beat = (hz, off) => (a) => Math.floor(a.pt * hz + (off || 0)), once = (at) => (a) => a.pt > at ? 1 : 0, clock = (w, off) => (a, T) => Math.floor((T * w) / Math.PI + (off || 0));
/* The long way home: [note, how many eighths], eight bars of six. It is made of five notes that all go together, and every whistler comes in on a bar of the garden's own
   clock: so whoever joins in later, or hears it on another screen, makes a round of it, and nobody has to count. */
const AIR = [[7, 2], [9, 1], [12, 3], [12, 2], [9, 1], [7, 3], [4, 1], [7, 1], [9, 1], [7, 3], [4, 2], [2, 1], [0, 3], [12, 1], [14, 1], [16, 1], [14, 2], [12, 1], [9, 3], [7, 3], [4, 2], [7, 1], [9, 1], [7, 1], [4, 1], [0, 6]], BAR = 1.2, AT = []; AIR.reduce((s, q) => (AT.push(s), s + q[1]), 0);
const wh = new WeakMap(), air = (a) => { const c = coSlot('whistle', BAR); let w = wh.get(a); if (!w || a.pt < w.pt) wh.set(a, w = { bar: c.i + 1 }); w.pt = a.pt; const e = ((c.i - w.bar) * BAR + c.t) / (BAR / 6); let n = 0; while (n < AT.length && AT[n] <= e) n++; return n; };
const BEATS = {
  whistler: [(a, T) => air(a), 'whistle', 1, (n) => AIR[n - 1].join()],
  clap: [(a, T) => Math.floor((T * 11 - Math.PI) / TAU), 'clap', .8], stamp: [beat(10.5 / Math.PI, .5), 'land', .8], starjump: [beat(3.34), 'land', .55], pressups: [(a) => a.pt > .6 ? Math.floor((a.pt - .6) * 6.2 / TAU) : 0, 'puff', 1],
  handstand: [(a) => a.pt > 3.2 ? 2 : a.pt > .28 ? 1 : 0, 'pat', 1], backflip: [once(.94), 'land', 1], facepalm: [once(.26), 'slap', .8], robot: [beat(1 / .45), 'servo', .8], airguitar: [beat(13 / TAU), 'strum', .8], blowkiss: [once(.75), 'mwah', 1],
  cheer: [clock(5.2), 'land', .35], dance: [clock(4.6), 'foot', .7], reeldance: [beat(4.2), 'foot', .9], waltz: [beat(2.6), 'foot', .5], jazz: [once(.5), 'land', .5], playdead: [once(.42), 'pat', 1.3], climbup: [beat(2.7), 'scuff', 1], climbwall: [(a, T) => a.s.grip && a.s.grip.n || 0, 'scuff', .8], climbdown: [beat(2.5), 'scuff', .8], climbtree: [beat(2.4), 'scuff', 1],
  mantle: [once(.04), 'heave', 1], leap: [once(.02), 'whoosh', .7], jumpup: [once(.05), 'whoosh', .4], swim: [clock(5), 'stroke', 1], swimming: [clock(5), 'stroke', 1], skate: [beat(1.35), 'carve', 1], eat: [beat(1.6), 'munch', .8], eatsit: [beat(1.5), 'munch', .8], siteat: [beat(1.5), 'munch', .8],
};
const heardB = new WeakMap(), listen = (a, T, me, f) => {
  const p = a.s.pose, B = BEATS[p], h = heardB.get(a) || { p: '', n: 0, ph: 0, up: false }; heardB.set(a, h); const x = a.root.position.x, z = a.root.position.z, d = me ? 0 : Math.hypot(x - f.x, z - f.z); const k = me ? 1 : Math.max(0, 1 - d / 12) * .7, pan = me ? 0 : clamp((x - f.x) / 9, -.7, .7), y = z / ZS;
  const n = B ? B[0](a, T) : 0; if (p !== h.p) { h.p = p; h.n = B && B[0].length > 1 ? n : 0; }
  if (k > .05) {
    if (B && n > h.n) { if (B[3]) V.fx('note', { x, y: a.root.position.y + 1.45, z, n: 1, w: .4, c: ['#e2b13c', '#2f6fa0', '#b5433c'] }); if (!(p === 'swim' || p === 'swimming') || a.s.speed > .3) gardenBodySound(B[1], B[2] * k, pan, B[3] ? B[3](n) : B[1] === 'land' || B[1] === 'foot' ? gardenBodySurface(x, y) : ''); }
    const up = p === 'leap' || p === 'vault' || p === 'jumpup' || p === 'dropdown' || p === 'mantle', top = a.root.position.y; if (h.up && !up && p !== 'diving' && p !== 'glide' && !/^swim/.test(p)) gardenBodySound('land', clamp(.55 + (h.y0 - top) * .28, .5, 1.4) * k, pan, underBody(x, y, top)); if (up && !h.up || top > h.y0) h.y0 = top; h.up = up; if (!up) h.y0 = top;
    { const s = Math.floor((a.ph - Math.PI / 2) / Math.PI); if (s !== h.ph && a.sp > .5 && !B && !up && k > .15 && !(a.pose && a.pose.still)) gardenBodySound('foot', (p === 'low' ? .3 : 1) * (me ? .55 + .45 * clamp(a.sp / 4, 0, 1) : .4) * k, me ? (s % 2 ? .08 : -.08) : pan, underBody(x, y, top)); h.ph = s; }   /* (as the heel comes down: 40-people.js, the walk) */
  }
  h.n = n;
};
/** What is under a body that has come down at (x, y), this high. */
const underBody = (x, y, top) => { const up = top - V.height(x, y); return up > 1.7 ? 'tile' : up > .3 ? 'wood' : gardenBodySurface(x, y); };
V.parts.push({ name: 'body-sound', frame(dt, t) {
  if (typeof gardenBodySound !== 'function' || !LV.me || !gardenSoundFxOn()) return; const f = LV.me.root.position; listen(LV.me, t + LV.me.seed, true, f);
  for (const r of LV.friends.values()) if (r.a && r.a.root.visible) listen(r.a, t + r.a.seed, false, f); for (const r of LV.folk.values()) if (r.a && r.a.root.visible) listen(r.a, t + r.a.seed, false, f); if (V.nights) for (const r of V.nights.P.values()) listen(r.a, t + r.a.seed, false, f);
} });
}
