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
const BODY = { lean: [['shh'], 'wary'], turn: [['cross'], 'grim'], laugh: [['laugh'], 'laugh'], smile: [[], 'smile'], sad: [['low'], 'sad'], wary: [[], 'wary'], angry: [['argue'], 'angry'], surprised: [['recoil'], 'surprised'], pour: [['scoop'], 'smile'], point: [['point'], null], shrug: [['shrug'], null], nod: [['nod'], 'calm'], hold: [['show'], null], huff: [['stamp'], 'angry'] };
V.talkDo = (key, act, secs) => { const a = bodyBy(key), B = BODY[act]; if (!a || !B) return; const p = B[0].find(n => POSES[n]); if (p) a.gesture(p, Math.min(2.4, secs || 2)); if (B[1]) { a.ex = B[1]; a.exT = (secs || 2) + 1.2; } };
}
