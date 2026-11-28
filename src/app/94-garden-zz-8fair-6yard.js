/* ============================================================
   THE FAIR'S YARD (FUN-ROADMAP Phase 7, step 2). The owner's choice: the mini-games move into the fair. The garden's three quiet
   installations, the marble workshop, the courtyard of borrowed shadows and the giant soap films, leave the "set out one activity"
   picker and live by the fair all year, near the games booth, each in the place the fair's plan gave it: a `spiral` piece of
   FAIR_PIECES, on the fair grounds when there is room, else on the nearest open ground round the fair out to FAIR_YARD_R cells, every
   place passing the fair's own fault rule AND the installation's own clearance check (gardenFairYardChecks). Each installation's own
   module still draws it and keeps its own handles and friends' play (94-garden-wonder-e-bubbles.js, -f-marble.js, -g-shadows.js): the
   yard only hands it its place. Their garden-level gates stay, drawn: until then a roped canvas cover with a card pinned to it ("When
   you're further on, love"). On a layout with no ground for one within reach it stays in the picker as it was, so nothing is lost; its
   place is then open ground round the arrival point (never a named cell: rule 17). The agility ring stands there too (pet agility, the
   same game and rosettes), else that game stays in the Pet group.
   On a visit the host's plan says where (the snapshot's fa.p, pieces 11 to 13 and 15); a host on an older app has none, and its picker
   holds as before (wd.aw).
     gardenFairYardSite(act, m)    the installation's place now, in its module's own terms (the machine's foot, the court's middle, the
                                   soap tray), or null when the yard does not hold it
     gardenFairYardHas(act, m)     the yard holds it: always out, its level shown as a cover (94-garden-0pacing.js asks, every frame:
                                   nothing new is made)
     gardenFairYardCands(act)      where its module may try to stand it: the yard's place, else open ground round the arrival point
     gardenFairYardChecks()        each installation's own check, for the fair's planner (made once a plan)
     gardenFairYardCard(r, m)      the Play menu's "At the fair" card for one of them, and for the agility ring
     gardenFairYardGo(what)        walk there (and in, when it is open)
     gardenFairParts2(r, look)     the drawn parts of the step-2 pieces (the covers, the ring; the Show's: -6show.js)
   ============================================================ */
const FAIR_YARD = Object.freeze([
  Object.freeze({ act: 'marble-workshop', piece: 'marble', kind: 'marble-run', name: 'The marble workshop', snap: true, up: 0, cover: [2.6, 0.8], art: 'marble' }),
  Object.freeze({ act: 'shadow-courtyard', piece: 'shadow', kind: 'shadow-booth', name: 'Borrowed shadows', snap: false, up: 2.3, cover: [2.3, 0.9], art: 'shadow' }),
  Object.freeze({ act: 'soap-film', piece: 'bubbles', kind: 'bubble-stall', name: 'Giant soap films', snap: true, up: 0.45, cover: [1.3, 0.55], art: 'soap' }),
]);
const FAIR_YARD_OF = new Map(FAIR_YARD.map(Y => [Y.act, Y]));
const FAIR_YARD_PIECE = new Map(FAIR_YARD.map(Y => [Y.piece, Y]));
const _gfy = { sig: null, sites: new Map(), memo: { src: null, rows: null } };
/** The plan's rows the yard reads: the host's on a visit (fa.p), else ours (the one in use, else the saved one). Read again only when the
 *  plan object changes, so asking every frame makes nothing new. */
function _gfyRows(m) {
  m = m || _gfaM(); if (!m) return null;
  let src = null;
  try {
    if (m.visit) { const fa = m.visit.snap && m.visit.snap.fa; src = fa && Array.isArray(fa.p) ? fa.p : null; }
    else { const saved = _wdG()['fa.plan']; src = _gfa.devPlan || _gfa.plan || (saved && Array.isArray(saved.p) ? saved.p : null); }
  } catch (e) { src = null; }
  const M = _gfy.memo; if (src === M.src) return M.rows;
  M.src = src; M.rows = !src ? null : Array.isArray(src) ? _gfaRowsFrom(src).rows : src.rows || null;
  return M.rows;
}
function _gfyRowOf(piece, m) { const rows = _gfyRows(m); if (!rows) return null; for (let i = 0; i < rows.length; i++) if (rows[i].id === piece) return rows[i]; return null; }
/** An installation's place from its row: the marble machine's foot and the soap tray on a cell's middle (their friends' messages send
 *  whole cells), the court's middle 2.3 rows behind its front edge. */
