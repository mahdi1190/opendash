/* Puts the insides together in node, without a page: the 3D files (src/vale3d) and the game's own files about rooms (src/app) in one scope, with a page that
   answers everything and does nothing. For tools/inside-check.mjs.      const G = insides();  G.V (Vale3D), G.run(code) (in the game's own scope), G.missing (names nobody had) */
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
import { gardenIsland } from '../lib/garden-island.mjs'; import { gardenThingsScript, gardenIslandMoved } from '../lib/garden-things.mjs';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
/** The game's files the insides are ruled by, in the page's own order. */
const PAGE = /^94-garden-(?!vale3d|stage)|^97-profile-0kit/;
export function insides() {
  const any = () => new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator || k === 'then' ? undefined : k === 'width' || k === 'height' ? 512 : k === 'data' ? new Uint8ClampedArray(4 * 512 * 512) : any(), set: () => true, apply: () => any(), construct: () => any() });
  const quiet = { log() { }, warn() { }, error() { }, info() { } }, g = { console: quiet, performance, setTimeout: () => 0, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, AbortController, WeakRef, TextDecoder, TextEncoder, URL, queueMicrotask() { }, structuredClone, atob, btoa, requestAnimationFrame: () => 0, cancelAnimationFrame() { }, localStorage: { getItem: () => null, setItem() { } }, navigator: { hardwareConcurrency: 8, userAgent: '' }, matchMedia: () => ({ matches: false, addEventListener() { } }), addEventListener() { }, removeEventListener() { }, dispatchEvent() { } };
  g.document = { createElement: any, createElementNS: any, addEventListener() { }, removeEventListener() { }, dispatchEvent() { }, body: any(), head: any(), documentElement: any(), querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, hidden: false }; g.window = g; g.self = g; g.globalThis = g; const cx = vm.createContext(g), run = (c, f) => vm.runInContext(c, cx, { filename: f || 'page' }), missing = new Set();
  /* a name nobody has is a function that gives nothing: so the file it stands in can be read on */
  const load = (code, f, left) => { for (let i = 0; i < 400; i++) { try { return run(code, f); } catch (e) { const m = /^(\w+) is not defined/.exec(e.message); if (!m) { left.push(f + ': ' + e.message + ' ' + (String(e.stack).split('\n').find(l => l.includes(f + ':')) || '').trim()); return null; } missing.add(m[1]); g[m[1]] = Object.assign(function () { return null; }, { stub: 1 }); } } return null; };
  g.GardenCity7 = JSON.parse(read('assets/garden/city-v7.json')); run(gardenThingsScript(ROOT)); if (fs.existsSync(path.join(ROOT, 'assets/garden/city-ways7.json'))) g.GardenCityWays = JSON.parse(read('assets/garden/city-ways7.json')); g.GardenIslandLayout = gardenIslandMoved(gardenIsland, ROOT);
  run(read('vendor/three/three-0.188.0.min.js').replace(/^var THREE=/, 'globalThis.THREE='), 'three'); const left = [];
  const app = fs.readdirSync(path.join(ROOT, 'src/app')).filter(f => PAGE.test(f)).sort(); for (const f of app) load(read('src/app/' + f).replace(/^(const|let|class) (\w+)( extends| \{)?/gm, (q, a, b, c) => a === 'class' ? `var ${b} = class ${b}${c || ''}` : `var ${b}${c || ''}`), f, left);
  for (const m of missing) if (g[m] && g[m].stub) delete g[m]; missing.clear();
  const d = fs.readdirSync(path.join(ROOT, 'src/vale3d')).filter(f => f.endsWith('.js')).sort(); let V = null; load('globalThis.VF=(function(THREE){"use strict";\n' + d.map(f => read('src/vale3d/' + f)).join('\n') + '\nreturn V;})', 'vale3d', left); for (let i = 0; i < 300 && !V; i++) try { V = run('VF(THREE)'); } catch (e) { const m = /^(\w+) is not defined/.exec(e.message); if (!m) throw e; missing.add(m[1]); g[m[1]] = any(); }
  g.Vale3D = V; for (const m of missing) delete g[m]; missing.clear();
  const T = g.THREE, S = V.stage; S.scene = S.scene || new T.Scene(); S.actors = S.actors || new T.Group(); S.sun = S.sun || new T.DirectionalLight(); S.hemi = S.hemi || new T.HemisphereLight(); V.t = 1; for (const [k, f] of [['height', () => 0], ['waterY', () => -9]]) if (!V[k]) V[k] = f;   // (level ground outside: how it lies there is not looked at in here)
  try { V.inside.stage(); } catch (e) { left.push('stage: ' + e.message); }
  return { V, g, run, missing, left, THREE: T, app };
}
