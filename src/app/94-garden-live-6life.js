/* ============================================================
   ONE LIVING GARDEN (2.28.0, docs/dev/GARDEN_TOGETHER.md section 12). The owner, 31 Oct 2026: "I want to see a bird that my friend's pet reacts to, and vice versa."
   In a live visit THE HOST OWNS the garden's life. Their engine (94-garden-life-*.js) spawns the creatures, moves them and decides what they do; this file tells everyone there:
     gl:cr   the whole list of creatures about, about every 0.7 s while one moves (never per frame): {u, e (kind), x, y (tenths of a cell), h (height), f (facing), k (the clip it is in), m? (ground/air/water)}.
             Optional presentation: d sink hundredths (burrowing), b bank tenths of a degree, p raised perch, v false when hidden, z row override hundredths of a cell.
             a (4.11.5) where it is GOING, and by which mover, on the garden's own clock (_glcAim): the friend's page runs the host's own mover from there, so the bird is in one
             place on both pages and not where it was at the last word. The host runs the same beside its own and says a word only when the two would part. An older app leaves `a` out.
             The list is complete each time, so a lost message costs nothing and a creature that is no longer listed has gone. Guests draw them (a ghost: the same art, clips and markup,
             no brain) and ease towards each position; with Fun Off or an id this version does not know, nothing is drawn.
     fx cr   react (the host: a creature answers someone's hello), poke (a guest clicked one: to the host alone), look and greet (what the pets do)
     fx egg  fire (the host's surprise: every screen runs it from its own tables, without a reward for the guest)
     fx pick spawn / claim / take / gone: something lying about that anyone may take (a creature's gift, a fish flopping on the shore). The FIRST CLAIM THE HOST HEARS WINS, once: it says
             `take` with the winner's slot; everyone else's copy goes. The winner's own app then records the one thing the host named, within the daily caps a gift has anyway.
     fx bug  claim (a guest's swing found it) / gone (the host: it is taken, `to` is who got it) / lost (the host: someone had it first; to the claimant alone). A bug is caught only
             when the host says so: the one who lost gets a clean miss and no reward.
   What a dishonest guest can do: poke a creature, claim a pick-up or a bug, as any honest guest can; never spawn, move, take for someone else or say "gone" (refused at both ends).
   What a dishonest host can do: show creatures, offer gifts and name a winner; a guest acts only on a pick-up or a claim it saw itself, only for the kinds it knows, within its caps.
   Creatures near a walking guest, and pets that notice them (and each other), are the host's doing too: the pet kit's own clips, one at a time for each pet.
   ============================================================ */
const _glc = { ghosts: new Map(), gpicks: new Map(), picks: new Map(), told: null, crT: 0, sentAt: 0, tickT: 0, scareAt: new Map(), petAt: new Map(), greetAt: new Map(), fishT: 150, pu: 0, bpend: new Map(), spr: null, gspr: null };
const _GLC_ID = /^[A-Za-z0-9_-]{1,64}$/;
const _GLC_PICK_MS = 100000;   // a pick-up lies about this long
function gardenLiveActorAt(slot) { return gardenLiveActorPosition(_gll.actors.get(slot)); }
/** The host says something about a creature to everyone (nothing when nobody is there). */
function gardenLiveCr(e, id, o) { if (_gll.role === 'host' && _glh.on && _glhAnyone() && _GLC_ID.test(String(id))) _glhSend('all', 'fx', Object.assign({ c: 'cr', e, i: String(id) }, o || {})); }
const _glcNum = (v, a, b) => Math.max(a, Math.min(b, Math.round(v)));
function _glcMedium(value) { return value === 'ground' || value === 'air' || value === 'water' ? value : ''; }
function _glcPoseOut(c) {
  const pose = {}, sink = _glcNum((Number(c.sink) || 0) * 100, 0, 100), bank = _glcNum((Number(c.bank) || 0) * 10, -160, 160);
  if (sink) pose.d = sink; if (bank) pose.b = bank;
  if (c.perched && c.perched.lift > 0) pose.p = true;
  if (c.hidden) pose.v = false;
  if (Number.isFinite(c.S.z)) pose.z = _glcNum(c.S.z * 100, 0, 60000);
  return pose;
}
function _glcPoseIn(row) {
  return { sink: Number.isInteger(row.d) && row.d >= 0 && row.d <= 100 ? row.d / 100 : 0, bank: Number.isInteger(row.b) && row.b >= -160 && row.b <= 160 ? row.b / 10 : 0, raisedPerch: row.p === true, hidden: row.v === false, z: Number.isInteger(row.z) && row.z >= 0 && row.z <= 60000 ? row.z / 100 : null };
}