function _gfySiteOf(Y, r) { const y = r.y - Y.up; return Y.snap ? { x: Math.floor(r.x) + 0.5, y: Math.floor(y) + 0.5 } : { x: r.x, y }; }
function gardenFairYardHas(act, m) { const Y = FAIR_YARD_OF.get(act); return !!Y && _gfaOn() && !!_gfyRowOf(Y.piece, m); }
/** Its place: at the fair (the yard holds it), else its far place (the plan's nearest legal ground anywhere: the picker's), else null. */
function gardenFairYardSite(act, m) { const Y = FAIR_YARD_OF.get(act); if (!Y || !_gfaOn()) return null; const r = _gfyRowOf(Y.piece, m) || _gfyRowOf(Y.piece + '-far', m); return r ? _gfySiteOf(Y, r) : null; }
/** The fair's plan is still being made here (its yard's pass not done): an installation waits for it rather than standing somewhere else
 *  first and moving. Never on a visit (the host's plan is what it is), nor while the fair itself is not running. */
function _gfyPending(m) {
  m = m || _gfaM(); if (!m || m.visit || !_gfaOn()) return false;
  try { if (typeof _wd === 'undefined' || !_wd.live || !_wd.live.some(M => M.id === 'fair')) return false; } catch (e) { return false; }
  return !(_gfa.plan && _gfa.plan.yard) && !(_wdG()['fa.plan'] && _wdG()['fa.plan'].y && _wdG()['fa.plan'].k === _gfa.planKey);
}
/** Where an installation's module tries to stand it: the yard's place (near or far); while the plan is being made, nowhere yet (it asks
 *  again in a moment); with the fair switched off, or a layout or a friend's older app that gives no place, open ground round the arrival
 *  point, nearest first: what the layout's own cells allow, no cell named. */
