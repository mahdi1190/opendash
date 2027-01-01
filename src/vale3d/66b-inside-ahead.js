/* ============================================================
   A ROOM MADE BEFORE YOU ARE IN IT. A room is a third of a second of work, and what it is painted with asks the card for programs that take seconds the first time. All that used to happen in the one picture in
   which you came in. Now it is done while the door swings, a few thousandths of a second at a time, and the door waits (moving, never frozen) for what is not there yet.
     V.roomAhead({ id, R, av, house })   (house: what is wanted of a room of your own house, GardenVale3D.houseWant) begin on it (the door: 77-doors.js, through 94-garden-vale3d-verbs.js; from room to room: 94-garden-city-2rooms.js)
     V.roomAhead(w, false, true)  the same, unhurried: you are at its door (gardenRoomSoon, 94-garden-vale3d-verbs.js)
     V.roomReady(id)              is it there, or is there nothing to wait for?
     V.roomTake(id)               the room itself, for 66-inside.js: what is not made yet is made on the spot
     V.roomWork()                 every picture: one slice (89-ready.js)
     V.roomFirst()                the first picture of any room, your own house too: true = not yet, leave the last one up
   Soon after the garden opens one plain room is made to the side and thrown away again, a little in every picture: what all rooms share is then known to the card.
   ============================================================ */
{
const IN = V.inside; let job = null, warmed = null, calm = 0, gate = null, gateAt = 0, unpainted = null, tries = 0, hall = -1, known = null;
const lampsTo = (v) => (on) => { for (const l of IN.lamps || []) { if (on) { l.userData.was = l.visible; l.visible = v; } else l.visible = l.userData.was; } }, lampsOff = lampsTo(false), lampsOn = lampsTo(true);   // (the four lamps of the stage burn in your own house only)
/** The scene it will stand in. (Inside, the garden and the room stage have changed places, and the room you are leaving still hangs in it: its lamps are not counted.) */
const sceneFor = () => { if (!IN.on) return IN.set.scene; const sc = S.scene, old = IN.sp && IN.sp.room || IN.room; return Object.create(sc, { traverseVisible: { value: f => { for (const c of sc.children) if (c !== old) c.traverseVisible(f); } } }); };
function* make(J) {
  IN.stage(); yield; if (J.soft || /^(home|stair|shop)-/.test(String(J.id))) { if (typeof cityEachSoon === 'function') yield* cityEachSoon(); if (!J.w.spec && !J.w.house && V.rooms3 && typeof cityRoomPlan === 'function') yield* V.rooms3.planAhead(() => cityRoomPlan(J.id)); }   /* (its plan too, a little at a time) */
  const mine = J.w.house, sp = J.sp = mine ? IN.houseSp : J.w.spec ? J.w.spec() : V.special ? V.special(J.id, J.w.R) : V.SPECIAL && V.SPECIAL[J.id]; if (!sp) { J.none = true; return; } yield;
  if (mine) yield* IN.houseMake(mine, J); else J.room = sp.making ? yield* sp.making() : sp.shell(); J.room.updateMatrixWorld(true); yield; const G = V.readySend(J.room), C = V.rooms3; if (sp.cast) for (const r of yield* sp.cast(J.room)) for (const g of V.readySend(r)) G.add(g);
  if (sp.own && C && C.envSoon) yield* C.envSoon(); const me = V.live && V.live.me; if (!J.soft && !IN.on && 'av' in J.w) { yield* IN.bodyOf('me', J.w.av); yield; }
  const own = IN.people.get('me'), body = own && own.a.root || me && me.root; if (own && !IN.on) { own.a.root.updateMatrixWorld(true); for (const g of V.readySend(own.a.root)) G.add(g); }
  yield* V.readyRoom(sceneFor(), body ? [J.room, body] : [J.room], J.room, sp.own && C && C.env ? C.env() : null, mine ? lampsOn : IN.on && IN.sp ? null : lampsOff); for (let n = 0; n < 90 && !V.readySent(G); n++) yield 'wait';
}
function slice(J, ms) { const t = performance.now(); try { do { const q = J.gen.next(); if (q.done) { J.done = true; J.ms = Math.round(performance.now() - J.born); break; } if (q.value === 'wait') break; } while (performance.now() - t < ms); } catch (e) { console.warn('[vale3d] a room ahead: ' + J.id, e); J.done = J.bad = true; } const d = performance.now() - t; J.cpu = (J.cpu || 0) + d; if (d > (J.most || 0)) J.most = Math.round(d); }
V.roomDrop = () => { const J = job; job = null; if (!J || J.taken) return; if (J.soft && !J.done) { calm = 0; if (tries++ < 12) warmed = null; }   /* (put off by a real door: again, later) */ if (!J.soft) IN.bodyOff(); if (J.room) try { (J.sp.toss || J.sp.dispose).call(J.sp, J.room); } catch (e) { console.warn('[vale3d] a room nobody went into', e); } };
/** near: you stand before its door, or are on your way to it, and have not gone in yet: a little at a time, and thrown away once you have been gone from there a while. */
V.roomAhead = (w, soft, near) => {
  if (!S.r || V.covered) return; const now = performance.now(); if (job && job.id === w.id && !job.bad && !job.soft) { if (near) job.seen = now; else if (job.near) { job.near = false; job.born = now; } return; } if (near && (IN.on || V.cine || job && !job.near && !job.soft)) return; V.roomDrop(); if (V.behindSoon) V.behindSoon(); job = { id: w.id, w, soft: !!soft, born: performance.now(), room: null, sp: null }; job.near = !!near; job.seen = now; job.gen = make(job);
};
V.roomReady = (id) => !S.r || !job || job.id !== id || !!job.done;
V.roomTake = (id) => { const J = job; if (!J || J.soft || J.id !== id) { V.roomDrop(); return null; } while (!J.room && !J.none && !J.done) slice(J, 50); if (!J.room) { V.roomDrop(); return null; } J.taken = true; job = null; V.roomLast = { id, ready: !!J.done, ms: J.ms, cpu: Math.round(J.cpu || 0), most: J.most }; return J; };
V.roomWork = () => {
  V.roomBusy = false; V.roomLearns = !!(job && job.soft && !job.done && hall < 0);
  if (job && job.near && performance.now() - job.seen > 8000) { V.roomDrop(); return; }
  if (job && !job.done) { V.roomBusy = !job.soft; if (job.soft && (V.cine || V.frame % 2 || hall >= 0 && _gw.moving) || job.near && (V.dt > .03 || V.justOpened()) /* (the garden itself first. Who opens the door meanwhile is not made to wait for this: it is then begun at once) */) return; slice(job, job.soft ? 2 : job.near ? _gw.moving ? 1.5 : 3 : IN.on ? 8 : V.doorWaits ? 14 : Math.min(14, Math.max(6, V.dt * 250))); V.readyRow(); return; }
  if (job && (job.soft || !job.near && performance.now() - job.born > 20000 && !(V.verbs && V.verbs.going))) { if (job.soft) { if (hall < 0) unpainted = S.r; hall++; warmed = null; calm = 0; } if (job.soft) V.roomWarm = { n: hall + 1, ms: job.ms, most: job.most, programs: S.r.info.programs.length }; V.roomDrop(); return; }
  if (unpainted === S.r && !job && !IN.on && V.playing && !V.covered && !V.cine && !_gw.moving) { unpainted = null; V.verbs.veil(.05); const G = window.GardenNativeRooms; if (G) G.rehearse(document.querySelector('.gd-stagebox')); }   // (and what the page itself paints as a room opens, once, while you stand still)
  if (job || warmed === S.r || IN.on || !V.playing || V.covered || V.cine || V.rushing()) return; const q = V.readyState(); /* (a browser that has never drawn the garden has a minute of far things to learn: what every room is drawn with comes before those that are out of sight or far off, for a door is a few steps away) */ calm = hall < 0 && V.roomsEarly !== false ? q.next < 90 ? 0 : calm + 1 : q.later || q.waiting || q.row ? 0 : calm + 1; if (calm < (hall < 0 && V.roomsEarly !== false ? 8 : 90) || !V.rooms3 || !V.rooms3.planOf) return;
  if (known !== S.r) { known = S.r; hall = -1; tries = 0; } warmed = S.r; const C = V.rooms3; if (hall >= 0) { const H = typeof VENUE_HALLS === 'object' ? Object.values(VENUE_HALLS) : []; if (H[hall] && H[hall].room) V.roomAhead({ id: H[hall].room.id, R: H[hall].room }, true); else if (H[hall]) { hall++; warmed = null; } return; }   // (then the great halls, one after another, while you stand still: each has surfaces of its own)
  V.roomAhead({ id: 'ahead', spec: () => C.spec(C.planOf({ id: 'home-ahead', seed: 3, tpl: 'oneroom', style: 'plain', up: .4, belongings: [], ways: [{ id: 'up', plate: 'Up' }] })) }, true);
};
V.roomFirst = () => {
  if (!IN.on || S.scene !== IN.set2) { gate = null; return false; } if (!IN.first) return false; if (!gate) { gate = { id: 'first', born: performance.now(), gen: V.readyRoom(S.scene, [S.scene], null, null, null) }; gateAt = performance.now(); }
  slice(gate, 8); if (!gate.done && performance.now() - gateAt < 5000) return true; V.roomGate = { ms: Math.round(performance.now() - gateAt), most: gate.most, done: !!gate.done }; gate = null; IN.first = false; IN.opened = V.t || 0; return false;
};
}