/* ---------- one path for both: a creature goes on by itself between two words ---------- */
/** What a creature is doing as numbers: [garden ms in the minute, x, y (hundredths of a cell), lift (tenths), mover, ...what that mover needs]. Movers: 0 none, 1 flies to a point, 2 flies rounds, 3 walks a way, 4 a hop, 5 swims. */
function _glcAim(c) {
  const S = c.S, i = (v, k) => Math.max(-3900000, Math.min(3900000, Math.round((Number(v) || 0) * (k || 1)))), H = [Math.round(gardenSeconds() * 1000) % 60000, i(S.x, 100), i(S.y, 100), i(S.lift, 10)], A = c.aim, W = _gl.W;
  if (c.hop) return H.concat(4, i(c.hop.x0, 100), i(c.hop.y0, 100), i(c.hop.l0, 10), i(c.hop.x1, 100), i(c.hop.y1, 100), i(c.hop.t * c.hop.d, 1000), i(c.hop.d, 1000), i(c.hop.h, 10));
  if (!A || A.t !== c.t || c.offscreen || c.hidden || c.reacting > 0 || W && W.still) return H.concat(0);
  const air = [i(c.vx, 10), i(c.vy, 10), i(c.t % 3600, 1000), i(c.seed, 100), i(c.boost || 1, 100)];
  if (A.k === 1) { const o = A.o || {}; return H.concat(1, i(A.x, 100), i(A.y, 100), i(A.l, 10), i(o.wobble == null ? 0.25 : o.wobble, 100), (o.arrive ? 1 : 0) | (o.sharp ? 2 : 0) | (o.keep ? 4 : 0) | (o.near ? 8 : 0) | (c.arriving ? 16 : 0), air); }
  if (A.k === 2) return H.concat(2, i(A.x, 100), i(A.y, 100), i(A.l, 10), i(A.a % 6.2831853, 100), A.d < 0 ? 1 : 0, i(A.r, 100), A.s ? 1 : 0, air);
  if (A.k === 3 && c.path && c.path.length) return H.concat(3, i(A.v, 100), ...c.path.slice(0, 5).map(p => [i(p.x, 100), i(p.y, 100)]));
  if (A.k === 5) return H.concat(5, i(A.x, 100), i(A.y, 100), i(A.v, 100));
  return H.concat(0);
}
const _GLC_NEED = [5, 15, 17, 8, 13, 8];
/** The same back into something that can be run, or null when it is not one of these. */
function _glcAimIn(a, def) {
  if (!Array.isArray(a) || a.length < 5 || a.length > 24 || !a.every(Number.isInteger) || !(a.length >= _GLC_NEED[a[4]])) return null;
  const k = a[4], n = (i, d) => a[i] / (d || 1), M = { def, k, S: { x: n(1, 100), y: n(2, 100), lift: Math.max(0, n(3, 10)) }, vx: 0, vy: 0, t: 0, seed: 0, boost: 1, bank: 0, faceTo: 0, mem: {} };
  const air = (i) => { M.vx = n(i, 10); M.vy = n(i + 1, 10); M.t = n(i + 2, 1000); M.seed = n(i + 3, 100); M.boost = Math.max(0.1, Math.min(4, n(i + 4, 100))); };
  if (k === 1) { M.to = { x: n(5, 100), y: n(6, 100), l: n(7, 10), o: { wobble: n(8, 100), arrive: !!(a[9] & 1), sharp: !!(a[9] & 2), keep: !!(a[9] & 4), near: !!(a[9] & 8) } }; M.held = !!(a[9] & 16); air(10); }
  else if (k === 2) { M.to = { x: n(5, 100), y: n(6, 100), l: n(7, 10), a: n(8, 100), d: a[9] ? -1 : 1, r: Math.max(0, Math.min(6, n(10, 100))), s: !!a[11] }; air(12); }
  else if (k === 3) { M.v = Math.max(0, Math.min(8, n(5, 100))); M.path = []; for (let i = 6; i + 1 < a.length; i += 2) M.path.push({ x: n(i, 100), y: n(i + 1, 100) }); }
  else if (k === 4) M.hop = { x0: n(5, 100), y0: n(6, 100), l0: n(7, 10), x1: n(8, 100), y1: n(9, 100), d: Math.max(0.05, n(11, 1000)), t: 0, h: n(12, 10) }, M.hop.t = Math.min(1, Math.max(0, n(10, 1000) / M.hop.d));
  else if (k === 5) { M.to = { x: n(5, 100), y: n(6, 100) }; M.v = Math.max(0, Math.min(8, n(7, 100))); }
  return M;
}
/** A moment of it, with the engine's own movers. */
function _glcAimStep(M, dt) {
  const S = M.S, G = GARDEN_WORLD, W = _gl.W; if (!W) return;
  if (M.k === 1) { if (!M.held) M.t += dt; if (_glFly(M, W, dt, M.to.x, M.to.y, M.to.l, M.to.o)) M.k = 6; }
  else if (M.k === 2) {   // (the 'orbit' of 94-garden-life-2behave.js)
    const o = M.to; M.t += dt; o.a += dt * o.d * (o.s ? 0.5 : 2.1) * (1 + 0.3 * Math.sin(M.t * 2.2)); const r = o.r * (1 + 0.25 * Math.sin(M.t * 0.7));
    _glFly(M, W, dt, o.x + Math.cos(o.a) * r, o.y + Math.sin(o.a) * r * 0.55, o.s ? Math.max(8, (M.def.alt || 20) + 10 * Math.sin(M.t * 0.5)) : Math.max(10, o.l * 0.95 + 8 * Math.sin(M.t * 1.7)), { keep: true, near: true });
  } else if (M.k === 3 || M.k === 5) {
    let left = M.v * G.cellW * dt; const P = M.k === 3 ? M.path : [M.to];
    while (left > 0 && P.length) { const q = P[0], dx = (q.x - S.x) * G.cellW, dy = (q.y - S.y) * G.cellH, d = Math.hypot(dx, dy); _glFaceFrom(M, dx); if (d <= Math.max(left, 0.8)) { S.x = q.x; S.y = q.y; P.shift(); left -= d; if (!P.length) M.k = 6; } else { S.x += dx / d * left / G.cellW; S.y += dy / d * left / G.cellH; left = 0; } }
  } else if (M.k === 4) { const H = M.hop; H.t = Math.min(1, H.t + dt / H.d); _glFaceFrom(M, (H.x1 - H.x0) * 100); S.x = H.x0 + (H.x1 - H.x0) * H.t; S.y = H.y0 + (H.y1 - H.y0) * H.t; S.lift = H.l0 * (1 - H.t) + Math.sin(H.t * Math.PI) * H.h; if (H.t >= 1) { S.lift = 0; M.k = 6; } }   // (6: there; it waits for the next word)
}
/** On to a second of the garden's clock, in small steps. */
function _glcAimTo(M, at) { let d = Math.min(8, at - M.at); if (!(d > 0)) return; M.at = at; while (d > 1e-4) { const u = Math.min(0.034, d); _glcAimStep(M, u); d -= u; } }
/** One told row, begun at the second it was true. */
function _glcAimFrom(a, def) { const M = _glcAimIn(a, def); if (!M) return null; const now = gardenSeconds(); let age = ((Math.round(now * 1000) % 60000) - a[0] + 60000) % 60000; if (age > 8000) age = 0; M.at = now - age / 1000; _glcAimTo(M, now); return M; }

