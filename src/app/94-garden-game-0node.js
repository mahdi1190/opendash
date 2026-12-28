/* ============================================================
   THE GAME'S THINGS WITHOUT A PICTURE. The garden you see is the 3D one (src/vale3d). The game's rules still keep a small figure for
   each thing that lives (a friend, a pet, a bug, a float on the water): where it is, what it is called, what it is doing. Those
   figures are these nodes: they read and answer like the parts of an SVG drawing (attributes, classes, style, children, a box) and
   nothing is ever painted from them. What is written into one is only read apart when somebody asks for a part of it.
     GardenNativeArt.element(tag, attrs)   one node            .create(scene, markup, { depth })   a drawing's nodes, with a handle
     GardenNativeArt.Thing                 what stands where a painter's object stood: a place, a depth, and nothing drawn
     GardenStage(host)                     the scene the rules speak to: events, waits, moves from one value to another (tweens)
   ============================================================ */
window.GardenNativeArt = (function () {
  'use strict';
  const ID = Object.freeze({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
  const VOID = new Set(['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'stop', 'image', 'use']);
  const UNDRAWN = new Set(['defs', 'clippath', 'mask', 'lineargradient', 'radialgradient', 'pattern', 'filter', 'style', 'title', 'desc']);
  const parsed = new Map(), paths = new Map(), compiledSelectors = new Map(), compiledAtoms = new Map(); let sourceBytes = 0;
  const dash = (key) => String(key).replace(/[A-Z]/g, c => '-' + c.toLowerCase());
  function mul(a, b) { return { a: a.a * b.a + a.c * b.b, b: a.b * b.a + a.d * b.b, c: a.a * b.c + a.c * b.d, d: a.b * b.c + a.d * b.d, e: a.a * b.e + a.c * b.f + a.e, f: a.b * b.e + a.d * b.f + a.f }; }
  function inv(m) { const z = m.a * m.d - m.b * m.c; return Math.abs(z) < 1e-10 ? ID : { a: m.d / z, b: -m.b / z, c: -m.c / z, d: m.a / z, e: (m.c * m.f - m.d * m.e) / z, f: (m.b * m.e - m.a * m.f) / z }; }
  function point(m, x, y) { return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; }
  function num(v, fallback) { const n = parseFloat(v); return Number.isFinite(n) ? n : fallback == null ? 0 : fallback; }
  function nums(v) { return (String(v || '').match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi) || []).map(Number); }
  function entity(text) { return String(text || '').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, key) => key[0] === '#' ? String.fromCodePoint(Math.max(0, Math.min(0x10ffff, key[1].toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1))))) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }[key.toLowerCase()] || '')); }
  function parse(markup) {
    const source = String(markup || ''), cached = parsed.get(source); if (cached) return cached;
    const root = { tag: 'g', attrs: {}, children: [], text: '' }, stack = [root];
    const tokens = source.match(/<!--[\s\S]*?-->|<\/?[^>]+>|[^<]+/g) || [];
    for (const token of tokens) {
      if (token.startsWith('<!--') || /^<\?/.test(token) || /^<!/.test(token)) continue;
      if (token.startsWith('</')) { const closing = /^<\/\s*([\w:-]+)/.exec(token), tag = closing && closing[1].toLowerCase(); for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } continue; }
      if (token[0] !== '<') { stack[stack.length - 1].text += entity(token); continue; }
      const start = /^<\s*([\w:-]+)/.exec(token); if (!start) continue;
      const tag = start[1].toLowerCase(), attrs = {};
      const body = token.slice(start[0].length).replace(/\/?\s*>$/, '');
      for (const m of body.matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) attrs[m[1]] = entity(m[2] == null ? m[3] == null ? m[4] : m[3] : m[2]);
      const node = { tag, attrs, children: [], text: '' }; stack[stack.length - 1].children.push(node);
      if (!VOID.has(tag) && !/\/\s*>$/.test(token)) stack.push(node);
    }
    if (source.length < 1500000) { parsed.set(source, root); sourceBytes += source.length; while (parsed.size > 48 || sourceBytes > 6000000) { const first = parsed.keys().next().value; sourceBytes -= first.length; parsed.delete(first); } }
    return root;
  }
  function declarations(text) {
    const out = {}; for (const part of String(text || '').split(/;(?![^()]*\))/)) { const split = part.indexOf(':'); if (split > 0) { const name = part.slice(0, split).trim(); out[name.startsWith('--') ? name : name.toLowerCase()] = part.slice(split + 1).trim().replace(/\s*!important\s*$/, ''); } } return out;
  }
  function splitSelector(selector) { const out = []; let token = '', depth = 0, quote = ''; for (const c of String(selector || '').trim()) { if (quote) { token += c; if (c === quote) quote = ''; } else if (c === '"' || c === "'") { quote = c; token += c; } else if (c === '(' || c === '[') { depth++; token += c; } else if (c === ')' || c === ']') { depth--; token += c; } else if (!depth && (c === '>' || /\s/.test(c))) { if (token) { out.push(token); token = ''; } if (c === '>') out.push(c); } else token += c; } if (token) out.push(token); return out; }
  function selectorBranches(selector) {
    const out = []; let start = 0, depth = 0, quote = '';
    for (let i = 0; i < selector.length; i++) { const c = selector[i]; if (quote) { if (c === quote && selector[i - 1] !== '\\') quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === '(' || c === '[') depth++; else if (c === ')' || c === ']') depth--; else if (c === ',' && !depth) { out.push(selector.slice(start, i)); start = i + 1; } }
    out.push(selector.slice(start)); return out;
  }
  function compileAtom(source) {
    let compiled = compiledAtoms.get(source); if (compiled) return compiled;
    let selector = source; const functions = [];
    for (let match = /:(is|where|not)\(/.exec(selector); match; match = /:(is|where|not)\(/.exec(selector)) {
      const start = match.index + match[0].length; let end = start, depth = 1, quote = '';
      for (; end < selector.length && depth; end++) { const c = selector[end]; if (quote) { if (c === quote && selector[end - 1] !== '\\') quote = ''; } else if (c === '"' || c === "'") quote = c; else if (c === '(') depth++; else if (c === ')') depth--; }
      functions.push({ negative: match[1] === 'not', selector: compileSelector(selector.slice(start, depth ? end : end - 1)) }); selector = selector.slice(0, match.index) + selector.slice(end);
    }
    const attrs = []; selector = selector.replace(/\[([^\s~|^$*!=\]]+)\s*(?:([~|^$*]?=)\s*["']?([^\]"']*)["']?)?\]/g, (_, name, operator, value) => { attrs.push({ name, operator, value: value == null ? '' : value.trim() }); return ''; });
    compiled = { empty: !source, scope: /:scope\b/.test(selector), first: /:first-child\b/.test(selector), last: /:last-child\b/.test(selector), unsupported: /:hover|:focus|:active|:visited|:disabled|:checked|:has\(/.test(selector), functions, attrs, classes: [], ids: [], tag: '' };
    selector = selector.replace(/:[-\w]+(?:\([^()]*\))?/g, '');
    const tag = /^[a-z][\w:-]*/i.exec(selector); if (tag) compiled.tag = tag[0].toLowerCase();
    for (const match of selector.matchAll(/\.([-\w]+)/g)) compiled.classes.push(match[1]);
    for (const match of selector.matchAll(/#([-\w]+)/g)) compiled.ids.push(match[1]);
    compiledAtoms.set(source, compiled); if (compiledAtoms.size > 4096) compiledAtoms.delete(compiledAtoms.keys().next().value); return compiled;
  }
  function compileSelector(value) {
    const selector = String(value || ''); let compiled = compiledSelectors.get(selector); if (compiled) return compiled;
    compiled = []; const branches = selectorBranches(selector);
    for (const branch of branches) { const parts = splitSelector(branch), steps = []; if (branches.length === 1) compiled.partCount = parts.length; if (!parts.length) continue; steps.push({ atom: compileAtom(parts.pop()), direct: false }); while (parts.length) { let part = parts.pop(), direct = part === '>'; if (direct) part = parts.pop(); steps.push({ atom: compileAtom(part || ''), direct }); } compiled.push(steps); }
    compiledSelectors.set(selector, compiled); if (compiledSelectors.size > 4096) compiledSelectors.delete(compiledSelectors.keys().next().value); return compiled;
  }
  function nodeClasses(node) { const source = String(node.attrs.class || ''); if (node._selectorClassSource !== source) { node._selectorClassSource = source; node._selectorClasses = new Set(source.split(/\s+/).filter(Boolean)); } return node._selectorClasses; }
  function atom(node, compiled, scope) {
    if (!node || !compiled || compiled.empty || compiled.unsupported || compiled.scope && node !== scope || compiled.tag && node.localName !== compiled.tag) return false;
    if (compiled.first && (!node.parentNode || node.parentNode.children[0] !== node) || compiled.last && (!node.parentNode || node.parentNode.children[node.parentNode.children.length - 1] !== node)) return false;
    if (compiled.classes.length) { const classes = nodeClasses(node); for (const name of compiled.classes) if (!classes.has(name)) return false; }
    for (const id of compiled.ids) if (node.getAttribute('id') !== id) return false;
    for (const attr of compiled.attrs) { const value = node.getAttribute(attr.name), wanted = attr.value, op = attr.operator; if (value == null || op === '=' && value !== wanted || op === '~=' && !value.split(/\s+/).includes(wanted) || op === '^=' && !value.startsWith(wanted) || op === '$=' && !value.endsWith(wanted) || op === '*=' && !value.includes(wanted)) return false; }
    for (const fn of compiled.functions) { const accepted = matchesCompiled(node, fn.selector, scope); if (fn.negative ? accepted : !accepted) return false; }
    return true;
  }
  function matchesCompiled(node, compiled, scope) {
    scope = scope || node;
    for (const steps of compiled) { if (!atom(node, steps[0].atom, scope)) continue; let parent = node.parentNode, accepted = true; for (let i = 1; i < steps.length; i++) { const step = steps[i]; if (step.direct) { if (!atom(parent, step.atom, scope)) { accepted = false; break; } parent = parent.parentNode; } else { while (parent && !atom(parent, step.atom, scope)) parent = parent.parentNode; if (!parent) { accepted = false; break; } parent = parent.parentNode; } } if (accepted) return true; }
    return false;
  }
  function matrix(text, box, styles) {
    let out = ID, rotationHint = 0; text = String(text || ''); void styles;
    for (const call of text.matchAll(/(matrix|translate[xy]?|scale[xy]?|rotate|skew[xy]?)\s*\(([^)]*)\)/gi)) {
      const name = call[1].toLowerCase(), raw = call[2].split(/[ ,]+/).filter(Boolean), v = [];
      for (let i = 0, length = raw.length; i < length; i++) {
        const s = raw[i];
        v[i] = s.endsWith('%') ? name.startsWith('scale') ? num(s) / 100 : num(s) * ((name === 'translatey' || name === 'translate' && i === 1 ? box && box.height : box && box.width) || 0) / 100 : s.endsWith('rad') ? num(s) * 180 / Math.PI : s.endsWith('turn') ? num(s) * 360 : num(s);
      }
      let m = ID;
      if (name === 'matrix' && v.length >= 6) m = { a: v[0], b: v[1], c: v[2], d: v[3], e: v[4], f: v[5] };
      else if (name.startsWith('translate')) m = { ...ID, e: name === 'translatey' ? 0 : v[0] || 0, f: name === 'translatey' ? v[0] || 0 : v[1] || 0 };
      else if (name.startsWith('scale')) m = { ...ID, a: name === 'scaley' ? 1 : v[0] == null ? 1 : v[0], d: name === 'scalex' ? 1 : name === 'scaley' ? v[0] : v[1] == null ? v[0] : v[1] };
      else if (name === 'rotate') { const r = (v[0] || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); rotationHint += r; m = { a: c, b: s, c: -s, d: c, e: 0, f: 0 }; if (v.length > 2) m = mul({ ...ID, e: v[1], f: v[2] }, mul(m, { ...ID, e: -v[1], f: -v[2] })); }
      else if (name.startsWith('skew')) m = { ...ID, c: name !== 'skewy' ? Math.tan((v[0] || 0) * Math.PI / 180) : 0, b: name === 'skewy' ? Math.tan((v[0] || 0) * Math.PI / 180) : 0 };
      out = mul(out, m);
    }
    return { ...out, rotationHint };
  }
  function parsePath(source) {
    source = String(source || ''); if (paths.has(source)) return paths.get(source);
    const tokens = source.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/g) || [], contours = [];
    let i = 0, command = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = '', contour = null;
    const begin = (a, b) => { contour = { points: [{ x: a, y: b }], closed: false }; contours.push(contour); sx = a; sy = b; };
    const line = (a, b) => { if (!contour) begin(x, y); contour.points.push({ x: a, y: b }); x = a; y = b; };
    function cubic(x1, y1, x2, y2, x3, y3) { const flatten = (ax, ay, bx, by, cx, cy, dx, dy, depth) => { const ex = dx - ax, ey = dy - ay, length = Math.hypot(ex, ey), flat = length > 1e-8 ? Math.max(Math.abs(ex * (by - ay) - ey * (bx - ax)), Math.abs(ex * (cy - ay) - ey * (cx - ax))) / length : Math.max(Math.hypot(bx - ax, by - ay), Math.hypot(cx - ax, cy - ay)); if (flat <= .06 || depth >= 9) { line(dx, dy); return; } const abx = (ax + bx) / 2, aby = (ay + by) / 2, bcx = (bx + cx) / 2, bcy = (by + cy) / 2, cdx = (cx + dx) / 2, cdy = (cy + dy) / 2, lx = (abx + bcx) / 2, ly = (aby + bcy) / 2, rx = (bcx + cdx) / 2, ry = (bcy + cdy) / 2, mx = (lx + rx) / 2, my = (ly + ry) / 2; flatten(ax, ay, abx, aby, lx, ly, mx, my, depth + 1); flatten(mx, my, rx, ry, cdx, cdy, dx, dy, depth + 1); }; flatten(x, y, x1, y1, x2, y2, x3, y3, 0); px = x2; py = y2; }
    function arc(rx, ry, degrees, large, sweep, tx, ty) {
      rx = Math.abs(rx); ry = Math.abs(ry); if (!rx || !ry || x === tx && y === ty) { line(tx, ty); return; }
      const phi = degrees * Math.PI / 180, cp = Math.cos(phi), sp = Math.sin(phi), dx = (x - tx) / 2, dy = (y - ty) / 2, xp = cp * dx + sp * dy, yp = -sp * dx + cp * dy;
      const ratio = xp * xp / (rx * rx) + yp * yp / (ry * ry); if (ratio > 1) { const scale = Math.sqrt(ratio); rx *= scale; ry *= scale; }
      const denom = rx * rx * yp * yp + ry * ry * xp * xp, factor = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - denom) / Math.max(1e-12, denom))), cxp = factor * rx * yp / ry, cyp = -factor * ry * xp / rx, cx = cp * cxp - sp * cyp + (x + tx) / 2, cy = sp * cxp + cp * cyp + (y + ty) / 2;
      const ux = (xp - cxp) / rx, uy = (yp - cyp) / ry, vx = (-xp - cxp) / rx, vy = (-yp - cyp) / ry; let start = Math.atan2(uy, ux), delta = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      if (!sweep && delta > 0) delta -= Math.PI * 2; if (sweep && delta < 0) delta += Math.PI * 2;
      const steps = Math.max(4, Math.min(80, Math.ceil(Math.abs(delta) * Math.sqrt(Math.max(rx, ry)) * 1.4)));
      for (let k = 1; k <= steps; k++) { const a = start + delta * k / steps; line(cx + cp * rx * Math.cos(a) - sp * ry * Math.sin(a), cy + sp * rx * Math.cos(a) + cp * ry * Math.sin(a)); }
      x = tx; y = ty;
    }
    let guard = 0;
    while (i < tokens.length && guard++ < 300000) {
      if (/^[a-z]$/i.test(tokens[i])) command = tokens[i++];
      const kind = command.toUpperCase(), relative = command !== kind, count = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }[kind];
      if (count == null) break;
      if (kind === 'Z') { if (contour) contour.closed = true; x = sx; y = sy; command = ''; last = 'Z'; continue; }
      if (i + count > tokens.length || /^[a-z]$/i.test(tokens[i])) break;
      const a = tokens.slice(i, i + count).map(Number); if (!a.every(Number.isFinite)) break; i += count; const ox = relative ? x : 0, oy = relative ? y : 0;
      if (kind === 'M') { x = ox + a[0]; y = oy + a[1]; begin(x, y); command = relative ? 'l' : 'L'; }
      else if (kind === 'L') line(ox + a[0], oy + a[1]);
      else if (kind === 'H') line(ox + a[0], y);
      else if (kind === 'V') line(x, oy + a[0]);
      else if (kind === 'C') cubic(ox + a[0], oy + a[1], ox + a[2], oy + a[3], ox + a[4], oy + a[5]);
      else if (kind === 'S') cubic(last === 'C' || last === 'S' ? 2 * x - px : x, last === 'C' || last === 'S' ? 2 * y - py : y, ox + a[0], oy + a[1], ox + a[2], oy + a[3]);
      else if (kind === 'Q' || kind === 'T') { const qx = kind === 'T' ? last === 'Q' || last === 'T' ? 2 * x - px : x : ox + a[0], qy = kind === 'T' ? last === 'Q' || last === 'T' ? 2 * y - py : y : oy + a[1], tx = ox + a[kind === 'T' ? 0 : 2], ty = oy + a[kind === 'T' ? 1 : 3], ax = x, ay = y; cubic(ax + (qx - ax) * 2 / 3, ay + (qy - ay) * 2 / 3, tx + (qx - tx) * 2 / 3, ty + (qy - ty) * 2 / 3, tx, ty); px = qx; py = qy; }
      else if (kind === 'A') arc(a[0], a[1], a[2], !!a[3], !!a[4], ox + a[5], oy + a[6]);
      last = kind;
    }
    const output = contours.filter(c => c.points.length); if (source.length < 150000) { paths.set(source, output); if (paths.size > 512) paths.delete(paths.keys().next().value); } return output;
  }
  function ellipse(cx, cy, rx, ry, count) { count = count || Math.max(24, Math.min(192, Math.ceil(Math.PI * Math.sqrt(Math.max(Math.abs(rx), Math.abs(ry)) / .08)))); const points = []; for (let i = 0; i < count; i++) { const a = i / count * Math.PI * 2; points.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }); } return points; }
  function geometry(tag, attrs) {
    const x = num(attrs.x), y = num(attrs.y), w = num(attrs.width), h = num(attrs.height);
    if (tag === 'path') return parsePath(attrs.d);
    if (tag === 'circle' || tag === 'ellipse') return [{ points: ellipse(num(attrs.cx), num(attrs.cy), num(attrs.rx, num(attrs.r)), num(attrs.ry, num(attrs.r))), closed: true }];
    if (tag === 'line') return [{ points: [{ x: num(attrs.x1), y: num(attrs.y1) }, { x: num(attrs.x2), y: num(attrs.y2) }], closed: false }];
    if (tag === 'polygon' || tag === 'polyline') { const values = nums(attrs.points), points = []; for (let i = 0; i + 1 < values.length; i += 2) points.push({ x: values[i], y: values[i + 1] }); return [{ points, closed: tag === 'polygon' }]; }
    if (tag === 'rect') {
      const rx = Math.max(0, Math.min(w / 2, num(attrs.rx, num(attrs.ry)))), ry = Math.max(0, Math.min(h / 2, num(attrs.ry, rx))); if (!rx || !ry) return [{ points: [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }], closed: true }];
      const points = [], steps = Math.max(6, Math.min(32, Math.ceil(Math.sqrt(Math.max(rx, ry)) * 3))); for (const [cx, cy, start] of [[x + w - rx, y + ry, -Math.PI / 2], [x + w - rx, y + h - ry, 0], [x + rx, y + h - ry, Math.PI / 2], [x + rx, y + ry, Math.PI]]) for (let i = 0; i <= steps; i++) { const a = start + i / steps * Math.PI / 2; points.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }); } return [{ points, closed: true }];
    }
    return [];
  }
  function boxOf(points, padding) { if (!points.length) return { x: 0, y: 0, width: 0, height: 0 }; let x = Infinity, y = Infinity, r = -Infinity, b = -Infinity; for (const p of points) { x = Math.min(x, p.x); y = Math.min(y, p.y); r = Math.max(r, p.x); b = Math.max(b, p.y); } padding = padding || 0; return { x: x - padding, y: y - padding, width: r - x + 2 * padding, height: b - y + 2 * padding }; }
  /* ---------- where a painter's object stood ---------- */
  class Thing {
    constructor(scene, x, y) { this.scene = scene; this.x = x || 0; this.y = y || 0; this.depth = 0; this.alpha = 1; this.visible = this.active = true; this.scaleX = this.scaleY = 1; this.rotation = 0; this.width = this.height = 0; this.originX = this.originY = .5; this.parentContainer = null; this.list = NONE; this._node = null; this._gone = null; }
    get scale() { return this.scaleX; } set scale(k) { this.scaleX = this.scaleY = k; }
    get angle() { return this.rotation * 180 / Math.PI; } set angle(d) { this.rotation = d * Math.PI / 180; }
    get displayList() { return this.active; }
    get zoom() { return 1; }
    setPosition(x, y) { this.x = x || 0; this.y = y == null ? this.x : y; return this; }
    setX(x) { this.x = x; return this; } setY(y) { this.y = y; return this; }
    setScale(x, y) { this.scaleX = x; this.scaleY = y == null ? x : y; return this; }
    setRotation(r) { this.rotation = r || 0; return this; } setAngle(d) { this.angle = d || 0; return this; }
    setDepth(d) { this.depth = d; return this; } setAlpha(a) { this.alpha = a == null ? 1 : a; return this; } setVisible(v) { this.visible = !!v; return this; }
    setOrigin(x, y) { this.originX = x; this.originY = y == null ? x : y; return this; }
    setDisplaySize(w, h) { this.displayWidth = w; this.displayHeight = h; return this; }
    add(one) { if (this.list === NONE) this.list = []; for (const o of Array.isArray(one) ? one : [one]) if (o) { if (o.parentContainer) o.parentContainer.remove(o); o.parentContainer = this; this.list.push(o); } return this; }
    addAt(one, at) { this.add(one); if (one) { this.list.pop(); this.list.splice(at || 0, 0, one); } return this; }
    remove(one, destroy) { const i = this.list.indexOf(one); if (i >= 0) { this.list.splice(i, 1); one.parentContainer = null; } if (destroy && one) one.destroy(); return this; }
    moveTo(one, at) { const i = this.list.indexOf(one); if (i >= 0) { this.list.splice(i, 1); this.list.splice(at, 0, one); } return this; }   // (a pen's moveTo comes here too, with two numbers: nothing to move)
    getIndex(one) { return this.list.indexOf(one); }
    getWorldPoint(x, y) { return { x, y }; }
    getWorldTransformMatrix() { let m = ID; if (this._node) for (let n = this._node; n; n = n.parentNode) m = mul(n._place(), m); else for (let t = this; t; t = t.parentContainer) { const c = Math.cos(t.rotation), s = Math.sin(t.rotation); m = mul({ a: c * t.scaleX, b: s * t.scaleX, c: -s * t.scaleY, d: c * t.scaleY, e: t.x, f: t.y }, m); } return { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e, f: m.f, tx: m.e, ty: m.f }; }
    once(what, run) { if (what === 'destroy') (this._gone || (this._gone = [])).push(run); return this; }
    on(what, run) { return this.once(what, run); }
    off(what, run) { if (this._gone) this._gone = this._gone.filter(f => f !== run); return this; }
    destroy() { if (!this.active) return; this.active = false; if (this.parentContainer) this.parentContainer.remove(this); const gone = this._gone; this._gone = null; if (gone) for (const f of gone) { try { f(this); } catch (e) { console.error('[garden]', e); } } for (const o of this.list.slice()) o.destroy(); this.list = NONE; }
  }
  const NONE = Object.freeze([]);
  // what a pen, a picture or a line of words was told: it is taken, and nothing is drawn
  for (const n of ['clear', 'fillStyle', 'lineStyle', 'fillGradientStyle', 'beginPath', 'closePath', 'lineTo', 'lineBetween', 'arc', 'fillPath', 'strokePath', 'fillRect', 'strokeRect', 'fillRoundedRect', 'strokeRoundedRect', 'fillCircle', 'strokeCircle', 'fillEllipse', 'strokeEllipse', 'fillTriangle', 'strokeTriangle', 'fillPoints', 'strokePoints', 'setTint', 'clearTint', 'setBlendMode', 'setTexture', 'setFrame', 'setCrop', 'setFlipX', 'setFlipY', 'setText', 'setStyle', 'setColor', 'setBackgroundColor', 'setName', 'setMask', 'clearMask', 'setScrollFactor', 'setInteractive', 'setZoom', 'setBounds', 'centerOn', 'sort', 'refresh', 'updateText']) Thing.prototype[n] = function () { return this; };

  /* ---------- a figure's node ---------- */
  const values = (node) => node._styleValues || (node._styleValues = declarations(node.attrs.style));
  const STYLE = {
    get(node, key) {
      const v = values(node);
      if (key === 'setProperty') return (name, value) => { v[name] = String(value); if (name === 'opacity' || name === 'display' || name === 'visibility') node._seen(); };
      if (key === 'removeProperty') return (name) => { const old = v[name]; delete v[name]; node._seen(); return old || ''; };
      if (key === 'getPropertyValue') return (name) => v[name] || '';
      if (key === 'cssText') return Object.entries(v).map(([k, q]) => k + ':' + q).join(';');
      return v[dash(key)] || '';
    },
    set(node, key, value) { if (key === 'cssText') node._styleValues = declarations(value); else { const name = dash(key); if (value == null || value === '') delete values(node)[name]; else values(node)[name] = String(value); } node._seen(); return true; },
  };
  const DATA = { get(node, key) { const v = node.getAttribute('data-' + dash(key)); return v || undefined; }, set(node, key, value) { node.setAttribute('data-' + dash(key), value); return true; } };
  class ClassList {
    constructor(node) { this.node = node; }
    contains(name) { return nodeClasses(this.node).has(name); }
    add(...names) { const s = new Set(nodeClasses(this.node)); for (const n of names) s.add(n); this.node.setAttribute('class', [...s].join(' ')); }
    remove(...names) { const s = nodeClasses(this.node); if (names.some(n => s.has(n))) this.node.setAttribute('class', [...s].filter(n => !names.includes(n)).join(' ')); }
    toggle(name, force) { const has = this.contains(name), on = force == null ? !has : !!force; if (on !== has) { if (on) this.add(name); else this.remove(name); } return on; }
    [Symbol.iterator]() { return nodeClasses(this.node)[Symbol.iterator](); }
  }
  class GardenNode {
    constructor(scene, tag, attrs, ast) {
      this.scene = scene; this._native = true; this.localName = this.tagName = this.nodeName = String(tag || 'g').toLowerCase(); this.nodeType = 1; this.namespaceURI = 'http://www.w3.org/2000/svg';
      this.attrs = attrs ? { ...attrs } : {}; this.parentNode = null; this._kids = null; this._ast = ast && ast.children.length ? ast.children : null; this._html = null; this._text = ast ? ast.text : ''; this._dead = false; this._styleValues = null; this._matrix = null; this._bounds = null;
      this.target = new Thing(scene); this.target._node = this; this._inner = this.target;
    }
    /** Its parts, read out of what was written into it the first time somebody asks. */
    get children() {
      if (this._html != null) { const ast = parse(this._html); this._html = null; this._ast = ast.children; this._text = ast.text; }
      if (this._ast) { const list = this._ast; this._ast = null; this._kids = list.map(a => { const n = new GardenNode(this.scene, a.tag, a.attrs, a); n.parentNode = this; return n; }); }
      return this._kids || (this._kids = []);
    }
    get childNodes() { return this.children; } get childElementCount() { return this.children.length; }
    get firstChild() { return this.children[0] || null; } get lastChild() { const c = this.children; return c[c.length - 1] || null; }
    get firstElementChild() { return this.firstChild; } get lastElementChild() { return this.lastChild; }
    get parentElement() { return this.parentNode; }
    get ownerSVGElement() { for (let n = this.parentNode; n; n = n.parentNode) if (n.localName === 'svg') return n; return null; }
    get isConnected() { let n = this; for (;;) { if (n._dead) return false; if (n._ground) return true; if (!n.parentNode) return !!n.target.parentContainer && n.target.parentContainer.active; n = n.parentNode; } }
    _beside(by) { if (!this.parentNode) return null; const c = this.parentNode.children; return c[c.indexOf(this) + by] || null; }
    get nextSibling() { return this._beside(1); } get nextElementSibling() { return this._beside(1); } get previousSibling() { return this._beside(-1); } get previousElementSibling() { return this._beside(-1); }
    get style() { return this._styleP || (this._styleP = new Proxy(this, STYLE)); } set style(text) { this.setAttribute('style', text); }
    get dataset() { return this._dataP || (this._dataP = new Proxy(this, DATA)); }
    get classList() { return this._classP || (this._classP = new ClassList(this)); }
    get className() { const node = this; return { get baseVal() { return node.attrs.class || ''; }, set baseVal(v) { node.setAttribute('class', v); }, get animVal() { return node.attrs.class || ''; } }; } set className(v) { this.setAttribute('class', v); }
    get id() { return this.attrs.id || ''; } set id(v) { this.setAttribute('id', v); }
    get viewBox() { const v = nums(this.attrs.viewBox || '0 0 1 1'); return { baseVal: { x: v[0], y: v[1], width: v[2], height: v[3] } }; }
    getAttribute(name) { const v = this.attrs[name]; return v === undefined ? null : String(v); }
    getAttributeNames() { return Object.keys(this.attrs); }
    hasAttribute(name) { return this.attrs[name] !== undefined; }
    setAttribute(name, value) {
      value = String(value); if (this.attrs[name] === value) return; this.attrs[name] = value;
      if (name === 'transform') { this._matrix = null; if (this.parentNode) this.parentNode._stale(); }
      else if (name === 'style') { this._styleValues = null; this._seen(); }
      else if (name === 'opacity' || name === 'display' || name === 'visibility') this._seen();
      else if (name === 'd' || name === 'points' || name === 'x' || name === 'y' || name === 'width' || name === 'height') this._stale();
    }
    setAttributeNS(ns, name, value) { this.setAttribute(name, value); }
    removeAttribute(name) { if (this.attrs[name] === undefined) return; delete this.attrs[name]; if (name === 'transform') this._matrix = null; else if (name === 'style') this._styleValues = null; this._seen(); this._stale(); }
    /** Whether it would be seen, and how solidly: the game asks it of a thing before it is picked. */
    _seen() { const a = this.attrs, v = values(this), o = v.opacity != null ? v.opacity : a.opacity; this.target.alpha = o == null ? 1 : Math.max(0, Math.min(1, String(o).endsWith('%') ? num(o) / 100 : num(o, 1))); this.target.visible = a.display !== 'none' && a.visibility !== 'hidden' && v.display !== 'none' && v.visibility !== 'hidden'; }
    _stale() { for (let n = this; n && n._bounds; n = n.parentNode) n._bounds = null; }
    _place() { return this._matrix || (this._matrix = this.attrs.transform ? matrix(this.attrs.transform) : ID); }
    appendChild(child) { if (!child) return child; if (child.nodeType === 11) { for (const n of [...child.children]) this.appendChild(n); return child; } if (child.parentNode) child.parentNode.removeChild(child); else if (child.target && child.target.parentContainer) child.target.parentContainer.remove(child.target); child.parentNode = this; this.children.push(child); this._stale(); return child; }
    append(...list) { for (const c of list) this.appendChild(c); }
    insertBefore(child, before) { if (child === before) return child; this.appendChild(child); if (before && before.parentNode === this) { const c = this.children; c.pop(); c.splice(c.indexOf(before), 0, child); } return child; }
    removeChild(child) { const c = this.children, i = c.indexOf(child); if (i >= 0) { c.splice(i, 1); child.parentNode = null; this._stale(); } return child; }
    replaceChild(child, old) { this.insertBefore(child, old); this.removeChild(old); return old; }
    replaceWith(next) { const p = this.parentNode; if (p) p.replaceChild(next, this); this.destroy(); }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); this.destroy(); }
    contains(node) { for (let n = node; n; n = n.parentNode) if (n === this) return true; return false; }
    matches(selector) { return matchesCompiled(this, compileSelector(selector)); }
    closest(selector) { const c = compileSelector(selector); for (let n = this; n; n = n.parentNode) if (matchesCompiled(n, c)) return n; return null; }
    querySelectorAll(selector) { const c = compileSelector(selector), out = [], walk = n => { if (!n._any()) return; for (const k of n.children) { if (matchesCompiled(k, c, this)) out.push(k); walk(k); } }; walk(this); return out; }
    querySelector(selector) { const c = compileSelector(selector), find = n => { if (!n._any()) return null; for (const k of n.children) { if (matchesCompiled(k, c, this)) return k; const f = find(k); if (f) return f; } return null; }; return find(this); }
    _any() { return !!(this._html != null ? this._html.includes('<') : this._ast || this._kids && this._kids.length); }
    cloneNode(deep) { const n = new GardenNode(this.scene, this.localName, this.attrs); if (deep) n.innerHTML = this.innerHTML; return n; }
    get innerHTML() { return this._html != null ? this._html : this.children.map(n => n.outerHTML).join('') + this._text; }
    set innerHTML(value) { if (this._kids) for (const k of this._kids) { k.parentNode = null; k.destroy(); } this._kids = this._ast = null; this._text = ''; this._html = String(value == null ? '' : value); this._stale(); }
    get outerHTML() { return '<' + this.localName + Object.entries(this.attrs).map(([k, v]) => ' ' + k + '="' + String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"').join('') + '>' + this.innerHTML + '</' + this.localName + '>'; }
    get textContent() { return this.children.map(n => n.textContent).join('') + this._text; }
    set textContent(value) { this.innerHTML = ''; this._html = null; this._text = String(value == null ? '' : value); }
    getBBox() {
      if (this.nativeBounds) return { ...this.nativeBounds }; if (this._bounds) return { ...this._bounds };
      const pts = []; for (const c of geometry(this.localName, this.attrs)) pts.push(...c.points); if (this.localName === 'image') { const x = num(this.attrs.x), y = num(this.attrs.y); pts.push({ x, y }, { x: x + num(this.attrs.width), y: y + num(this.attrs.height) }); }
      if (this._any()) for (const k of this.children) { if (UNDRAWN.has(k.localName)) continue; const b = k.getBBox(), m = k._place(); if (b.width || b.height) pts.push(point(m, b.x, b.y), point(m, b.x + b.width, b.y), point(m, b.x, b.y + b.height), point(m, b.x + b.width, b.y + b.height)); }
      return { ...(this._bounds = boxOf(pts, 0)) };
    }
    getCTM() { return GardenNative.matrix(this.target.getWorldTransformMatrix()); }
    /** Where it stands on the page, as the 3D picture shows it. */
    getScreenCTM() { const m = this.target.getWorldTransformMatrix(), W = GARDEN_WORLD, q = GardenVale3D.on() ? GardenVale3D.project(m.e / W.cellW, (m.f - W.sky) / W.cellH) : null, b = this.scene.game.canvas.getBoundingClientRect(), k = 1.5; return GardenNative.matrix({ a: m.a * k, b: 0, c: 0, d: Math.abs(m.d) * k, e: b.left + (q ? q.x : b.width / 2), f: b.top + (q ? q.y : b.height / 2) }); }
    getBoundingClientRect() { const b = this.getBBox(), m = this.getScreenCTM(), p = point(m, b.x, b.y), q = point(m, b.x + b.width, b.y + b.height), left = Math.min(p.x, q.x), top = Math.min(p.y, q.y), right = Math.max(p.x, q.x), bottom = Math.max(p.y, q.y); return { x: left, y: top, left, top, right, bottom, width: right - left, height: bottom - top }; }
    createSVGPoint() { return { x: 0, y: 0, matrixTransform(m) { return point(m, this.x, this.y); } }; }
    createSVGMatrix() { return GardenNative.matrix(ID); }
    addEventListener(type, run) { const L = this._hear || (this._hear = new Map()); if (!L.has(type)) L.set(type, new Set()); L.get(type).add(run); }
    removeEventListener(type, run) { const s = this._hear && this._hear.get(type); if (s) s.delete(run); }
    dispatchEvent(event) { for (let n = this; n; n = n.parentNode) { const s = n._hear && n._hear.get(event.type); if (s) for (const run of s) run.call(n, event); } return true; }
    focus() { const box = _gw.box; if (box) box.focus({ preventScroll: true }); }
    animate(frames, timing) { return play(this, frames, timing); }
    getAnimations(o) { const out = [...(this._plays || [])]; if (o && o.subtree && this._any()) for (const k of this.children) out.push(...k.getAnimations(o)); return out; }
    destroy() { if (this._dead) return; if (this.parentNode) this.parentNode.removeChild(this); this._dead = true; if (this._plays) for (const p of [...this._plays]) p.cancel(); if (this._kids) for (const k of this._kids) { k.parentNode = null; k.destroy(); } this._kids = this._ast = this._html = null; this.target.destroy(); }
  }
  /* ---------- a movement of a node: its time runs and it ends, as the page's own animations do; how it looked on the way is nobody's to see ---------- */
  function play(node, frames, options) {
    const o = typeof options === 'number' ? { duration: options } : { ...(options || {}) }, long = o.duration == null || o.duration === 'auto' ? 0 : Number(o.duration), delay = Number(o.delay) || 0, times = o.iterations == null ? 1 : Number(o.iterations), end = Math.max(0, delay + (long && times ? long * times : 0) + (Number(o.endDelay) || 0)), fill = o.fill || 'none', hear = new EventTarget(), stage = node.scene;
    let state = 'running', time = 0, rate = 1, done, broke, promise; const again = () => { promise = new Promise((a, b) => { done = a; broke = b; }); promise.catch(() => {}); };
    /** The values it leaves behind (fill: forwards or both). */
    const leave = () => { if (fill !== 'forwards' && fill !== 'both' || node._dead) return; if (Array.isArray(frames)) { const last = frames[frames.length - 1]; for (const k in last) if (!/^(offset|easing|composite)$/.test(k)) node.style[k] = last[k]; } else for (const k in frames || {}) if (!/^(offset|easing|composite)$/.test(k)) { const v = frames[k]; node.style[k] = Array.isArray(v) ? v[v.length - 1] : v; } };
    const off = () => { stage.plays.delete(api); const L = node._plays; if (L) L.delete(api); };
    const tell = (type, run) => { const e = new Event(type); hear.dispatchEvent(e); if (run) run.call(api, e); };
    const finish = () => { if (state === 'finished' || state === 'idle') return; state = 'finished'; off(); leave(); done(api); queueMicrotask(() => { if (state === 'finished') tell('finish', api.onfinish); }); };
    const tick = (dt) => { if (node._dead) { api.cancel(); return; } time += dt * rate; if (rate > 0 && time >= end) { time = end; finish(); } else if (rate < 0 && time <= 0) { time = 0; finish(); } };
    const run = () => { state = 'running'; stage.plays.add(api); (node._plays || (node._plays = new Set())).add(api); };
    const api = {
      _tick: tick, onfinish: null, oncancel: null, effect: { target: node, getTiming: () => ({ ...o, duration: long, delay, iterations: times, fill }), getKeyframes: () => (Array.isArray(frames) ? frames : []), getComputedTiming: () => ({ duration: long, activeDuration: long * times, endTime: end, localTime: time, progress: time == null ? null : long ? Math.max(0, Math.min(1, (time - delay) % long / long)) : 1 }) },
      get finished() { return promise; }, get ready() { return Promise.resolve(api); }, get playState() { return state; }, get pending() { return false; },
      get currentTime() { return time; }, set currentTime(v) { time = v == null ? null : Number(v); if (state === 'finished' && time < end) { again(); run(); } }, get playbackRate() { return rate; }, set playbackRate(v) { rate = Number(v) || 0; },
      addEventListener: (...a) => hear.addEventListener(...a), removeEventListener: (...a) => hear.removeEventListener(...a),
      pause() { state = 'paused'; stage.plays.delete(api); }, play() { if (state === 'finished' || state === 'idle') again(); if (time == null || rate >= 0 && time >= end) time = 0; else if (rate < 0 && time <= 0) time = Number.isFinite(end) ? end : 0; run(); }, reverse() { rate = -rate || -1; api.play(); }, finish() { time = rate < 0 ? 0 : end; finish(); },
      cancel() { if (state === 'idle') return; const was = state; state = 'idle'; time = null; off(); if (was !== 'finished') broke(new DOMException('Animation cancelled', 'AbortError')); tell('cancel', api.oncancel); }, commitStyles() { /* nothing was drawn */ }, updatePlaybackRate(v) { api.playbackRate = v; },
    };
    again(); run(); return api;
  }
  function element(scene, tag, attrs) { return new GardenNode(scene, tag, attrs); }
  function create(scene, markup, options) {
    const node = new GardenNode(scene, 'g', null); node.innerHTML = markup; if (options && options.depth != null) node.target.depth = options.depth;
    return { root: node.target, rootNode: node, node, get bounds() { return node.getBBox(); }, update() {}, find: (name) => node.querySelectorAll(/^[.#]|\[/.test(name) ? name : '.' + name), query: (s) => node.querySelector(s), queryAll: (s) => node.querySelectorAll(s), destroy() { node.remove(); } };
  }
  return Object.freeze({ Node: GardenNode, Thing, element, create, draw: create, parse, parsePath, matrix, multiply: mul, inverse: inv, point, cache() { /* nothing is painted, so nothing is kept painted */ }, warmBody: () => false });
})();

/* ---------- the stage: what the rules speak to while the garden is open ---------- */
/** host: the element the pictures stand in and the pointer meets. */
function GardenStage(host) {
  const Thing = GardenNativeArt.Thing, hear = new Map(), waits = new Set(), moves = new Set(), plays = new Set(); let now = performance.now(), over = false;
  const S = { game: { canvas: host }, plays, get now() { return now; }, scale: { get width() { return host.clientWidth || 1; }, get height() { return host.clientHeight || 1; } } };
  const thing = (x, y) => new Thing(S, x, y);
  S.add = { container: thing, image: thing, graphics: () => thing(0, 0), rectangle: (x, y, w, h) => Object.assign(thing(x, y), { width: w, height: h }), ellipse: (x, y, w, h) => Object.assign(thing(x, y), { width: w, height: h }), text: thing, shader: () => thing(0, 0), existing: (o) => o }; S.make = { image: () => thing(0, 0), graphics: () => thing(0, 0) };
  S.cameras = { main: thing(0, 0) };
  // (whoever wants a picture made is told it is there already: nobody draws one that is never seen)
  S.textures = { exists: () => true, get: () => null, remove() {}, addCanvas() {}, addImage() {}, createCanvas: () => null }; S.sys = { settings: { key: 'garden' }, setVisible() {} };
  S.events = { on(what, run) { if (!hear.has(what)) hear.set(what, new Set()); hear.get(what).add(run); return S.events; }, once(what, run) { const one = (...a) => { S.events.off(what, one); run(...a); }; one._of = run; return S.events.on(what, one); }, off(what, run) { const L = hear.get(what); if (L) for (const f of L) if (f === run || f._of === run) L.delete(f); return S.events; }, emit(what, ...a) { const L = hear.get(what); if (L) for (const f of [...L]) { try { f(...a); } catch (e) { console.error('[garden]', e); } } } };
  S.time = { get now() { return now; }, delayedCall(ms, run, args) { return S.time.addEvent({ delay: ms, callback: run, args }); }, addEvent(o) { const w = { left: o.delay || 0, o, times: o.loop ? Infinity : (o.repeat || 0) + 1, remove() { waits.delete(w); }, destroy() { waits.delete(w); } }; waits.add(w); return w; } };
  /** Values that go from one to another in a time: what matters here is where they end, and that whoever waits for the end is told. */
  S.tweens = {
    add(o) {
      const on = Array.isArray(o.targets) ? o.targets : [o.targets], from = [], to = [], plain = /^(targets|duration|delay|ease|yoyo|repeat|repeatDelay|hold|loop|onStart|onUpdate|onComplete|onStop|onYoyo|onRepeat|callbackScope|paused|props)$/, rows = Object.assign({}, o.props); for (const k in o) if (!plain.test(k)) rows[k] = o[k];
      on.forEach((t, i) => { from[i] = {}; to[i] = {}; for (const k in rows) { let v = rows[k]; if (typeof v === 'function') v = v(t, k, t[k], i); if (v && typeof v === 'object') { if (v.from != null) t[k] = v.from; v = v.to != null ? v.to : v.value; } from[i][k] = t[k]; if (typeof v === 'string' && /^[+-]=/.test(v)) v = Number(t[k]) + Number(v.replace('=', '')); to[i][k] = Number(v); } });
      const long = ((o.duration == null ? 1000 : o.duration) + (o.hold || 0)) * (o.yoyo ? 2 : 1) * ((o.repeat || 0) < 0 || o.loop === -1 ? Infinity : (o.repeat || 0) + 1);
      const T = { targets: on, t: -(typeof o.delay === 'number' ? o.delay : 0), progress: 0, step(dt) { T.t += dt; if (T.t < 0) return; T.progress = Math.min(1, T.t / long || 0); if (o.onUpdate) o.onUpdate(T, on[0]); if (T.t >= long) { moves.delete(T); if (!o.yoyo) on.forEach((t, i) => Object.assign(t, to[i])); else on.forEach((t, i) => Object.assign(t, from[i])); if (o.onComplete) o.onComplete(T, on); } }, isPlaying: () => moves.has(T), stop() { if (moves.delete(T) && o.onStop) o.onStop(T, on); return T; }, remove() { moves.delete(T); return T; }, destroy() { moves.delete(T); }, complete() { T.t = long; T.step(0); } };
      moves.add(T); return T;
    }, killTweensOf(one) { const L = Array.isArray(one) ? one : [one]; for (const T of [...moves]) if (T.targets.some(t => L.includes(t))) moves.delete(T); },
  };
  const each = (set, run) => { for (const q of [...set]) if (set.has(q)) { try { run(q); } catch (e) { set.delete(q); console.error('[garden]', e); } } };
  /** One picture's worth of time: what waits, what moves, then the game's own step between the two calls. */
  S.tick = (time, dt, step) => { now = time; each(waits, w => { w.left -= dt; if (w.left > 0) return; if (--w.times > 0) w.left += w.o.delay || 1; else waits.delete(w); w.o.callback.apply(w.o.callbackScope || null, w.o.args || []); }); each(moves, T => T.step(dt)); each(plays, p => p._tick(dt)); S.events.emit('update', time, dt); step(); S.events.emit('postupdate', time, dt); };
  S.end = () => { if (over) return; over = true; S.events.emit('shutdown'); each(plays, p => p.cancel()); waits.clear(); moves.clear(); plays.clear(); hear.clear(); };
  return S;
}
