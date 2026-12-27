// The map maker's own ground baker (tools/island-v7/ground.mjs), copied into the page so that a street, path, pond edge or house foot drawn by a player is laid by the very same rules.
// Two small changes: it gives way now and then (a generator), and a way may bring its own bond number. Run after every change of ground.mjs: node tools/make-found-bake.mjs
import { readFileSync, writeFileSync } from 'fs'; import { dirname, join } from 'path'; import { fileURLToPath } from 'url';
const R = join(dirname(fileURLToPath(import.meta.url)), '..'); let t = readFileSync(join(R, 'tools/island-v7/ground.mjs'), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, all) => { const n = t.split(a).length - 1; if (!n || n > 1 && !all) throw Error(n + ' x ' + a.slice(0, 70)); t = all ? t.split(a).join(b) : t.replace(a, () => b); };
t = t.slice(0, t.indexOf('/* ---------- into bytes ---------- */')); rep("import { clamp, lerp, sstep } from './raster.mjs';\n", ''); rep('export const ZS = .8, GK = 100, GR = 1.27;', 'const ZS = .8;');
rep('export function bakeGround(', 'export function* bakeGround('); rep('bond[k] = ix % 254 + 1', 'bond[k] = (w.bond || ix) % 254 + 1'); rep('put(k, d, gx, gz, s, t, a, w, h, pi, mi)); }', 'put(k, d, gx, gz, s, t, a, w, h, pi, mi)); yield; }'); rep('ang, w, 0); }); }', 'ang, w, 0); }); yield; }');
rep("out.kerbs = contour(G, road.d,", "yield; if (plan.noLines) return out; out.kerbs = contour(G, road.d,"); rep('export ', '', true);

// finer steps
rep('function wayField(G, way, reach, T, f) {', 'function* wayField(G, way, reach, T, f) { let since = 0;'); rep("const [tx, tz, len] = seg(i), a = L[i], b = L[i + 1], r =", "if (++since % 6 === 0) yield; const [tx, tz, len] = seg(i), a = L[i], b = L[i + 1], r =");
rep('for (const k of seen) { const q = k * 8; f(', 'let cnt = 0; for (const k of seen) { if (++cnt % 6000 === 0) yield; const q = k * 8; f(');
rep('wayField(G, W, R, T, (k, d', 'yield* wayField(G, W, R, T, (k, d'); rep('wayField(G, { line: l.line', 'yield* wayField(G, { line: l.line');
rep('const each = (a, m, f) => {', 'const each = function* (a, m, f) { let row = 0;'); rep('i <= Math.min(G.n - 1, G.px(x1) + 1); i++) { const x = G.x(i), z = G.x(j) * ZS, [d, gx, gz]', 'i <= Math.min(G.n - 1, G.px(x1) + 1); i++) { if (++row % 2500 === 0) yield; const x = G.x(i), z = G.x(j) * ZS, [d, gx, gz]');
rep('each(a, R, (k, d', 'yield* each(a, R, (k, d'); rep('if (a.minus) each(a, 6,', 'if (a.minus) yield* each(a, 6,');
rep('function contour(G, F, ok, kindOf, step = .32) {', 'function* contour(G, F, ok, kindOf, step = .32) {'); rep('for (let j = 1; j < n - 2; j++) for (let i = 1;', 'for (let j = 1; j < n - 2; j++) { if (j % 40 === 0) yield; for (let i = 1;'); rep('kindOf(k + n) || kindOf(k + n + 1)); } }', 'kindOf(k + n) || kindOf(k + n + 1)); } } }');
rep('out.kerbs = contour(', 'out.kerbs = yield* contour('); rep('out.copings = contour(', 'if (!plan.water) return out; yield; out.copings = yield* contour(');
writeFileSync(join(R, 'src/vale3d/57f-found-0bake.js'), `/* MADE BY tools/make-found-bake.mjs FROM tools/island-v7/ground.mjs. DO NOT EDIT: change that file and run the tool. */\nconst FoundBake = (() => {\n'use strict'; const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };\n${t}\nreturn { bakeGround, contour, flights, shapeGround, polySdf, halfOf, SURFACE, LAID };\n})();\n`);
console.log('57f-found-0bake.js', t.length);
