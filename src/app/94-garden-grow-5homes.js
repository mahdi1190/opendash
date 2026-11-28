/* ============================================================
   GROW SOMETHING NEW, guests who move in (FUN-ROADMAP Phase 5, G2 "Wild ground"). Put up a bird box and a day or two later a pair of
   blue tits move in: a head at the hole, a flit to a branch and back; in spring a nest, eggs, chicks with open beaks, then one morning
   the first flight, and a tiny feather on the roof. A bug hotel takes mason bees, ladybirds in winter; a hedgehog house or a leaf pile
   a hedgehog (asleep in the winter, back with hoglets in early summer); a log pile a stag beetle on summer evenings; a bat box a
   pipistrelle that drops out at dusk and loops over the garden.
     gardenGrowGuests(m)          the homes of the garden you stand in with who is there now: [{ d, home, guest, stage, out }]
     gardenGrowPeep(d)            "Peep inside": a small painted picture of the inside, as it is today
     gardenGrowHomesTick(m)       moving in (a first, a moment, a little XP), the first flight's feather
     gardenGrowHomesFrame(now)    the guests drawn at their homes' doors (at most twelve, the nearest homes first, tweens only)
   Rule 17: a home is what a decoration IS (GROW_HOMES, by its effect and who it attracts), its door is a point on its own painted foot.
   Nothing is saved but firsts: wd 'gw.gh.<uid>' { g, d } (who moved in, when), 'gw.ns.<uid>.<year>' (a first flight), 'gw.pp.<day>'
   (peeps today). Who is home is worked out from the day it went up, the season and the hour, the same on every screen.
   ============================================================ */
const _gwh = { sprites: [], at: 0, sig: '', fledge: new Set() };
const GWH_MAX = 12;

/* ---------- who lives where ---------- */
function _gwhSpring(m) {
  // the nest year starts on 1 March (1 September in the south), or the day they moved in, whichever is later
  const y = Number(String(m.today).slice(0, 4)), south = !!m.south;
  let start = `${y}-${south ? '09' : '03'}-01`;
  if (m.today < start) start = `${y - 1}-${south ? '09' : '03'}-01`;
  return start;
}
function _gwhDays(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000); }   // clock-ok: whole days between two ISO days
function _gwhMonth(m) { return Number(String(m.today).slice(5, 7)); }
/** Who is in this home now: { guest, stage, out (out of the door: about now), since } or null (nobody yet, or not their season). */
function gardenGrowGuestIn(d, m, row) {
  const home = row || gardenGrowHomeOf(d.def); if (!home) return null;
  const at = Number(d.at) || 0, placed = at ? _gdDayOf(at) : '';
  const moveIn = placed ? _gdAddDays(placed, 1 + (gardenHash(String(d.uid)) % 2)) : '';
  if (moveIn && m.today < moveIn) return null;
  const season = m.season, tod = m.tod, mon = _gwhMonth(m);
  // the guest of the season: the first of its home's guests whose season it is
  const id = home.guests.find(g => (GROW_GUESTS[g] || {}).seasons && GROW_GUESTS[g].seasons.includes(season)); if (!id) return null;
  const G = GROW_GUESTS[id], monthsAsleep = G.months ? (m.south ? G.months.map(x => ((x + 5) % 12) + 1) : G.months) : null;
  let stage = 0, nd = -1;
  if (G.cycle === 'sleep' && monthsAsleep && monthsAsleep.includes(mon)) stage = 5;
  else if (G.cycle === 'nest' && (season === 'spring' || season === 'summer')) {
    const start = moveIn && moveIn > _gwhSpring(m) ? moveIn : _gwhSpring(m); nd = _gwhDays(start, m.today);
    stage = nd < GROW_NEST.eggs ? 1 : nd < GROW_NEST.chicks ? 2 : nd < GROW_NEST.fledge ? 3 : nd === GROW_NEST.fledge ? 4 : 0;
  }
  if (G.babies && stage !== 5 && season === 'summer') { const y = String(m.today).slice(0, 4), s0 = m.south ? `${y}-12-01` : `${y}-06-01`; const n = _gwhDays(s0, m.today); if (n >= 0 && n < GROW_NEST.babies) stage = 6; }
  const out = stage !== 5 && G.tod.includes(tod) && !(m.rain && m.rain.now && id !== 'hedgehog');
  return { guest: id, stage, out, since: moveIn || '', G, home, nd };
}
function gardenGrowGuests(m) {
  const out = [];
  if (m.visit) {
    const rows = m.visit.snap && m.visit.snap.gw && Array.isArray(m.visit.snap.gw.gh) ? m.visit.snap.gw.gh : [];
    for (const r of rows) {
      const d = (m.decor || []).find(q => q.x === r[0] && q.y === r[1]); const home = d && gardenGrowHomeOf(d.def), G = GROW_GUESTS[r[2]]; if (!home || !G) continue;
      out.push({ d, home, guest: r[2], stage: r[3], out: r[3] !== 5 && G.tod.includes(m.tod), G });
    }
    return out;
  }
  for (const d of m.decor || []) { const home = gardenGrowHomeOf(d.def); if (!home) continue; const g = gardenGrowGuestIn(d, m, home); if (g) out.push(Object.assign({ d }, g)); }
  return out;
}
const GWH_STAGE_WORDS = Object.freeze({ 1: 'building a nest', 2: 'sitting on eggs', 3: 'feeding chicks', 4: 'fledging today', 5: 'asleep for the winter', 6: 'out with her young' });

