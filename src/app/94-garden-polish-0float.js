/* ============================================================
   POLISH 0: NOTHING FLOATING OVERLAPS (polish lane, item 4, 28 Nov 2026). The owner: "we shouldn't have anything overlapping". With a
   panel open the garden's notes sat on the tool ring; in the star view the moon sat under the Menu and close buttons; after a pick on
   the sand the next find's prompt covered the caught thing's name; indoors the E prompt could sit on a wall picture or a friend's name.

   One rule, not one-off nudges: everything that floats over the garden (a note, the E prompt and its chooser, a full-stage view's own
   art) is put in its place by ONE placer, against ONE list of what is already on screen:
     the stage's HUD          read from one selector list (GFL_HUD): a new HUD control is added there once
     an open panel's card     (for a note over a panel)
     keep-outs                short-lived things anything can register: a held-up catch's banner, a name, a wall piece, a badge
   Each floating thing has its own spot first (over the thing, or the note's band); if that covers something, the placer tries straight
   above what it covers, beside it (the nearer side first), under it, then the caller's own spots; the first spot clear of everything
   wins, else the one that covers least.

     gardenFloatHud(box, fresh)        the HUD's rects in box px (cached; read again at most every GFL_HUD_MS, or at once when fresh)
     gardenFloatKeep(key, fn, ms)      a keep-out: fn(r) fills r {x0, y0, x1, y1} in box px when asked (false: not now); ms its life
     gardenFloatDrop(key)
     gardenFloatAvoid(box)             the HUD and the live keep-outs, as one reused list (box px): what the world's prompt keeps clear of
     gardenFloatPlace(x0, y0, w, h, avoid, bound, more)  -> { x0, y0, over, i }  pure rect maths (any units: the room uses room px)
     gardenFloatMoment(key, spec, at, scale, ms)  a held-up catch's banner as a keep-out (spec.box from gardenMomentSvg; at() its feet)
     gardenFloatNote(host)             the notes' column over an open panel: the first clear band (top band, over the card, under it, over the ring)
     gardenSkyMoonAt(svg)              "x y" for the star view's moon: the upper sky, clear of the HUD and the star field, whatever the window

   Rule 17: it knows roles on screen (HUD controls, cards, banners, names), never a place. Speed: the HUD is read with the prompt's own
   600 ms size read (no extra layout), keep-outs are a few sums each, nothing is made per frame (reused rects and one scratch list), and
   nothing runs while the garden is hidden (no timers of its own). The notes and the moon are placed when they change, not per frame.
   ============================================================ */
