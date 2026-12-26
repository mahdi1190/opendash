/* ============================================================
   TAG (3.1): the folk games' engine (94-garden-wonder-folk3-1games.js), anywhere there is room to run. Whoever is It has the red ribbon
   bobbing over them; It passes on at a touch, with no tagging straight back. The longest time without the ribbon wins. Alone you
   play with villagers; with friends, everybody together (or only friends: no villager needed).
   THE HOST REFEREES: it moves the villagers, sees every touch (each person where their figure is), and tells the rest who is It in
   the state word ('w3' a person by slot, else a villager's id). A villager who is It goes for the nearest person or villager; one
   who is not keeps away from It, a swerve at a time, and stands and jeers when It is far off.
   ============================================================ */
const _VGTG = Object.freeze({ touch: 1.05, safe: 2200, scare: 6.5, think: 320 });
function _vgtgSvg() { return '<g class="gvg-it"><path d="M0 0l-6 -9h12z" fill="#c8302a"/><circle cy="-13" r="6" fill="#e0483c"/><path d="M-3 -17q3 -2 6 0" stroke="#ffb0a0" stroke-width="1.4" fill="none"/></g>'; }
/** Where someone in the game is: a person by slot ('w3') or a villager by id. */
function _vgtgPos(k, guest) { if (/^w\d+$/.test(k)) return _vgPos(Number(k.slice(1))); const V = guest ? (typeof _vfg !== 'undefined' ? _vfg.V.get(k) : null) : _vf3V(k); return V && Number.isFinite(V.x) ? { x: V.x, y: V.y } : null; }
function _vgtgName(k) { return /^w\d+$/.test(k) ? _vgName(Number(k.slice(1))) : _vgFolkCap(k); }
function _vgtgKeys(R) { return [...R.people.values()].filter(p => !p.left).map(p => 'w' + p.w).concat(R.folk); }
/** The ribbon over whoever is It: one sprite, moved every frame. */
function _vgtgMark(O, k, guest) {
  if (!k || typeof wdSprite !== 'function') return; const p = _vgtgPos(k, guest); if (!p) return;
  if (!O.mark) O.mark = wdSprite({ id: 'vg-it', x: p.x, y: p.y, hit: 0, hitUp: 0, label: '', ground: false, still: false, svg: _vgtgSvg(), lift: 50, update(dt, S) { const q = O.markOf && _vgtgPos(O.markOf, guest); if (!q) return; S.x = q.x; S.y = q.y; S.z = q.y + .3; S.tf = null; S.lift = /^w/.test(O.markOf) && O.markOf !== 'w' + _vgMeSlot() ? 72 : 50; /* (above a friend's name, not behind it) */ } });
  O.markOf = k;
}
function _vgtgUnmark(O) { if (O && O.mark) { try { O.mark.remove(); } catch (e) { /* gone */ } O.mark = null; } }
/** Open ground to run to: the direction that leaves It furthest behind, still near the start. */
function _vgtgAway(R, p, it) {
  const base = Math.atan2(p.y - it.y, p.x - it.x), ok = (x, y) => (typeof _gwFree !== 'function' || _gwFree(x, y)) && !(typeof _vfrWetAt === 'function' && _vfrWetAt(x, y)); let best = null, bs = -1e9;
  for (const da of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3]) for (const r of [4.5, 2.6]) {
    const a = base + da + (Math.random() - .5) * .3, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!ok(x, y) || !ok((x + p.x) / 2, (y + p.y) / 2)) continue;
    const s = Math.hypot(x - it.x, y - it.y) - Math.max(0, Math.hypot(x - R.at.x, y - R.at.y) - R.G.r * .6) * 1.6 + Math.random() * .8; if (s > bs) { bs = s; best = { x, y }; }
  }
  return best;
}
valeGameAdd('tag', {
  late: true,
  can(at) { let n = 0; if (typeof _gwFree === 'function') { for (let a = 0; a < 12; a++) for (const r of [3, 6]) if (_gwFree(at.x + Math.cos(a * Math.PI / 6) * r, at.y + Math.sin(a * Math.PI / 6) * r)) n++; if (n < 13) return 'Not enough room to run about here.'; } if (typeof gardenLayer === 'function' && gardenLayer()) return 'Not down here: up in the open.'; return ''; },
  finding() { return 'Everyone round you...'; },
  setup(R, cb) { if (_vgtgKeys(R).length < 2 && _vgFriends()) R.wantFriend = true; else if (_vgtgKeys(R).length < 2) { cb(false, 'Nobody about to play tag with. Try nearer the village.'); return; } R.data.free = {}; R.data.tags = 0; cb(true); },
  ready(R) { const k = R.folk[0], t = k ? vgLine(k, 'tag', 'yes') : ''; if (t) { try { wdAmbient('“' + t + '”', 3000, 'folk'); } catch (e) { /* quiet */ } } },
  go(R) {
    const K = _vgtgKeys(R); this.pass(R, R.folk.length ? R.folk[Math.floor(Math.random() * R.folk.length)] : K[Math.floor(Math.random() * K.length)], null);
    for (const p of R.people.values()) { p.score = 0; p.n = 0; }
  },
  /** The ribbon goes to k (from whoever had it). */
  pass(R, k, from) {
    const now = performance.now(), D = R.data; D.it = k; D.from = from; D.safeT = now + _VGTG.safe; D.itT = now; D.think = {}; R.dirty = true; _vgtgMark(D, k, false); const me = 'w' + _vgMeSlot();
    if (from) {
      D.tags++; if (/^w\d+$/.test(from)) { const p = R.people.get(Number(from.slice(1))); if (p) p.n = (p.n || 0) + 1; }
      try { wdSound([[660, .07, 'triangle', .045], [990, .1, 'triangle', .04, .07]]); } catch (e) { /* quiet */ }
      if (!/^w\d+$/.test(k)) { gardenFolkDrive(k, { by: 'game', noTalk: true, pose: 'laugh' }); D.stunT = now + 1100; } else D.stunT = 0;
      D.line = k === me ? 'Tag! You’re It. After them!' : from === me ? `Got ${_vgtgName(k)}! Now run.` : `${_vgtgName(from)} got ${_vgtgName(k)}.`; D.lineT = now;
      if (V3Tag() && from === me) { try { V3Tag().pose('me', 'point', .5); } catch (e) { /* flat */ } }
    } else { D.stunT = now + 900; D.line = k === me ? 'You’re It! After them!' : _vgtgName(k) + ' is It. Run!'; D.lineT = now; }
  },
  tick(R, dt, now) {
    const D = R.data, K = _vgtgKeys(R); if (!K.includes(D.it)) { if (K.length) this.pass(R, K[Math.floor(Math.random() * K.length)], null); return; }
    for (const k of K) if (k !== D.it) { D.free[k] = (D.free[k] || 0) + dt; if (k[0] === 'w' && /^w\d+$/.test(k)) { const p = R.people.get(Number(k.slice(1))); if (p) p.score = Math.round(D.free[k]); } }
    const it = _vgtgPos(D.it, false); if (!it) return; const itFolk = !/^w\d+$/.test(D.it);
    // a touch: anyone but whoever has just passed it on
    if (now > (D.stunT || 0)) for (const k of K) { if (k === D.it || (k === D.from && now < D.safeT)) continue; const p = _vgtgPos(k, false); if (p && Math.hypot(p.x - it.x, (p.y - it.y) * .9) < _VGTG.touch) { this.pass(R, k, D.it); return; } }
    for (const id of R.folk) {
      if (now < (D.think[id] || 0)) continue; const V = _vf3V(id), g = (VALE_GAME_FOLK[id] || {}).tag || { chase: .85, flee: .8 }; if (!V) continue; D.think[id] = now + _VGTG.think + Math.random() * 160;
      if (id === D.it) {
        if (now < (D.stunT || 0)) continue; let best = null, bd = 1e9; for (const k of K) { if (k === id || (k === D.from && now < D.safeT)) continue; const p = _vgtgPos(k, false); if (!p) continue; const d = Math.hypot(p.x - V.x, p.y - V.y) + (/^w/.test(k) ? 0 : 1.5); if (d < bd) { bd = d; best = p; } }
        // (longer as It, a little quicker: nobody chases for ever)
        if (best) { const D2 = gardenFolkDrive(id, { to: best, gait: 'r', by: 'game', noTalk: true, pass: true }); if (D2) D2.speed = VF3_RUN * (V.row.speed || 1) * Math.min(1.08, g.chase + (now - D.itT) / 90000); }
      } else {
        const d = Math.hypot(V.x - it.x, V.y - it.y), dr = gardenFolkDriven(id);
        if (d < _VGTG.scare) { if (dr && dr.to && d > 3 && Math.hypot(dr.to.x - V.x, dr.to.y - V.y) > 1.2) continue; const to = _vgtgAway(R, V, it); if (to) { const D2 = gardenFolkDrive(id, { to, gait: 'r', by: 'game', noTalk: true, pass: true }); if (D2) D2.speed = VF3_RUN * (V.row.speed || 1) * g.flee; } }
        else if (!dr || !dr.to) gardenFolkDrive(id, { by: 'game', noTalk: true, pose: (Math.floor(now / 2600) + id.length) % 3 ? '' : 'laugh', face: it });
      }
    }
    if (itFolk && Math.hypot(it.x - R.at.x, it.y - R.at.y) > R.G.r * 2.2) this.pass(R, 'w' + [...R.people.values()].find(p => !p.left).w, null);
  },
  line(R, me) { const D = R.data, k = 'w' + me; if (performance.now() - (D.lineT || 0) < 2600) return D.line; return D.it === k ? 'You’re It! Touch someone.' : _vgtgName(D.it || '') + ' is It. Keep away!'; },
  big(R, secs) { return String(Math.max(0, Math.ceil(R.G.cap - secs))); },
  done(R) { return _vgtgKeys(R).length < 2 || ![...R.people.values()].some(p => !p.left); },
  result(R) {
    const D = R.data, rows = _vgtgKeys(R).map(k => { const t = Math.round(D.free[k] || 0); return /^w\d+$/.test(k) ? { w: Number(k.slice(1)), score: t, t } : { v: k, t }; }).sort((a, b) => b.t - a.t); rows.forEach((r, i) => { r.place = i && rows[i - 1].t === r.t ? rows[i - 1].place : i + 1; r.words = r.t + ' s free'; });
    _vgtgUnmark(D); const top = rows[0], id = top && (top.v || R.folk[0]), t = id ? vgLine(id, 'tag', top.v ? 'win' : 'lose') : ''; if (t) setTimeout(() => { try { wdAmbient('“' + t + '”', 5000, 'folk'); } catch (e) { /* quiet */ } }, 900); return rows;
  },
  best(mine) { return Number.isFinite(mine.score) ? mine.score : null; },
  words(score) { return score + ' s free'; },
  folkScore(r) { return Number.isFinite(r.t) ? r.t : 0; },
  folkWords(s) { return s + ' s free'; },
  podium(R) { return R.at; },
  folkWord(R) { return R.data.it ? 'it-' + R.data.it : _vgFolkWord(R); },
  clear(R) { _vgtgUnmark(R.data); },
  /* ---------- a friend's screen ---------- */
  gStart(G) { G.it = ''; },
  gState(G, ev) { const m = /^it-(.+)$/.exec(String(ev.v || '')); const k = G.phase === 2 && m ? m[1] : ''; if (k && k !== G.it) { G.it = k; try { wdSound([[660, .07, 'triangle', .04], [990, .1, 'triangle', .035, .07]]); } catch (e) { /* quiet */ } } if (!k) { G.it = ''; _vgtgUnmark(G); } },
  gFrame(G) { if (G.it && G.phase === 2) _vgtgMark(G, G.it, true); },
  gLine(G) { return !G.it ? 'Get ready to run!' : G.it === 'w' + _vgMeSlot() ? 'You’re It! Touch someone.' : _vgtgName(G.it) + ' is It. Keep away!'; },
  gClear(G) { _vgtgUnmark(G); },
});
function V3Tag() { return typeof Vale3D !== 'undefined' && Vale3D.playing && Vale3D.pose ? Vale3D : null; }
