/* ============================================================
   THE WINTER DROP, the rules (C:/tmp/r3/plans/winter-drop.md, Step 1 "The freeze"). PURE: tables and small functions, no DOM, no state,
   so tools/winter-audit.mjs can load this file on any layout's json. The dates are GARDEN_WINTER (94-garden-0catalog.js).
     gardenFlake(seed)                 a snowflake drawn from a number: { form, name, svg } (SVG markup for viewBox -50 -50 100 100)
     gardenIceFigure(pts)              what a skated line drew: 'circle' | 'eight' | 'spiral' | 'heart' | '' (pts: [x0, y0, x1, y1, ...] cells)
     gardenIceSimplify(pts, tol)       fewer points along the same line (Douglas-Peucker), cells
     gardenIceStrokeEncode(body, pts)  a line as small numbers: [body, x0, y0, dx, dy, ...] in tenths of a cell; gardenIceStrokeDecode back
   Nothing here names a place: the ice is whatever still water the layout has (94-garden-zz-2season.js gardenStillWaters).
   ============================================================ */
const GW_SKATE = Object.freeze({
  acc: 0.35, brake: 0.12, top: 1.45, turn: 0.5,   // the ground's feel on ice in skates: acceleration, the glide's braking, top speed, how quickly you turn (shares of a walk's)
  every: 0.25,        // cells skated between two points of a line
  rest: 1.4,          // seconds standing still that end a line
  minLen: 1.2,        // cells: shorter than this, a line is not kept
  strokes: 40, points: 600, perStroke: 76,   // saved in the garden at most (the newest kept)
  tol: 0.05,          // cells: how far a kept line may stray from the one skated
  gap: 2.4,           // world px between a skate's two blades
  spinR: 0.34,        // cells: the circle a spin cuts
});
/** The figures a line can draw, in the order the Journal shows them, with what is said the first time. */
const WINTER_FIGURES = Object.freeze([
  Object.freeze({ id: 'circle', name: 'A circle', line: 'A circle. Not bad.' }),
  Object.freeze({ id: 'eight', name: 'A figure of eight', line: 'A figure of eight. Bramble would approve.' }),
  Object.freeze({ id: 'spiral', name: 'A spiral', line: 'A spiral, all the way in. The middle is the hard part.' }),
  Object.freeze({ id: 'heart', name: 'A heart', line: 'That’s either a heart or a potato. Quince says heart.' }),
]);
/* ---------- skated lines ---------- */
function _gwrWrap(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
/** What a skated line drew, or ''. pts: a flat list of cells [x0, y0, x1, y1, ...] (rows read square: a cell is as deep as it is wide on the ice). */
function gardenIceFigure(pts) {
  const n = Math.floor((pts && pts.length || 0) / 2); if (n < 10) return '';
  const X = (i) => pts[i * 2], Y = (i) => pts[i * 2 + 1];
  let total = 0, run = 0, len = 0, prev = null, sharp = 0, minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const runs = [];
  for (let i = 0; i < n; i++) { minX = Math.min(minX, X(i)); maxX = Math.max(maxX, X(i)); minY = Math.min(minY, Y(i)); maxY = Math.max(maxY, Y(i)); }
  for (let i = 1; i < n; i++) {
    const dx = X(i) - X(i - 1), dy = Y(i) - Y(i - 1), d = Math.hypot(dx, dy); if (d < 1e-4) continue;
    len += d; const h = Math.atan2(dy, dx);
    if (prev != null) {
      const t = _gwrWrap(h - prev);
      if (Math.abs(t) > 2.1) sharp++;
      // turning one way, then the other: a new loop (small wobbles of the keys keep the one it is in)
      if (Math.abs(t) > 0.12 && run && Math.sign(t) !== Math.sign(run) && Math.abs(run) > 1.6) { runs.push(run); run = 0; }
      run += t; total += t;
    }
    prev = h;
  }
  runs.push(run);
  const size = Math.max(maxX - minX, maxY - minY); if (size < 1.2 || len < 4) return '';
  const close = Math.hypot(X(0) - X(n - 1), Y(0) - Y(n - 1)), deg = (r) => Math.abs(r) * 180 / Math.PI;
  const loops = runs.filter(r => deg(r) >= 290);
  if (loops.length >= 2 && loops.some(r => r > 0) && loops.some(r => r < 0)) return 'eight';
  if (deg(total) >= 880) {   // round and round: in towards the middle (a spiral), or the same circle over and over
    let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += X(i); cy += Y(i); } cx /= n; cy /= n;
    const third = Math.max(2, Math.floor(n / 3)); let a = 0, b = 0;
    for (let i = 0; i < third; i++) a += Math.hypot(X(i) - cx, Y(i) - cy);
    for (let i = n - third; i < n; i++) b += Math.hypot(X(i) - cx, Y(i) - cy);
    if (b < a * 0.62) return 'spiral';
  }
  if (close <= Math.max(1.2, size * 0.25) && deg(total) >= 300) {
    // a heart: a closed loop with one sharp point at the bottom and a notch opposite it at the top
    if (sharp >= 1 && sharp <= 3) return 'heart';
    return 'circle';
  }
  return '';
}
/** Fewer points along the same line (Douglas-Peucker): a flat list of cells in, a new flat list out. */
function gardenIceSimplify(pts, tol) {
  const n = Math.floor(pts.length / 2); if (n <= 2) return Array.from(pts);
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]], t = tol == null ? GW_SKATE.tol : tol;
  while (stack.length) {
    const [a, b] = stack.pop(); let best = -1, bd = t;
    const ax = pts[a * 2], ay = pts[a * 2 + 1], bx = pts[b * 2], by = pts[b * 2 + 1], vx = bx - ax, vy = by - ay, L = Math.hypot(vx, vy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i * 2] - ax) * vy - (pts[i * 2 + 1] - ay) * vx) / L; if (d > bd) { bd = d; best = i; } }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  const out = []; for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i * 2], pts[i * 2 + 1]);
  return out;
}
/** A line as small numbers for the save and for friends: [body, x0, y0, dx, dy, ...], tenths of a cell. */
function gardenIceStrokeEncode(body, pts) {
  const out = [body | 0]; let px = 0, py = 0;
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const x = Math.round(pts[i] * 10), y = Math.round(pts[i + 1] * 10);
    if (i === 0) out.push(x, y); else { const dx = x - px, dy = y - py; if (!dx && !dy) continue; out.push(Math.max(-9999, Math.min(9999, dx)), Math.max(-9999, Math.min(9999, dy))); }
    px = x; py = y;
  }
  return out;
}
/** [body, x0, y0, dx, dy, ...] -> { body, pts: [x0, y0, x1, y1, ...] cells } or null. */
function gardenIceStrokeDecode(a) {
  if (!Array.isArray(a) || a.length < 5 || a.length % 2 !== 1) return null;
  const pts = []; let x = a[1], y = a[2]; pts.push(x / 10, y / 10);
  for (let i = 3; i + 1 < a.length; i += 2) { x += a[i]; y += a[i + 1]; pts.push(x / 10, y / 10); }
  return { body: a[0] | 0, pts };
}
/* ---------- snowflakes ---------- */
const WINTER_FLAKE_FORMS = Object.freeze([
  Object.freeze({ id: 'dendrite', name: 'A stellar dendrite', w: 30 }), Object.freeze({ id: 'fern', name: 'A fernlike star', w: 15 }),
  Object.freeze({ id: 'stellar', name: 'A stellar plate', w: 15 }), Object.freeze({ id: 'sector', name: 'A sectored plate', w: 14 }),
  Object.freeze({ id: 'star', name: 'A simple star', w: 10 }), Object.freeze({ id: 'plate', name: 'A hexagonal plate', w: 10 }),
  Object.freeze({ id: 'column', name: 'A capped column', w: 6 }),
]);
/** A snowflake from a number: six-fold, its arms, side branches and plates all from the seed, so the same seed is the same flake on every
 *  screen. Returns { form, name, svg }: svg is markup for viewBox -50 -50 100 100 (the flake itself, light on whatever is behind it). */
