/* ============================================================
   LAND FOR SALE: pegs and a rope round every section still to be had, and a painted board at its gate with the price (or the level it
   opens at). Built as you come near, a section at a time; when it is bought the pegs come up and the board goes down.
   The rope stops you, the folk and the pets alike (foSolids), over a height you can jump; it is open at the gate and wherever a path goes through.
   What is for sale comes from gardenLandsForSale() (src/app/94-garden-lands-4signs.js).
   ============================================================ */
{
const LS = { by: new Map(), at: 0, want: [] }, NEAR = 46, WOOD = ['#6b4a30', '#7d5a3b', '#5a3d28'];
/** The section's edge, corner to corner, as closed loops of lattice points. */
function edge(cells) {
  const has = new Set(cells.map(c => c[0] + ',' + c[1])), next = new Map(), add = (a, b) => { const k = a.join(); if (!next.has(k)) next.set(k, []); next.get(k).push(b); };
  for (const [x, y] of cells) { if (!has.has(x + ',' + (y - 1))) add([x, y], [x + 1, y]); if (!has.has((x + 1) + ',' + y)) add([x + 1, y], [x + 1, y + 1]); if (!has.has(x + ',' + (y + 1))) add([x + 1, y + 1], [x, y + 1]); if (!has.has((x - 1) + ',' + y)) add([x, y + 1], [x, y]); }
  const loops = []; for (let g = 0; g < 12 && next.size; g++) { const k0 = next.keys().next().value, L = [k0.split(',').map(Number)]; for (let i = 0; i < 400; i++) { const k = L[L.length - 1].join(), n = next.get(k); if (!n) break; const p = n.pop(); if (!n.length) next.delete(k); if (p.join() === k0) break; L.push(p); } loops.push(L); }
  return loops;
}
/** Does a path or paving go through between these two pegs? (no rope there) */
const trodden = (ax, az, bx, bz, d) => { for (let i = 0, n = Math.max(2, Math.ceil(d / .4)); i <= n; i++) { const m = V.maskAt(lerp(ax, bx, i / n), lerp(az, bz, i / n) / ZS); if (m.way > .5) return true; } return false; };
const fence = (id, B) => { if (typeof foSolids === 'function') foSolids('rope.' + id, B && B.length ? B : null); };
function build(L) {
  const ropes = [], g = new THREE.Group(), k = V.toyKit('land' + L.id), R = rng('land' + L.id), H = (x, y) => V.height(x, y), ox = L.x, oz = L.y * ZS, oy = H(L.x, L.y);
  for (const loop of edge(L.cells)) {
    const pegs = []; for (let i = 0; i < loop.length; i++) { const a = loop[(i + loop.length - 1) % loop.length], b = loop[i], c = loop[(i + 1) % loop.length], turn = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (turn || i % 3 === 0) pegs.push([b[0] + (R() - .5) * .1, b[1] + (R() - .5) * .1]); }
    const put = [], held = new Set(), top = pegs.map(([x, y], i) => { const px = x - ox, pz = y * ZS - oz, h = H(x, y) - oy, l = .4 + R() * .07, tx = (R() - .5) * .07; put.push([[[px, h - .08, pz], [px + tx, h + l, pz + (R() - .5) * .05]], WOOD[i % 3]]); return [px + tx * .85, h + l * .84, pz]; });
    for (let i = 0; i < top.length; i++) { const a = top[i], b = top[(i + 1) % top.length], x = (a[0] + b[0]) / 2 + ox, y = ((a[2] + b[2]) / 2 + oz) / ZS; if (Math.hypot(x - L.gx, y - L.gy) < 1.05) continue; const d = Math.hypot(a[0] - b[0], a[2] - b[2]); if (trodden(a[0] + ox, a[2] + oz, b[0] + ox, b[2] + oz, d)) continue; held.add(i).add((i + 1) % top.length); if (d > .05) ropes.push({ x: (a[0] + b[0]) / 2 + ox, z: (a[2] + b[2]) / 2 + oz, hx: d / 2, hz: .03, c: (b[0] - a[0]) / d, s: -(b[2] - a[2]) / d, round: false, h: .42 }); k.tube([a, [(a[0] + b[0]) / 2, Math.max(H(x, y) - oy + .07, (a[1] + b[1]) / 2 - .05 - d * .035), (a[2] + b[2]) / 2], b], .013, '#cdb98a', { seg: 4 }); }
    put.forEach((q, i) => { if (held.has(i)) k.tube(q[0], [.036, .028], q[1], { seg: 6 }); });   /* a peg no rope is tied to is not put up: it would stand in the street or on the rails */
  }
  const m = V.mesh(k); m.castShadow = true; m.receiveShadow = true; g.add(m);
  const s = V.toyKit('landsign' + L.id); s.tube([[0, -.1, 0], [.012, .7, 0], [0, 1.42, 0]], [.055, .046, .042], WOOD[2], { seg: 7 }); s.ball(.055, WOOD[1], { y: 1.43 });
  s.group({ y: .72, z: .055, rz: (R() - .5) * .07 }, () => {
    s.box(.92, .56, .045, WOOD[0], { r: .015 }); s.box(.84, .48, .02, '#eadfc2', { y: .04, z: .026, r: .01, lite: 1 });
    if (L.lv) { V.words(s, 'LEVEL', .12, '#5a4630', { y: .34, z: .04 }); V.words(s, String(L.lv), .2, '#5a4630', { y: .1, z: .04 }); }
    else { V.words(s, 'FOR SALE', .118, '#8a2f24', { y: .37, z: .04 }); const n = String(L.cost); V.words(s, n, .19, '#3f3325', { x: .09, y: .11, z: .04 }); s.group({ x: .09 - n.length * .075 - .13, y: .205, z: .036, rx: Math.PI / 2 }, () => { s.cyl(.085, .085, .016, '#d99c1e', { seg: 16 }); s.cyl(.06, .06, .022, '#f4c445', { seg: 16 }); }); }
  });
  ropes.push({ x: ox, z: oz, hx: .46, hz: .06, c: 1, s: 0, round: false, h: 1.45 }); const sm = V.mesh(s); sm.castShadow = true; sm.receiveShadow = true; g.add(sm); g.position.set(ox, oy, oz); g.userData.sign = sm; g.userData.pegs = m; S.things.add(g); fence(L.id, ropes); return g;
}
function drop(q) { fence(q.id, null); S.things.remove(q.g); q.g.traverse(n => { if (n.geometry) n.geometry.dispose(); }); }
V.landSigns = LS; V.leave(() => { for (const id of LS.by.keys()) fence(id, null); });
V.parts.push({ name: 'land-signs', build() {}, frame(dt) { if (LS.under !== !!V.underground) { LS.under = !!V.underground; for (const q of LS.by.values()) q.g.visible = !LS.under; } if (LS.under) return;
  if (typeof gardenLandsForSale !== 'function' || typeof _gw === 'undefined') return;
  LS.at += dt; if (LS.at > .8) { LS.at = 0; let list = []; try { list = gardenLandsForSale(); } catch (e) { list = []; } LS.want = list.filter(L => Math.hypot(L.x - _gw.px, (L.y - _gw.py) * ZS) < NEAR); const ids = new Map(LS.want.map(L => [L.id, L])), all = new Set(list.map(L => L.id)); for (const [id, q] of LS.by) { const L = ids.get(id); if (!all.has(id)) { if (!q.out) { q.out = .001; fence(id, null); } } else if (!L || L.lv !== q.lv) { drop(q); LS.by.delete(id); } } }
  for (const L of LS.want) if (!LS.by.has(L.id)) { LS.by.set(L.id, { id: L.id, g: build(L), lv: L.lv, out: 0 }); break; }   // (one a frame)
  for (const [id, q] of LS.by) if (q.out) { q.out += dt; const u = Math.min(1, q.out / .9); q.g.userData.sign.rotation.x = -u * u * 1.45; q.g.userData.pegs.position.y = -u * .55; if (u >= 1) { drop(q); LS.by.delete(id); } }
} });
}