const GFL_HUD = '.gd-hud > .gd-hud-summary, .gd-hud > .gd-status-details:not([hidden]), .gd-menu > .gd-mbtn, .gd-menu > .gd-mlist:not([hidden]), .gd-toolbar.gd-hotbar, .gd-hotbar .gb2-tag, .gd-quick > *, .gd-viewtools, .gd-mini:not([hidden]), .gd-viewpanel:not([hidden]), .wd-talk, .gws-flake';   // (the last two: the cards that rise at the stage's foot, the folk's talk strip and the snowflake on your mitten)
const GFL_HUD_MS = 600, GFL_GAP = 6;
const _gfl = { box: null, t: 0, bx: 0, by: 0, bw: 0, bh: 0, hud: [], keeps: new Map(), avoid: [], out: { x0: 0, y0: 0, over: 0, i: 0 }, C: new Float64Array(24) };
const _gflRect = () => ({ x0: 0, y0: 0, x1: 0, y1: 0 });
function gardenFloatHud(box, fresh) {
  if (!box) return _gfl.hud;
  const now = performance.now();
  if (!fresh && _gfl.box === box && now - _gfl.t < GFL_HUD_MS) return _gfl.hud;
  // (speed) old, but there: read again after this picture is out, when the page is laid out anyway. In the middle of a frame the same read made the page lay itself out once more, 7 to 20 ms
  if (!fresh && _gfl.box === box && now - _gfl.t < 5000) { if (!_gfl.soon) _gfl.soon = setTimeout(() => { _gfl.soon = 0; if (box.isConnected) gardenFloatHud(box, true); }, 0); return _gfl.hud; }
  _gfl.box = box; _gfl.t = now;
  const H = _gfl.hud; let n = 0;
  try {
    const b = box.getBoundingClientRect(); _gfl.bx = b.left; _gfl.by = b.top; _gfl.bw = b.width; _gfl.bh = b.height;
    for (const el of box.querySelectorAll(GFL_HUD)) {
      const r = el.getBoundingClientRect(); if (!(r.width > 1 && r.height > 1)) continue;
      const q = H[n] || (H[n] = _gflRect()); n++;
      q.x0 = r.left - b.left; q.y0 = r.top - b.top; q.x1 = r.right - b.left; q.y1 = r.bottom - b.top;
    }
  } catch (e) { n = 0; }
  H.length = n;
  return H;
}
function gardenFloatKeep(key, fn, ms) { if (typeof fn === 'function') _gfl.keeps.set(key, { fn, until: performance.now() + (Number(ms) > 0 ? ms : 1e9), r: _gflRect() }); }
function gardenFloatDrop(key) { _gfl.keeps.delete(key); }
function gardenFloatAvoid(box) {
  const A = _gfl.avoid; A.length = 0;
  for (const q of gardenFloatHud(box)) A.push(q);
  if (_gfl.keeps.size) {
    const now = performance.now();
    for (const [key, K] of _gfl.keeps) {
      if (now > K.until) { _gfl.keeps.delete(key); continue; }
      let ok = false; try { ok = K.fn(K.r) !== false; } catch (e) { ok = false; }
      if (ok && K.r.x1 > K.r.x0 && K.r.y1 > K.r.y0) A.push(K.r);
    }
  }
  return A;
}
/** How much of the box (x0, y0, w, h) the rects cover (summed areas). */
function _gflCover(x0, y0, w, h, avoid) {
  let s = 0; const x1 = x0 + w, y1 = y0 + h;
  for (let i = 0; i < avoid.length; i++) { const r = avoid[i], ox = Math.min(x1, r.x1) - Math.max(x0, r.x0); if (ox <= 0) continue; const oy = Math.min(y1, r.y1) - Math.max(y0, r.y0); if (oy > 0) s += ox * oy; }
  return s;
}
/**
 * The spot for a floating box of w x h whose own spot is (x0, y0) (top left). avoid: rects {x0, y0, x1, y1}; bound: a rect it stays
 * inside, or null; more: extra spots [x, y, x, y...] tried after the placer's own. Returns the shared result {x0, y0, over, i}
 * (i: which spot won, 0 its own). No allocation: it runs every frame for the world's prompt.
 */
function gardenFloatPlace(x0, y0, w, h, avoid, bound, more) {
  const O = _gfl.out, C = _gfl.C; let n = 0;
  C[n++] = x0; C[n++] = y0;
  // what its own spot covers, as one box: step straight above it, beside it (the nearer side first) and under it
  let hx0 = Infinity, hy0 = Infinity, hx1 = -Infinity, hy1 = -Infinity;
  for (let i = 0; i < avoid.length; i++) { const r = avoid[i]; if (r.x1 > x0 && r.x0 < x0 + w && r.y1 > y0 && r.y0 < y0 + h) { if (r.x0 < hx0) hx0 = r.x0; if (r.y0 < hy0) hy0 = r.y0; if (r.x1 > hx1) hx1 = r.x1; if (r.y1 > hy1) hy1 = r.y1; } }
  if (hx0 !== Infinity) {
    C[n++] = x0; C[n++] = hy0 - GFL_GAP - h;
    const left = hx0 - GFL_GAP - w, right = hx1 + GFL_GAP, mid = x0 + w / 2;
    if (Math.abs(mid - (left + w / 2)) <= Math.abs(mid - (right + w / 2))) { C[n++] = left; C[n++] = y0; C[n++] = right; C[n++] = y0; } else { C[n++] = right; C[n++] = y0; C[n++] = left; C[n++] = y0; }
    C[n++] = x0; C[n++] = hy1 + GFL_GAP;
  }
  if (more) for (let i = 0; i + 1 < more.length && n + 1 < C.length; i += 2) { C[n++] = more[i]; C[n++] = more[i + 1]; }
  let best = Infinity;
  for (let i = 0; i < n; i += 2) {
    let cx = C[i], cy = C[i + 1];
    if (bound) { cx = Math.max(bound.x0, Math.min(bound.x1 - w, cx)); cy = Math.max(bound.y0, Math.min(bound.y1 - h, cy)); }
    const ov = _gflCover(cx, cy, w, h, avoid);
    if (ov < best) { best = ov; O.x0 = cx; O.y0 = cy; O.i = i / 2; if (ov === 0) break; }
  }
  O.over = best === Infinity ? 0 : best;
  return O;
}
/** A held-up catch (yours or a friend's) as a keep-out while it is held: its banner and the thing held over the head. spec.box is the
 *  moment's own box (figure units, feet at 0, 0: gardenMomentSvg works it out); at() gives the feet in world px; scale the figure's. */