/* ---------- moving in, first flights (the tick) ---------- */
function gardenGrowHomesTick(m) {
  const g = _gdG(), W = g.wd, moments = []; let changed = false;
  for (const x of gardenGrowGuests(m)) {
    const key = 'gw.gh.' + x.d.uid, had = W[key];
    if (!had || had.g !== x.guest) {
      const firstKind = !Object.keys(W).some(k => k.startsWith('gw.gh.') && W[k] && W[k].g === x.guest);
      W[key] = { g: x.guest, d: (had && had.g === x.guest && had.d) || m.today }; changed = true;
      if (firstKind) { g.led['gw.' + m.today + '.gh.' + x.guest] = { d: m.today, k: 'gw', x: _gwcXp(g, m.today, GROW_HOMES_XP.moved), n: 1 }; moments.push({ kind: 'grow', icon: 'bird', text: x.G.moved }); }
    }
    // the first flight: the feather, once a year a home (seen or not: it happened)
    if (x.guest === 'blue-tit' && (x.stage === 4 || (x.stage === 0 && x.nd > GROW_NEST.fledge))) {
      const fk = 'gw.ns.' + x.d.uid + '.' + String(m.today).slice(0, 4);
      if (!W[fk]) {
        W[fk] = m.today; changed = true;
        g.led['gw.' + m.today + '.ns.' + x.d.uid] = { d: m.today, k: 'gw', x: _gwcXp(g, m.today, GROW_HOMES_XP.fledged), n: 1 };
        moments.push({ kind: 'grow', icon: 'feather', text: x.stage === 4 ? 'The blue tits fledged this morning! A tiny feather is left on the roof of the bird box.' : 'Your blue tits have fledged: their first flight was while you were away. A tiny feather is left on the roof.' });
      }
    }
    if (x.guest === 'hedgehog' && x.stage === 6) { const hk = 'gw.hg.' + x.d.uid + '.' + String(m.today).slice(0, 4); if (!W[hk]) { W[hk] = m.today; changed = true; g.led['gw.' + m.today + '.hg.' + x.d.uid] = { d: m.today, k: 'gw', x: _gwcXp(g, m.today, GROW_HOMES_XP.hoglets), n: 1 }; moments.push({ kind: 'grow', icon: 'heart', text: 'Your hedgehog is back, and she has hoglets! Look for them in a line behind her after dark.' }); } }
  }
  return changed ? { moments } : null;
}
function gardenGrowHomesFacts() { const W = _gdG().wd, kinds = new Set(); let fled = 0; for (const k of Object.keys(W)) { if (k.startsWith('gw.gh.') && W[k] && W[k].g) kinds.add(W[k].g); if (/^gw\.ns\./.test(k)) fled++; } return { gwGuests: kinds.size, gwFledged: fled }; }
/** The snapshot's gw.gh: homes with a guest in them, [x, y, guest, stage]. */
function gardenGrowHomesWire(m) { try { return gardenGrowGuests(m).slice(0, 16).map(x => [x.d.x, x.d.y, x.guest, x.stage]); } catch (e) { return []; } }

