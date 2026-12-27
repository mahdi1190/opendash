// The street kinds (src/vale3d/54-street-*.js) without a browser: their sizes for the map, and what each shape weighs.
//   node tools/street-kinds.mjs            writes tools/island-v7/street-kinds.json (read by island-v7/kinds.mjs)
//   node tools/street-kinds.mjs weigh      also makes every shape at every level: true box, triangles, time; complaints at the end
import fs from 'node:fs'; import vm from 'node:vm';
const ROOT = new URL('../', import.meta.url), dir = new URL('src/vale3d/', ROOT), read = (u) => fs.readFileSync(u, 'utf8');
export function loadStreet() {
  const ctx2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray((w || x) * (h || y) * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : () => ({ addColorStop() {} }), set: (t, k, v) => (t[k] = v, true) });
  const el = () => ({ style: {}, width: 1, height: 1, getContext: () => ctx2d, addEventListener() {}, appendChild() {}, setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} } });
  const win = { console, performance, AbortController, AbortSignal, structuredClone, TextEncoder, TextDecoder, URL, queueMicrotask, atob, btoa, setTimeout, clearTimeout, Math, Date, document: { createElement: el, createElementNS: el, addEventListener() {}, body: el(), documentElement: el(), querySelector: () => null, getElementById: () => null, hidden: false }, navigator: { userAgent: 'node', hardwareConcurrency: 8 }, addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), localStorage: { getItem: () => null, setItem() {} }, requestAnimationFrame() {}, location: { search: '', hash: '' }, devicePixelRatio: 1, innerWidth: 1600, innerHeight: 900 };
  win.window = win.self = win.globalThis = win; const c = vm.createContext(win);
  vm.runInContext(read(new URL('vendor/three/three-0.188.0.min.js', ROOT)) + ';window.THREE=THREE;', c);
  const parts = fs.readdirSync(dir).filter(f => f.endsWith('.js') && f < '54-street-6').sort().map(f => read(new URL(f, dir))).join('\n');
  vm.runInContext(`(function(){'use strict';${parts}\n;V.height=()=>0;V.waterY=()=>-1;window.V=V;})();`, c, { filename: 'vale3d.js' });
  const ST = win.V.street; ST.own(); return { V: win.V, ST, win };
}
const r3 = (v) => +(+v).toFixed(3);
const boxOf = (ST, K) => { const k = ST.make(K, { id: 'a', name: K.named ? 'High Street' : '' }, 2), b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < k.P.length; i += 3) { if (k.WV[i / 3 * 4 + 3] === 1) continue; for (let a = 0; a < 3; a++) { b[a * 2] = Math.min(b[a * 2], k.P[i + a]); b[a * 2 + 1] = Math.max(b[a * 2 + 1], k.P[i + a]); } } return b; };
/** foot = what stops the feet (as said by the kind); full and h = measured on the finished shape; lo = how far above the ground a hanging thing begins. */
export function table(ST) { return Object.values(ST.K).map(K => { const b = boxOf(ST, K), empty = b[0] > b[1]; return ({ id: K.id, foot: K.foot.map(r3), full: empty ? K.foot.map(r3) : [r3(b[0]), r3(b[1]), r3(b[4]), r3(b[5])], h: r3(empty ? K.h : b[3]), ...(b[2] > .5 && !empty ? { lo: r3(b[2]) } : {}), body: K.body, on: K.on, face: K.face, ...(K.wall ? { wall: 1 } : {}), ...(K.span ? { span: 1 } : {}), ...(K.over ? { over: 1 } : {}), ...(K.named ? { named: 1 } : {}), ...(K.v ? { v: K.v } : {}), ...(K.lamp ? { lamp: 1 } : {}), ...(K.use ? { use: 1 } : {}) }); }); }
if (process.argv[1] && process.argv[1].endsWith('street-kinds.mjs')) {
  const { ST } = loadStreet(), T = table(ST); fs.writeFileSync(new URL('tools/island-v7/street-kinds.json', ROOT), '[\n' + T.map(q => JSON.stringify(q)).join(',\n') + '\n]\n'); console.log(T.length + ' street kinds');
  if (process.argv[2] === 'weigh') { const only = process.argv[3] && new RegExp(process.argv[3]), bad = []; let sum = 0;
    for (const K of Object.values(ST.K)) { if (only && !only.test(K.id)) continue; const out = []; for (const l of [0, 1, 2]) { const t = performance.now(), k = ST.make(K, { id: 'a', name: K.named ? 'High Street' : '' }, l), ms = performance.now() - t, b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < k.P.length; i += 3) for (let a = 0; a < 3; a++) { b[a * 2] = Math.min(b[a * 2], k.P[i + a]); b[a * 2 + 1] = Math.max(b[a * 2 + 1], k.P[i + a]); } out.push({ t: k.I.length / 3, ms, b }); sum += ms; }
      const b = out[0].b.map(v => +v.toFixed(2)); console.log(K.id.padEnd(22), out.map(q => String(Math.round(q.t)).padStart(6)).join(''), out.map(q => q.ms.toFixed(0).padStart(4)).join(''), ' x', b[0], b[1], ' y', b[2], b[3], ' z', b[4], b[5], ' said', K.w, K.d, K.h);
      if (b[3] > K.h + .06 || b[3] < K.h - .12) bad.push(K.id + ': tall ' + b[3] + ' said ' + K.h); if (!K.over && (b[1] - b[0] > K.w + .12 || b[5] - b[4] > K.d + .12)) bad.push(K.id + ': wide ' + (b[1] - b[0]).toFixed(2) + ' x ' + (b[5] - b[4]).toFixed(2) + ' said ' + K.w + ' x ' + K.d); if (out[0].t > 14000) bad.push(K.id + ': heavy ' + out[0].t); if (out[2].t > 700) bad.push(K.id + ': heavy far ' + out[2].t); if (b[2] < -.12 && !K.wall) bad.push(K.id + ': below the ground ' + b[2]); }
    console.log('\n' + bad.join('\n') + '\n' + sum.toFixed(0) + ' ms'); }
}