function gardenFloatMoment(key, spec, at, scale, ms) {
  const B = spec && spec.box; if (!B || typeof at !== 'function') return;
  const k = Number(scale) || 1;
  gardenFloatKeep(key, (r) => {
    if (typeof _ghProject !== 'function' || typeof GARDEN_WORLD === 'undefined') return false;
    const f = at(); if (!f) return false;
    const W = GARDEN_WORLD, a = _ghProject((f[0] + B[0] * k) / W.cellW, (f[1] - W.sky + B[1] * k) / W.cellH), b = a && _ghProject((f[0] + B[2] * k) / W.cellW, (f[1] - W.sky + B[3] * k) / W.cellH);
    if (!a || !b) return false;
    r.x0 = a.x; r.y0 = a.y; r.x1 = b.x; r.y1 = b.y; return true;
  }, ms);
}

/* ---------- the world's E prompt and its chooser ---------- */
const _gflSizes = new WeakMap(); let _gflRo = null;
/** A floating element's size (px), told by a ResizeObserver after the page lays itself out: never a layout read of its own. */
function _gflSize(el) {
  let s = _gflSizes.get(el);
  if (!s) {
    s = { w: Math.min(420, 40 + 8 * String(el.textContent || '').length), h: 30 }; _gflSizes.set(el, s);
    if (!_gflRo && typeof ResizeObserver === 'function') _gflRo = new ResizeObserver(es => { for (const e of es) { const q = _gflSizes.get(e.target); if (q) { q.w = e.target.offsetWidth || e.contentRect.width; q.h = e.target.offsetHeight || e.contentRect.height; } } });
    if (_gflRo) _gflRo.observe(el);
  }
  return s;
}
const _gflP = { x: 0, y: 0, more: [0, 0], bound: { x0: 2, y0: 4, x1: 0, y1: 0 } };
/**
 * Where the E prompt goes (its bottom middle, box px), given its own spot over the thing (x, y) and the chooser stacked over it: clear of
 * the HUD and of anything held up for a moment (a catch's banner), inside the stage. Tried in order: its own spot, straight above what
 * it would cover, beside it, under it, under the thing's foot. geo: the prompt's 600 ms size read, which the HUD's read rides on.
 */
function gardenFloatPrompt(el, x, y, r, geo) {
  const box = typeof _gw !== 'undefined' ? _gw.box : null; if (!box || !el) return null;
  if (geo && geo.gfl !== geo.t) { geo.gfl = geo.t; gardenFloatHud(box, true); }
  const A = gardenFloatAvoid(box), S = typeof _gwSize === 'function' ? _gwSize() : null; if (!S || !S.w) return null;
  const ps = _gflSize(el);
  const w = ps.w, h = ps.h;
  const foot = r && typeof _ghProject === 'function' ? _ghProject(r.x, r.y) : null, M = _gflP.more;
  M[0] = x - w / 2; M[1] = foot ? foot.y + 8 : y + 8;
  const B = _gflP.bound; B.x1 = S.w - 2; B.y1 = S.h - 2;
  const P = gardenFloatPlace(x - w / 2, y - h, w, h, A, B, M);
  _gflP.x = P.x0 + w / 2; _gflP.y = P.y0 + h;
  return _gflP;
}

/* ---------- the notes over an open panel ---------- */
/** The notes' column over an open panel (the museum, a shop): its band is the first clear one of the top band between the HUD's left
 *  and right groups, just over the panel's card, just under it, just over the tool ring; narrowed to the band it is in. Anywhere else
 *  the column keeps its own place (its inline place is cleared). Placed when a note changes, never per frame. */
