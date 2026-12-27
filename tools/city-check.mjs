// The people of the city, checked (a dev tool, not a test suite): prints every mistake in the residents' tables, and who lives where.
//   node tools/city-check.mjs                    mistakes only (nothing to say: "no mistakes")
//   node tools/city-check.mjs --homes            and the count of homes by kind, district and use
//   node tools/city-check.mjs --who <id>         one resident in full, with the home they were given
//   node tools/city-check.mjs --say <id>         everything they can say, to read aloud
// It reads the page's own files and assets/garden/city-v7.json; no browser, about a second.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { gardenIsland } from '../lib/garden-island.mjs';
const root = dirname(dirname(fileURLToPath(import.meta.url))), src = (p) => readFileSync(join(root, p), 'utf8'), arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; };
const app = readdirSync(join(root, 'src/app')).filter(f => /^94-garden-city-(0|1who|4live)/.test(f)).sort(), d3 = readdirSync(join(root, 'src/vale3d')).filter(f => /^67b-/.test(f)).map(f => src('src/vale3d/' + f)).join('\n');
const cut = (file, from, to) => { const s = src(file), a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw Error('not found in ' + file + ': ' + from); return s.slice(a, b); };
const keysOf = (name) => { const a = d3.indexOf(name + ' = {'), at = d3.indexOf('{', a), out = {}; let depth = 0, i = at, line = ''; for (; i < d3.length; i++) { const c = d3[i]; if (depth === 1) line += c; if (c === '{' || c === '(' || c === '[') depth++; else if (c === '}' || c === ')' || c === ']') { depth--; if (!depth) break; } } for (const m of line.matchAll(/(?:^|[,{\s])([a-z0-9]+)\s*[:(]/g)) out[m[1]] = 1; return out; };
const models = {}; for (const m of d3.matchAll(/\b(?:thing|bit)\('([^']+)'/g)) models[m[1]] = 1;
const ctx = { console, Math, Object, Array, Map, Set, WeakMap, Number, String, JSON, Date, RegExp, Infinity, NaN, isFinite, parseFloat, parseInt, Uint8Array, Float32Array, Int32Array, Symbol };
ctx.window = { GardenCity7: JSON.parse(src('assets/garden/city-v7.json')) }; ctx.window.window = ctx.window; ctx.GardenIslandLayout = ctx.window.GardenIslandLayout = gardenIsland; vm.createContext(ctx);
const run = (name, code) => { try { vm.runInContext(code, ctx, { filename: name }); } catch (e) { console.log('LOAD ' + name + ': ' + String(e.stack).split('\n').slice(0, 3).join(' | ')); process.exitCode = 1; } };
const all = readdirSync(join(root, 'src/app')).filter(f => /^(94-garden-0(catalog|econ|island|shore)|97-profile-0kit)(-[a-z0-9-]+)?\.js$/.test(f)).sort().concat(app);   // one script, as the page has one scope
run('page', all.map(f => src('src/app/' + f)).join('\n;\n') + ';\n' + cut('src/app/94-garden-1core.js', 'const GARDEN_CROP_FLOOR', ';') + ';' + cut('src/app/94-garden-1core.js', 'function gardenCropSellEach', '/** What the market pays') + ';function gardenSellPrice(item){const [k,id]=String(item).split(":");if(k==="crop"){const p=gardenPlant(id);return p&&p.yield?Math.max(1,Math.round(gardenCropSellEach(p))):0}if(k==="decor"){const d=gardenDecor(id);return d?Math.floor(d.price/2):0}return item==="honey"?12:0}');
ctx.OPT = { models, templates: keysOf('C.TEMPLATES'), styles: keysOf('C.STYLES') }; const get = (code) => vm.runInContext(code, ctx);
const bad = get('cityCheck(OPT)'); console.log(bad.length ? bad.length + ' mistakes\n  ' + bad.join('\n  ') : 'no mistakes in ' + get('_cty.rows.size') + ' written residents');
if (process.argv.includes('--homes')) { const H = get('cityHomes()'), by = (f) => Object.entries(H.reduce((a, h) => { const k = f(h) || '-'; a[k] = (a[k] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join(', '); console.log(`${H.length} homes and shops. kind: ${by(h => h.kind)}\nuse: ${by(h => h.use)}\nlook: ${by(h => h.look)}\nwritten people: ${H.filter(h => (h.who || []).some(w => !/^m-/.test(w))).length} homes; people in all: ${new Set(H.flatMap(h => h.who || [])).size}`); const un = get('[..._cty.rows.keys()]').filter(id => !H.some(h => (h.who || []).includes(id))); if (un.length) console.log('no home found for: ' + un.join(', ')); }
if (arg('--who')) console.log(JSON.stringify({ home: get(`cityHomes().filter(h=>(h.who||[]).includes(${JSON.stringify(arg('--who'))})).map(h=>({id:h.id,use:h.use,kind:h.kind,street:h.street,up:h.up,tags:h.tags}))`), row: get(`cityResident(${JSON.stringify(arg('--who'))})`) }, null, 1));
if (arg('--say')) { const walk = (v, k) => typeof v === 'string' ? console.log('  ' + k.padEnd(18) + v) : v && typeof v === 'object' && Object.entries(v).forEach(([q, x]) => walk(x, /^\d+$/.test(q) ? k : (k ? k + '.' : '') + q)); walk((get(`_cty.rows.get(${JSON.stringify(arg('--say'))})`) || {}).lines, ''); }