/* ---------- the host: who is about, and what happens to them ---------- */
function _glcHostStart() {
  if (_glc.spr || typeof gardenWorldAdd !== 'function') return;
  _glc.spr = gardenWorldAdd({ id: 'gll-life', simulationOnly: true, svg: '', x: 0, y: 0, still: true, update(dt) { _glcHostTick(dt); } });
}
function _glcHostStop() {
  if (_glc.spr) { _glc.spr.remove(); _glc.spr = null; }
  for (const P of _glc.picks.values()) { try { P.S.remove(); } catch (e) { /* gone */ } }
  _glc.picks.clear(); _glc.told = null; _glc.bpend.clear();
}
/** A person has just come in: the creatures and what lies about, at once. */
function _glcJoin(fid) {
  _glc.sentAt = 0;
  for (const P of _glc.picks.values()) _glhSend(fid, 'fx', { c: 'pick', e: 'spawn', i: P.id, kd: P.kind, n: P.u, x: P.x, y: P.y });
}
function _glcHostTick(dt) {
  if (!_glh.on || !_glhAnyone() || typeof _gl === 'undefined' || !_gl.W || !_gl.W.own) return;
  _glc.tickT -= dt; _glc.crT = (_glc.crT || 0) - dt; if (_glc.crT > 0) return;
  _glc.crT = 0.15;
  if (!_glhLooking()) return;
  const now = Date.now(), cs = [];   // clock-ok: spacing
  for (const c of _gl.list) { if (c.gone || c.fadeOut || !c.S) continue; cs.push(c); if (cs.length >= 8) break; }   // (one that is on its way out is still seen, for as long as eighteen seconds: it was gone at once on the friend's page)
  // a word when what the friend's page makes of the last one is no longer so (a new way, a rest, a fright, another clip), and every 7 s all the same (an older guest lets one go after 9 s).
  // Straight to their page twice a second at most; by the relay every 2 s. Nothing while nobody is looking.
  const gap = gardenRtcFast() ? 450 : 2000;
  if (!_glc.sentAt || now - _glc.sentAt >= gap && _glcParted(cs) || cs.length && now - _glc.sentAt >= 7000) {
    _glc.told = new Map(); let left = 1450;
    const l = cs.map(c => { const r = Object.assign({ u: c.id % 100000, e: c.def.id, x: _glcNum(c.S.x * 10, 0, GARDEN_WORLD.cols * 10), y: _glcNum(c.S.y * 10, 0, GARDEN_WORLD.rows * 10), h: _glcNum(c.S.lift || 0, 0, 255), f: c.faceTo > 0 ? 1 : 0 }, c.clip && _GLC_ID.test(c.clip) ? { k: c.clip } : {}, _glcMedium(c.medium) ? { m: c.medium } : {}, _glcPoseOut(c)); left -= JSON.stringify(r).length; return r; });
    cs.forEach((c, i) => { const a = _glcAim(c).flat(), n = JSON.stringify(a).length + 6; if ((left -= n) > 0) l[i].a = a; _glc.told.set(c.id, { sig: _glcSig(c), M: _glcAimFrom(a, c.def) }); });
    _glc.sentAt = now; _glhSend('all', 'cr', { l });
  }
  if (_glc.tickT > 0) return;
  _glc.tickT = 0.7;
  _glcNotice(cs, now);
  _glc.fishT -= 0.7;
  if (_glc.fishT <= 0) { _glc.fishT = 150 + Math.random() * 100; _glcShoreFish(); }
}
const _glcSig = (c) => [c.clip, c.medium, !!c.hidden, !!(c.perched && c.perched.lift > 0), Math.round((Number(c.sink) || 0) * 3)].join();
/** Would the friend see any of them somewhere else, or doing something else, than it is? */
function _glcParted(cs) {
  const T = _glc.told, now = gardenSeconds(); if (!T || T.size !== cs.length) return true;
  for (const c of cs) { const q = T.get(c.id); if (!q || !q.M || q.sig !== _glcSig(c)) return true; _glcAimTo(q.M, now); if (Math.hypot(q.M.S.x - c.S.x, q.M.S.y - c.S.y) > 0.25 || Math.abs(q.M.S.lift - (c.S.lift || 0)) > 9) return true; }
  return false;
}
/** Walking people and their pets disturb and are noticed by what is about; pets greet each other. One at a time for each creature and each pet. */
function _glcNotice(cs, now) {
  const W = _gl.W, pets = [];
  if (typeof _ptw !== 'undefined' && _ptw.on) for (const P of _ptw.pets) pets.push({ P, w: 0 });
  for (const A of _gll.actors.values()) if (A.pp) pets.push({ P: A.pp, w: A.w });
  for (const c of cs) {
    if (c.leaving || c.scared > 0 || c.reacting > 0) continue;
    for (const A of _gll.actors.values()) {
      if (!A.moving || now - (_glc.scareAt.get(c.id) || 0) < 3000) continue;
      if (Math.hypot(A.x - c.S.x, (A.y - c.S.y) * 1.4) < 1.5) { _glc.scareAt.set(c.id, now); try { _glScareOne(c, W, A.x, A.y); } catch (e) { /* only a flutter */ } gardenLiveCr('react', c.id); }
    }
    for (const { P, w } of pets) {
      const k = w + '|' + (P.look && P.look.species);
      if (P.busy > 0 || P.tx != null || P.wow || P.pose === 'sleep' || typeof petGardenPlayBusy === 'function' && petGardenPlayBusy(P) || now - (_glc.petAt.get(k) || 0) < 14000) continue;
      if (Math.hypot(P.x - c.S.x, (P.y - c.S.y) * 1.4) > 3.2 || Math.random() > 0.55) continue;
      _glc.petAt.set(k, now);
      gardenLiveCr('look', c.id, { to: w });
      _gllPetNotice(P, c.S.x, c.S.y);
      setTimeout(() => { if (!c.gone && !c.left && Math.random() < 0.6) { try { _glScareOne(c, _gl.W, P.x, P.y); } catch (e) { /* a flutter */ } gardenLiveCr('react', c.id); } }, 1100);
      break;
    }
  }
  for (let i = 0; i < pets.length; i++) for (let j = i + 1; j < pets.length; j++) {
    const a = pets[i], b = pets[j], k = a.w + ':' + j + (b.w);
    if (Math.hypot(a.P.x - b.P.x, (a.P.y - b.P.y) * 1.4) > 1.9 || now - (_glc.greetAt.get(k) || 0) < 30000 || a.P.busy > 0 || b.P.busy > 0 || a.P.tx != null || b.P.tx != null || typeof petGardenPlayBusy === 'function' && (petGardenPlayBusy(a.P) || petGardenPlayBusy(b.P))) continue;
    _glc.greetAt.set(k, now);
    gardenLiveCr('greet', a.w, { to: b.w });
    _gllPetGreet(a.P, b.P);
  }
}
/** A pet looks, creeps and pounces: the pet kit's own clips. */
function _gllPetNotice(P, x, y) {
  if (!P || P.wow || P.tx != null || typeof P.clip !== 'function' || typeof petGardenPlayBusy === 'function' && petGardenPlayBusy(P)) return;
  const near = Math.hypot(x - P.x, y - P.y) > 1.6;
  const act = () => { P.dir = x >= P.x ? 1 : -1; P.sit({ eyes: 'open', mouth: 'open' }); const n = typeof petClipDef === 'function' && petClipDef('pounce') && Math.random() < 0.5 ? 'pounce' : 'look'; P.clip(n, 900, () => { P.sit(); P.busy = 1.2; }, { quiet: true }); };
  if (near && typeof P.walkTo === 'function') P.walkTo(x + (P.x < x ? -1 : 1) * 1.1, y + 0.2, true, act); else act();
}
function _gllPetGreet(a, b) {
  if (a && a.tx != null || b && b.tx != null) return;
  if (typeof petGardenPlayBusy === 'function' && (petGardenPlayBusy(a) || petGardenPlayBusy(b))) return;
  for (const [P, Q] of [[a, b], [b, a]]) { if (!P || P.wow) continue; P.tx = null; P.dir = Q.x >= P.x ? 1 : -1; P.sit({ eyes: 'happy', mouth: 'open' }); P.clip('wiggle', 1400, () => { if (P.hearts) P.hearts(); P.sit(); P.busy = 1; }, { quiet: true }); }
}
function _glcPetOf(slot) {
  if (slot === 0) { if (_gll.role === 'host') return typeof _ptw !== 'undefined' && _ptw.on ? (_ptw.pets.find(q => q.me) || _ptw.pets[0] || null) : null; const A = _gll.actors.get(0); return A && A.pp ? A.pp : null; }
  const A = _gll.actors.get(slot); return A && A.pp ? A.pp : null;
}
/** Somebody said something about a creature, a pet, an egg or a pick-up (the host's, or a guest's claim and poke to the host). */
function _glcFx(A, ev) {
  const e = String(ev.e || ''), host = _gll.role === 'host';
  if (ev.c === 'cr') {
    if (e === 'poke') { if (!host || !_gl.W || !_gl.W.own) return; const now = Date.now(), c = [..._gl.list].find(q => q.id % 100000 === Number(ev.i)); if (!c || c.gone || c.left || now - (_glc.scareAt.get('p' + c.id) || 0) < 1500) return; _glc.scareAt.set('p' + c.id, now); _glReact(c, ev.w); return; }   // clock-ok: spacing
    if (host) return;   // (what the host says is for guests)
    if (e === 'react') { const g = _glc.ghosts.get(Number(ev.i)); if (g) _glcGhostReact(g); }
    else if (e === 'look') { const g = _glc.ghosts.get(Number(ev.i)), P = _glcPetOf(Number(ev.to)); if (g && P && Number(ev.to) !== _glv.w) _gllPetNotice(P, g.c.S.x, g.c.S.y); }
    else if (e === 'greet') { const a = _glcPetOf(Number(ev.i)), b = _glcPetOf(Number(ev.to)); if (a && b) _gllPetGreet(a, b); }
    return;
  }
  if (ev.c === 'egg') { if (!host) _glcEggIn(String(ev.i)); return; }
  if (ev.c === 'pick') {
    if (host) { if (e === 'claim') _glcClaim(Number(ev.n), ev.w); return; }
    if (e === 'spawn') _glcPickAdd(ev); else if (e === 'take') _glcPickTake(ev); else if (e === 'gone') _glcPickDrop(Number(ev.n), false);
  }
}
/* ---------- guests: the creatures, drawn ---------- */
function _glcGuestCr(l) {
  const W = typeof _gl !== 'undefined' ? _gl.W : null;
  if (!W || !W.visit || !_glvLive() || gardenFun() === 'off' || !Array.isArray(l)) return;
  const seen = new Set(), now = Date.now();   // clock-ok: when it was last heard of
  for (const c of [..._gl.list]) if (c.id > 0) _glRemove(c);   // (anything this screen made before the host's came: the host's are the garden's)
  for (const r of l.slice(0, 8)) {
    const def = typeof GL_CREATURE !== 'undefined' ? GL_CREATURE.get(r.e) : null;
    if (!def || !_GLC_ID.test(String(r.e))) continue;
    seen.add(r.u);
    let g = _glc.ghosts.get(r.u);
    if (g && (g.W !== W || g.c.gone)) { _glc.ghosts.delete(r.u); g = null; }
    if (!g) { if (_glc.ghosts.size >= 8) continue; g = _glcGhostNew(def, r, W); _glc.ghosts.set(r.u, g); }
    const medium = _glcMedium(r.m);
    if (medium && medium !== g.c.medium) { g.c.medium = medium; _glSyncMedium(g.c); }
    // (from where it is now to where it was just said to be, in the time until the next word: smooth at any rate, and never ahead of the host)
    const T = Math.max(0.3, Math.min(3, (now - g.at) / 1000));
    g.tx = r.x / 10; g.ty = r.y / 10; g.tl = r.h; g.c.faceTo = r.f ? 1 : -1; g.at = now;
    const pose = _glcPoseIn(r); g.ts = pose.sink; g.tb = pose.bank; g.c.raisedPerch = pose.raisedPerch; g.c.hidden = pose.hidden;
    if (g.c.S) { g.vx = (g.tx - g.c.S.x) / T; g.vy = (g.ty - g.c.S.y) / T; g.vl = (g.tl - (g.c.S.lift || 0)) / T; g.vs = (g.ts - g.c.sink) / T; g.vb = (g.tb - g.c.bank) / T; g.left = T; g.c.S.z = pose.z; }
    // told where it is going: run the host's own mover from there, and let what it was out by melt away
    const M = r.a && g.c.S ? _glcAimFrom(r.a, def) : null; g.M = M;
    if (M) { const S = g.c.S, far = Math.hypot(S.x - M.S.x, S.y - M.S.y); g.ex = far > 7 ? 0 : S.x - M.S.x; g.ey = far > 7 ? 0 : S.y - M.S.y; g.el = far > 7 ? 0 : (S.lift || 0) - M.S.lift; M.faceTo = M.faceTo || g.c.faceTo; }
    if (typeof r.k === 'string' && _GLC_ID.test(r.k)) {
      g.hostClip = r.k;
      if (r.k !== g.c.clip && !g.reactUntil) _glClip(g.c, r.k);
    }
  }
  for (const [u, g] of _glc.ghosts) if (!seen.has(u)) g.c.fadeOut = true;
}
function _glcGhostNew(def, r, W) {
  const pose = _glcPoseIn(r), c = { def, art: gardenLifeArt(def), id: -r.u, seed: r.u, medium: _glcMedium(r.m) || def.habitat, fx: r.f ? 1 : -1, faceTo: r.f ? 1 : -1, bank: pose.bank, fade: 0, sink: pose.sink, raisedPerch: pose.raisedPerch, hidden: pose.hidden, onScreen: true, perched: null, tokens: '' };
  const g = { c, W, tx: r.x / 10, ty: r.y / 10, tl: r.h, ts: pose.sink, tb: pose.bank, at: Date.now(), reactUntil: 0, hostClip: typeof r.k === 'string' && _GLC_ID.test(r.k) ? r.k : 'rest' };   // clock-ok: when it was last heard of
  _glClip(c, g.hostClip);
  c.S = W.add({
    id: 'gl-cr-' + r.u, svg: _glMarkup(c), nodeAttrs: { class: 'gd-sprite gl-c gl-h-' + def.habitat, 'data-med': c.medium, ...(c.hidden ? { display: 'none' } : {}) }, x: g.tx, y: g.ty, lift: r.h, z: pose.z, hit: def.hit || (def.habitat === 'air' ? 0.34 : 0.5), hitUp: def.habitat === 'air' ? 10 : 12, label: def.name, cursor: 'hand', ground: false,
    update: (dt) => _glcGhostStep(g, dt),
    onClick: () => { if (_glvLive()) _glvSend('fx', { c: 'cr', e: 'poke', i: String(r.u) }); },   // the host decides what it does
  });
  return g;
}
function _glcGhostStep(g, dt) {
  const c = g.c, S = c.S; if (!S || c.gone) { _glc.ghosts.delete(-c.id); return; }
  if (Date.now() - g.at > 20000 && _glvLive() && _glv.why !== 'resume') c.fadeOut = true;   // clock-ok: the host has gone quiet
  _glBind(c);
  if (c.node) { if (c.hidden) { if (c.node.getAttribute('display') !== 'none') c.node.setAttribute('display', 'none'); } else if (c.node.getAttribute('display') === 'none') c.node.removeAttribute('display'); }
  const M = g.M; if (M) {
    _glcAimTo(M, gardenSeconds()); const e = Math.exp(-dt * 4); g.ex *= e; g.ey *= e; g.el *= e; S.x = M.S.x + g.ex; S.y = M.S.y + g.ey; S.lift = Math.max(0, M.S.lift + g.el); if (M.faceTo) c.faceTo = M.faceTo;
    if (M.k === 6 && c.clip === 'hop') { g.hostClip = 'rest'; if (!g.reactUntil) _glClip(c, 'rest'); }   // (a hop has landed)
  }
  if (g.left > 0) { const u = Math.min(dt, g.left); if (!M) { S.x += g.vx * u; S.y += g.vy * u; S.lift += g.vl * u; } c.sink += g.vs * u; c.bank += g.vb * u; g.left -= u; if (g.left <= 0) { c.sink = g.ts; c.bank = g.tb; } }
  if (g.reactUntil && Date.now() > g.reactUntil) { g.reactUntil = 0; _glClip(c, g.hostClip || 'rest'); }   // clock-ok: a reaction's length
  c.onScreen = true;
  _glPaint(c, dt);
  if (c.gone) _glc.ghosts.delete(-c.id);
}
function _glcGhostReact(g) {
  const c = g.c, R = c.def.react || {};
  _glClip(c, R.clip || 'react'); g.reactUntil = Date.now() + 1600;   // clock-ok: a reaction's length
  if (R.mark && typeof _glMark === 'function') _glMark(c, R.mark);
  if (R.sound && typeof _glSound === 'function') _glSound(R.sound);
}
function _glcGuestClear() {
  for (const g of _glc.ghosts.values()) { try { g.c.S.remove(); } catch (e) { /* gone */ } }
  _glc.ghosts.clear();
  for (const P of _glc.gpicks.values()) { try { P.S.remove(); } catch (e) { /* gone */ } }
  _glc.gpicks.clear(); _glc.bpend.clear();
}
/** Once a frame in a live visit's own loop (94-garden-life-3engine.js): a surprise the host fired runs its fireworks and its whirl of leaves here too. */
function _glcVisitFrame(dt) { if (typeof _glvLive === 'function' && _glvLive() && typeof _glEggFrame === 'function' && _gl.W) { try { _glEggFrame(dt, _gl.W); } catch (e) { /* a surprise only */ } } }
/** A surprise an older version's garden tells of: nothing to do; surprises are rows of the shared world now ('eg', 94-garden-life-5eggs.js). */
function _glcEggIn() { }
/* ---------- what lies about: the first claim wins ---------- */
function _glcPickArt(kind, id) {
  if (kind === 'keep') { const k = GL_KEEPSAKE.get(id); return k ? `<g class="gl-gift"><g class="gl-glint">${GL_MARKS.spark()}</g>${gardenKeepsakeSvg(k)}</g>` : ''; }
  const d = gardenFishDef(id); return d && d.cat === 'fish' ? `<g class="gll-flop"><g transform="translate(0 -6) scale(.3)">${gardenFishArt(id, { uid: 'pk' + id })}</g></g>` : '';
}
function _glcPickName(kind, id) { const d = kind === 'keep' ? GL_KEEPSAKE.get(id) : gardenFishDef(id); return d ? d.name : ''; }
/** A pick-up on this screen (the host's copy and every guest's): a sprite anyone may click. */
function _glcPickAdd(ev) {
  const u = Number(ev.n), id = String(ev.i), kind = ev.kd;
  if (_glc.gpicks.has(u) || _glc.gpicks.size >= 6 || !['keep', 'fish'].includes(kind) || !_GLC_ID.test(id)) return null;
  const art = _glcPickArt(kind, id); if (!art || typeof gardenWorldAdd !== 'function') return null;
  const P = { u, kind, id, claimed: false };
  P.S = gardenWorldAdd({ id: 'gll-pk-' + u, svg: art, x: ev.x + 0.5, y: ev.y + 0.9, still: true, hit: 0.7, cursor: 'hand', label: _glcPickName(kind, id), onClick() { _glcPickClick(P); } });
  _glc.gpicks.set(u, P);
  setTimeout(() => _glcPickDrop(u, false), _GLC_PICK_MS);
  return P;
}
function _glcPickClick(P) {
  if (P.claimed) return;
  if (_gll.role === 'host') { _glcClaim(P.u, 0); return; }
  if (!_glvLive()) return;
  P.claimed = true; setTimeout(() => { P.claimed = false; }, 2500);   // (not twice at once; a lost claim may be tried again)
  _glvSend('fx', { c: 'pick', e: 'claim', n: P.u });
}
function _glcPickDrop(u, pop) {
  const P = _glc.gpicks.get(u); if (!P) return;
  _glc.gpicks.delete(u);
  if (pop && typeof gardenPop === 'function' && gardenMotionOn()) gardenPop(Math.floor(P.S.x), Math.floor(P.S.y), 1, 1, 'is-grow');
  try { P.S.remove(); } catch (e) { /* gone */ }
  if (_gll.role === 'host') { const H = _glc.picks.get(u); if (H) { _glc.picks.delete(u); if (H.G) { _glGifts.delete(H.G); try { H.G.remove(); } catch (e) { /* gone */ } } _glhSend('all', 'fx', { c: 'pick', e: 'gone', n: u }); } }
}
/** The host: something of theirs lies about (the creature gift sprite, or a fish on the shore). Returns its number. */
function gardenLivePickSpawn(S, kind, id, x, y) {
  if (_gll.role !== 'host' || !_glh.on || !_glhAnyone()) return null;
  const u = (_glc.pu = (_glc.pu + 1) % 1000);
  _glc.picks.set(u, { u, G: S, kind, id, x: Math.floor(x), y: Math.floor(y) });
  S.pu = u;
  _glhSend('all', 'fx', { c: 'pick', e: 'spawn', i: id, kd: kind, n: u, x: Math.floor(x), y: Math.floor(y) });
  setTimeout(() => { if (_glc.picks.has(u)) { _glc.picks.delete(u); _glGifts.delete(S); try { S.remove(); } catch (e) { /* gone */ } _glhSend('all', 'fx', { c: 'pick', e: 'gone', n: u }); } }, _GLC_PICK_MS);
  return u;
}
/** The host's own click on a gift they dropped: through the same claim as everyone's. */
function gardenLivePickGift(S) { if (S.pu != null && _glc.picks.has(S.pu)) { _glcClaim(S.pu, 0); return true; } return false; }
/** The first claim the host hears wins; the rest find it gone. Exactly once: the pick-up leaves the list before anything is told or given. */
function _glcClaim(u, w) {
  if (_gll.role !== 'host' || !Number.isInteger(u)) return;
  const H = _glc.picks.get(u); if (!H) return;
  if (w !== 0 && !_gll.actors.has(w)) return;
  _glc.picks.delete(u);
  _glhSend('all', 'fx', { c: 'pick', e: 'take', n: u, to: w });
  if (H.G) { _glGifts.delete(H.G); try { H.G.remove(); } catch (e) { /* gone */ } }
  const P = _glc.gpicks.get(u); if (P) { _glc.gpicks.delete(u); try { P.S.remove(); } catch (e) { /* gone */ } }
  if (w === 0) _glcGive(H.kind, H.id, u);
  else { const A = _gll.actors.get(w); if (A && !_gllOffscreen(A)) _gllFloat(_gw.svg, A.x, A.y - 1.4, '🎁', A.n); }
}
/** What the winner keeps, on their own computer, within the caps a gift has anyway. */
function _glcGive(kind, id, u) {
  if (kind === 'keep') { if (GL_KEEPSAKE.has(id) && typeof gardenLifeFound === 'function') gardenLifeFound('k', id, { userAction: true }); }
  else if (kind === 'fish') { const item = id + '-0'; if (_gll.role === 'visit') _glvGot('pk' + u, 'fish', item); else if (gsocGiftOk('fish', item)) { const g = _gdG(); g.led['gl.g.pk' + u] = { d: _gllToday(), k: 'gl', i: { ['fish:' + item]: 1 }, n: 0 }; if (typeof gardenCatchReceived === 'function') gardenCatchReceived('fish', item); _gdSave(); } }
  if (typeof gameCheer === 'function') gameCheer(null, { text: '🎁', tone: 'gold' });
}
function _glcPickTake(ev) {
  const u = Number(ev.n), P = _glc.gpicks.get(u);
  if (!P) return;   // (one this screen never saw: nothing is given for it)
  const mine = ev.to === _glv.w && _gll.role === 'visit';
  _glcPickDrop(u, true);
  if (mine) _glcGive(P.kind, P.id, u);
  else { const A = _gll.actors.get(ev.to); if (A && !_gllOffscreen(A)) _gllFloat(_gw.svg, A.x, A.y - 1.4, '🎁', A.n); }
}
/** Now and then a fish flops on the shore: the host's, for everyone to see, one winner. (The host's roll: a common fish of the shallows.) */
function _glcShoreFish() {
  if (!_glh.on || !_glhAnyone() || gardenFun() === 'off' || _glc.picks.size > 1 || typeof GARDEN_FISH_ONLY === 'undefined') return;
  const m = gardenModel(), defs = GARDEN_FISH_ONLY.filter(f => f.zone.includes('shallow') && !f.needs && f.lv <= m.level.level && (f.rarity === 'common' || f.rarity === 'uncommon'));
  if (!defs.length) return;
  const wa = gardenArea('lake').water, f = defs[Math.floor(Math.random() * defs.length)];
  for (let i = 0; i < 24; i++) {
    const x = 2 + Math.floor(Math.random() * 12), y = Math.floor(wa.y - 1);
    if (typeof _gwFree === 'function' && !_gwFree(x + 0.5, y + 0.9)) continue;
    const spec = { n: (_glc.pu + 1) % 1000, i: f.id, kd: 'fish', x, y }, P = _glcPickAdd(spec); if (!P) return;
    gardenLivePickSpawn(P.S, 'fish', f.id, x, y);
    _glc.picks.get(_glc.pu).G = P.S;
    return;
  }
}
/* ---------- a bug is caught once: the host decides ---------- */
/** Your swing found a bug. 'ok': take it now. 'wait': a guest asks the host first. 'lost': somebody had it first. */
function gardenLiveBugClaim(b) {
  const key = String(b.key), id = key.replace('.', '-');
  if (_gw.goneKeys && _gw.goneKeys.has(key)) return 'lost';
  if (_gll.role === 'host' && _glh.on && _glhAnyone()) {
    if (!_gw.goneKeys) _gw.goneKeys = new Set();
    _gw.goneKeys.add(key);
    _glhSend('all', 'fx', { c: 'bug', e: 'gone', i: id, to: 0 });
    return 'ok';
  }
  if (_gll.role === 'visit' && _glvLive()) {
    _glc.bpend.set(key, b);
    _glvSend('fx', { c: 'bug', e: 'claim', i: id });
    setTimeout(() => { const p = _glc.bpend.get(key); if (p) { _glc.bpend.delete(key); _glcBugMiss(p, false); } }, 3000);   // (no answer: a clean miss, nothing given)
    return 'wait';
  }
  return 'ok';
}
/* A room's bugs live in the room (keys rm<room><day>.<perch>), never in _gw.bugs: the host knows one by the room's perches for
   the day, and a guest's verdict on one goes to the room's own take and miss, not the outdoor ones (they threw on a room bug). */