function gardenFloatNote(host) {
  if (!host) return;
  const st = host.style;
  if (!host.classList.contains('is-over') || host.classList.contains('is-room') || !host.childElementCount) {
    if (host.classList.contains('gfl-on')) { host.classList.remove('gfl-on'); st.left = st.top = st.bottom = st.transform = st.maxWidth = ''; }
    return;
  }
  const box = typeof _gw !== 'undefined' && _gw.box && _gw.box.isConnected ? _gw.box : null; if (!box) return;
  try {
    st.maxWidth = '';
    const hud = gardenFloatHud(box, true), ox = _gfl.bx, oy = _gfl.by, vw = window.innerWidth, vh = window.innerHeight;
    const own = host.getBoundingClientRect(); let w = Math.max(40, own.width), h = Math.max(20, own.height);
    // the open panel's card: the topmost one showing
    let card = null; for (const m of document.querySelectorAll('.modal')) { const r = m.getBoundingClientRect(); if (r.width > 40 && r.height > 40) card = r; }
    // what the column keeps clear of, in screen px: the HUD, and the card
    const A = []; for (const q of hud) A.push({ x0: q.x0 + ox, y0: q.y0 + oy, x1: q.x1 + ox, y1: q.y1 + oy });
    const nHud = A.length;
    if (card) A.push({ x0: card.left, y0: card.top, x1: card.right, y1: card.bottom });
    const S = { x0: Math.max(0, ox), y0: Math.max(0, oy), x1: Math.min(vw, ox + _gfl.bw), y1: Math.min(vh, oy + _gfl.bh) }, SW = S.x1 - S.x0, SH = S.y1 - S.y0;
    // the HUD's top row: the left group ends where the right group begins (the coins pill, then Menu and close); the ring's top
    let topY = S.y0 + 12, lx = S.x0 + 12, rx = S.x1 - 12, ringTop = S.y1 - 12;
    for (let i = 0; i < nHud; i++) {
      const q = A[i], midX = (q.x0 + q.x1) / 2;
      if (q.y1 < S.y0 + SH * 0.3) { topY = Math.min(topY, q.y0); if (midX < S.x0 + SW / 2) lx = Math.max(lx, q.x1 + 12); else rx = Math.min(rx, q.x0 - 12); }
      else if (q.y0 > S.y0 + SH * 0.6 && q.x1 > S.x0 + SW * 0.25 && q.x0 < S.x1 - SW * 0.25) ringTop = Math.min(ringTop, q.y0);
    }
    const bands = [   // [x0, x1, y0 (top) or null, y1 (bottom) or null]
      [lx, rx, topY, null],
      card ? [Math.max(S.x0 + 8, card.left), Math.min(S.x1 - 8, card.right), null, card.top - GFL_GAP] : null,
      card ? [Math.max(S.x0 + 8, card.left), Math.min(S.x1 - 8, card.right), card.bottom + GFL_GAP, null] : null,
      [S.x0 + 16, S.x1 - 16, null, ringTop - GFL_GAP],
    ];
    let best = null;
    for (const B of bands) {
      if (!B || B[1] - B[0] < 120) continue;
      const bw = B[1] - B[0], ww = Math.min(Math.ceil(w) + 2, bw), hh = w > bw ? h * Math.ceil(w / bw) : h;   // (its own width rounded up: a width a fraction short wrapped "Ribbon: Down below" onto two lines)
      const x0 = B[0] + (bw - ww) / 2, y0 = B[2] != null ? B[2] : B[3] - hh;
      if (y0 < S.y0 + 4 || y0 + hh > S.y1 - 4) continue;
      const ov = _gflCover(x0, y0, ww, hh, A);
      if (!best || ov < best.ov) best = { x0, y0, ww, ov };
      if (ov === 0) break;
    }
    if (!best) return;
    host.classList.add('gfl-on');
    st.left = Math.round(best.x0) + 'px'; st.top = Math.round(best.y0) + 'px'; st.bottom = 'auto'; st.transform = 'none'; st.maxWidth = Math.floor(best.ww) + 'px';
  } catch (e) { /* the column keeps its own place */ }
}

/* ---------- the star view's moon ---------- */
let _gflStars = null;
/** Where the moon goes in the star view (svg units "x y"): the upper sky, clear of the HUD that lies over it and of the star field,
 *  inside what the window shows of the sky (the sky is cut to fit the window). Worked out when the view opens and when it changes size. */