function gardenFairYardCands(act) {
  const s = gardenFairYardSite(act); if (s) return [s];
  if (_gfyPending()) return [];
  let st = GARDEN_WORLD.start; try { st = (gardenIslandData().anchors || {}).start || st; } catch (e) { /* the world's */ }
  const out = [], max = act === 'shadow-courtyard' ? 48 : 420, sp = _faSpiral();
  for (let i = 0; i < sp.length && out.length < max; i++) out.push({ x: Math.floor(st.x) + 0.5 + sp[i][0], y: Math.floor(st.y) + 0.5 + sp[i][1] });
  return out;
}
/** Is it still under its cover (its garden level not reached)? */
function _gfyLocked(Y, m) { try { return typeof gardenActivityUnlocked === 'function' && !gardenActivityUnlocked(Y.act, m || _gfaM()); } catch (e) { return false; } }
function _gfyLevel(Y) { const row = typeof gardenActivityRow === 'function' ? gardenActivityRow(Y.act) : null; return row ? row.level : 0; }
/** What a cover adds to the fair's published set (a cover coming off changes what stops the feet). */
function gardenFairYardSig(m) { let s = ''; for (const Y of FAIR_YARD) if (_gfyRowOf(Y.piece, m)) s += _gfyLocked(Y, m) ? '1' : '0'; return s ? '|y' + s : ''; }
/** A covered installation stops the feet along its cover (an open one is its module's: it never stopped anyone). */
function gardenFairYardSolid(r) {
  const Y = FAIR_YARD_PIECE.get(r.piece); if (!Y || !_gfyLocked(Y)) return null;
  const s = _gfySiteOf(Y, r), w = Y.cover[0], h = Y.cover[1];
  return { x0: s.x - w / 2 + 0.1, y0: s.y - h + 0.1, x1: s.x + w / 2 - 0.1, y1: s.y - 0.02, src: 'fair piece ' + r.kind + ' (under its cover) [fair:' + r.piece + ']' };
}
/* ---------- the planner's checks: each installation's own rule, where it would stand ---------- */
function gardenFairYardChecks() {
  const out = {};
  // the marble machine: the drawn world clear behind it (its own rule: roofs, gate arches), its foot on open ground, and each handle on dry
  // ground with room to stand at it
  try {
    if (typeof _gmarScenery === 'function' && typeof GMAR_HANDLES !== 'undefined') {
      const sc = _gmarScenery();
      out['marble-run'] = (x, y) => {
        if (!_gmarFree(x, y)) return 'the machine’s foot is not open ground';
        const b = _gmarClearSite(x, y, sc); if (b) return 'the machine would stand behind ' + b;
        for (const h of GMAR_HANDLES) { if (!_gmarMountDry(x + h.dx, y + h.dy)) return 'a handle would stand in the water'; if (!_gmarApproach(x + h.dx, y + h.dy)) return 'no room to stand at a handle'; }
        return '';
      };
    }
  } catch (e) { /* the fair's own rule alone */ }
  // the court: the board, every lantern rail and every cutout's notches on dry open ground you can walk to from the arrival point
  if (typeof _wshPoint === 'function' && typeof WSH_LAMPS !== 'undefined') {
    const pts = [[-88, 10]].concat(WSH_LAMPS.x.map(lx => [lx, WSH_LAMPS.y]));
    for (let i = 0; i < 3; i++) for (const notch of [0, 4]) { const row = WSH_INITIAL.slice(); row[2 + i * 2] = notch; const p = _wshPoint(row, i); pts.push([p.x, p.y]); }
    out['shadow-booth'] = (x, y) => {
      const c = { x, y: y - 2.3 };
      for (const [tx, ty] of pts) { const p = _wshWorldPoint(tx, ty, c); if (!_wshDry(p)) return 'part of the court is not open ground'; if (typeof gardenReachableFromArrival === 'function' && !gardenReachableFromArrival(Math.floor(p.x), Math.floor(p.y))) return 'part of the court cannot be walked to'; }
      return '';
    };
  }
  // the soap films: the tray on open ground, and room in front to walk apart with a wand (five by three)
  out['bubble-stall'] = (x, y) => {
    const s = { x: Math.floor(x) + 0.5, y: Math.floor(y - 0.45) + 0.5 };
    if (!_gwFree(s.x, s.y) || gardenWaterContainsPoint(s.x, s.y)) return 'the tray is not on open ground';
    let shut = 0;
    for (let dy = 1; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) { const qx = s.x + dx, qy = s.y + dy * 0.8; if (!_gwFree(qx, qy) || gardenWaterContainsPoint(qx, qy) || (typeof gardenReachableFromArrival === 'function' && !gardenReachableFromArrival(Math.floor(qx), Math.floor(qy)))) shut++; }
    return shut > 2 ? 'no room in front to spread out with the wands' : '';
  };
  return out;
}
/* ---------- each tick: a place found, a cover off: the installation stands again where the yard says ---------- */
function gardenFairYardTick(m) {
  let sig = (_gfaOn() ? 'on' : 'off');
  for (const Y of FAIR_YARD) { const s = gardenFairYardSite(Y.act, m); sig += '|' + (s ? s.x.toFixed(2) + ',' + s.y.toFixed(2) : '-') + (_gfyLocked(Y, m) ? 'c' : 'o'); }
  if (sig === _gfy.sig) return;
  const first = _gfy.sig === null; _gfy.sig = sig;
  // where each stands may have moved (a plan worked out, a friend's garden): the module looks again
  for (const Y of FAIR_YARD) {
    const s = gardenFairYardSite(Y.act, m), key = s ? s.x + ',' + s.y : '-', was = _gfy.sites.get(Y.act); _gfy.sites.set(Y.act, key);
    if (first || was === key) continue;
    try {
      if (Y.act === 'soap-film' && typeof _gsoap !== 'undefined') { if (_gsoap.S && _gsoap.S.tray) { _gsoap.S.tray.remove(); _gsoap.S.tray = null; } _gsoap.spot = _gsoap.lastSpot = null; _gsoap.probeAt = 0; _gsoap.postKey = ''; }
      else if (Y.act === 'marble-workshop' && typeof _gmar !== 'undefined') { if (typeof _gmarRemove === 'function') _gmarRemove(); _gmar.spot = _gmar.lastSpot = null; _gmar.approaches = []; if (typeof _gmarForgetSite === 'function') _gmarForgetSite(); }
      else if (Y.act === 'shadow-courtyard' && typeof _wsh !== 'undefined') { if (typeof _wshClearSprites === 'function') _wshClearSprites(); _wsh.centre = null; _wsh.probeAt = 0; }
    } catch (e) { console.error('[fair yard]', e); }
  }
  _gfa.key = '';   // (the published set again: a cover's footing)
  // which installations are out has changed: the world's modules begin or end (after this tick: never inside the wonder loop's own turn)
  setTimeout(() => { try { if (typeof gardenWonderSync === 'function') gardenWonderSync(gardenHere()); } catch (e) { console.error('[fair yard]', e); } }, 0);
}
/* ---------- the covers: a click or E reads the card ---------- */
function gardenFairYardClick(pid) {
  const Y = FAIR_YARD_PIECE.get(pid); if (!Y || !_gfyLocked(Y)) return false;
  const r = _gfa.rows.find(q => q.piece === pid), s = r ? _gfySiteOf(Y, r) : null;
  wdTalk({ name: Y.name, art: '', at: s, lines: [`A canvas cover, roped down tight. A card is pinned to it: “When you’re further on, love. It opens at garden level ${_gfyLevel(Y)}.” It is signed with a little drawing of a squirrel.`], bye: 'Leave it be' });
  return true;
}
function gardenFairYardActRows(px, py) {
  const out = [];
  for (const r of _gfa.rows) {
    const Y = FAIR_YARD_PIECE.get(r.piece); if (!Y || !_gfyLocked(Y)) continue;
    const s = _gfySiteOf(Y, r); if (Math.hypot(s.x - px, (s.y + 0.4 - py) * 1.3) > 1.9) continue;
    out.push({ key: 'fair-yard:' + r.piece, act: 'fair', src: 'fair-yard:' + r.piece, run: () => gardenFairYardClick(r.piece), words: 'Read the card on the cover', x: s.x, y: s.y + 0.3, promptY: s.y - 1.6, pri: 0.5 });
  }
  return out;
}
/* ---------- the Play menu's "At the fair" cards, and walking there ---------- */
function gardenFairYardCard(r, m) {
  if (!r) return null;
  const Y = FAIR_YARD_OF.get(r.id);
  if (Y) {
    if (!gardenFairYardHas(r.id, m)) return { here: false, where: '' };
    return { here: true, where: _gfyLocked(Y, m) ? `In the fair’s yard, under a cover till garden level ${_gfyLevel(Y)} · See it` : 'In the fair’s yard, by the landing · Walk there' };
  }
  if (r.id === 'agility') { const here = _gfaOn() && !!_gfyRowOf('agility', m); return { here, where: here ? 'The agility ring, in the fair’s yard · Walk there' : '' }; }
  return null;
}
function gardenFairYardGo(what) {
  const Y = FAIR_YARD_OF.get(what); if (!Y) return false;
  const s = gardenFairYardSite(what); if (!s) return false;
  if (typeof gardenPopupClose === 'function') gardenPopupClose();
  if (_gfyLocked(Y)) { gardenWalkToPoint({ x: s.x, y: s.y + 0.9 }, () => gardenFairYardClick(Y.piece), { radius: 1.4 }); return true; }
  // open: its own way in (each module walks you to its handles or its tray, and opens its card)
  try { const row = typeof _gpRows !== 'undefined' ? _gpRows.find(x => x.id === what) : null; if (row && row.open) { row.open(); return true; } } catch (e) { console.error('[fair yard]', e); }
  gardenWalkToPoint({ x: s.x, y: s.y + 1.2 }, null, { radius: 1.6 });
  return true;
}
gardenFairTickAdd((m) => gardenFairYardTick(m), () => { _gfy.sig = null; });
/* ---------- the agility ring: whistle your pet round it (pet agility, the same game, its rosettes and its best) ---------- */
gardenFairUseAdd('agility', () => { setTimeout(() => { try { if (typeof _gpRunOpen === 'function') _gpRunOpen(); } catch (e) { console.error('[fair yard] agility', e); } try { if (_ga.cur && _ga.cur.id === 'agility') gartActStop(true); } catch (e) { /* fine */ } }, 450); });
/* ---------- the drawings: the covers (each with what sticks out from under it) and the ring ---------- */
function _gfyCoverSvg(Y, level) {
  const A = GART, cw = GARDEN_WORLD.cellW, W = Y.cover[0] * cw, r = A.rng('gfy' + Y.piece), canvas = _gfT('#b8a882'), rope = GFA_PAL.rope;
  const hh = Y.art === 'soap' ? 20 : Y.art === 'shadow' ? 30 : 36;   // (a low heap: the canvas over crates, or over the tray and its wands)
  let s = _gfFoot(W * 1.08, 'cov' + Y.piece, true, Y.art === 'soap' ? 6 : 9);
  // what is under it, peeping out at one end: the lift's wheel (the marble machine), the lantern pole (the court), a wand's loop (the soap)
  if (Y.art === 'marble') s += A.S('#6a4a2a', 3.2, A.circ(W * 0.34, -hh * 0.72, 11), 0.95) + A.S('#a07a4a', 1.2, `M${A.f1(W * 0.34 - 10)} ${A.f1(-hh * 0.72)}h20M${A.f1(W * 0.34)} ${A.f1(-hh * 0.72 - 10)}v20`, 0.9);
  if (Y.art === 'shadow') s += _gfPole(W * 0.3, -hh - 34, -hh * 0.3, '#706042', 3.4) + A.P('#8b7446', A.rrect(W * 0.3 - 7, -hh - 44, 14, 12, 3)) + A.P('#f0db94', A.rrect(W * 0.3 - 4, -hh - 41.6, 8, 7, 2), 0.7);
  if (Y.art === 'soap') s += A.S('#8a6a40', 1.6, `M${A.f1(W * 0.32)} -6L${A.f1(W * 0.46)} -26`) + A.S('#c8e8ea', 1.4, A.ell(W * 0.48, -30, 5, 6), 0.9);
  // the canvas: a lumpy heap with folds, lit from the upper left
  const x0 = -W / 2, x1 = W / 2, bumps = [];
  for (let i = 0; i <= 4; i++) bumps.push([x0 + W * (0.08 + i * 0.21), -hh * (0.78 + r() * 0.26)]);
  let top = `M${A.f1(x0)} 0L${A.f1(x0 + 3)} ${A.f1(-hh * 0.5)}`;
  for (const [bx, by] of bumps) top += `Q${A.f1(bx - W * 0.06)} ${A.f1(by - 5)} ${A.f1(bx)} ${A.f1(by)}`;
  top += `L${A.f1(x1 - 2)} ${A.f1(-hh * 0.45)}L${A.f1(x1)} 0z`;
  s += A.P(canvas[1], top) + `<g transform="translate(-2 1) scale(0.97)">${A.P(canvas[0], top)}</g>`;
  s += A.P(canvas[2], `M${A.f1(x0 + 6)} ${A.f1(-hh * 0.62)}Q${A.f1(x0 + W * 0.25)} ${A.f1(-hh * 1.02)} ${A.f1(x0 + W * 0.45)} ${A.f1(-hh * 0.84)}L${A.f1(x0 + W * 0.4)} ${A.f1(-hh * 0.7)}Q${A.f1(x0 + W * 0.22)} ${A.f1(-hh * 0.82)} ${A.f1(x0 + 9)} ${A.f1(-hh * 0.5)}z`, 0.55);
  let folds = ''; for (let i = 0; i < 6; i++) { const fx = x0 + W * (0.12 + i * 0.15 + (r() - 0.5) * 0.04); folds += `M${A.f1(fx)} ${A.f1(-hh * 0.7)}q${A.f1((r() - 0.5) * 6)} ${A.f1(hh * 0.4)} ${A.f1((r() - 0.5) * 3)} ${A.f1(hh * 0.66)}`; }
  s += A.S(canvas[3], 0.9, folds, 0.35);
  // the hem's shadow on the ground, and the ropes over it, pegged into the turf at both sides
  s += A.P('#26303a', A.ell(0, 0.6, W * 0.52, 3.2), 0.12);
  for (const k of [-0.28, 0.06, 0.34]) { const rx = W * k; s += A.S(rope, 1.3, `M${A.f1(rx - 10)} 1.6Q${A.f1(rx - 4)} ${A.f1(-hh * 0.96)} ${A.f1(rx + 6)} ${A.f1(-hh * 0.9)}Q${A.f1(rx + 12)} ${A.f1(-hh * 0.6)} ${A.f1(rx + 14)} 1.6`, 0.9) + A.P('#6a5236', A.rect(rx - 11.2, -1, 2.4, 4)) + A.P('#6a5236', A.rect(rx + 12.8, -1, 2.4, 4)); }
  // the card, pinned to the front rope: a squirrel's scrawl and the level
  const cx = -W * 0.12, cy = -hh * 0.52;
  s += `<g transform="translate(${A.f1(cx)} ${A.f1(cy)}) rotate(-6)">${A.P('#2a2018', A.rect(-9.4, -6.4, 19, 13.4), 0.18)}${A.P('#fbf3e0', A.rect(-10, -7, 19, 13.4))}${A.P(GFA_PAL.red, A.rect(-10, -7, 19, 2.6))}`
    + `<text x="-0.5" y="2.6" text-anchor="middle" font-size="5.6" font-family="Georgia,serif" font-style="italic" font-weight="700" fill="#5a2a1e">Level ${level}</text>${A.P('#8a8a8a', A.circ(-0.5, -6, 0.8))}</g>`;
  return s;
}
/** The agility ring (3.6 x 1.7 cells): a roped ring on short white posts, worn grass inside; two striped hurdles, a weave of poles, a
 *  striped tunnel, a start flag. Its foot's middle at 0,0, the ring's back edge 1.7 rows behind. */