function gardenFlake(seed) {
  const r = gardenRand('flake|' + (seed >>> 0)), F = WINTER_FLAKE_FORMS, tw = F.reduce((a, f) => a + f.w, 0);
  let pick = r() * tw, form = F[0]; for (const f of F) { pick -= f.w; if (pick <= 0) { form = f; break; } }
  const n = (v) => (Math.round(v * 10) / 10).toString(), line = (x0, y0, x1, y1) => `M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}`;
  const hex = (cx, cy, rad, rot) => { let d = ''; for (let i = 0; i < 6; i++) { const a = (rot || 0) + i * Math.PI / 3, x = cx + Math.sin(a) * rad, y = cy - Math.cos(a) * rad; d += (i ? 'L' : 'M') + n(x) + ' ' + n(y); } return d + 'Z'; };
  const R = 38 + r() * 6;
  let arm = '', fill = '', w = 2.2;   // one arm, pointing up; turned six times below
  if (form.id === 'column') {
    // a column of ice seen from the side, a plate at each end: not six-fold, drawn as it is
    const hw = 8 + r() * 4, hh = 18 + r() * 8, pr = 22 + r() * 8;
    const body = `<path d="M${-hw} ${-hh}L${hw} ${-hh}L${hw} ${hh}L${-hw} ${hh}Z" fill="#eaf6ff" fill-opacity="0.35" stroke="#f4fbff" stroke-width="1.6"/><path d="M${-hw * 0.3} ${-hh}V${hh}M${hw * 0.3} ${-hh}V${hh}" stroke="#ffffff" stroke-width="0.8" opacity="0.7"/>`;
    const cap = (y) => `<path d="M${-pr} ${y - 2}L${pr} ${y - 2}L${pr * 0.86} ${y + 2}L${-pr * 0.86} ${y + 2}Z" fill="#eaf6ff" fill-opacity="0.45" stroke="#f4fbff" stroke-width="1.4"/>`;
    return { form: form.id, name: form.name, svg: `<g stroke-linecap="round" stroke-linejoin="round">${cap(-hh)}${body}${cap(hh)}</g>` };
  }
  if (form.id === 'plate' || form.id === 'sector') {
    const P = 24 + r() * 8;
    fill = `<path d="${hex(0, 0, P)}" fill="#eaf6ff" fill-opacity="0.32" stroke="#f4fbff" stroke-width="1.8"/><path d="${hex(0, 0, P * (0.55 + r() * 0.15))}" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.8"/>`;
    if (form.id === 'sector') { arm += line(0, -4, 0, -P * 0.98); const k = 2 + Math.floor(r() * 3); for (let i = 1; i <= k; i++) { const t = i / (k + 1), y = -P * t * 0.95, l = P * t * 0.5; arm += line(0, y, -l, y + l * 0.55) + line(0, y, l, y + l * 0.55); } w = 1.2; }
    else { arm += line(0, -P * 0.62, 0, -P * 0.98); w = 1; for (let i = 0; i < 2; i++) { const y = -P * (0.3 + i * 0.18); arm += `M${n(-1.4)} ${n(y)}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0`; } }
  } else {
    arm += line(0, -5, 0, -R);
    if (form.id === 'star') { w = 3; const t = 0.45 + r() * 0.2; arm += `M0 ${n(-R * t - 5)}L3.6 ${n(-R * t)}L0 ${n(-R * t + 5)}L-3.6 ${n(-R * t)}Z`; }
    else if (form.id === 'stellar') {
      const pr = 6 + r() * 3; fill += `<path d="${hex(0, -R + pr * 0.3, pr)}" fill="#eaf6ff" fill-opacity="0.4" stroke="#f4fbff" stroke-width="1.3"/>`;
      const k = 1 + Math.floor(r() * 2); for (let i = 1; i <= k; i++) { const t = 0.35 + i * 0.2, y = -R * t, l = R * (1 - t) * 0.55; arm += line(0, y, -l * 0.87, y - l * 0.5) + line(0, y, l * 0.87, y - l * 0.5); }
    } else {
      // dendrite and fern: branches at 60 degrees, shorter towards the tip, each with twigs of its own (a fern's are many and fine)
      const fern = form.id === 'fern', k = fern ? 6 + Math.floor(r() * 3) : 3 + Math.floor(r() * 3); w = fern ? 1.5 : 2;
      for (let i = 0; i < k; i++) {
        const t = 0.24 + (i + r() * 0.4) / k * 0.68, y = -R * t, l = R * (1 - t) * (fern ? 0.5 : 0.62) * (0.8 + r() * 0.4);
        arm += line(0, y, -l * 0.87, y - l * 0.5) + line(0, y, l * 0.87, y - l * 0.5);
        const tw = fern ? 2 : r() < 0.6 ? 1 : 0;
        // (a twig grows along the ice's own six ways: up, parallel to the arm, and out, parallel to the next arm)
        for (let j = 1; j <= tw; j++) { const s = j / (tw + 1), bx = l * 0.87 * s, by = y - l * 0.5 * s, tl = l * (1 - s) * 0.45; for (const sg of [-1, 1]) arm += line(sg * bx, by, sg * bx, by - tl) + line(sg * bx, by, sg * (bx + tl * 0.87), by + tl * 0.5); }
      }
    }
  }
  const ring = `<path d="${hex(0, 0, 5.4 + r() * 2.6)}" fill="#eaf6ff" fill-opacity="0.5" stroke="#f4fbff" stroke-width="1.2"/>`;
  let arms = ''; for (let i = 0; i < 6; i++) arms += `<g transform="rotate(${i * 60})"><path d="${arm}"/></g>`;
  const svg = `<g stroke-linecap="round" stroke-linejoin="round">${fill}<g fill="none" stroke="#9cc6e6" stroke-width="${n(w + 2.2)}" opacity="0.45">${arms}</g><g fill="none" stroke="#f6fcff" stroke-width="${n(w)}">${arms}</g>${ring}</g>`;
  return { form: form.id, name: form.name, svg };
}
/** The 2-second slot of a clock a flake falls in (ms), and the number a caught flake is drawn from: the same slot is the same flake. */
function gardenFlakeSlot(ms) { return Math.floor(ms / 2000); }
function gardenFlakeSeed(layout, slot) { return gardenHash('vale-flake|' + (layout || '') + '|' + slot); }
