/* ============================================================
   WHERE A BUG SITS (team GROW, Fleetwater 4.0; the rules and the flying: src/app/94-garden-grow-f3bugs.js)
     V.bugSits(r, B, dt)   how a wild bug stands in the world: wings shut at rest, flat against a trunk, trembling when it has noticed you
     the ring              with the net in your hand, the nearest one wears a thin ring: pale while it is easy, amber when it has frozen, red before it goes
     stones and logs       something to look under, near you; lifted they stay lifted
     window.gardenFarmWind / the sun's own shadow of you, for the stalking
   ============================================================ */
{
const { sin, cos, PI, abs } = Math, turnTo = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;
window.gardenFarmWind = () => { const w = U.uWind && U.uWind.value; return w ? [w.x, w.y] : null; };
/** How thick the trunk is at the height the bug sits, found once by looking at it. */
const ray = new THREE.Raycaster(), from = new THREE.Vector3(), dirZ = new THREE.Vector3(0, 0, -1);
V.bugSits = (r, B, dt) => {
  const a = r.a, root = a.root, rest = B.state === 'rest'; a.rests = rest && !(B.def.rest === 'hover' && !B.bark); let yaw = root.rotation.y;
  if (B.bark) { const rad = B.big ? .62 : .2; root.position.z = B.bark[1] * ZS + rad; root.position.y = V.stand(B.bark[0], B.bark[1], 0) + (B.lift || 0) * LIFT; if (root.rotation.x === 0) { root.rotation.set(PI / 2, PI, 0); } root.rotation.x = PI / 2; root.rotation.y = PI + sin(V.t * .3 + B.seed * 9) * .25; }
  else { if (root.rotation.x) root.rotation.x = 0; if (!rest) yaw = turnTo(yaw, r.yaw, 1 - Math.exp(-dt * 10)); root.rotation.y = yaw; root.rotation.z = 0; }
  if (B.frozen) { root.rotation.z = sin(V.t * 46) * .035 * Math.min(1, (B.nerve - .5) * 3); }
};
/* ---------- the ring ---------- */
let ringT = 0; const calm = [.98, .96, .86], amber = [.96, .72, .25], red = [.92, .30, .20], mixc = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), hex = (c) => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
function ringFrame(dt) {
  ringT -= dt; if (ringT > 0 || !_gw.bugs) return; ringT = .05; let net = false; try { net = gardenB2RingTool() === 'net'; } catch (e) { net = false; } if (!net && !_gw.netting) return;
  let b = null, bd = 5.5; for (const q of _gw.bugs.values()) { if (q.hidden || !q.wild) continue; const d = Math.hypot(q.x - _gw.px, (q.y - _gw.py) * ZS); if (d < bd) { bd = d; b = q; } } if (!b) return; const n = b.nerve || 0, c = b.state === 'flee' ? red : n < .5 ? mixc(calm, amber, n * 2) : mixc(amber, red, (n - .5) * 2), wet = !b.layer && L.freshDist(b.x, b.y) < 0;
  V.mark('ring', { x: b.x, z: b.bark ? b.bark[1] * ZS + .3 : b.y * ZS, y: wet ? V.waterY(b.x, b.y) + .015 : b.layer ? V.stand(b.x, b.y, b.layer) + .02 : undefined, size: .26 + .10 * (1 - n), c: hex(c), a: .85, life: .1 });
}
/* ---------- stones, logs and weed to look under ---------- */
const ST = new Map(); (V.litOf = V.litOf || []).push((r) => { const o = r.act === 'lift' && ST.get(String(r.key).slice(5)); return o ? V.nodeThing(r.key, o.g) : null; }); let group = null; const GEO = {};
const shape = (look) => { if (GEO[look]) return GEO[look]; const k = new Kit('cover' + look); if (look === 'log') { k.cyl(.17, .19, .9, '#6d5138', { rz: PI / 2, y: .15, seg: 11 }); for (const s of [-1, 1]) k.cyl(.135, .135, .012, '#b08d62', { rz: PI / 2, x: s * .452, y: .15, seg: 11 }); k.cyl(.05, .035, .16, '#6d5138', { x: .18, y: .3, z: .05, rx: .5, seg: 6 }); for (let i = 0; i < 6; i++) k.lump(.05 + (i % 3) * .018, ['#5f7a34', '#73903f', '#4d662c'][i % 3], { x: -.32 + i * .12, y: .31, z: (i % 2 ? .05 : -.04), sy: .35, det: 1 }); } else if (look === 'weed') { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .06 + i * .032; k.lump(.13, ['#4c4a24', '#5f5628', '#3b3a1e'][i % 3], { x: cos(a) * q, z: sin(a) * q * .8, y: .05, sy: .42, det: 1, lump: .6 }); } } else { const n = look === 'slab' ? 1 : 2; k.lump(look === 'slab' ? .34 : .27, '#8d8a80', { y: look === 'slab' ? .07 : .13, sy: look === 'slab' ? .28 : .62, sx: 1.15, det: 2, lump: .3 }); if (n > 1) k.lump(.09, '#7c796f', { x: .3, z: .12, y: .04, sy: .6, det: 1, lump: .35 }); for (let i = 0; i < 4; i++) k.lump(.06, ['#8a9a4c', '#a7a35a'][i % 2], { x: cos(i * 1.9) * .16, z: sin(i * 1.9) * .13, y: look === 'slab' ? .155 : .27, sy: .22, det: 1 }); } return GEO[look] = k.build(); };
function stonesFrame(t) {
  if (typeof gardenWildStones !== 'function') return; const seen = new Set(), f = U.uFocus.value;
  for (const s of gardenWildStones()) { if (abs(s.x - f.x) > 24 || abs(s.y * ZS - f.z) > 24) continue; seen.add(s.key); let o = ST.get(s.key); if (!o) { const g = new THREE.Group(), m = V.mesh(shape(s.look)); m.scale.setScalar(s.big * (s.look === 'log' ? .72 : .6)); g.add(m); g.position.set(s.x, V.stand(s.x, s.y, s.layer) - .015, s.y * ZS); g.rotation.y = s.look === 'log' ? (s.ry % .8) - .4 : s.ry; group.add(g); ST.set(s.key, o = { g, m, s, up: 0 }); } const L0 = _gwild.lifted.get(s.key), want = L0 != null ? 1 : 0; if (o.up !== want) { const u = want ? clamp((performance.now() - L0 - 200) / 420, 0, 1) : 0, e = u * u * (3 - 2 * u); o.up = u >= 1 ? 1 : u + 1e-6; const back = o.g.rotation.y, dx = -sin(-back) * 0, h = s.look === 'log' ? .19 : .3; void dx; o.m.position.set(0, sin(e * PI) * .16 + (s.look === 'log' ? 0 : e * .06), -e * h * 1.9); o.m.rotation.x = -e * (s.look === 'log' ? 1.6 : 1.9); if (!o.hole && u > .1) { o.hole = V.mark('spot', { x: s.x, z: s.y * ZS, size: .24 * s.big, c: '#2c1f16', a: .75, life: 900 }); } } o.g.visible = !V.underground === !s.layer; }
  for (const [k, o] of ST) if (!seen.has(k)) { group.remove(o.g); if (o.hole) o.hole.life = 0; ST.delete(k); }
}
/** What a friend has just caught or found, over their head: as yours is over your own (78-doings.js V.moment), without the camera. id: 'kind|id' */
V.GROWDO.held = (c) => {
  const [kind, id] = c.id.split('|'), g = V.thing(kind === 'fish' || kind === 'bug' || kind === 'crop' ? kind : '', id), secs = Math.min(4.5, (c.ms || 2200) / 1000), t0 = V.t, over = V.over(c.a, 1.96); if (!g) return [];   // (above their name)
  const s = kind === 'fish' ? new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()) : null, big = s ? Math.min(1.5, Math.max(.4, V.fin ? V.fin.long(c.cm || 20) * .82 : .7)) / Math.max(.2, s.x, s.z) : 1.5; let nx = 0;
  c.pose('holdup', secs); return [{ at: 0, d: secs, ease: 'lin', on: () => S.actors.add(g), run: (k) => { const p = over(), u = Math.min(1, k * secs / .3), v = Math.min(1, (1 - k) * secs / .25); g.position.set(p.x, p.y + Math.sin(V.t * 5) * .02, p.z); g.scale.setScalar(Math.max(.01, big * u * v)); if (g.userData.card) g.children[0].rotation.set(V.cardLean() * .6, S.cam.yaw, 0, 'YXZ'); else g.rotation.y = S.cam.yaw + Math.sin(V.t * 1.7) * .55; if (V.t - t0 > nx) { nx += .2; V.fx('glint', { x: p.x, y: p.y, z: p.z, n: 1, w: .6, h: .5 }); } }, off: () => V.away(g) }];
};
Object.assign(V.GROWDO, { lift: (c) => { c.pose('tugging', .9); return [{ at: .22, fx: ['soil', { x: c.x, y: c.g + .05, z: c.z, n: 8, w: .5, up: .8, size: .018 }] }, { at: .3, fx: ['dust', { x: c.x, y: c.g + .05, z: c.z, n: 3, w: .4, size: .05 }] }]; } });
const sun = { len: 0, x: 0, z: 0, lantern: false };
V.parts.push({ name: 'wildbugs', build() { group = new THREE.Group(); group.name = 'covers'; S.scene.add(group); ST.clear(); },
  frame(dt, t) { if (!group || typeof gardenWildOn !== 'function' || !gardenWildOn()) return; stonesFrame(t); ringFrame(dt); const d = S.sun && S.sun.position && S.sun.target ? S.sun : null; if (d) { const x = d.position.x - d.target.position.x, y = d.position.y - d.target.position.y, z = d.position.z - d.target.position.z, h = Math.hypot(x, z) || 1; sun.len = y > .1 ? Math.min(4, 1.05 * h / y) * (U.uNight.value < .5 ? 1 : 0) : 0; sun.x = -x / h; sun.z = -z / h; } sun.lantern = LV.toolKey === 'lantern'; _gwild.sun = sun; } });
}