function _gfyRingSvg(look) {
  const A = GART, cw = GARDEN_WORLD.cellW, ch = GARDEN_WORLD.cellH, W = 3.6 * cw, D = 1.7 * ch, cx = 0, cy = -D / 2, rx = W / 2 - 4, ry = D / 2 - 2, wood = _gfT('#f2ece0'), r = A.rng('gfyring');
  let s = '';
  // the ground: trampled grass inside the ring, a lighter worn path round its course, a shadow under its posts
  s += A.P('#26303a', A.ell(cx, cy + 3, rx + 8, ry + 5), 0.1) + A.P('#7a8a4a', A.ell(cx, cy, rx, ry), 0.32) + A.P('#a89a6a', A.ell(cx, cy, rx * 0.72, ry * 0.62), 0.22) + A.P('#7a8a4a', A.ell(cx, cy, rx * 0.5, ry * 0.36), 0.3);
  let tuft = ''; for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, rr = 0.86 + r() * 0.2, x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr, h = 2.6 + r() * 2.6; tuft += `M${A.f1(x)} ${A.f1(y)}q${A.f1((r() - 0.5) * 1.6)} ${A.f1(-h * 0.6)} ${A.f1(r() * 1.6 - 0.8)} ${A.f1(-h)}`; }
  s += A.S('#5e7a40', 1, tuft, 0.7);
  // posts round the back half first (drawn behind what stands inside), the rope swagging between them
  const posts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.11; posts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, back: Math.sin(a) < 0 }); }
  const postSvg = (p) => A.P('#26303a', A.ell(p.x + 1, p.y + 0.8, 3, 1.1), 0.18) + A.P(wood[1], A.rect(p.x - 1.6, p.y - 21, 3.2, 21)) + A.P(wood[0], A.rect(p.x - 1.6, p.y - 21, 2, 21)) + A.P(GFA_PAL.red, A.rect(p.x - 1.7, p.y - 22.6, 3.4, 2.6));
  const ropeSeg = (a, b) => A.S(GFA_PAL.rope, 1.2, `M${A.f1(a.x)} ${A.f1(a.y - 18)}Q${A.f1((a.x + b.x) / 2)} ${A.f1((a.y + b.y) / 2 - 13)} ${A.f1(b.x)} ${A.f1(b.y - 18)}`, 0.95);
  for (let i = 0; i < posts.length; i++) { const p = posts[i], q = posts[(i + 1) % posts.length]; if (p.back && q.back) s += ropeSeg(p, q); }
  for (const p of posts) if (p.back) s += postSvg(p);
  // inside: a hurdle (red and white pole on two stands), the weave (five short poles), the tunnel (a striped tube), a second hurdle
  const hurdle = (x, y) => { let h = A.P('#26303a', A.ell(x, y + 0.6, 11, 1.6), 0.16) + _gfPole(x - 9, y - 14, y, '#e8e0d0', 2.2) + _gfPole(x + 9, y - 14, y, '#e8e0d0', 2.2); for (let k = 0; k < 4; k++) h += A.P(k % 2 ? '#f6ecd6' : GFA_PAL.red, A.rect(x - 9 + k * 4.5, y - 11.4, 4.5, 2.6)); return h; };
  s += hurdle(cx - rx * 0.5, cy - ry * 0.18);
  let weave = ''; for (let k = 0; k < 5; k++) { const x = cx - 8 + k * 6, y = cy - ry * 0.45 + (k % 2) * 1.4; weave += A.P('#26303a', A.ell(x, y + 0.4, 2, 0.7), 0.2) + A.P(k % 2 ? GFA_PAL.navy : GFA_PAL.gold, A.rect(x - 0.9, y - 16, 1.8, 16)); }
  s += weave;
  const tx = cx + rx * 0.42, ty = cy + ry * 0.05, tun = _gfT(GFA_PAL.teal);
  s += A.P('#26303a', A.ell(tx, ty + 1, 16, 2.6), 0.18) + A.P(tun[1], A.rrect(tx - 15, ty - 13, 30, 13, 6)) + A.P(tun[0], A.rrect(tx - 15, ty - 13, 28, 11, 5));
  for (let k = 1; k < 5; k++) s += A.P('#f6ecd6', A.rect(tx - 15 + k * 6, ty - 12.6, 2.2, 12), 0.85);
  s += A.P('#1e2a24', A.ell(tx - 14, ty - 6.4, 2.6, 6), 0.75) + A.P(tun[2], A.ell(tx + 14, ty - 6.4, 2.4, 6), 0.9);
  s += hurdle(cx + rx * 0.05, cy + ry * 0.42);
  // the start: a little pennant on a stick, and a bucket of treats by it
  const fx = cx - rx * 0.86, fy = cy + ry * 0.55;
  s += _gfPole(fx, fy - 30, fy, '#8a6a46', 1.8) + `<g class="gfa-sway">${A.P(GFA_PAL.gold, `M${A.f1(fx + 0.8)} ${A.f1(fy - 30)}l12 3.4l-12 3.6z`)}</g>`;
  s += A.P('#5a5a62', A.rrect(fx + 4, fy - 7, 7, 7, 1.6)) + A.P('#8a8a92', A.rect(fx + 4, fy - 7, 7, 1.6)) + A.P('#c89a5a', A.circ(fx + 6.4, fy - 7.6, 1.4) + A.circ(fx + 8.6, fy - 7.8, 1.3));
  // the front posts and rope last (in front of everything inside)
  for (let i = 0; i < posts.length; i++) { const p = posts[i], q = posts[(i + 1) % posts.length]; if (!p.back || !q.back) s += ropeSeg(p, q); }
  for (const p of posts) if (!p.back) s += postSvg(p);
  void look; return s;
}
/** The step-2 pieces' parts (94-garden-zz-8fair-2art.js asks for a kind it does not draw). */
function gardenFairParts2(r, look) {
  const Y = FAIR_YARD_PIECE.get(r.piece);
  if (Y) {
    if (!_gfyLocked(Y)) return [];   // (open: its own module draws it)
    const lv = _gfyLevel(Y);
    return [{ part: 'cover', sig: 'cover' + lv, dy: -Y.up, z: 0, svg: () => _gfyCoverSvg(Y, lv), hit: Y.cover[0] * 0.45, hitUp: 36, label: Y.name + ': under a cover until garden level ' + lv }];
  }
  if (r.kind === 'agility-ring') return [{ part: 'ring', sig: 'ring', svg: () => _gfyRingSvg(look), hit: 1.5, hitUp: 24, label: 'The agility ring' }];
  if (r.kind === 'show-marquee' || r.kind === 'show-tables') return typeof gardenFairShowParts === 'function' ? gardenFairShowParts(r, look) : [];
  return [];
}
/** Console only (and the sandbox check): where the yard has each, and whether it is covered. */
function gardenFairYardDev() {
  const m = _gfaM(), out = {};
  for (const Y of FAIR_YARD) { const s = gardenFairYardSite(Y.act, m); out[Y.act] = s ? [Math.round(s.x * 100) / 100, Math.round(s.y * 100) / 100, gardenFairYardHas(Y.act, m) ? 'at the fair' : 'far: the picker', _gfyLocked(Y, m) ? 'covered' : 'open', typeof gardenActivityActive === 'function' && gardenActivityActive(Y.act, m) ? 'active' : 'idle'] : _gfyPending(m) ? 'planning' : 'no place'; }
  const ag = _gfyRowOf('agility', m); out.agility = ag ? [ag.x, ag.y] : 'pet group';
  out.yardMs = _gfa.yardMs || 0; out.yardSlices = _gfa.yardSlices || 0;
  return JSON.stringify(out);
}
