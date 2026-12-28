/* One game, one scene clock, native display components and native input.
 * Saved rules and HTML menus are shared with the dashboard; no SVG scene is
 * mounted, measured, watched or rasterized by this runtime. */
/** Device pixels per CSS pixel the garden's canvas is drawn at (at most 2: four times the pixels is the fill-rate ceiling). */
function gardenNativePixelRatio() { return Math.max(1, Math.min(2, Number(window.devicePixelRatio) || 1)); }
/* Phaser checks a new or resized framebuffer with gl.checkFramebufferStatus, and in the browser that call waits for the
 * graphics process to finish everything queued before it: 28 to 69 ms inside a walking frame on a 2x screen (most of the
 * long tasks left while walking). A colour texture no larger than the card allows, with a depth or stencil buffer of the
 * same size, is always complete in WebGL, so such a framebuffer is made without the wait. Anything else is checked as before. */
function noFramebufferWait() {
  const R = window.Phaser && Phaser.Renderer && Phaser.Renderer.WebGL && Phaser.Renderer.WebGL.Wrappers, F = R && R.WebGLFramebufferWrapper, P = F && F.prototype;
  if (!P || typeof P.createResource !== 'function' || P._gardenNoWait) return; const make = P.createResource; let max = 0;
  P.createResource = function () {
    const gl = this.renderer && this.renderer.gl; if (!gl || typeof gl.checkFramebufferStatus !== 'function') return make.apply(this, arguments);
    if (!max) { try { max = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096; } catch (e) { max = 4096; } }
    if (!(this.width >= 1 && this.height >= 1 && this.width <= max && this.height <= max) || !(this.attachments || []).every(a => !a.texture || a.texture.webGLTexture)) return make.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(gl, 'checkFramebufferStatus'), was = gl.checkFramebufferStatus, complete = gl.FRAMEBUFFER_COMPLETE;
    gl.checkFramebufferStatus = () => complete;
    try { return make.apply(this, arguments); } finally { if (own) gl.checkFramebufferStatus = was; else delete gl.checkFramebufferStatus; }
  };
  P._gardenNoWait = true;
}
function gardenSceneElement(tag, attrs) {
  if (window.GardenNative && GardenNative.scene()) return GardenNativeArt.element(GardenNative.scene(), tag, attrs || {});
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const key in attrs || {}) node.setAttribute(key, attrs[key]);
  return node;
}
window.GardenNative = (function () {
  'use strict';
  let live = null, serial = 0, lastError = null, stylesConfigured = false;
  const events = new WeakMap(), explicit = new WeakMap();
  function active() { return !!(live && !live.dead); }
  function scene() { return active() ? live.scene || null : null; }
  function root() { return active() && live.world ? live.world.rootNode : null; }
  function world() { return active() ? live.world || null : null; }
  function wanted() { return _gdpPrefs().renderEngine !== 'standard'; }
  function inRoom() { return !!(window.GardenNativeRooms && GardenNativeRooms.current()); }
  function matrix(m) {
    const value = { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e == null ? m.tx || 0 : m.e, f: m.f == null ? m.ty || 0 : m.f };
    value.inverse = () => matrix(GardenNativeArt.inverse(value)); value.multiply = other => matrix(GardenNativeArt.multiply(value, other));
    value.translate = (x, y) => value.multiply({ a: 1, b: 0, c: 0, d: 1, e: x, f: y }); value.scale = n => value.multiply({ a: n, b: 0, c: 0, d: n, e: 0, f: 0 });
    value.scaleNonUniform = (x, y) => value.multiply({ a: x, b: 0, c: 0, d: y, e: 0, f: 0 }); value.rotate = angle => { const a = angle * Math.PI / 180; return value.multiply({ a: Math.cos(a), b: Math.sin(a), c: -Math.sin(a), d: Math.cos(a), e: 0, f: 0 }); };
    return value;
  }
  function screenMatrix(node, screen) {
    const transform = node.target.getWorldTransformMatrix(), local = matrix(transform);
    if (!screen) return local;
    if (window.GardenVale3D && GardenVale3D.on()) { const W = GARDEN_WORLD, q = GardenVale3D.project(transform.tx / W.cellW, (transform.ty - W.sky) / W.cellH), b = node.scene.game.canvas.getBoundingClientRect(), k = 1.5; return matrix({ a: transform.a * k, b: 0, c: 0, d: Math.abs(transform.d) * k, e: b.left + q.x, f: b.top + q.y }); }
    const cam = node.scene.cameras.main, o = cam.getWorldPoint(0, 0), x = cam.getWorldPoint(1, 0), y = cam.getWorldPoint(0, 1), inv = GardenNativeArt.inverse({ a: x.x - o.x, b: x.y - o.y, c: y.x - o.x, d: y.y - o.y, e: o.x, f: o.y });
    // (round 3, pets: the camera works in the canvas's own pixels, which are the screen's pixel ratio times page pixels; without this scale a
    // pet's box on a high pixel-ratio screen was twice too big and off to the side, so tapping your pet did nothing there)
    const canvas = node.scene.game.canvas, box = canvas.getBoundingClientRect(), k = canvas.width ? box.width / canvas.width : 1;
    return matrix({ a: k, b: 0, c: 0, d: k, e: box.left, f: box.top }).multiply(inv).multiply(local);
  }
  function installComponents() {
    const p = GardenNativeArt.Node.prototype; if (p._gameApi) return; p._gameApi = true;
    p.getCTM = function () { return screenMatrix(this, false); }; p.getScreenCTM = function () { return screenMatrix(this, true); };
    p.createSVGMatrix = () => matrix({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    p.createSVGPoint = () => ({ x: 0, y: 0, matrixTransform(m) { return GardenNativeArt.point(m, this.x, this.y); } });
    p.getBoundingClientRect = function () { const b = this.getBBox(), m = this.getScreenCTM(), points = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => GardenNativeArt.point(m, x, y)); const left = Math.min(...points.map(q => q.x)), top = Math.min(...points.map(q => q.y)), right = Math.max(...points.map(q => q.x)), bottom = Math.max(...points.map(q => q.y)); return { x: left, y: top, left, top, right, bottom, width: right - left, height: bottom - top }; };
    p.addEventListener = function (type, fn) { let map = events.get(this); if (!map) { map = new Map(); events.set(this, map); } if (!map.has(type)) map.set(type, new Set()); map.get(type).add(fn); };
    p.removeEventListener = function (type, fn) { const map = events.get(this); if (map && map.has(type)) map.get(type).delete(fn); };
    p.dispatchEvent = function (event) { for (let n = this; n; n = n.parentNode) { const listeners = events.get(n); if (listeners && listeners.has(event.type)) for (const fn of listeners.get(event.type)) fn.call(n, event); } return true; };
    p.animate = function (frames, timing) { return animate(this, frames, timing); };
    p.getAnimations = function (options) { const out = [...(explicit.get(this) || [])]; if (options && options.subtree) for (const child of this.children) out.push(...child.getAnimations(options)); return out; };
    p.replaceWith = function (next) { const parent = this.parentNode; if (parent) parent.replaceChild(next, this); this.destroy(); };
    p.focus = function () { if (live && live.box) live.box.focus({ preventScroll: true }); };
    Object.defineProperty(p, 'viewBox', { get() { const b = this.getAttribute('viewBox'); const values = String(b || '0 0 1 1').split(/[ ,]+/).map(Number); return { baseVal: { x: values[0], y: values[1], width: values[2], height: values[3] } }; } });
  }
  function decompose(m) { const sx = Math.hypot(m.a, m.b) || 1e-9, sy = (m.a * m.d - m.b * m.c) / sx; let angle = Math.atan2(m.b, m.a); if (Number.isFinite(m.rotationHint)) angle += Math.round((m.rotationHint - angle) / (Math.PI * 2)) * Math.PI * 2; return { x: m.e, y: m.f, sx, sy, angle, skew: Math.abs(sy) > 1e-8 ? (m.a * m.c + m.b * m.d) / (sx * sy) : 0 }; }
  function interpolate(a, b, t) { const v = {}; for (const key of ['x', 'y', 'sx', 'sy', 'angle', 'skew']) v[key] = a[key] + (b[key] - a[key]) * t; const c = Math.cos(v.angle), s = Math.sin(v.angle); return { a: c * v.sx, b: s * v.sx, c: (c * v.skew - s) * v.sy, d: (s * v.skew + c) * v.sy, e: v.x, f: v.y }; }
  // Explicit effects share each property's original inline value. Removing an
  // older effect must not overwrite a newer one or leave a stale held pose.
  const animationSlots = new WeakMap(), animationEasings = new Map();
  const animationCss = key => String(key).replace(/[A-Z]/g, c => '-' + c.toLowerCase());
  function animationEase(value) {
    const text = String(value || 'linear').trim(); if (animationEasings.has(text)) return animationEasings.get(text);
    const named = { ease: [.25, .1, .25, 1], 'ease-in': [.42, 0, 1, 1], 'ease-out': [0, 0, .58, 1], 'ease-in-out': [.42, 0, .58, 1] };
    const bezier = /^cubic-bezier\(([^)]+)\)$/.exec(text), values = named[text] || (bezier && bezier[1].split(',').map(Number));
    let ease = p => p;
    if (values && values.length === 4 && values.every(Number.isFinite)) {
      const [x1, y1, x2, y2] = values, cubic = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
      ease = p => { if (p <= 0 || p >= 1) return p; let lo = 0, hi = 1, t = p; for (let i = 0; i < 15; i++) { const x = cubic(t, x1, x2); if (Math.abs(x - p) < .000001) break; if (x < p) lo = t; else hi = t; t = (lo + hi) / 2; } return cubic(t, y1, y2); };
    } else {
      const steps = /^steps\(\s*(\d+)\s*(?:,\s*([\w-]+)\s*)?\)$/.exec(text), count = steps ? Math.max(1, Number(steps[1])) : 1, position = steps ? steps[2] || 'end' : text === 'step-start' ? 'start' : text === 'step-end' ? 'end' : '';
      if (position) ease = p => { if (p < 0 || p > 1) return p; if (position === 'jump-none') return Math.max(0, Math.min(1, Math.floor(p * count) / Math.max(1, count - 1))); if (position === 'jump-both') return (Math.floor(p * count) + 1) / (count + 1); return /^(start|jump-start)$/.test(position) ? Math.min(1, (Math.floor(p * count) + 1) / count) : Math.floor(p * count) / count; };
    }
    animationEasings.set(text, ease); return ease;
  }
  function animationOffsets(frames) {
    if (!frames.length) return frames;
    const out = frames.map(frame => ({ ...frame, offset: frame.offset == null ? null : Number(frame.offset) }));
    if (out.length === 1 && out[0].offset == null) out[0].offset = 1;
    if (out.length > 1) { if (out[0].offset == null) out[0].offset = 0; if (out[out.length - 1].offset == null) out[out.length - 1].offset = 1; }
    let last = -1, offset = -1;
    for (let i = 0; i < out.length; i++) if (out[i].offset != null) {
      const next = out[i].offset; if (!Number.isFinite(next) || next < 0 || next > 1 || next < offset) throw new TypeError('Animation offsets must increase between 0 and 1.');
      if (last >= 0) for (let j = last + 1; j < i; j++) out[j].offset = offset + (next - offset) * (j - last) / (i - last);
      last = i; offset = next;
    }
    return out;
  }
  function animationTracks(frames) {
    const tracks = new Map(), metadata = new Set(['offset', 'computedOffset', 'easing', 'composite', 'iterationComposite']), keyframes = [];
    const add = (property, value, offset, easing) => { if (value == null) return; const prop = animationCss(property), track = tracks.get(prop) || []; track.push({ offset, raw: value, easing: easing || 'linear' }); tracks.set(prop, track); };
    if (Array.isArray(frames)) {
      for (const frame of animationOffsets(frames)) { keyframes.push({ ...frame, computedOffset: frame.offset }); for (const property of Object.keys(frame)) if (!metadata.has(property)) add(property, frame[property], frame.offset, frame.easing); }
    } else for (const property of Object.keys(frames || {})) if (!metadata.has(property)) {
      const values = Array.isArray(frames[property]) ? frames[property] : [frames[property]], offsets = Array.isArray(frames.offset) ? frames.offset : [];
      const entries = animationOffsets(values.map((value, i) => ({ value, offset: offsets.length === values.length ? offsets[i] : null, easing: Array.isArray(frames.easing) ? frames.easing[i % frames.easing.length] : frames.easing })));
      for (const entry of entries) { add(property, entry.value, entry.offset, entry.easing); keyframes.push({ [property]: entry.value, offset: entry.offset, computedOffset: entry.offset, easing: entry.easing || 'linear' }); }
    }
    return { tracks, keyframes: keyframes.sort((a, b) => a.offset - b.offset) };
  }
  function animationNumber(value, unit) {
    const match = /^([-+]?(?:\d*\.?\d+)(?:e[-+]?\d+)?)\s*([a-z%]*)$/i.exec(String(value).trim());
    return match ? { n: Number(match[1]), unit: match[2] || unit || '' } : null;
  }
  function animationValue(prop, raw, box, styles) {
    const text = String(raw == null ? '' : raw).trim(), none = !text || text === 'none';
    if (prop === 'transform') return { kind: 'matrix', value: decompose(GardenNativeArt.matrix(none ? 'none' : text, box, styles)) };
    if (prop === 'rotate') { const token = animationNumber(none ? '0deg' : text.split(/\s+/).pop(), 'deg'); if (token) return { kind: 'angle', value: token.n * (token.unit === 'turn' ? 360 : token.unit === 'rad' ? 180 / Math.PI : token.unit === 'grad' ? .9 : 1) }; }
    if (prop === 'translate' || prop === 'scale' || prop === 'transform-origin') {
      let parts = (none ? prop === 'scale' ? '1 1' : '0px 0px' : text).split(/\s+/);
      if (prop === 'transform-origin') { const keywords = { left: '0%', top: '0%', center: '50%', right: '100%', bottom: '100%' }; if (/^(top|bottom)$/.test(parts[0])) parts = [parts[1] || 'center', parts[0]]; parts = parts.map(part => keywords[part] || part); }
      if (parts.length === 1) parts.push(prop === 'scale' ? parts[0] : prop === 'transform-origin' ? '50%' : '0px');
      const values = parts.slice(0, 2).map(part => animationNumber(part, prop === 'scale' ? '' : 'px'));
      if (values.every(Boolean)) return { kind: prop === 'scale' ? 'scale' : 'lengths', value: values.map(v => prop === 'scale' && v.unit === '%' ? { n: v.n / 100, unit: '' } : v) };
    }
    const scalar = animationNumber(text, ''); if (scalar) return { kind: 'number', value: prop === 'opacity' && scalar.unit === '%' ? { n: scalar.n / 100, unit: '' } : scalar };
    return { kind: 'discrete', value: text };
  }
  function animationMix(a, b, t, box, styles) {
    if (a.kind !== b.kind) return t < .5 ? a.raw : b.raw;
    if (a.kind === 'matrix') { const m = interpolate(a.value, b.value, t); return 'matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].join(',') + ')'; }
    if (a.kind === 'angle') return a.value + (b.value - a.value) * t + 'deg';
    const pixels = (v, axis) => v.n * (v.unit === '%' ? (axis ? box.height : box.width) / 100 : v.unit === 'em' ? parseFloat(styles['font-size']) || 16 : v.unit === 'rem' ? 16 : v.unit === 'vw' ? innerWidth / 100 : v.unit === 'vh' ? innerHeight / 100 : 1);
    const number = (x, y, axis) => x.unit === y.unit ? x.n + (y.n - x.n) * t + x.unit : pixels(x, axis) + (pixels(y, axis) - pixels(x, axis)) * t + 'px';
    if (a.kind === 'lengths' || a.kind === 'scale') return a.value.map((v, i) => number(v, b.value[i], i)).join(' ');
    if (a.kind === 'number') return number(a.value, b.value, 0);
    return t < .5 ? a.value : b.value;
  }
  function animate(node, frames, options) {
    if (node._uncache) node._uncache(true);
    const timing = typeof options === 'number' ? { duration: options } : { ...(options || {}) }, source = animationTracks(frames), box = node.getBBox(), styles = { ...(node._styles || {}) };
    const duration = timing.duration == null || timing.duration === 'auto' ? 0 : Number(timing.duration), delay = Number(timing.delay) || 0, endDelay = Number(timing.endDelay) || 0, iterations = timing.iterations == null ? 1 : Number(timing.iterations), iterationStart = Number(timing.iterationStart) || 0;
    if (Number.isNaN(duration) || duration < 0 || Number.isNaN(iterations) || iterations < 0 || iterationStart < 0 || !Number.isFinite(iterationStart) || !Number.isFinite(delay) || !Number.isFinite(endDelay)) throw new TypeError('Invalid animation timing.');
    const activeDuration = duration === 0 || iterations === 0 ? 0 : duration * iterations, endTime = Math.max(0, delay + activeDuration + endDelay), direction = timing.direction || 'normal', fill = timing.fill || 'none', effectEase = animationEase(timing.easing);
    const tracks = new Map(), underlying = new Map(), owned = new Map(), target = new EventTarget();
    for (const [prop, values] of source.tracks) { const track = values.map(value => ({ ...value, value: { ...animationValue(prop, value.raw, box, styles), raw: value.raw }, ease: animationEase(value.easing) })); if (track[0].offset > 0) track.unshift({ offset: 0, underlying: true, ease: animationEase('linear') }); if (track[track.length - 1].offset < 1) track.push({ offset: 1, underlying: true, ease: animationEase('linear') }); tracks.set(prop, track); }
    let state = 'running', time = 0, rate = 1, listening = false, shutdownBound = false, finishedPromise, finishedResolve, finishedReject, settled = false, generation = 0;
    const makeFinished = () => { generation++; settled = false; finishedPromise = new Promise((resolve, reject) => { finishedResolve = resolve; finishedReject = reject; }); finishedPromise.catch(() => {}); };
    const publish = slot => {
      if (node._dead) return; const layer = [...slot.layers].reverse().find(entry => entry.contributes), value = layer ? layer.value : slot.inline;
      if (layer || slot.hadInline) { if (node.style.getPropertyValue(slot.prop) !== String(value)) node.style.setProperty(slot.prop, value); }
      else if (Object.prototype.hasOwnProperty.call(node._styleValues || {}, slot.prop)) node.style.removeProperty(slot.prop);
    };
    const release = () => { const list = explicit.get(node); if (list) { list.delete(api); node._nativeAnimating = [...list].some(animation => animation._nativeContributing); } };
    const unclaim = () => { const slots = animationSlots.get(node); for (const [prop, layer] of owned) { const slot = slots && slots.get(prop); if (!slot) continue; slot.layers = slot.layers.filter(entry => entry !== layer); publish(slot); if (!slot.layers.length) slots.delete(prop); } owned.clear(); if (slots && !slots.size) animationSlots.delete(node); if (shutdownBound) { node.scene.events.off('shutdown', shutdown); shutdownBound = false; } release(); };
    const claim = () => {
      let list = explicit.get(node); if (!list) { list = new Set(); explicit.set(node, list); } list.add(api); node._nativeAnimating = true;
      let slots = animationSlots.get(node); if (!slots) { slots = new Map(); animationSlots.set(node, slots); }
      for (const prop of tracks.keys()) if (!owned.has(prop)) {
        const inline = node.style.getPropertyValue(prop), computed = prop === 'opacity' && Number.isFinite(node.target.alpha) ? node.target.alpha : node._styles[prop] == null ? prop === 'transform' ? node.getAttribute('transform') || 'none' : prop === 'scale' ? '1 1' : prop === 'rotate' ? '0deg' : prop === 'opacity' ? 1 : 'none' : node._styles[prop];
        underlying.set(prop, { ...animationValue(prop, computed, box, styles), raw: computed });
        let slot = slots.get(prop); if (!slot) { slot = { prop, hadInline: Object.prototype.hasOwnProperty.call(node._styleValues || {}, prop), inline, layers: [] }; slots.set(prop, slot); }
        const layer = { value: inline, contributes: false }; slot.layers.push(layer); owned.set(prop, layer);
      }
      if (!shutdownBound) { node.scene.events.once('shutdown', shutdown); shutdownBound = true; }
    };
    const progressAt = value => {
      const before = value < Math.min(delay, endTime), after = value >= Math.min(delay + activeDuration, endTime), contributes = !before && !after || before && /^(both|backwards)$/.test(fill) || after && /^(both|forwards)$/.test(fill);
      const elapsed = before ? 0 : Math.max(0, Math.min(activeDuration, value - delay));
      let overall = duration === 0 ? iterationStart + (before ? 0 : iterations) : elapsed / duration + iterationStart;
      if (!Number.isFinite(overall)) overall = iterationStart;
      let iteration = Math.floor(overall), progress = overall - iteration;
      if (!before && elapsed === activeDuration && iterations > 0 && progress === 0) { iteration = Math.max(0, iteration - 1); progress = 1; }
      const reverse = direction === 'reverse' || direction === 'alternate-reverse', alternate = direction === 'alternate' || direction === 'alternate-reverse';
      if (reverse !== !!(alternate && iteration % 2)) progress = 1 - progress;
      return { contributes, progress: effectEase(progress), iteration, elapsed };
    };
    const render = () => {
      if (node._dead || time == null) return false; const phase = progressAt(time), slots = animationSlots.get(node);
      for (const [prop, track] of tracks) { const layer = owned.get(prop); if (!layer) continue; layer.contributes = phase.contributes;
        if (phase.contributes) { let index = 0; while (index < track.length - 2 && phase.progress >= track[index + 1].offset) index++; const a = track[index], b = track[Math.min(track.length - 1, index + 1)], span = b.offset - a.offset, p = span ? (phase.progress - a.offset) / span : 1; layer.value = animationMix(a.underlying ? underlying.get(prop) : a.value, b.underlying ? underlying.get(prop) : b.value, a.ease(p), box, styles); }
        const slot = slots && slots.get(prop); if (slot) publish(slot);
      }
      api._nativeContributing = phase.contributes && tracks.size > 0; node._nativeAnimating = [...(explicit.get(node) || [])].some(animation => animation._nativeContributing);
      return phase.contributes;
    };
    const detach = () => { if (listening) { node.scene.events.off('update', tick); listening = false; } };
    const attach = () => { if (!listening && rate !== 0 && state === 'running') { node.scene.events.on('update', tick); listening = true; } };
    const complete = () => { if (state === 'finished' || state === 'idle') return; state = 'finished'; detach(); const contributes = render(); if (!contributes) unclaim(); if (!settled) { settled = true; finishedResolve(api); const token = generation; queueMicrotask(() => { if (state !== 'finished' || token !== generation) return; const event = new Event('finish'); target.dispatchEvent(event); if (api.onfinish) api.onfinish(event); }); } };
    function tick(now, delta) { if (node._dead) { api.cancel(); return; } if (state !== 'running' || rate === 0) return; time = (time == null ? 0 : time) + Math.max(0, Number(delta) || 0) * rate; if (rate > 0 && time >= endTime) { time = endTime; complete(); } else if (rate < 0 && time <= 0) { time = 0; complete(); } else render(); }
    function shutdown() { api.cancel(); }
    const api = {
      onfinish: null, oncancel: null,
      effect: { target: node, getTiming: () => ({ ...timing, duration, delay, endDelay, iterations, iterationStart, direction, fill }), getKeyframes: () => source.keyframes.map(frame => ({ ...frame })), getComputedTiming: () => ({ duration, delay, endDelay, iterations, iterationStart, activeDuration, endTime, localTime: time, progress: time == null ? null : progressAt(time).progress, currentIteration: time == null ? null : progressAt(time).iteration }) },
      get finished() { return finishedPromise; }, get ready() { return Promise.resolve(api); }, get playState() { return state; }, get pending() { return false; },
      get currentTime() { return time; }, set currentTime(value) { if (value == null) { time = null; state = 'idle'; detach(); unclaim(); return; } const next = Number(value); if (!Number.isFinite(next)) throw new TypeError('Animation currentTime must be finite.'); time = next; claim(); if (state === 'idle') { state = 'paused'; if (settled) makeFinished(); } else if (state === 'finished' && (rate < 0 ? time > 0 : time < endTime)) { state = 'running'; makeFinished(); attach(); } render(); },
      get playbackRate() { return rate; }, set playbackRate(value) { const next = Number(value); if (!Number.isFinite(next)) throw new TypeError('Animation playbackRate must be finite.'); rate = next; if (state === 'finished' && time != null && (rate < 0 ? time > 0 : rate > 0 && time < endTime)) { state = 'running'; makeFinished(); claim(); } detach(); attach(); },
      addEventListener: (...args) => target.addEventListener(...args), removeEventListener: (...args) => target.removeEventListener(...args),
      pause() { if (state === 'idle') { time = rate < 0 && Number.isFinite(endTime) ? endTime : 0; claim(); } if (settled) makeFinished(); state = 'paused'; detach(); render(); },
      play() { if (rate < 0 && !Number.isFinite(endTime) && (time == null || time <= 0)) throw new DOMException('Cannot reverse an animation with an infinite end time.', 'InvalidStateError'); if (time == null || rate >= 0 && (time < 0 || time >= endTime) || rate < 0 && (time <= 0 || time > endTime)) time = rate < 0 ? endTime : 0; if (settled) makeFinished(); state = 'running'; claim(); attach(); render(); },
      reverse() { api.playbackRate = rate === 0 ? -1 : -rate; api.play(); },
      finish() { if (rate === 0 || rate > 0 && !Number.isFinite(endTime)) throw new DOMException('This animation cannot finish at its current playback rate.', 'InvalidStateError'); if (state === 'idle') { if (settled) makeFinished(); state = 'running'; claim(); } time = rate < 0 ? 0 : endTime; complete(); },
      cancel() { if (state === 'idle') return; state = 'idle'; time = null; detach(); unclaim(); if (shutdownBound) { node.scene.events.off('shutdown', shutdown); shutdownBound = false; } if (!settled) { settled = true; finishedReject(new DOMException('Animation cancelled', 'AbortError')); } const event = new Event('cancel'); target.dispatchEvent(event); if (api.oncancel) api.oncancel(event); },
      commitStyles() { const slots = animationSlots.get(node); for (const prop of tracks.keys()) { const slot = slots && slots.get(prop); if (slot) { slot.hadInline = true; slot.inline = node.style.getPropertyValue(prop); } } },
      updatePlaybackRate(value) { api.playbackRate = value; },
    };
    makeFinished(); claim(); render(); attach(); return api;
  }
  function normalizeEvent(pointer) {
    const original = pointer.event || pointer, fingers = original.changedTouches, touch = fingers && ([...fingers].find(t => t.identifier === pointer.identifier) || fingers[0]), box = live.box.getBoundingClientRect();
    return { clientX: touch ? touch.clientX : original.clientX == null ? pointer.x + box.left : original.clientX, clientY: touch ? touch.clientY : original.clientY == null ? pointer.y + box.top : original.clientY, button: original.button || 0, buttons: original.buttons, pointerId: pointer.id == null ? original.pointerId : pointer.id, pointerType: touch ? 'touch' : 'mouse', target: live.game.canvas, shiftKey: original.shiftKey, ctrlKey: original.ctrlKey, metaKey: original.metaKey, altKey: original.altKey, preventDefault() { if (original.cancelable) original.preventDefault(); }, stopPropagation() { if (original.stopPropagation) original.stopPropagation(); }, stopImmediatePropagation() { if (original.stopImmediatePropagation) original.stopImmediatePropagation(); } };
  }
  function clearHover(s) {
    s.hoverArmed = false;
    _gdp.hoverSprite = null; _gdp.hoverUid = ''; _gw.hoverBug = '';
    _gdpHighlight(null); gardenHoverCardHide();
    if (typeof _gwtHide === 'function') _gwtHide();
    const status = s.box.querySelector('.gd-status'); if (status) status.hidden = true;
    s.box.dataset.hover = '';
    // A gesture or placement owns its ghost and cursor. Retire only hover
    // feedback; never cancel the gesture, change tools or close its bubble.
    const owned = _gdp.press || _gdp.sweep || _gdp.carry || _gdp.moving || _gw.hold || _gw.netting || _gw.fishing && _gw.fishing.state !== 'idle' || _gdp.tool === 'seed' || _gdp.tool === 'decorate' || typeof gardenDesignOn === 'function' && gardenDesignOn();
    if (!owned) gameCursor(s.box, '');
  }
  function hoverProjection(s, remember) {
    if (!remember && !s.hoverArmed) return;
    const cam = s.scene.cameras.main, zx = cam.zoomX || cam.zoom || 1, zy = cam.zoomY || cam.zoom || 1;
    const left = cam.scrollX + cam.width / 2 - cam.width / zx / 2, top = cam.scrollY + cam.height / 2 - cam.height / zy / 2, right = left + cam.width / zx, bottom = top + cam.height / zy;
    if (!(zx > 0 && zy > 0) || !Number.isFinite(left) || !Number.isFinite(top) || !Number.isFinite(right) || !Number.isFinite(bottom)) { clearHover(s); return; }
    if (remember) {
      s.hoverArmed = true; s.hoverCamera = cam; s.hoverLeft = left; s.hoverTop = top; s.hoverRight = right; s.hoverBottom = bottom; s.hoverWidth = cam.width; s.hoverHeight = cam.height; s.hoverX = cam.x; s.hoverY = cam.y; s.hoverRotation = cam.rotation;
      return;
    }
    // Accumulate drift from the last physical hover, rather than resetting
    // its baseline every frame. Ignore subpixel easing noise in a resting view.
    if (cam !== s.hoverCamera || cam.width !== s.hoverWidth || cam.height !== s.hoverHeight || cam.x !== s.hoverX || cam.y !== s.hoverY || cam.rotation !== s.hoverRotation || Math.abs(left - s.hoverLeft) * zx > .125 || Math.abs(right - s.hoverRight) * zx > .125 || Math.abs(top - s.hoverTop) * zy > .125 || Math.abs(bottom - s.hoverBottom) * zy > .125) clearHover(s);
  }
  function bindInput(s) {
    const touches = new Map(); let pinch = null, wheel = 0, wheelAt = 0;
    const designing = () => typeof gardenDesignOn === 'function' && gardenDesignOn();
    s.scene.input.on('pointerdown', pointer => {
      if (!active()) return; if (designing()) { touches.clear(); pinch = null; return; } const ev = normalizeEvent(pointer); s.box.focus({ preventScroll: true });
      if (typeof gardenUiSwallow === 'function' && gardenUiSwallow(ev.clientX, ev.clientY)) { _gdp.press = null; return; }   // (a card that just went from here: the press was for its button)
      if (inRoom()) { GardenNativeRooms.pointer(ev); return; } if (_gdpPopOpen()) return;
      if (ev.button === 0 && typeof gardenFarmPress === 'function' && !touches.size && !_gdp.moving && !_gwFishBusy() && gardenFarmPress(ev, _gdpCellOf(ev), _gdpNativeItemOfHit(pick(ev.clientX, ev.clientY)))) { _gdp.press = null; return; }   // (field work with the hoe, the seeds, the can or the shears: 94-garden-grow-f2hands.js)
      touches.set(pointer.id, { x: ev.clientX, y: ev.clientY });
      if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); gardenCamTwo(a, b); if (_gw.hold) _gw.hold.steer = true; gardenHoldEnd(); _gdpDragCancel(_gdp.press); _gdp.press = null; return; }
      if (ev.button !== 0) return;
      const cell = _gdpCellOf(ev), nativeHit = pick(ev.clientX, ev.clientY), it = _gdpNativeItemOfHit(nativeHit), mode = _gdpMode(), tool = _gdpTool(), model = gardenHere();
      const petHit = typeof _ptwFreeHand === 'function' && _ptwFreeHand() ? nativeHit : null;
      if (petHit && petHit.kind === 'pet' && typeof _ptwClick === 'function') { _ptwClick({ ...ev, type: 'pointerdown', target: petHit.node }); _gdp.press = null; return; }
      _gdp.press = { x0: ev.clientX, y0: ev.clientY, it, cell, moved: false, id: pointer.id };
      if (_gh.bubble) gardenBubbleClose(); gardenSpotMark(null);
      if (mode === 'tend' && !_gdp.moving && (tool === 'water' || tool === 'seed')) _gdp.sweep = { done: new Set(), n: 0, undo0: _gd.undo.length, tool, last: '' };
      else if (mode === 'tend' && !_gdp.moving && tool === 'hand' && !_gwFishBusy()) {
        const plant = it && it.kind === 'plant' ? gardenPlantById(model, it.uid) : cell ? _gdpPlantAtCell(model, cell) : null;
        if (plant && plant.thirsty && !plant.ripe && plant.def.thirst && !model.rain.now) _gdp.sweep = { done: new Set(), n: 0, undo0: _gd.undo.length, tool: 'water', last: '' };
      }
      if (!_gdp.sweep && !_gdp.moving && mode !== 'decorate' && tool !== 'seed' && !(typeof gardenB2Holding === 'function' && gardenB2Holding())) { const action = gardenWorldPick(it, cell, ev, model); if (action.kind === 'ground' && gardenHoldStart(ev)) _gdp.press.hold = true; }
    });
    s.scene.input.on('pointermove', pointer => { if (!active() || designing()) return; if (gardenCamBusy() && !_gdp.press) return; const ev = normalizeEvent(pointer); if (inRoom()) { GardenNativeRooms.pointerMove(ev); return; } if (typeof gardenFarmDrag === 'function' && gardenFarmDrag(ev)) return; if (touches.has(pointer.id)) touches.set(pointer.id, { x: ev.clientX, y: ev.clientY }); if (pinch && touches.size > 1) { const [a, b] = [...touches.values()], distance = Math.hypot(a.x - b.x, a.y - b.y); if (gardenCamTwoMove(a, b, z => s.world.zoom(z))) return; if (distance > pinch * 1.12) { s.world.zoom(-1); pinch = distance; } else if (distance < pinch / 1.12) { s.world.zoom(1); pinch = distance; } return; } const pr = _gdp.press; if (pr && (Math.abs(ev.clientX - pr.x0) > 9 || Math.abs(ev.clientY - pr.y0) > 9)) pr.moved = true; if (pr && pr.hold) gardenHoldMove(ev); else if (pr && pr.moved) _gdpDragMove(ev); else { _gdpHover(ev); hoverProjection(s, true); } });
    const release = pointer => { if (typeof gardenFarmRelease === 'function' && gardenFarmRelease()) return; if (!active()) return; const ev = normalizeEvent(pointer); touches.delete(pointer.id); if (designing()) { touches.clear(); pinch = null; return; } if (touches.size < 2 && pinch) { pinch = null; gardenCamTwoEnd(); _gdp.press = null; return; } if (inRoom()) { GardenNativeRooms.up(); return; } const pr = _gdp.press; _gdp.press = null; if (!pr) return; if (pr.hold) { gardenHoldEnd(); return; } if (_gdp.sweep) { if (pr.moved) { _gdpSweepEnd(); return; } _gdp.sweep = null; } if (pr.moved && pr.drag) _gdpDragDrop(ev, pr); else if (!pr.moved) _gdpClick(pr.it, pr.cell, ev); };
    s.scene.input.on('pointerup', release); s.scene.input.on('pointerupoutside', release);
    s.contextmenu = ev => {
      if (active() && !designing() && !inRoom() && gardenCamMenu(ev, () => s.contextmenu(ev))) return;   // (a right click that was, or may become, a look round)
      if (!active() || designing() || inRoom() || _gdpPopOpen() || _gwFishBusy()) return;
      ev.preventDefault(); const model = gardenHere(), cell = _gdpCellOf(ev), item = _gdpPickItem(ev, cell);
      if (typeof gardenB2HandsEsc === 'function' && gardenB2HandsEsc()) return;   // (build2) a right click while you hold something: nothing changes, your hands are empty
      if (_gdpMode() === 'decorate' || _gdp.moving || _gdpTool() === 'seed') { _gdpEsc(); return; }
      const plant = item && item.kind === 'plant' ? gardenPlantById(model, item.uid) : cell ? _gdpPlantAtCell(model, cell) : null;
      if (plant) { _gdp.sel = plant.uid; _gdpPaintSel(model); gardenPlantBubble(plant, model); return; }
      const decor = item && item.kind === 'decor' ? gardenDecorById(model, item.uid) : null;
      if (decor) { _gdp.sel = decor.uid; _gdpPaintSel(model); gardenDecorBubble(decor, model); }
    };
    s.game.canvas.addEventListener('contextmenu', s.contextmenu); s.camHands = new AbortController(); gardenCamBind(s.game.canvas, s.camHands.signal);
    s.blur = () => { _gw.keys.clear(); if (inRoom()) { _grm.keys.clear(); _ee.keys.clear(); GardenNativeRooms.up(); } gardenHoldEnd(); _gdpDragCancel(_gdp.press); _gdp.press = null; touches.clear(); pinch = null; _gwFishRelease(); if (_gdp.sweep) _gdpSweepEnd(); clearHover(s); };
    window.addEventListener('blur', s.blur); s.game.canvas.addEventListener('pointercancel', s.blur);
    s.hoverLeave = () => clearHover(s); s.game.canvas.addEventListener('pointerleave', s.hoverLeave);
    s.scene.input.on('wheel', (pointer, selected, dx, dy, dz, ev) => { if (!active() || designing() || inRoom() || _gdpPopOpen()) return; if (ev && ev.cancelable) ev.preventDefault(); if (gardenCamWheel(dx, dy, ev, z => { s.world.zoom(z); if (typeof _gwUpdateCamUi === 'function') _gwUpdateCamUi(); })) return; wheel += dy; const now = performance.now(); if (Math.abs(wheel) >= 24 && now - wheelAt > 65) { s.world.zoom(wheel > 0 ? 1 : -1); wheel = 0; wheelAt = now; } void selected; void dx; void dz; });
    const key = (ev, down) => {
      if (!active() || ev.isComposing) return;
      if (GardenNativeRooms.filterKey && GardenNativeRooms.filterKey(ev)) return;
      // Releasing a movement key still matters after focus moves into a field.
      if (!down) {
        const dir = _GW_KEYMAP[ev.key]; if (dir) _gw.keys.delete(dir); if (ev.key === 'Shift') _gw.keys.delete('shift'); if (ev.key === 'z' || ev.key === 'Z') _gw.keys.delete('creep');
        if (inRoom()) { const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key; _grm.keys.delete(k); _ee.keys.delete(k); if (k === 'Shift') { _grm.keys.delete('shift'); _ee.keys.delete('shift'); } GardenNativeRooms.key(ev); }
        else if (ev.target && ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable="true"]')) { const dir = _GW_KEYMAP[ev.key]; if (dir) _gw.keys.delete(dir); if (ev.key === 'Shift') _gw.keys.delete('shift'); if (ev.key === ' ' || /^e$/i.test(ev.key)) _gwFishRelease(); }
        else gardenWorldKey(ev, false);
        return;
      }
      if (typeof gardenDesignOn === 'function' && gardenDesignOn()) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      // (someone is talking to you: E and Enter move their card on, before E can mean "Talk to" again)
      if (typeof wdTalkKey === 'function' && (wdTalkKey(ev) || wdTalkOff(ev))) { ev.preventDefault(); return; }
      const target = ev.target;
      if (target && target.closest) {
        if (target.closest('input,textarea,select,[contenteditable="true"]') && ev.key !== 'Escape') return;
        // (a line out or a fish on: Space strikes and reels even with a tool button still focused from the click that picked the rod)
        if (target.closest('button,a,[role="button"]') && (ev.key === ' ' || ev.key === 'Enter') && !(ev.key === ' ' && (_gw.fishing || _gw.reel) && !target.closest('[role="dialog"],.modal,.wd-talk'))) return;
        const dialog = target.closest('[role="dialog"],[role="menu"]');
        if (dialog && !dialog.classList.contains('grm-native-room')) return;
      }
      if (inRoom()) { GardenNativeRooms.key(ev); return; }
      if (!_gdpPopOpen()) _gdpKey(ev);
    };
    const handledKeys = new WeakSet();
    s.captureKey = ev => {
      if (!active()) return; const down = ev.type === 'keydown';
      if (down && typeof gardenLensOn === 'function' && gardenLensOn()) { handledKeys.add(ev); return; }   // (photo mode has the keys: 94-garden-zz-7lens.js)
      if (down && (ev.ctrlKey || ev.metaKey || ev.altKey)) return;
      handledKeys.add(ev);
      // The on-demand HUD handles its own menu arrows and panel Escape before
      // movement consumes them. The engine must not re-handle that same event.
      if (down && typeof gardenHudOwnsKey === 'function' && gardenHudOwnsKey(ev)) return;
      const prevented = ev.defaultPrevented; key(ev, down);
      if (down && !prevented && ev.defaultPrevented) ev.stopImmediatePropagation();
    };
    window.addEventListener('keydown', s.captureKey, true); window.addEventListener('keyup', s.captureKey, true);
    s.scene.input.keyboard.on('keydown', ev => { if (!handledKeys.has(ev)) key(ev, true); }); s.scene.input.keyboard.on('keyup', ev => { if (!handledKeys.has(ev)) key(ev, false); });
  }
  /* Phaser's loop has no catch: one error escaping a frame stopped the garden for good (nothing moved or drew until it was
     opened again). A frame that throws is logged, once for each different error, and the next frame runs as usual. */
  const stepErrors = new Set();
  function step(s, time, delta) {
    try { stepOnce(s, time, delta); }
    catch (error) {
      const said = String(error && error.stack || error); lastError = String(error && error.message || error);
      if (!stepErrors.has(said)) { if (stepErrors.size > 40) stepErrors.clear(); stepErrors.add(said); console.error('[native garden] a frame went wrong (the next one carries on):', error); }
      s.frames++; s.time = time;
    }
  }
  function stepOnce(s, time, delta) {
    if (s.dead || !s.world || document.hidden) return;
    if (!s.box.isConnected || !wanted()) { destroy(); return; }
    if (!s.ready) return;
    // Fixed sub-steps with capped catch-up (see world.update): one step at
    // normal frame rates, up to five 55 ms steps for a slow frame.
    const frameDt = Math.min(.25, Math.max(.001, delta / 1000 || .016)), steps = Math.max(1, Math.ceil(frameDt / .055 - 1e-9)), dt = frameDt / steps;
    if (!s.capturing) {
      // The Classic slow heartbeat finds DOM SVG stages, which native mode
      // does not mount. Keep its canonical weather/time check on this clock,
      // including idle scenes; an unchanged light key does not repaint.
      if (s.lightCheckAt == null || time - s.lightCheckAt >= 2560) {
        s.lightCheckAt = time;
        if (typeof gardenLightCheck === 'function') { try { gardenLightCheck(); } catch (error) { console.error('[garden]', error); } }
      }
      if (inRoom()) { GardenNativeRooms.update(time, frameDt); for (let i = 0; i < steps; i++) _gwFishFrame(dt); }
      else {
        s.world.update(time, delta);
        // World.update owns its movement memo and releases it on return. The
        // remaining outdoor simulation also samples many feet; share one exact
        // collision snapshot here rather than rebuilding its revision per probe.
        _gw.frameActive = true; _gw.frameGrid = null; _gw.framePrefs = _gdpPrefs();
        try {
          const opening = !!(!(s.turns && !s.turns.length) && window.GardenVale3D && GardenVale3D.covered());   // (what lives in the garden begins once its tables are there)
          for (let i = opening ? steps : 0; i < steps; i++) { _gwFishFrame(dt); _gwBugsFrame(dt); _gwPetFrame(dt); _gwSpritesFrame(dt); } if (typeof gardenLifeVisitFrame === 'function') gardenLifeVisitFrame(time); if (typeof _ptw !== 'undefined' && _ptw.on) _ptwFrame(time, true); if (s.world.flushDepth) s.world.flushDepth(); gardenHudFrame(); if (typeof gardenPoseFrame === 'function') gardenPoseFrame();
        } finally { _gw.frameActive = false; _gw.frameGrid = null; _gw.framePrefs = null; }
      }
      const v3 = !!(window.GardenVale3D && (GardenVale3D.on() || GardenVale3D.inside())); if (window.GardenVale3D && !v3) GardenVale3D.frame(time); if (v3) { openingVisibility(s); if (typeof petGardenVisualFrame === 'function') petGardenVisualFrame(time, delta); s.frames++; s.time = time; GardenVale3D.frame(time); return; } if (s.openingCovered && !s.openingCover) openingVisibility(s);
      if (window.GardenVale3D && GardenVale3D.covered()) { s.frames++; s.time = time; return; }   // (under the cover of the 3D world: nothing of this one will be seen)
      hoverProjection(s, false);
      s.lighting.update(time, delta); GardenNativeArt.updateAll(s.scene, time);
      if (!inRoom() && typeof petGardenVisualFrame === 'function') petGardenVisualFrame(time, delta);
      if (s.frontier) s.frontier.update(time, delta);
      // Each synchronous presentation pass owns one fresh lighting snapshot.
      let presentationEnvironment = null;
      if (s.surface) s.surface.update(time, delta, presentationEnvironment = s.lighting.environment());
      if (s.water) { waterInteractions(s); s.water.update(time, delta, presentationEnvironment || s.lighting.environment()); }
      if (s.winter) s.winter.update(time, delta);   // (the winter drop: blade lines on the ice, lying snow: 94-garden-native-winter.js)
    }
    s.frames++; s.time = time;
  }
  function presentationKey(model) {
    const { now, occ, visit, ...view } = model, saved = { ..._gdG() }, prefs = { ...saved.prefs };
    delete saved.prefs; delete prefs.cam; delete prefs.zoom;
    delete saved.hf; delete saved.hr; delete saved.hs; delete saved.wi;   // (your house's rooms and furniture are drawn indoors only: moving a chair never repaints the garden, 94-garden-house-*.js)
    const weather = typeof _gdWeather === 'function' ? _gdWeather() : null;
    view.plants = model.plants.map(({ hours, dry, nextIn, lastWater, ...plant }) => ({ ...plant, lastWater: plant.def.special === 'heart' ? 0 : model.rain.now ? 1 : lastWater }));
    view.rain = { ...model.rain, last: model.rain.now ? 1 : model.rain.last };
    const ui = [_gdpTool(), _gdp.seed, _gdp.decor, _gdp.sel, _gdp.moving && [_gdp.moving.kind, _gdp.moving.uid]];
    // Model/cache revision numbers may change when an unrelated dashboard
    // refresh reads fresh state. Compare the actual garden presentation.
    // Position and camera movement belong to the engine, not a scene repaint.
    // Bag and menu visibility belong to their retained HUD handlers; opening
    // those panels does not change the world's plants, scenery or lighting.
    return JSON.stringify([
      view, Math.floor(now / 60000), visit && { ...visit, key: undefined, snap: visit.snap && { ...visit.snap, hs: undefined } }, saved, prefs,
      typeof gardenDesignRev === 'function' ? gardenDesignRev() : 0,
      state.profile, state.wardrobe, state.pet, state.game && state.game.seen,
      typeof _gm !== 'undefined' && _gm.rev, gardenFun(), gardenMotionOn(), ui,
      weather && weather.today && [weather.today.sunrise, weather.today.sunset], typeof gardenSocialBadge === 'function' ? gardenSocialBadge() : 0, typeof gardenActDrawRev === 'function' ? gardenActDrawRev() : 0,
    ], (key, value) => key === 'def' && value && value.id ? value.id : value);
  }
  function refreshLiveHud(s, model) {
    // These overlays have their own event/time state, independent of plants
    // and inventory. Keep them live when the retained garden can be reused.
    gardenLiveHostPainted(model);
    if (typeof gardenVisitTagPaint === 'function') gardenVisitTagPaint(s.box, model);
    if (typeof gardenLiveGoalPaint === 'function') gardenLiveGoalPaint(s.box);
    if (typeof gardenPlayHud === 'function') gardenPlayHud(s.box, model);
    if (typeof _ptwCheck === 'function') _ptwCheck();
  }
  function firstTurns(s, model, rest) {
    const Q = []; if (typeof gardenReachReady === 'function') Q.push(() => (gardenReachReady(20) ? 0 : 1)); if (typeof _gldFindCells === 'function' && !model.visit) Q.push(() => (_gldFindCells(20) ? 0 : 1));
    Q.push(() => (typeof gardenAffordReady !== 'function' || gardenAffordReady(20) ? 0 : 1), ...rest, () => { if (typeof gartActNearby === 'function') gartActNearby(); });
    s.turns = Q; if (s.turnT) clearTimeout(s.turnT); const go = () => { s.turnT = 0; if (s.dead || live !== s) return; const f = s.turns[0]; if (!f) return; let again = 0; try { again = f(); } catch (error) { console.error('[garden] painting the page round the garden', error); } if (again !== 1) s.turns.shift(); if (s.turns.length) s.turnT = setTimeout(go, 0); }; s.turnT = setTimeout(go, 0);
  }
  function sync(model) {
    const s = live; if (!s || s.dead) return;
    // (2.74.1) a bare sync() (a placed thing moved, an action ended) means the garden on screen now: never an empty model, which left the create() of a slow first load painting nothing and the life engine reading undefined.tod
    if (!model) { try { model = gardenHere(); } catch (error) { model = null; } if (!model) model = s.model; if (!model) return; }
    s.model = model;
    if (!s.world) return;
    let key = null;
    try { key = presentationKey(model); } catch (error) { /* Unknown model extensions take the full paint path. */ }
    if (key != null && s.presentationKey === key) { s.syncReused = (s.syncReused || 0) + 1; _gdp.svg = s.world.rootNode; _gw.svg = s.world.rootNode; refreshLiveHud(s, model); return; }
    s.syncFull = (s.syncFull || 0) + 1;
    s.world.sync(model); s.lighting.sync(model); if (s.water) s.water.sync(model); if (s.surface) s.surface.sync(model); if (s.winter) s.winter.sync(model); _gdp.svg = s.world.rootNode; _gw.svg = s.world.rootNode;
    if (!model) return;   // (the scene is made before a friend's garden has arrived: nothing of the garden's own to paint yet; reading it crashed the visit's opening, 'tod' and then 'visit')
    // (speed pass) a painter below that throws no longer stops the key being kept: it was left unset, so every later sync of the
    // same garden took the whole repaint path above and threw again (the forage spots on land with no squares, 2.75.2)
    try {
    const rest = [() => _gwBugsSync(model), () => gardenLifeSync(model), () => gardenWonderSync(model), () => { gardenLiveHostPainted(model); gardenGamePainted(model); if (typeof gardenDesignPainted === 'function') gardenDesignPainted(_gdp.svg, model.dz); }, () => gardenHudPaint(model), () => { if (typeof _ptwCheck === 'function') _ptwCheck(); }];
    // (the garden is still opening: each of these makes its tables for the first time, so each gets a turn of its own while the 3D land is on its way)
    if (window.GardenVale3D && GardenVale3D.covered() && !s.shownOnce) firstTurns(s, model, rest); else for (const f of rest) f();
    } catch (error) { console.error('[garden] painting the page round the garden', error); }
    s.presentationKey = key; if (window.GardenVale3D) GardenVale3D.sync(model);
  }
  function interact(hit) {
    const s = live; if (!s) return;
    if (hit.kind === 'room-leave') { if (s.roomSwap) return; roomEffects(s, false); s.box.classList.remove('gd-native-indoor'); return; }   // (speed3: on into the next room, swapRoom: the effects go straight to it)
    if (hit.kind === 'fish-press') { _gwFishPress(true); return; }
    if (hit.kind === 'water' && hit.room) { _gwFishCast(hit.cell); }
  }
  function enterRoom(room) {
    const s = live; if (!s || !s.world) return false;
    if (typeof _fxS !== 'undefined' && _fxS.live) _fxS.live.stop(true);
    _gwFishCancel(); if (typeof petGardenSuspend === 'function') petGardenSuspend(); s.world.stopMoving(); s.world.setVisible(false);
    const entered = GardenNativeRooms.enter(room, { scene: s.scene, world: s.world, box: s.box, onInteract: interact, onExit() { if (s.dead) return; s.world.setVisible(true); roomEffects(s, false); s.world.resize(s.box.clientWidth, s.box.clientHeight); gardenHudPaint(s.model); } });
    if (entered) { roomEffects(s, true); s.box.classList.add('gd-native-indoor'); } else s.world.setVisible(true);
    return entered;
  }
  function leaveRoom() { const s = live; if (!s || !inRoom()) return false; roomEffects(s, false); const result = GardenNativeRooms.leave(); s.box.classList.remove('gd-native-indoor'); return result; }
  /** (speed3) From the room you are in straight into another (your house's rooms): the old one put away and the new one made in one task,
   *  with enterRoom's own steps between them, and the garden outside never shown or drawn in between. False when you are not in a room. */
  function swapRoom(room) {
    const s = live; if (!s || !s.world || !inRoom() || !GardenNativeRooms.swap) return false;
    // the light and water layers live in the room's own container: they move straight from this room's (kept, hidden, until then) to the
    // next room's, as roomEffects(s, true) does, and only then does the old container go (GardenNativeRooms.swapDone). Set back to the
    // garden's in between, as leaving did, they worked out the garden's waters again for nothing (20 ms a move). The hover goes as it did.
    clearHover(s); s.roomSwap = true; let swapped = false;
    try {
      swapped = GardenNativeRooms.swap(room, () => { if (typeof _fxS !== 'undefined' && _fxS.live) _fxS.live.stop(true); _gwFishCancel(); if (typeof petGardenSuspend === 'function') petGardenSuspend(); s.world.stopMoving(); s.world.setVisible(false); });
      if (swapped) { roomEffects(s, true); s.box.classList.add('gd-native-indoor'); }
    } finally { s.roomSwap = false; GardenNativeRooms.swapDone(); }
    if (!swapped && !inRoom()) { roomEffects(s, false); s.world.setVisible(true); s.box.classList.remove('gd-native-indoor'); }
    return swapped;
  }
  function roomEffects(s, on) {
    if (!!s.hoverRoom !== !!on) { s.hoverRoom = !!on; clearHover(s); }
    const room = on ? { ...GardenNativeRooms.lighting(), root: GardenNativeRooms.current().root, effectsState: GardenNativeRooms.effectsState } : null;
    if (s.lighting) s.lighting.setRoom(room); if (s.water) s.water.setRoom(room); if (s.frontier) s.frontier.setRoom(room); if (s.surface) s.surface.setRoom(room); if (s.winter) s.winter.setRoom(room); s.waterFishing = '';
  }
  function waterInteractions(s) {
    const f = _gw.fishing, phase = f && f.state || 'idle';
    if (phase === s.waterFishing) return;
    const prior = s.waterFishing; s.waterFishing = phase;
    if (!f || !Number.isFinite(f.bx) || !Number.isFinite(f.by)) return;
    const pt = f.bx >= GARDEN_ROOM_X ? GardenNativeRooms.roomPoint(f.bx, f.by) : { x: f.bx * GARDEN_WORLD.cellW, y: GARDEN_WORLD.sky + f.by * GARDEN_WORLD.cellH };
    if (!pt) return;
    if (phase === 'wait' && prior === 'cast') s.water.effect('cast', pt.x, pt.y, { rings: false });
    else if (phase === 'land') s.water.effect('catch', pt.x, pt.y, { rings: false });
  }
  // Phaser 4 specializes its textured batch shader for every texture count.
  // Zoom changes that count even when every visible object is already cached.
  // Prepare the reachable native suite before input, on the engine's own clock.
  function prepareShaders(s, complete) {
    if (window.GardenVale3D && GardenVale3D.wanted()) { s.scene.sys.setVisible(false); s.shaderPreparation = { state: '3d', ms: 0 }; setTimeout(() => { if (!s.dead) complete(null); }, 0); return; }   // (nothing of this scene will be drawn: no pictures to make, no shaders to warm)
    const renderer = s.game.renderer, nodes = renderer.renderNodes, started = performance.now();
    const report = s.shaderPreparation = { state: 'preparing', prepared: 0, compiled: 0, limit: 0, ms: 0 };
    const cacheReport = s.cachePreparation = { state: 'preparing', frames: 0, terrainReady: 0, terrainTotal: 0, pendingVisible: 0, ms: 0, mainRenders: 0, hiddenTicks: 0, warmRenders: 0, renderState: 'first-render' };
    let jobs = null, index = 0, timer = null, finished = false, shaderState = null, mainBit = 0, warm = null;
    const copy = config => ({ base: { ...config.base }, additions: config.additions.map(addition => ({ ...addition })), features: [...config.features] });
    const mainRoot = s.world.root;
    const releaseMain = () => { if (mainBit) { mainRoot.cameraFilter = (mainRoot.cameraFilter || 0) & ~mainBit; mainBit = 0; } };
    const hideMain = () => {
      const bit = s.scene.cameras.main.id | 0;
      if (mainBit && mainBit !== bit) releaseMain();
      // Own only a newly added main-camera bit. Logical visibility and the
      // id-zero cameras used by explicit cache/water captures stay unchanged.
      if (!bit || (bit & (bit - 1)) || !mainBit && ((mainRoot.cameraFilter || 0) & bit)) return;
      mainRoot.cameraFilter = (mainRoot.cameraFilter || 0) | bit; mainBit = bit;
    };
    const sameWarmView = camera => warm.camera === camera && warm.x === camera.x && warm.y === camera.y && warm.width === camera.width && warm.height === camera.height && warm.scrollX === camera.scrollX && warm.scrollY === camera.scrollY && warm.zoomX === camera.zoomX && warm.zoomY === camera.zoomY && warm.rotation === camera.rotation && warm.originX === camera.originX && warm.originY === camera.originY && warm.syncFull === (s.syncFull || 0) && warm.syncReused === (s.syncReused || 0);
    const warmMain = state => {
      releaseMain();
      const camera = s.scene.cameras.main;
      warm = { state: state || 'ready', camera, x: camera.x, y: camera.y, width: camera.width, height: camera.height, scrollX: camera.scrollX, scrollY: camera.scrollY, zoomX: camera.zoomX, zoomY: camera.zoomY, rotation: camera.rotation, originX: camera.originX, originY: camera.originY, syncFull: s.syncFull || 0, syncReused: s.syncReused || 0 };
      cacheReport.renderState = 'warming';
    };
    const cleanup = () => {
      releaseMain();
      clearTimeout(timer); s.game.events.off('postrender', advance); s.scene.events.off('shutdown', shutdown);
      s.game.canvas.removeEventListener('webglcontextlost', lost); s.stopShaderPreparation = null;
    };
    const finish = (error, state) => {
      if (finished) return; finished = true; cleanup();
      report.state = error ? 'failed' : state || 'ready'; report.ms = performance.now() - started;
      cacheReport.ms = report.ms; cacheReport.renderState = error ? 'failed' : 'ready'; if (error) cacheReport.state = 'failed';
      if (!s.dead) complete(error);
    };
    const lost = () => finish(new Error('The graphics connection was interrupted. Reopen the garden to try again.'));
    const shutdown = () => finish(new Error('The garden closed before its graphics were ready.'));
    const standard = config => config && config.base && config.base.name === 'STANDARD' && Array.isArray(config.features) && !config.features.length && Array.isArray(config.additions) && config.additions.filter(addition => !addition.disable).every(addition => /^(TexCoordOut|Tint|\d+TexCount|GetTexture\d+)$/.test(addition.name));
    const advance = () => {
      if (s.dead) { s.stopShaderPreparation(); return; }
      try {
        if (renderer.contextLost) { lost(); return; }
        const camera = s.scene.cameras.main;
        if (mainBit && mainBit === (camera.id | 0) && ((mainRoot.cameraFilter || 0) & mainBit)) cacheReport.hiddenTicks++;
        else cacheReport.mainRenders++;
        // The first real world render selects its actual shader configuration.
        // A final real render warms the newly prepared image/composite paths.
        // If loading resize, camera controls or a sync changed that view, run
        // the unchanged preparation goals again before scheduling its warm draw.
        if (warm && sameWarmView(camera)) { cacheReport.warmRenders++; finish(null, warm.state); return; }
        warm = null;
        // Loading uses the same bounded capture scheduler as normal play.
        // Ready the current view and its guard first; offscreen fit-view
        // caches keep warming in that scheduler after input is available.
        // Game rules, movement and saves stay paused during preparation.
        const now = performance.now(), cache = s.world.prepareCaches ? s.world.prepareCaches() : { ready: true };
        Object.assign(cacheReport, cache); cacheReport.frames++; cacheReport.ms = now - started;
        GardenNativeArt.updateAll(s.scene, now); if (s.water) s.water.update(now, 0, s.lighting.environment());
        // (speed3) while the world is still making itself a slice at a time (cache.building) the opening waits for it, up to 20 s, and the
        // "took too long" error stays ten seconds ahead of it; shown after 6 s regardless, things still came in after it had opened
        if (cache.building && now - started < 20000) { clearTimeout(timer); timer = setTimeout(tooLong, 10000); }
        const cacheDone = cache.ready || now - started >= (cache.building ? 20000 : 6000);
        if (cacheDone) cacheReport.state = cache.ready ? 'ready' : 'continuing';
        if (shaderState) { if (cacheDone) warmMain(shaderState); return; }
        if (!jobs) {
          const quad = nodes && typeof nodes.getNode === 'function' && nodes.getNode('BatchHandlerQuad'), manager = quad && quad.programManager;
          if (!manager || typeof quad.finalizeTextureCount !== 'function' || !renderer.shaderProgramFactory) { shaderState = 'unsupported'; if (cacheDone) warmMain(shaderState); return; }
          // Read the suite used by the real first render, including its native
          // texture-coordinate/tint additions, rather than inventing shaders.
          const rendered = Object.values(manager.programs).map(suite => suite.config).find(standard);
          const source = rendered || (standard(manager.currentConfig) ? manager.currentConfig : null);
          if (!source) { shaderState = 'unsupported'; if (cacheDone) warmMain(shaderState); return; }
          report.limit = Math.floor(Math.min(16, renderer.maxTextures, quad.maxTexturesPerBatch || renderer.maxTextures));
          if (!(report.limit >= 1)) { shaderState = 'unsupported'; if (cacheDone) warmMain(shaderState); return; }
          jobs = Array.from({ length: report.limit }, (_, count) => ({ manager, quad, count: count + 1, config: copy(source) }));
          const flat = nodes.getNode('BatchHandlerTriFlat'), flatManager = flat && flat.programManager;
          if (flatManager && flatManager.currentConfig.base.name === 'FLAT') jobs.push({ manager: flatManager, config: copy(flatManager.currentConfig) });
        }
        const job = jobs[index], manager = job.manager, previous = manager.currentConfig, factory = renderer.shaderProgramFactory;
        let suite;
        try {
          manager.currentConfig = copy(job.config);
          if (job.quad) job.quad.finalizeTextureCount(job.count);
          const config = manager.currentConfig, key = factory.getKey(config.base, config.additions, config.features), existed = factory.has(key);
          suite = manager.getCurrentProgramSuite();
          if (suite && !existed) report.compiled++;
        } finally { manager.currentConfig = previous; }
        if (!suite) return;
        report.prepared++; index++;
        if (index === jobs.length) { shaderState = 'ready'; if (cacheDone) warmMain(); }
      } catch (error) { finish(error); }
      finally { if (!finished && !warm) { hideMain(); cacheReport.renderState = 'preparing'; } }
    };
    s.stopShaderPreparation = () => { if (finished) return; finished = true; cleanup(); report.state = 'cancelled'; report.ms = performance.now() - started; cacheReport.renderState = 'cancelled'; };
    s.scene.events.once('shutdown', shutdown); s.game.canvas.addEventListener('webglcontextlost', lost);
    const tooLong = () => finish(new Error('The garden graphics took too long to open. Reopen the garden to try again.'));
    timer = setTimeout(tooLong, 10000);
    s.game.events.on('postrender', advance);
  }
  /* (speed3) The first frame of play works out, once, what each part of the garden's life needs (the fish schools' water, the pets'
     resting spots, the folk's plans and paths, the things you can do where you stand): all of it fell in the first frame after the
     garden showed, half a second. Behind the cover, each part runs one step of its own frame, a task apiece, before it shows. */
  function warmFirstFrame(s, then) {
    const parts = [() => _gwFishFrame(.016), () => _gwBugsFrame(.016), () => _gwPetFrame(.016), () => _gwSpritesFrame(.016), () => { if (typeof _ptw !== 'undefined' && _ptw.on) _ptwFrame(performance.now(), true); }, () => s.world.update(performance.now(), 16)];
    let i = 0;
    const step = () => {
      if (s.dead) return;
      if (s.turns && s.turns.length) { setTimeout(step, 10); return; }   // (the tables they all read are being made: firstTurns)
      const f = parts[i++]; if (!f) { then(); return; }
      if (s.world && !inRoom()) { _gw.frameActive = true; _gw.frameGrid = null; _gw.framePrefs = _gdpPrefs(); try { f(); } catch (error) { /* the first frame of play does it */ } finally { _gw.frameActive = false; _gw.frameGrid = null; _gw.framePrefs = null; } }
      setTimeout(step, 0);
    };
    setTimeout(step, 0);
  }
  function openingVisibility(s) {
    if (s.dead || !s.ready || !s.scene) return;
    const cover = s.openingCover;
    const v3 = !!(window.GardenVale3D && (GardenVale3D.on() || GardenVale3D.inside()));   // (the 3D world is what you see: this scene still plays, undrawn)
    const covered = v3 || !!(cover && cover.isConnected && !cover.classList.contains('is-out') && !cover.classList.contains('is-skip') && !s.capturing);
    if (covered !== !!s.openingCovered) {
      s.openingCovered = covered;
      // Visibility gates Phaser rendering, independently of scene updates.
      // Warm caches first; keep rules and live visitors advancing underneath.
      s.scene.sys.setVisible(!covered);
    }
    if (cover && (!cover.isConnected || cover.classList.contains('is-out') || cover.classList.contains('is-skip'))) {
      s.openingCover = null;
      if (s.openingObserver) { s.openingObserver.disconnect(); s.openingObserver = null; }
    }
  }
  function watchOpening(s) {
    const cover = document.getElementById('od-splash'); if (!cover) return;
    s.openingCover = cover;
    s.openingObserver = new MutationObserver(() => openingVisibility(s));
    s.openingObserver.observe(cover, { attributes: true, attributeFilter: ['class'] });
    if (cover.parentNode) s.openingObserver.observe(cover.parentNode, { childList: true });
  }
  function mount(parent, box, model) {
    if (!model) { try { model = gardenHere(); } catch (error) { model = null; } }   // (2.74.1) never open on an empty model: every painter reads its tod
    if (live && live.parent === parent && !live.dead) { sync(model); return; }
    destroy(); if (window.GardenPhaser) GardenPhaser.destroy(); gardenWorldStop(true); lastError = null;
    const s = live = { id: ++serial, parent, box, model, dead: false, ready: false, frames: 0, started: performance.now() };
    watchOpening(s);
    const host = s.host = document.createElement('div'); host.className = 'gd-native-stage'; host.style.cssText = 'position:absolute;inset:0;overflow:hidden;touch-action:none;visibility:hidden'; host.setAttribute('aria-label', 'Your garden'); parent.appendChild(host);
    const loading = s.loading = document.createElement('div'); loading.className = 'gd-renderer-preparing'; loading.setAttribute('role', 'status'); loading.textContent = 'Opening the garden…'; loading.style.cssText = 'position:absolute;inset:45% 20% auto;text-align:center;z-index:30;color:var(--fg,#293c30);padding:16px;background:var(--surface,#f6f5ed);border-radius:16px'; box.appendChild(loading);
    // every wait has a way out: still opening after a while (a dropped server, a slow first start), offer to try again or go back
    const retry = (text) => {
      if (s.dead || s.ready) return; loading.textContent = text; const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:center;margin-top:10px';
      const btn = (label, run) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-sm'; b.textContent = label; b.addEventListener('click', run); row.appendChild(b); };
      btn('Try again', () => { const m = s.model; destroy(); mount(parent, box, m); });
      if (typeof setView === 'function') btn('Back to Home', () => { destroy(); setView('home'); });
      loading.appendChild(row);
    };
    s.slowTimer = setTimeout(() => retry('Still opening the garden. It may have lost the connection to this computer’s app.'), 15000);
    s.retry = retry;
    if (window.GardenVale3D && GardenVale3D.wanted()) GardenVale3D.load().catch(() => {});   // (both engines come in together)
    FreefloGameEngine.load().then(Phaser => {
      if (s.dead) return; installComponents(); if (typeof gardenAudioPrepare === 'function') gardenAudioPrepare();
      if (!stylesConfigured) { const css = [...document.querySelectorAll('style')].map(node => node.textContent.replace(/@font-face\s*\{[^}]*\}/g, '')).join('\n'); GardenNativeArt.configure(css); stylesConfigured = true; }
      const config = { create() {
        if (s.dead) return;
        try {
          s.scene = this; s.game = this.game;
          if (!s.model || !s.model.tod) { try { s.model = gardenHere() || s.model; } catch (error) { /* keep what we have */ } }   // (2.74.1) a visit whose snapshot came late, a fresh garden still making itself: the garden on screen now
          if (!s.model) throw new Error('The garden is still getting ready. Press Try again.');
          const position = _gwSavedPos(); if (position) { _gw.px = position.x; _gw.py = position.y; }
          _gw.root = _gdp.root; _gw.box = box; _gw.sizeOk = false;
          s.world = GardenNativeWorld.create(this, { model: s.model, box, root: _gdp.root, width: Math.max(1, box.clientWidth), height: Math.max(1, box.clientHeight) }); _gdp.svg = s.world.rootNode; _gw.svg = s.world.rootNode;
          GardenNativeArt.configure(null, this.sys.renderer);
          s.lighting = GardenNativeLight.create(this, { world: s.world, model: s.model });
          if (window.GardenNativeFrontier) s.frontier = GardenNativeFrontier.create(this, { world: s.world });
          if (window.GardenNativeSurface) s.surface = GardenNativeSurface.create(this, { world: s.world, model: s.model });
          if (window.GardenNativeWinter) s.winter = GardenNativeWinter.create(this, { world: s.world, model: s.model });
          if (window.GardenNativeWater) s.water = GardenNativeWater.create(this, { world: s.world, model: s.model }); sync(s.model);
          if (s.world.prepareRender) s.world.prepareRender();
          s.lighting.update(performance.now(), 16); GardenNativeArt.updateAll(s.scene, performance.now()); if (s.frontier) s.frontier.update(performance.now(), 0); let presentationEnvironment = null; if (s.surface) s.surface.update(performance.now(), 0, presentationEnvironment = s.lighting.environment()); if (s.water) s.water.update(performance.now(), 0, presentationEnvironment || s.lighting.environment());
          prepareShaders(s, error => {
            if (error) { lastError = String(error && error.message || error); clearTimeout(s.slowTimer); retry('The garden could not open: ' + lastError); console.error('[native garden]', error); return; }
            warmFirstFrame(s, () => { if (s.dead) return;
            const show = () => { if (s.dead) return;
            bindInput(s); _gwBuildCamUi(box); s.ready = true; clearTimeout(s.slowTimer); s.loadMs = performance.now() - s.started; openingVisibility(s); host.style.visibility = ''; loading.remove(); box.focus({ preventScroll: true });
            };
            if (window.GardenVale3D && GardenVale3D.wanted()) GardenVale3D.attach(s).then(show, show); else show();
            });
          });
        } catch (error) { lastError = String(error && error.message || error); loading.textContent = 'The garden could not open: ' + lastError; throw error; }
      }, update(time, delta) { step(s, time, delta); } };
      // Four texture slots keep the reachable shader suite small; preparation
      // still warms every native variant before the player takes control.
      // Phaser 4 has no resolution setting: the canvas is drawn in device pixels (capped at 2x) and shown at CSS size
      // (zoom 1 / ratio), so a HiDPI screen no longer upscales a CSS-sized canvas (the blur close up). The world's camera
      // multiplies its zoom by the same ratio (94-garden-native-world.js updateCamera).
      const dpr = gardenNativePixelRatio();
      noFramebufferWait();
      s.game = new Phaser.Game({ type: Phaser.WEBGL, parent: host, width: Math.max(1, Math.round(box.clientWidth * dpr)), height: Math.max(1, Math.round(box.clientHeight * dpr)), zoom: 1 / dpr, backgroundColor: '#87aa78', antialias: true, resolution: dpr, powerPreference: 'high-performance', maxTextures: 4, audio: { noAudio: true }, input: { keyboard: true, mouse: { preventDefaultWheel: true }, touch: true, activePointers: 3, gamepad: false }, scene: config, fps: { target: 60, min: 15, limit: 0, smoothStep: false }, banner: false });
      s.resize = new ResizeObserver(() => { if (s.dead || !s.world || s.capturing) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; const ratio = gardenNativePixelRatio(); s.game.scale.setZoom(1 / ratio); s.game.scale.resize(Math.round(w * ratio), Math.round(h * ratio)); s.game.canvas.style.width = w + 'px'; s.game.canvas.style.height = h + 'px'; /* (the engine leaves these alone at a pixel ratio of 1: a strip stayed empty) */ if (!inRoom()) s.world.resize(w, h); }); s.resize.observe(box);
      s.visibility = () => { if (s.dead || !s.game) return; if (document.hidden) { if (s.blur) s.blur(); s.game.loop.sleep(); } else s.game.loop.wake(); }; document.addEventListener('visibilitychange', s.visibility);
    }).catch(error => { lastError = String(error && error.message || error); if (s.dead) return; clearTimeout(s.slowTimer); retry('The garden could not open: ' + lastError); console.error('[native garden]', error); });
  }
  function point(x, y) { const s = live; if (!s || !s.world) return null; if (window.GardenVale3D && GardenVale3D.on()) return GardenVale3D.point(x, y); return inRoom() ? GardenNativeRooms.point(x, y) : s.world.point(x, y); }
  function pick(x, y) {
    const s = live; if (!s || !s.world || inRoom()) return null;
    if (window.GardenVale3D && GardenVale3D.on()) return GardenVale3D.pick(x, y);
    const p = s.world.point(x, y), W = GARDEN_WORLD, hit = s.world.pick(p.x * W.cellW, W.sky + p.y * W.cellH);
    let pet = null;
    if (typeof _ptwFreeHand === 'function' && _ptwFreeHand()) {
      for (const node of s.world.rootNode.querySelectorAll('.ptw')) {
        if (!node.target.visible) continue; const b = node.getBoundingClientRect(), depth = node.target.depth;
        if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom && (!hit || depth >= hit.depth) && (!pet || depth >= pet.depth)) {
          const transform = matrix(node._inner.getWorldTransformMatrix());
          if (Math.abs(transform.a * transform.d - transform.b * transform.c) < 1e-10) continue;
          const local = GardenNativeArt.point(GardenNativeArt.inverse(transform), p.x * W.cellW, W.sky + p.y * W.cellH);
          if (node.paintedHit(local.x, local.y)) pet = { kind: 'pet', node, depth };
        }
      }
      // (pets, round 5: a tap between a pet's legs, on a sleeping pet's back or just off its ear found nothing, so tapping a moving pet often
      // did nothing. A tap on the pet's body box, from where it stands and how tall it is drawn, is a tap on the pet unless something stands
      // in front of it there)
      if (!pet && typeof _ptw !== 'undefined' && _ptw.pets && typeof _ptwH === 'function') {
        let best = null, bd = 9;
        for (const P of _ptw.pets) {
          if (!P.node || !P.node.target || !P.node.target.visible) continue;
          const h = _ptwH(P.look.species) / W.cellH, hw = Math.max(0.32, _ptwH(P.look.species) * 0.5 / W.cellW), lift = ((P.up || 0) + (P.perch ? P.perch.up : 0)) / W.cellH;
          const top = P.y - lift - h * (P.pose === 'sleep' ? 0.62 : 0.95), dx = Math.abs(p.x - P.x);
          if (dx > hw || p.y < top || p.y > P.y + 0.14) continue;
          const depth = P.node.target.depth; if (hit && hit.kind !== 'land' && depth < hit.depth) continue;
          if (dx < bd) { bd = dx; best = { kind: 'pet', node: P.node, depth }; }
        }
        pet = best;
      }
    }
    if (pet) return pet;
    return hit ? { ...hit, uid: hit.uid || hit.model && hit.model.uid, prop: hit.kind === 'prop' ? hit.id : null, land: hit.kind === 'land' ? hit.land || hit.id : null, ground: !!(hit.model && hit.model.def && hit.model.def.layer === 'ground'), node: hit.record && hit.record.node || hit.node || null } : null;
  }
  function capture(frame) {
    const s = live; if (!s || !s.ready || inRoom()) return Promise.reject(new Error('The outdoor garden is not open.'));
    if (s.capturing) return Promise.reject(new Error('A garden photo is already being taken.'));
    return new Promise((resolve, reject) => {
      const size = { w: s.game.scale.width, h: s.game.scale.height }, cam = s.scene.cameras.main;
      const hidden = [s.world.uiNode.target, ...s.world.rootNode.querySelectorAll('.gd-needs,.gd-need-ground,.gd-locksign,.gd-pl-halo,.gll-name,.gll-say,.gll-fx').map(n => n.target), ...s.world.root.list.filter(n => n.depth === 89000)];
      const visible = new Map(hidden.map(object => [object, object.visible])); let ghost = null, settled = false;
      s.capturing = true; openingVisibility(s); for (const object of hidden) object.setVisible(false); s.host.style.visibility = 'hidden';
      const restore = () => {
        if (s.dead) return; if (ghost) ghost.remove();
        s.game.scale.resize(size.w, size.h); for (const [object, value] of visible) if (object.active) object.setVisible(value);
        s.world.resize(size.w / gardenNativePixelRatio(), size.h / gardenNativePixelRatio()); if (s.world.prepareRender) s.world.prepareRender(); GardenNativeArt.updateAll(s.scene, s.time || performance.now()); if (typeof petGardenVisualFrame === 'function') petGardenVisualFrame(s.time || performance.now()); let presentationEnvironment = null; if (s.surface) s.surface.update(s.time || performance.now(), 0, presentationEnvironment = s.lighting.environment()); if (s.water) s.water.update(s.time || performance.now(), 0, presentationEnvironment || s.lighting.environment());
        s.host.style.visibility = ''; s.capturing = false; openingVisibility(s);
      };
      const finish = (error, blob) => { if (settled) return; settled = true; clearTimeout(timer); restore(); if (error) reject(error); else resolve(blob); };
      const timer = setTimeout(() => finish(new Error('The garden photo took too long.')), 5000);
      try {
        const w = 1600, h = Math.round(frame.h * w / frame.w); s.game.scale.resize(w, h); cam.setZoom(w / frame.w).centerOn(frame.x + frame.w / 2, frame.y + frame.h / 2);
        if (typeof gardenPhotoGhost === 'function') ghost = gardenPhotoGhost(s.world.rootNode, frame);
        if (s.world.prepareRender) s.world.prepareRender(); GardenNativeArt.updateAll(s.scene, s.time || performance.now(), true); if (typeof petGardenVisualFrame === 'function') petGardenVisualFrame(s.time || performance.now()); s.lighting.update(s.time || performance.now(), 16); let presentationEnvironment = null; if (s.surface) s.surface.update(s.time || performance.now(), 0, presentationEnvironment = s.lighting.environment()); if (s.water) s.water.update(s.time || performance.now(), 0, presentationEnvironment || s.lighting.environment());
        s.game.renderer.snapshot(image => { if (settled) return; try { const parts = image.src.split(','); const bytes = Uint8Array.from(atob(parts[1]), c => c.charCodeAt(0)); finish(null, new Blob([bytes], { type: 'image/png' })); } catch (error) { finish(error); } }, 'image/png');
      } catch (error) { finish(error); }
    });
  }
  function destroy() {
    const s = live; if (!s) return;
    clearHover(s);
    if (typeof _fxS !== 'undefined' && _fxS.live) _fxS.live.stop(true);
    if (window.GardenNativeArt) GardenNativeArt.pauseAmbient({ hush: false, frozen: false });
    if (window.GardenNativeActions) GardenNativeActions.destroy();
    live = null; s.dead = true; if (window.GardenVale3D) GardenVale3D.detach(); if (typeof _gfs !== 'undefined') _gfs.ambientPaused = false;
    if (s.openingObserver) s.openingObserver.disconnect();
    if (s.stopShaderPreparation) s.stopShaderPreparation();
    if (s.resize) s.resize.disconnect(); if (s.visibility) document.removeEventListener('visibilitychange', s.visibility); if (s.blur) window.removeEventListener('blur', s.blur); if (s.camHands) s.camHands.abort();
    if (s.hoverLeave && s.game) s.game.canvas.removeEventListener('pointerleave', s.hoverLeave);
    if (s.captureKey) { window.removeEventListener('keydown', s.captureKey, true); window.removeEventListener('keyup', s.captureKey, true); }
    roomEffects(s, false);
    if (window.GardenNativeRooms && GardenNativeRooms.current()) GardenNativeRooms.leave(); if (typeof _ptwStop === 'function') _ptwStop();
    if (s.frontier) s.frontier.destroy(); if (s.surface) s.surface.destroy(); if (s.winter) s.winter.destroy(); if (s.water) s.water.destroy(); if (s.lighting) s.lighting.destroy(); if (s.world) s.world.destroy(); if (s.game) s.game.destroy(true); if (s.host) s.host.remove(); if (s.loading) s.loading.remove();
    _gw.on = false; _gw.svg = null; _gdp.svg = null; _gw.nativeWorld = null;
    if (typeof gardenNativeRelease === 'function') gardenNativeRelease(s.scene);   // (speed3: what the painters kept of the scene goes with it, 94-garden-speed3-release.js)
  }
  function status() { const s = live; return s ? { ready: s.ready, session: s.id, backend: 'phaser-native', native: true, roomsNative: true, compatibilityDom: false, frames: s.frames, loadMs: s.loadMs || performance.now() - s.started, syncs: { full: s.syncFull || 0, reused: s.syncReused || 0 }, shaderPreparation: s.shaderPreparation ? { ...s.shaderPreparation } : null, cachePreparation: s.cachePreparation ? { ...s.cachePreparation } : null, room: inRoom(), entities: s.scene ? GardenNativeArt.stats(s.scene) : null, world: s.world ? s.world.renderStats() : null, lighting: s.lighting ? s.lighting.status() : null, water: s.water ? s.water.status() : null, frontier: s.frontier ? s.frontier.status() : null, surface: s.surface ? s.surface.status() : null, winter: s.winter ? s.winter.status() : null, lastError } : { ready: false, backend: 'none', lastError }; }
  function setAmbientPaused(state) { if (typeof _gfs !== 'undefined') _gfs.ambientPaused = !!(state && (state.hush || state.frozen)); if (!live) return; if (GardenNativeArt.pauseAmbient) GardenNativeArt.pauseAmbient(state); if (window.GardenNativeActions) GardenNativeActions.pauseAmbient(state); if (live.lighting && live.lighting.pauseAmbient) live.lighting.pauseAmbient(state); if (live.water && live.water.pauseAmbient) live.water.pauseAmbient(state); if (live.world && live.world.pauseAmbient) live.world.pauseAmbient(state); if (live.frontier) live.frontier.pauseAmbient(state); if (live.surface) live.surface.pauseAmbient(state); }
  function setPhotoFilter(filter) { if (live && live.host) live.host.style.filter = String(filter || ''); }
  function float(text, x, y) { if (!scene() || !text) return; const object = scene().add.text(x, y, String(text), { fontFamily: 'Inter, sans-serif', fontSize: '17px', fontStyle: 'bold', color: '#fff5cc', stroke: '#344130', strokeThickness: 3, resolution: 3 }).setOrigin(.5, 1).setDepth(91000); scene().tweens.add({ targets: object, y: y - 38, alpha: 0, duration: 1450, ease: 'Sine.easeOut', onComplete: () => object.destroy() }); }
  return { active, isReady: () => !!(live && live.ready && !live.dead), scene, root, world, wanted, mount, sync, point, pick, capture, destroy, status, enterRoom, leaveRoom, swapRoom, inRoom, animate, matrix, setAmbientPaused, setPhotoFilter, float, lighting: () => live && live.lighting, water: () => live && live.water, surface: () => live && live.surface, winter: () => live && live.winter };
})();