/* ---------- the prompt: peep inside ---------- */
function _gwhDoor(x) {
  const d = x.d, w = d.def.w || 1, h = d.def.h || 1, D = x.home.door || { u: 0, up: 0, dy: 0 };
  return { x: d.x + w / 2 + (D.u || 0) * w * 0.8, y: d.y + h - 0.13 + (D.dy || 0), up: D.up || 0, z: d.y + h + 0.06 };
}
function _gwhActRows(px, py) {
  let m = null; try { m = gardenHere(); } catch (e) { return []; }
  if (!m || (m.visit && !m.visit.live && !m.visit.snap)) return [];
  const out = [];
  for (const x of gardenGrowGuests(m)) {
    const d = x.d, fx = d.x + (d.def.w || 1) / 2, fy = d.y + (d.def.h || 1);
    if (Math.hypot(fx - px, (fy - py) * 1.3) > 1.6) continue;
    const words = x.stage === 5 ? 'Peep inside (quietly: they are asleep)' : 'Peep inside';
    out.push({ key: 'gw:peep:' + d.uid, src: 'gw:peep:' + d.uid, act: 'gw', words, x: fx, y: fy, pri: 0.7, run: () => { gardenGrowPeep(x); return true; } });
  }
  return out;
}
function gardenGrowPeep(x) {
  if (!x || typeof openDialog !== 'function') return false;
  const m = gardenHere(), g = _gdG(), today = m.today;
  try { if (typeof gartPlayerAct === 'function') gartPlayerAct('pick', 900); } catch (e) { /* a pose */ }
  if (!m.visit) { const pk = 'gw.pp.' + today; if (!g.wd[pk]) { g.wd[pk] = 1; g.led['gw.' + today + '.peep'] = { d: today, k: 'gw', x: _gwcXp(g, today, GROW_HOMES_XP.peep), n: 1 }; for (const k of Object.keys(g.wd)) { const pm = /^gw\.pp\.(\d{4}-\d{2}-\d{2})$/.exec(k); if (pm && pm[1] < _gdAddDays(today, -3)) delete g.wd[k]; } _gdSaveQuiet(); } }
  if (typeof gardenLiveFx === 'function') gardenLiveFx('grow', 'peep', { x: x.d.x, y: x.d.y });
  const P = _gwhPeepPicture(x, m);
  openDialog({
    title: `Inside the ${String(x.d.def.name).toLowerCase()}`, size: 'sm', className: 'gd-popup gw-peep', keepOnOutside: false,
    body(el) { el.classList.add('gd-body', 'gw-peep-body'); el.innerHTML = `<div class="gw-peep-pic">${P.svg}</div><p class="gj-hand gw-peep-line">${esc(P.line)}</p>`; },
  });
  return true;
}
/* The painted insides, lit from the upper left like the garden: the box's wood round a dark hollow, and what is in it today. */
function _gwhPeepPicture(x, m) {
  const st = x.stage, wood = `<rect x="-90" y="-62" width="180" height="124" rx="10" fill="#4a3624"/><rect x="-80" y="-52" width="160" height="104" rx="8" fill="#2a1e14"/><path d="M-80 -52h160v14q-80 10 -160 0z" fill="#3a2a1c" opacity=".8"/><ellipse cx="-44" cy="-40" rx="34" ry="6" fill="#ffe9b0" opacity=".08"/>`;
  const moss = `<path d="M-62 40Q-66 8 -40 -2Q0 -12 40 -2Q66 8 62 40Z" fill="#5a6a34"/><path d="M-56 38Q-58 12 -36 4Q0 -4 36 4Q58 12 56 38Z" fill="#7a8a44"/><path d="M-44 30Q-40 12 0 8Q40 12 44 30Q0 40 -44 30Z" fill="#a89a6a"/><path d="M-40 28Q0 18 40 28Q0 36 -40 28Z" fill="#c8b890"/>`
    + [[-52, 20], [-30, 6], [24, 4], [48, 18], [-8, 2], [38, 30], [-46, 32]].map(([a, b], i) => `<path d="M${a} ${b}q${6 + i} -4 ${12 + i} 1" stroke="${i % 2 ? '#c8b07a' : '#8a7a48'}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('')
    + `<path d="M18 22q10 -8 18 -2q-6 4 -18 2z" fill="#f4f0e6" opacity=".9"/>`;
  const egg = (cx, cy, r) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 1.25}" fill="#f6f0e6"/><ellipse cx="${cx - r * 0.3}" cy="${cy - r * 0.4}" rx="${r * 0.35}" ry="${r * 0.45}" fill="#ffffff" opacity=".7"/>` + [[0.2, 0.3], [-0.4, 0.5], [0.45, -0.2], [-0.1, -0.6], [0.5, 0.65]].map(([a, b]) => `<circle cx="${(cx + a * r).toFixed(1)}" cy="${(cy + b * r).toFixed(1)}" r="${(r * 0.12).toFixed(2)}" fill="#a8503a" opacity=".8"/>`).join('');
  const chick = (cx, cy, k, open) => `<g transform="translate(${cx} ${cy}) scale(${k})"><ellipse cx="0" cy="4" rx="11" ry="9" fill="#8a8e8a"/><ellipse cx="-3" cy="1" rx="7" ry="5" fill="#a8aca4" opacity=".8"/><circle cx="0" cy="-6" r="7" fill="#9a9e94"/>${open ? '<path d="M-6 -6L0 -22L6 -6Z" fill="#f4d23a"/><path d="M-3.4 -8L0 -18L3.4 -8Z" fill="#e8742a"/>' : '<path d="M-4 -7L0 -11L4 -7Z" fill="#f2cc3a"/>'}<circle cx="-4" cy="-7" r="1.3" fill="#1c1512"/><circle cx="4" cy="-7" r="1.3" fill="#1c1512"/><path d="M-6 -12q2 -4 4 -1M2 -13q3 -3 4 1" stroke="#c8ccc0" stroke-width="1.2" fill="none"/></g>`;
  let body = '', line = '';
  if (x.guest === 'blue-tit') {
    if (st === 1) { body = moss + `<g transform="translate(26 -8) scale(1.5)"><path d="M-8 4Q-10 -6 0 -8Q8 -8 9 0Q8 6 0 7Q-6 7 -8 4Z" fill="#7f9a6a"/><path d="M-2 -2Q4 -10 9 -4Q6 2 -2 -2Z" fill="#4f7cb0"/><circle cx="6" cy="-6" r="4.4" fill="#f4f2e8"/><path d="M3 -10.6Q6 -12 9 -10L8 -8H4Z" fill="#3f78bc"/><circle cx="7.4" cy="-6.4" r="0.9" fill="#1c1512"/><path d="M10 -6l3 1l-3 1z" fill="#26221e"/><path d="M12 -4q4 1 6 -1" stroke="#7a8a44" stroke-width="1.6" fill="none"/></g>`; line = 'She is building: moss first, then feathers, a little at a time. Eggs in about ten days.'; }
    else if (st === 2) { body = moss + [[-26, 18, 6], [-12, 14, 6], [2, 16, 6], [16, 15, 6], [30, 19, 5.6], [-20, 26, 5.8], [-4, 25, 6], [12, 25, 5.8], [26, 27, 5.4]].map(e => egg(...e)).join(''); line = 'Nine eggs, smaller than your fingertip, warm in the moss. She sits on them most of the day. Chicks in about two weeks.'; }
    else if (st === 3) { body = moss + chick(-26, 16, 1.05, true) + chick(-6, 12, 1.15, false) + chick(14, 14, 1.1, true) + chick(32, 18, 0.95, false) + chick(4, 26, 1, true); line = 'Chicks! They are all beak. Both parents fly in and out all day with caterpillars.'; }
    else if (st === 4) { body = moss + chick(-16, 16, 1.15, false) + chick(10, 14, 1.2, true); line = 'Nearly all of them have gone. The last two are working up to it. Watch the hole this morning.'; }
    else { body = moss; line = m.season === 'spring' || m.season === 'summer' ? 'Empty: they have flown. The moss is still warm. They will be back next spring.' : 'Empty for now. Blue tits come back to look at it on mild winter days.'; }
  } else if (x.guest === 'wren') { body = moss + `<g transform="translate(0 6) scale(1.6)"><ellipse cx="0" cy="0" rx="10" ry="8" fill="#8a5a3a"/><ellipse cx="-3" cy="-2" rx="6" ry="4.6" fill="#a87a52"/><circle cx="7" cy="-5" r="4.6" fill="#8a5a3a"/><path d="M-9 -2l-6 -8l3 9z" fill="#7a4a2e"/><circle cx="8.4" cy="-6" r="0.8" fill="#1c1512"/></g>`; line = 'A wren, fluffed up into a ball, asleep. Wrens roost together in the cold: sometimes ten in one box.'; }
  else if (x.guest === 'hedgehog') {
    const hog = (cx, cy, k) => `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M-22 6Q-24 -14 0 -16Q22 -14 22 6Z" fill="#6a5040"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${-20 + i * 3} ${-2 - Math.sin(i / 13 * Math.PI) * 12}l2 -6l2 6" fill="#4a3628"/>`).join('')}<ellipse cx="20" cy="2" rx="7" ry="5" fill="#c8a07a"/><circle cx="26" cy="1" r="1.6" fill="#1c1512"/><circle cx="21" cy="-1" r="1" fill="#1c1512"/></g>`;
    const leaves = Array.from({ length: 18 }, (_, i) => `<ellipse cx="${-60 + (i * 37) % 120}" cy="${20 + (i * 13) % 24}" rx="9" ry="4" transform="rotate(${(i * 47) % 180 - 90} ${-60 + (i * 37) % 120} ${20 + (i * 13) % 24})" fill="${['#c86a2a', '#d89a3a', '#a8502a', '#8a8a3a'][i % 4]}" opacity=".95"/>`).join('');
    if (st === 5) { body = leaves + hog(0, 12, 1.5) + '<text x="34" y="-14" font-family="Georgia, serif" font-size="16" fill="#e8e0c8" opacity=".8">z z z</text>'; line = 'Asleep for the winter, curled in the leaves. She will wake when it warms up. Let her be.'; }
    else if (st === 6) { body = leaves + hog(-10, 12, 1.3) + hog(30, 22, 0.6) + hog(44, 24, 0.55) + hog(-46, 24, 0.55); line = 'She is back, with hoglets! Three of them, prickles still soft.'; }
    else { body = leaves + (x.out ? '' : hog(0, 12, 1.4)); line = x.out ? 'Empty just now: she is out snuffling for beetles. Back by morning.' : 'Asleep in the leaves for the day. She comes out after dark.'; }
  } else if (x.guest === 'pipistrelle') {
    const bat = `<g transform="translate(0 -24) scale(2)"><path d="M0 -6C-3 -9 -9 -9 -12 -6C-10 -2 -10 6 -4 10L0 8L4 10C10 6 10 -2 12 -6C9 -9 3 -9 0 -6Z" fill="#3a3038"/><ellipse cx="0" cy="2" rx="3.4" ry="5" fill="#5a4a50"/><path d="M-2 -6l-1.4 -3l2 1.4zM2 -6l1.4 -3l-2 1.4z" fill="#3a3038"/></g>`;
    body = bat + (st === 5 ? '<text x="30" y="-30" font-family="Georgia, serif" font-size="16" fill="#e8e0c8" opacity=".8">z z z</text>' : ''); line = st === 5 ? 'Hanging upside down, wrapped in her wings, asleep till spring.' : x.out ? 'Empty: she is out hunting moths. She eats thousands a night.' : 'Hanging upside down, wrapped in her wings. She goes out at dusk.';
  } else if (x.guest === 'mason-bee') { body = Array.from({ length: 12 }, (_, i) => `<circle cx="${-50 + (i % 6) * 20}" cy="${-14 + Math.floor(i / 6) * 28}" r="8" fill="#c8a06a"/><circle cx="${-50 + (i % 6) * 20}" cy="${-14 + Math.floor(i / 6) * 28}" r="${i % 3 ? 5 : 3}" fill="${i % 3 ? '#6a5038' : '#2a1e14'}"/>`).join(''); line = 'Rooms sealed with mud, an egg and a parcel of pollen in each. The young come out next spring.'; }
  else if (x.guest === 'ladybird') { body = Array.from({ length: 9 }, (_, i) => `<path d="M${-60 + i * 14} 40V-40" stroke="#c8a850" stroke-width="7"/>`).join('') + [[-30, -6], [-18, 4], [8, -12], [22, 0]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="6" ry="4.6" fill="#d83a2a"/><circle cx="${a + 5}" cy="${b}" r="2.4" fill="#1a1a1a"/><circle cx="${a - 2}" cy="${b - 1.4}" r="1.1" fill="#1a1a1a"/>`).join(''); line = 'Ladybirds, tucked into the hollow stems for the winter, in a little huddle.'; }
  else { body = `<ellipse cx="0" cy="10" rx="40" ry="16" fill="#5a3e26"/><g transform="translate(0 4) scale(1.8)">${typeof gardenBugArt === 'function' ? gardenBugArt('stag-beetle', { flat: true }) : ''}</g>`; line = x.out ? 'A stag beetle, out on the logs this warm evening.' : 'Down in the old wood. Stag beetle grubs live there for years before they come out.'; }
  return { svg: `<svg viewBox="-90 -62 180 124" width="100%" height="auto" role="img" aria-label="${esc(line)}">${wood}${body}</svg>`, line };
}