function _glcRoomBug(key) {
  if (!String(key).startsWith('rm') || typeof _grmNetToday !== 'function' || typeof GRM_ROOMS === 'undefined') return null;
  for (const R of GRM_ROOMS) {
    if (!R.perch || !R.kinds || !R.kinds.length || !String(key).startsWith('rm' + R.id)) continue;
    const q = _grmNetToday(R).find(x => x.key === key && !x.gone); if (q) return { key, id: q.id, v: q.v, def: gardenBugDef(q.id) };
  }
  return null;
}
function _glcBugMiss(p, someone) {
  if (!String(p.key).startsWith('rm')) { _gwBugMissed(p); return; }
  p.state = 'flee'; p.fleeT = 2; p.needPick = true;
  if (typeof _grmSay === 'function') _grmSay(someone ? 'Somebody else netted that one.' : 'It got away.', 2200);
}
function _glcBugClaim(ev) {
  if (_gll.role !== 'host') return;
  const A = _gll.actors.get(ev.w), key = String(ev.i).replace('-', '.'); if (!A) return;
  const room = _glcRoomBug(key);
  const far = !room && !(_gw.bugs && _gw.bugs.has(key)) && typeof gardenWildByKey === 'function' ? gardenWildByKey(key) : null;   // (4.0) a guest far from the host: the square of its key says who lives there
  const known = !!(room || far || _gw.bugs && _gw.bugs.has(key)) && !(_gw.goneKeys && _gw.goneKeys.has(key));
  if (!known) { _glhSend(A.f, 'fx', { c: 'bug', e: 'lost', i: String(ev.i), to: ev.w }); return; }
  const bug = room || far || _gw.bugs.get(key);
  _gllBugGone(key);
  _glhSend('all', 'fx', { c: 'bug', e: 'gone', i: String(ev.i), to: ev.w });
  if (typeof gardenContestBug === 'function') gardenContestBug(ev.w, bug);   // in a bug contest the host scores who it named
  if (typeof _glgBugWon === 'function') _glgBugWon(ev.w);   // (a shared goal counts a bug the host named a winner for)
}
/** The host has said who got a bug. */
function _glcBugVerdict(ev, e) {
  const key = String(ev.i).replace('-', '.'), p = _glc.bpend.get(key);
  if (e === 'lost') { if (p && ev.to === _glv.w) { _glc.bpend.delete(key); _glcBugMiss(p, true); } return; }
  if (p && ev.to === _glv.w) { _glc.bpend.delete(key); if (String(key).startsWith('rm') && typeof _grbTake === 'function') _grbTake(p); else _gwBugTaken(p); return; }   // yours: the host said so
  if (p) { _glc.bpend.delete(key); _glcBugMiss(p, true); }
  _gllBugGone(key);
}
