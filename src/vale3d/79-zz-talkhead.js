/* ============================================================
   TALK, in the picture (team PEOPLE, Fleetwater 4.1).
     V.headAt(key)     where somebody's head is in the picture, {x, y, r (half its height), behind} in the picture's own points, or null when they are not in it.
                       key: 'me', 'w<slot>' a friend, or the id of a townsperson (in the street or in the room you are in)
     V.talkDo(key, act) what their body does with a line (TK_DO)
   Costs: one bone looked up for each of the two or three who talk, and only while they do.
   ============================================================ */
{
const P = new THREE.Vector3(), Q = new THREE.Vector3(), R = V.inside || {};
const bodyBy = V.talkBody = (key) => {
  const room = V.inside && V.inside.on; if (key === 'me') { const r = room ? R.people && R.people.get('me') : null; return room ? r && r.a : LV.me; }
  if (/^w\d+$/.test(key)) { const w = Number(key.slice(1)), r = room ? R.people && R.people.get('f' + w) : LV.friends.get(w); return r && r.a || null; }
  const r = room ? V.inside.folk3 && V.inside.folk3.get(key) : V.street3 && V.street3.M.get(key); return r && r.a || null;
};
V.headAt = (key) => {
  const a = bodyBy(key); if (!a || !a.J || !a.J.head || !a.root.parent || !S.camera) return null; a.J.head.getWorldPosition(P); P.y += .2 * (a.o && a.o.tall || 1); Q.copy(P).project(S.camera); const x = (Q.x + 1) / 2 * S.w, y = (1 - Q.y) / 2 * S.h, behind = Q.z > 1; P.y += .22; Q.copy(P).project(S.camera); const r = Math.abs(y - (1 - Q.y) / 2 * S.h);
  return { x, y, r, behind, hidden: !a.root.visible };
};
/* Nobody stands in the picture of a talk. Whoever is between the lens and a face, between two who talk, or right at the glass, be it a passer-by, a creature or a pet, fades out until they are by, and comes back as softly. Only while there is a talk, and nobody is made or moved. */
const fade = new Map(), C0 = new THREE.Vector3(), D0 = new THREE.Vector3(), seg = (p, a, b) => { const x = b.x - a.x, z = b.z - a.z, u = ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1); return u < .1 || u > .9 ? 9 : Math.hypot(a.x + x * u - p.x, a.z + z * u - p.z); };
V.parts.push({ name: 'talkway', frame(dt) {
  const id = typeof tkWith === 'function' ? tkWith() : '', on = !!id && !(V.inside && V.inside.on) && !!S.camera; V.talkLens = on; if (!on && !fade.size) return; const F = [], out = new Set(), near9 = new Set(); if (on) {
    const w = typeof tkTwo === 'function' ? tkTwo() : -1, own = new Set(); for (const k of w >= 0 ? [id, 'me', 'w' + w] : [id, 'me']) { const a = bodyBy(k); if (a && a.J && a.J.head) { own.add(a); F.push(a.J.head.getWorldPosition(new THREE.Vector3())); } } C0.copy(S.camera.position);
    const ask = (r, low) => { const a = r && r.a; if (!a || !a.root || own.has(a) || !a.root.parent) return; const p = a.root.position; const was = fade.has(a), glass = Math.hypot(p.x - C0.x, p.z - C0.z); let hit = glass < (low ? .9 : 2.3) + (was ? .5 : 0) && Math.abs(p.y - C0.y) < 3.5; for (let i = 0; i < (low ? 1 : F.length) && !hit; i++) { const f = F[i]; D0.copy(f).sub(C0); const L = D0.x * D0.x + D0.z * D0.z || 1, u = ((p.x - C0.x) * D0.x + (p.z - C0.z) * D0.z) / L; hit = u > -.1 && (1 - u) * Math.sqrt(L) > .12 && Math.hypot(C0.x + D0.x * u - p.x, C0.z + D0.z * u - p.z) < .7 || i > 0 && seg(p, F[0], f) < .6; } if (hit) { out.add(a); if (!low && glass < 2) near9.add(a); } };
    if (F.length > 1) { if (V.street3) for (const r of V.street3.M.values()) ask(r); for (const M of [LV.folk, LV.friends]) for (const r of M.values()) ask(r); for (const M of [LV.pets, LV.critters]) for (const r of M.values()) ask(r, true); }   /* (what is low covers nobody's face: only before the speaker, or at the glass) */
  }
  for (const a of out) if (!fade.has(a)) fade.set(a, 0);
  for (const [a, k0] of fade) { const k = clamp(k0 + (near9.has(a) ? 9 : out.has(a) ? 4 : -3) * Math.min(.1, dt), 0, 1), gone = k >= 1, put = (q) => { if (a.mesh && V.bodyGo) V.bodyGo(a, q); else V.melt.veil(a.root, q); }; if (k <= 0 || !a.root.parent) { put(0); if (k0 >= 1) a.root.visible = true; fade.delete(a); continue; } fade.set(a, k); if (gone) { a.root.visible = false; continue; } if (k0 >= 1) a.root.visible = true; put(Math.min(.97, k)); }
} });
const BODY = { lean: [['shh'], 'wary'], turn: [['cross'], 'grim'], laugh: [['laugh'], 'laugh'], smile: [[], 'smile'], sad: [['low'], 'sad'], wary: [[], 'wary'], angry: [['argue'], 'angry'], surprised: [['recoil'], 'surprised'], pour: [['scoop'], 'smile'], point: [['point'], null], shrug: [['shrug'], null], nod: [['nod'], 'calm'], hold: [['show'], null], huff: [['stamp'], 'angry'] };
V.talkDo = (key, act, secs) => { const a = bodyBy(key), B = BODY[act]; if (!a || !B) return; const p = B[0].find(n => POSES[n]); if (p) a.gesture(p, Math.min(2.4, secs || 2)); if (B[1]) { a.ex = B[1]; a.exT = (secs || 2) + 1.2; } };
}
