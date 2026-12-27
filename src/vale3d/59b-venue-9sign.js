/* ============================================================
   A SIGN WHERE SOMETHING IS PLAYED OUTDOORS: a post with a painted board and the thing itself on top (three balls, a football, a mask, a sail, a pair of scales).
   One stands at every open place that is a venue's door (gardenVenueDoors, 94-garden-x-venue-3halls.js); buildings and landmarks need none.
   ============================================================ */
{
const PI = Math.PI, WOOD = '#6d4b31', PAINT = { boules: '#5d6d58', court: '#4f6a5a', theatre: '#7a4540', regatta: '#3f6278', market: '#8a6a3a', rink: '#5a7886' };
const TOP = {
  boules(k) { for (const [x, y, z] of [[-.075, .07, 0], [.075, .07, 0], [0, .19, 0]]) k.ball(.075, '#8d9296', { x, y, z, seg: 14, rows: 10 }); k.ball(.03, '#d8793a', { x: .13, y: .03, z: .09, seg: 9, rows: 7 }); },
  court(k) { k.ball(.14, '#e9dfc6', { y: .14, seg: 18, rows: 13, shade: 0 }); for (let i = 0; i < 8; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + .5) / 8), d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; k.ball(.042, '#4a3426', { x: d[0] * .115, y: .14 + d[1] * .115, z: d[2] * .115, seg: 7, rows: 6, shade: 0 }); } },
  theatre(k) { for (const [x, c, m] of [[-.09, '#e6d6ae', 1], [.1, '#b9a27c', -1]]) k.group({ x, y: .15, z: x * -.3, rz: x * -1.4 }, () => { k.ball(.12, c, { sz: .45, sy: 1.2, seg: 16, rows: 12 }); for (const s of [-1, 1]) k.ball(.02, '#2a1c14', { x: s * .042, y: .03, z: .05, seg: 7, rows: 5, shade: 0 }); k.tube([[-.05, -.055 + (m > 0 ? .012 : -.02), .046], [0, -.055 - (m > 0 ? .02 : -.012), .056], [.05, -.055 + (m > 0 ? .012 : -.02), .046]], .009, '#2a1c14', { seg: 5 }); }); },
  regatta(k) { k.turn([[0, 0], [.05, .02], [.07, .08], [0, .08]], '#7a4a34', { seg: 12, sx: 2.2 }); k.tube([[0, .06, 0], [0, .42, 0]], .01, WOOD, { seg: 5 }); k.slab([[.015, .1], [.2, .1], [.015, .4]], .008, '#e9e0c8', { bevel: 0 }); k.slab([[-.015, .1], [-.12, .1], [-.015, .34]], .008, '#c4553c', { bevel: 0 }); },
  market(k) { k.tube([[0, 0, 0], [0, .3, 0]], .014, '#8a6a3a', { seg: 7 }); k.tube([[-.17, .26, 0], [0, .3, 0], [.17, .3, 0]], .01, '#8a6a3a', { seg: 6 }); for (const [x, y] of [[-.17, .26], [.17, .3]]) { k.tube([[x, y, 0], [x, y - .1, 0]], .004, '#3a3026', { seg: 4 }); k.turn([[0, 0], [.06, .02], [.075, .05], [0, .03]], '#c79a45', { x, y: y - .14, seg: 14 }); } },
};
TOP.rink = TOP.court;
V.DK.model('vn-sign', (k, o) => { const u = o && o.v || 'boules'; k.cyl(.035, .045, 1.02, WOOD, { seg: 9 }); k.box(.5, .3, .045, WOOD, { y: .66, r: .02 }); k.box(.43, .235, .05, PAINT[u] || '#5d6d58', { y: .692, r: .012 }); for (const y of [.75, .82, .88]) k.box(y === .82 ? .3 : .22, .018, .056, '#e8dcc0', { y, r: .004, plain: 1 }); k.lump(.09, '#7d8a5a', { y: .02, x: .05, z: .05, det: 1, lump: .3, sy: .5 }); k.group({ y: 1.02 }, () => (TOP[u] || TOP.boules)(k)); }, { warp: .015, lean: .02, sat: .95 });
let next = 0; const FAR = 46;
V.parts.push({ name: 'venue-signs', build() { next = 0; }, frame(dt, t) {
  if (!V.playing || t < next || typeof gardenVenueDoors !== 'function') return; next = t + .6; const f = U.uFocus.value, here = new Set();
  for (const d of gardenVenueDoors()) { if (!d.spot || Math.hypot(d.x - f.x, d.y * ZS - f.z) > FAR) continue; const key = 'vnsign:' + d.key, a = (d.spot.turn || 0) * PI / 180, r = Math.max(.7, (d.spot.r || 1) * .8), x = d.x + Math.cos(a) * r, y = d.y - Math.sin(a) * r / ZS; here.add(key); wantItem(key, 'vs' + d.use, x, y, () => { const q = build('vn-sign', { v: d.use, seed: d.key, id: key }); placeItem(key, 'prop', key, q.g, x, y, { sig: 'vs' + d.use, ry: -a, parts: q.parts }).model = 'vn-sign'; }); }
  for (const k of [...W3.items.keys(), ...W3.queue.keys()]) if (k.startsWith('vnsign:') && !here.has(k)) { W3.queue.delete(k); dropItem(k); }
} });
}