/* ---------- the guests you can see: at the door, a flit, out at night ---------- */
function _gwhArt(id) {
  try {
    const row = typeof GL_CREATURE !== 'undefined' && GL_CREATURE.get(id === 'pipistrelle' ? 'bat' : id);
    if (row && typeof gardenLifeArt === 'function') return gardenLifeArt(row);
    if (id === 'wren' && typeof GL_KITS !== 'undefined') return GL_KITS.bird({ body: '#8a5a3a', belly: '#c9a26a', wing: '#7a4a2e', head: '#8a5a3a', cap: '#6a4028', beak: '#26221e', k: 0.6, tail: 6 });
    if (id === 'mason-bee' && typeof GL_KITS !== 'undefined') return GL_KITS.bee({ c: '#b8683a', c2: '#3a2a20', k: 0.55 });
    if (id === 'feather') return { svg: '<g><path d="M0 0Q-1.6 -5 1.4 -9.6Q4.2 -5.6 1 0Z" fill="#eef2f4"/><path d="M1.4 -9.6Q3.6 -7 2.6 -4.2Q2 -6.6 1.4 -9.6Z" fill="#c4d6e6"/><path d="M0.5 0.8L1.5 -8.6" stroke="#9aa6ac" stroke-width=".55"/></g>', clips: {} };   // the first flight's feather, on the roof
    if (id === 'stag-beetle' && typeof gardenBugArt === 'function') return { svg: `<g transform="rotate(-90) scale(0.32)">${gardenBugArt('stag-beetle', { flat: true })}</g>`, clips: {} };
  } catch (e) { /* drawn as a dot */ }
  return { svg: '<circle r="2" fill="#3a2a20"/>', clips: {} };
}
function _gwhSvg(id) { const A = _gwhArt(id); return `<g pointer-events="none"><g class="gl-pose" transform="scale(${(GARDEN_ACTOR_SCALE * 0.9).toFixed(2)})"><g class="gl-art" data-clip="${(A.clips && A.clips.rest) || ''}">${A.svg}</g></g><g class="gw-zzz" opacity="0"><text x="4" y="-6" font-family="Georgia, serif" font-size="11" font-weight="bold" fill="#fbf6e6">z</text><text x="11" y="-15" font-family="Georgia, serif" font-size="9" font-weight="bold" fill="#fbf6e6">z</text><text x="16" y="-23" font-family="Georgia, serif" font-size="7" font-weight="bold" fill="#fbf6e6">z</text></g></g>`; }
function _gwhClip(S, name) {
  if (!S.node || S.clip === name) return; S.clip = name;
  const A = _gwhArt(S.gid), t = (A.clips && (A.clips[name] || A.clips.rest)) || '', el = S.node.querySelector && S.node.querySelector('.gl-art'); if (el) el.setAttribute('data-clip', t);
}
function _gwhFace(S, dir) { if (!S.node || (S.face === dir && S.faceN === S.node)) return; S.face = dir; S.faceN = S.node; const k = GARDEN_ACTOR_SCALE * (S.kk || 0.9), el = S.node.querySelector && S.node.querySelector('.gl-pose'); if (el) el.setAttribute('transform', `scale(${(k * (dir || 1)).toFixed(2)} ${k.toFixed(2)})`); }
/** Asleep inside: the Zzz at the door, the sleeper itself out of sight. */
function _gwhZzz(S, on) { if (!S.node || (S.zz === on && S.zzN === S.node)) return; S.zz = on; S.zzN = S.node; const el = S.node.querySelector && S.node.querySelector('.gw-zzz'), pose = S.node.querySelector && S.node.querySelector('.gl-pose'); if (el) el.setAttribute('opacity', on ? '0.85' : '0'); if (pose) pose.setAttribute('opacity', on ? '0' : '1'); }
function _gwhNew(gid) { const S = gardenWorldAdd({ svg: _gwhSvg(gid), x: -99, y: -99, lift: 0, hit: 0, ground: false, nodeAttrs: { 'pointer-events': 'none' }, update: _gwhStep }); S.gid = gid; S.t = 0; S.leg = 'home'; S.legT = 0; return S; }
/** One guest, once a frame: written in place, nothing made. */
function _gwhStep(dt, S) {
  const X = S.x0; if (!X) { S.x = -99; S.y = -99; return; }
  S.t += dt; S.legT += dt;
  const D = X.door, id = S.gid, ph = S.ph || 0;
  if (id === 'feather') { S.x = D.x + 0.14; S.y = D.y; S.lift = D.up + 11; S.z = D.z + 0.01; return; }
  if (X.stage === 5) { S.x = D.x + 0.05; S.y = D.y; S.lift = D.up + 2; S.z = D.z; _gwhZzz(S, true); _gwhClip(S, 'sleep'); return; }   // asleep: only the Zzz shows at the door
  _gwhZzz(S, false);
  if (id === 'blue-tit' || id === 'wren') {
    // the first flight: the young flutter out to the perch, one by one, and stay there calling
    if (X.stage === 4 && S.n > 0) {
      const P = X.perch, wait = S.n * 1.4, k = Math.max(0, Math.min(1, (S.legT - wait) / 1.1)), e = k * k * (3 - 2 * k), px = P.x + (S.n - 2) * 0.28, pl = P.lift - 2 + S.n * 1.5;
      S.x = D.x + (px - D.x) * e; S.y = D.y + (P.y - D.y) * e; S.lift = D.up + (pl - D.up) * e + Math.sin(k * Math.PI) * 10; S.z = Math.max(D.y, P.y) + 0.06;
      _gwhClip(S, k > 0 && k < 1 ? 'fly' : k >= 1 ? 'alert' : 'rest'); _gwhFace(S, px >= D.x ? 1 : -1);
      return;
    }
    // a head at the hole, then now and then a flit to a perch a little way off and back
    if (S.leg === 'home' && S.legT > 4 + (ph % 3) && X.out) { S.leg = 'out'; S.legT = 0; S.to = X.perch; }
    else if (S.leg === 'out' && S.legT > 0.9) { S.leg = 'perch'; S.legT = 0; }
    else if (S.leg === 'perch' && S.legT > 3 + (ph % 2) * 2) { S.leg = 'back'; S.legT = 0; }
    else if (S.leg === 'back' && S.legT > 0.9) { S.leg = 'home'; S.legT = 0; }
    const P = S.to || X.perch, k = Math.min(1, S.legT / 0.9), e = k * k * (3 - 2 * k);
    if (S.leg === 'home') { S.x = D.x; S.y = D.y; S.lift = D.up - 3 + Math.sin(S.t * 2.2 + ph) * 0.6; S.z = D.z; _gwhClip(S, 'rest'); _gwhFace(S, Math.sin(S.t * 0.4 + ph) > 0 ? 1 : -1); }
    else if (S.leg === 'perch') { S.x = P.x + (P.ground ? Math.sin(S.legT * 1.3 + ph) * 0.18 : 0); S.y = P.y; S.lift = P.lift; S.z = P.y + 0.06; _gwhClip(S, P.ground ? (Math.sin(S.legT * 2.1 + ph) > 0.2 ? 'peck' : 'hop') : 'preen'); }
    else { const out = S.leg === 'out', ax = out ? D.x : P.x, ay = out ? D.y : P.y, al = out ? D.up : P.lift, bx = out ? P.x : D.x, by = out ? P.y : D.y, bl = out ? P.lift : D.up; S.x = ax + (bx - ax) * e; S.y = ay + (by - ay) * e; S.lift = al + (bl - al) * e + Math.sin(k * Math.PI) * 14; S.z = Math.max(ay, by) + 0.06; _gwhClip(S, 'fly'); _gwhFace(S, bx >= ax ? 1 : -1); }   // (numbers only: nothing made in a frame)
    return;
  }
  if (id === 'mason-bee') { const a = S.t * 2.6 + ph; S.x = D.x + Math.cos(a) * 0.35; S.y = D.y + 0.02; S.lift = D.up + Math.sin(a * 1.7) * 6; S.z = D.z; _gwhClip(S, 'fly'); return; }
  if (id === 'ladybird') { S.x = D.x + Math.sin(S.t * 0.2 + ph) * 0.12 + (ph % 1 - 0.5) * 0.3; S.y = D.y; S.lift = D.up - 4 + (ph % 1) * 10; S.z = D.z; _gwhClip(S, 'walk'); return; }
  if (id === 'pipistrelle') { const a = S.t * 0.9 + ph, r = 2.6; S.x = D.x + Math.sin(a) * r; S.y = D.y + 0.4 + Math.sin(a * 2) * r * 0.35; S.lift = 70 + Math.sin(a * 3) * 10; S.z = S.y; _gwhClip(S, 'fly'); _gwhFace(S, Math.cos(a) >= 0 ? 1 : -1); return; }
  if (id === 'hedgehog') {
    // out after dark: a slow snuffle round the home, back to the door; her hoglets in a line behind her
    const lead = S.lead, t = (lead ? lead.t - 0.9 * S.n : S.t) * 0.22 + ph, rr = 1.1 + Math.sin(t * 0.7) * 0.4;
    S.x = D.x + Math.cos(t) * rr; S.y = D.y + 0.5 + Math.sin(t) * rr * 0.5; S.lift = 0; S.z = S.y;
    _gwhClip(S, Math.sin(S.t * 0.8 + ph) > 0.6 ? 'sniff' : 'walk'); _gwhFace(S, -Math.sin(t) >= 0 ? 1 : -1);
    return;
  }
  // a stag beetle on the logs
  S.x = D.x + Math.sin(S.t * 0.15 + ph) * 0.2; S.y = D.y; S.lift = D.up + 8; S.z = D.z; _gwhClip(S, 'walk');
}
/** Where a bird flits to: the top of the nearest tree, bush or post within three cells (any kind), else a branch's height beside it. */
function _gwhPerch(m, x) {
  const D = _gwhDoor(x); let best = null, bd = 3.2;
  for (const p of m.plants || []) { if (p.stage < 3 || !['tree', 'fruit', 'shrub', 'hedge'].includes(p.def.cat)) continue; const d = Math.hypot(p.x + 0.5 - D.x, p.y + 1 - D.y); if (d < bd && d > 0.8) { bd = d; best = { x: p.x + 0.5, y: p.y + (p.fp || 1) - 0.1, lift: 30 + 14 * ((p.def.look && p.def.look.h) || 1) }; } }
  if (!best) for (const d of m.decor || []) { if (d === x.d || !(d.def.cat === 'fence' || d.def.cat === 'seat' || d.def.cat === 'structure')) continue; const dd = Math.hypot(d.x + 0.5 - D.x, d.y + 1 - D.y); if (dd < bd && dd > 0.8) { bd = dd; best = { x: d.x + (d.def.w || 1) / 2, y: d.y + (d.def.h || 1) - 0.1, lift: 18 + 20 * ((d.def.look && d.def.look.h) || 0.6) }; } }
  return best || { x: D.x + (gardenHash(x.d.uid) % 2 ? 1.3 : -1.3), y: D.y + 0.45, lift: 0, ground: true };   // (nothing to sit on near: down to the grass to peck about, never a perch in mid-air)
}
function gardenGrowHomesFrame(now) {
  if (now - _gwh.at < 500) return; _gwh.at = now;
  let m = null; try { m = gardenHere(); } catch (e) { return; }
  if (!m || m.worldPending || (typeof gardenFun === 'function' && gardenFun() === 'off')) { _gwhAll(null); return; }
  const list = gardenGrowGuests(m).filter(x => x.out || x.stage === 5).map(x => Object.assign(x, { door: _gwhDoor(x) })).filter(x => typeof _gwInView !== 'function' || _gwInView(x.door.x, x.door.y, 3));
  list.sort((a, b) => Math.hypot(a.door.x - _gw.px, a.door.y - _gw.py) - Math.hypot(b.door.x - _gw.px, b.door.y - _gw.py));
  const want = [];
  for (const x of list) {
    const n = x.guest === 'mason-bee' ? 2 : x.guest === 'ladybird' ? 3 : x.guest === 'blue-tit' && x.stage === 4 ? 1 + 3 : x.guest === 'blue-tit' && x.stage !== 5 ? 2 : x.guest === 'hedgehog' && x.stage === 6 ? 1 + 3 : 1;
    for (let i = 0; i < n && want.length < GWH_MAX; i++) want.push({ x, i });
    if (want.length >= GWH_MAX) break;
  }
  // the first flight's feather, on the roof of the box for the rest of the year (your own boxes)
  if (!m.visit) { const W = _gdG().wd, y = String(m.today).slice(0, 4); for (const d of m.decor || []) { if (want.length >= GWH_MAX) break; if (!W['gw.ns.' + d.uid + '.' + y]) continue; const home = gardenGrowHomeOf(d.def); if (!home) continue; const fx = { d, home, guest: 'feather', stage: 0 }; fx.door = _gwhDoor(fx); if (typeof _gwInView !== 'function' || _gwInView(fx.door.x, fx.door.y, 3)) want.push({ x: fx, i: 0 }); } }
  _gwhAll(want, m);
}
function _gwhAll(want, m) {
  const keep = new Set();
  if (want) for (const w of want) {
    const k = w.x.d.uid + '|' + w.x.guest + '|' + w.i; keep.add(k);
    let S = _gwh.sprites.find(q => q.k === k);
    if (!S) { const free = _gwh.sprites.find(q => !q.k && q.gid === w.x.guest); S = free || _gwhNew(w.x.guest); if (!free) _gwh.sprites.push(S); S.k = k; S.t = (gardenHash(k) % 100) / 10; S.ph = (gardenHash(k) % 628) / 100; S.leg = 'home'; S.legT = 0; }
    S.x0 = w.x; S.n = w.i; S.lead = null; if (!w.x.perch && w.x.guest !== 'feather') w.x.perch = _gwhPerch(m, w.x);
    if (w.x.guest === 'hedgehog' && w.i > 0) { const L = _gwh.sprites.find(q => q.k === w.x.d.uid + '|hedgehog|0'); S.lead = L || null; S.t = L ? L.t : S.t; }
  }
  for (const S of _gwh.sprites) if (S.k && !keep.has(S.k)) { S.k = ''; S.x0 = null; S.x = -99; S.y = -99; _gwhZzz(S, false); }
  // the hoglets: smaller, in a line behind her
  for (const S of _gwh.sprites) { const kk = S.x0 && S.x0.guest === 'hedgehog' && S.n > 0 ? 0.5 : S.x0 && S.x0.guest === 'blue-tit' && S.x0.stage === 4 && S.n > 0 ? 0.62 : 0.9; if (S.kk !== kk) { S.kk = kk; S.face = null; } }
}
