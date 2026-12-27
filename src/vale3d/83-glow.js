/* ============================================================
   THE LIT THING: what your prompt is about glows softly, whatever it is made of and whoever drew it. A box round it is told to every material (uPick, uPickB in 00-core.js), and what lies inside
   the box catches a warm edge. V.glow(row or null) each frame; it comes and goes over a moment.
   ============================================================ */
{
  const G = { r: null, k: 0, c: new THREE.Vector3(), h: new THREE.Vector3() }, box = new THREE.Box3();
  const find = (r) => { const I = V.world.items, a = r.src != null ? r.src : r.id; for (const q of ['prop:' + a, 'decor:' + a, 'plant:' + a, 'thing:' + a, 'prop:' + r.id, 'decor:' + r.id, 'thing:' + r.id]) { const it = I.get(q); if (it && it.box) return it; } return typeof a === 'string' && a.startsWith('b2:') ? I.get('decor:' + a.slice(3)) || I.get('thing:' + a.slice(3)) || null : null; };
  V.glow = (r) => { G.want = r && !r.down && r.src !== 'top' && !/^water/.test(String(r.src || '')) ? r : null; };
  V.parts.push({ name: 'glow', frame(dt, t) {
    const w = G.want, key = w && w.key; if (key !== G.key) { G.k = Math.max(0, G.k - dt * 9); if (G.k <= 0) { G.key = key || null; } } else if (w) G.k = Math.min(1, G.k + dt * 7);
    if (w && key === G.key) { const it = w.folk || w.carry ? null : find(w), y = V.stand(w.x, w.y, V.underground ? 1 : 0); if (it) { it.box.getCenter(G.c); it.box.getSize(G.h).multiplyScalar(.5).addScalar(.05); if (G.h.x > 1.7 || G.h.z > 1.7 || G.h.y > 2.4) { G.c.set(w.x, y + 1, w.y * ZS); G.h.set(Math.min(G.h.x, 1.05), 1.15, Math.min(G.h.z, .85)); } } else if (w.src === 'tree') { G.c.set(w.x, y + 1.1, w.y * ZS); G.h.set(.55, 1.2, .5); } else if (w.carry) { G.c.set(w.x, y + .3, w.y * ZS); G.h.set(.4, .36, .36); } else { G.c.set(w.x, y + .75, w.y * ZS); G.h.set(.42, .8, .4); if (Math.hypot(w.x - _gw.px, (w.y - _gw.py) * ZS) < .7) G.k = 0; } }
    U.uPick.value.set(G.c.x, G.c.y, G.c.z, G.k * (.8 + .2 * Math.sin(t * 3.4)) * (1 - .45 * U.uNight.value)); U.uPickB.value.copy(G.h); if (w && key === G.key) U.uPickF.value = w.folk || w.pet || /folk|friend|^pet|npc|villager/.test(String(w.key || '')) || /^(Talk|Pet|Stroke|Wave|Greet)/.test(String(w.words || '')) ? 1 : 0;
  } });
}