function gardenSkyMoonAt(svg) {
  try {
    if (!svg || !svg.isConnected) return '880 96';
    const r = svg.getBoundingClientRect(), key = Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + 'x' + Math.round(r.height);
    if (svg._gflMoonKey !== key || !svg._gflMoonAt) { svg._gflMoonAt = _gflMoonFind(svg); svg._gflMoonKey = key; }
    return svg._gflMoonAt;
  } catch (e) { return '880 96'; }
}
function _gflMoonFind(svg) {
  const fallback = '880 96';
  try {
    if (!svg || !svg.isConnected || typeof svg.getScreenCTM !== 'function') return fallback;
    if (!_gflStars && typeof WD_STARS !== 'undefined') { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const r of WD_STARS) for (const s of r.s) { const X = 110 + s[0] * 7.8, Y = 40 + s[1] * 7.4; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } _gflStars = { x0: x0 - 22, y0: y0 - 22, x1: x1 + 22, y1: y1 + 22 }; }
    const M = svg.getScreenCTM(); if (!M) return fallback;
    const inv = M.inverse(), pt = (x, y) => ({ x: inv.a * x + inv.c * y + inv.e, y: inv.b * x + inv.d * y + inv.f });
    const r = svg.getBoundingClientRect(), a = pt(r.left, r.top), b = pt(r.right, r.bottom);
    const vis = { x0: Math.max(0, a.x), y0: Math.max(0, a.y), x1: Math.min(1000, b.x), y1: Math.min(560, b.y) };
    const box = typeof _gw !== 'undefined' && _gw.box ? _gw.box : null, A = [];
    if (box) { const hud = gardenFloatHud(box, true); for (const q of hud) { const p = pt(q.x0 + _gfl.bx, q.y0 + _gfl.by), p2 = pt(q.x1 + _gfl.bx, q.y1 + _gfl.by); A.push({ x0: p.x, y0: p.y, x1: p2.x, y1: p2.y }); } }
    if (_gflStars) A.push(_gflStars);
    const R = 30 + 8, fx0 = _gflStars ? _gflStars.x0 : 1000, fx1 = _gflStars ? _gflStars.x1 : 1000;   // (R: the moon's disc and a little sky round it)
    let best = null;
    const tryAt = (x, y) => { if (x - R < vis.x0 + 4 || x + R > vis.x1 - 4 || y - R < vis.y0 + 4 || y + R > vis.y1) return false; const ov = _gflCover(x - R, y - R, 2 * R, 2 * R, A); if (!best || ov < best.ov) best = { x, y, ov }; return ov === 0; };
    const at = (x, y) => Math.round(x) + ' ' + Math.round(y);
    // right of the star field first (where it has always been), stepping down and in; then left of it; then high over it
    for (let y = 96; y <= 320; y += 12) for (let x = Math.min(880, vis.x1 - R - 6); x - R >= fx1; x -= 12) if (tryAt(x, y)) return at(x, y);
    for (let y = 96; y <= 320; y += 12) for (let x = Math.max(120, vis.x0 + R + 6); x + R <= fx0; x += 12) if (tryAt(x, y)) return at(x, y);
    for (let x = vis.x1 - R - 6; x >= vis.x0 + R + 6; x -= 12) if (tryAt(x, 56)) return at(x, 56);
    return best ? at(best.x, best.y) : fallback;
  } catch (e) { return fallback; } finally { _gflMoonWatch(svg); }
}
/** The view changing size moves the moon again (one observer, gone with the view). */
function _gflMoonWatch(svg) {
  if (!svg || svg._gflMoon || typeof ResizeObserver !== 'function') return;
  svg._gflMoon = 1;
  let last = '';
  const ro = new ResizeObserver(() => {
    if (!svg.isConnected) { ro.disconnect(); return; }
    const r = svg.getBoundingClientRect(), key = Math.round(r.width) + 'x' + Math.round(r.height); if (key === last) return; last = key;
    const g = svg.querySelector('.wd-sky-moon-at'); if (g) g.setAttribute('transform', 'translate(' + gardenSkyMoonAt(svg) + ')');
  });
  ro.observe(svg);
}
