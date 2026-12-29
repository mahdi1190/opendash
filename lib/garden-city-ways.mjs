// Who lives where in the city, the net of its streets and the posts people hold there (src/app/94-garden-city-*.js), worked out once here instead of by every
// player's computer (it takes a few seconds). Kept in assets/garden/city-ways7.json with a mark of everything it was made from: when the map, the plan
// or the residents have changed since, it is made again the next time the page is built. If that cannot be done the page works it out itself, slowly.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import vm from 'node:vm';
const FILE = 'assets/garden/city-ways7.json';
function inputs(root) { const app = readdirSync(join(root, 'src/app')).filter(f => /^94-garden-(city-(0|1who|4live)|world-1map6|world-1map7under|phys-1rules)|^94-garden-x-venue-/.test(f)).sort().map(f => 'src/app/' + f), dir = readdirSync(join(root, 'assets/garden')).filter(f => /^(city-v7\.json|island-v7\.json|island-v7-fields\.bin|floors-v7\.json|feet-v7\.json|walls-v7\.json|bodies-v7\.json|vale-.*\.json)$/.test(f)).sort().map(f => 'assets/garden/' + f); return app.concat(dir); }
function mark(root) { const h = createHash('sha1'); for (const f of inputs(root)) { const b = readFileSync(join(root, f)); h.update(f).update(/\.bin$/.test(f) ? b : b.toString('utf8').replace(/\r/g, '')); } return h.digest('hex').slice(0, 16); }
/** Which trades have a games hall behind their door (94-garden-x-venue-3halls.js), without the halls themselves. */
function venueStub(root) { const dir = readdirSync(join(root, 'src/app')).filter(f => /^94-garden-x-venue-/.test(f)).map(f => readFileSync(join(root, 'src/app', f), 'utf8')), uses = /const VENUE_USES = [^;]*;/.exec(dir.join('\n')), names = [...new Set([...dir.join('\n').matchAll(/vnHall\('([a-z]+)'/g)].map(m => m[1]))]; return uses && names.length ? `;${uses[0]};function gardenVenueFor(use){const k=VENUE_USES[use]||'';return ${JSON.stringify(names)}.includes(k)?{use:k}:null}` : ''; }
/** The page's own files run as the page runs them, as far as the city needs them. script: what gardenThingsScript gives. */
function make(root, island, script) {
  const src = (p) => readFileSync(join(root, p), 'utf8'), cut = (s, from, to) => { const a = s.indexOf(from), b = s.indexOf(to, a); if (a < 0 || b < 0) throw Error('not found: ' + from); return s.slice(a, b); }, core = src('src/app/94-garden-1core.js');
  const ctx = { console, performance, atob, Math, Object, Array, Map, Set, WeakMap, Number, String, JSON, Date, RegExp, Infinity, NaN, isFinite, parseFloat, parseInt, Uint8Array, Float32Array, Int32Array, Symbol, window: {} }; ctx.window.window = ctx.window; ctx.GardenIslandLayout = ctx.window.GardenIslandLayout = island; vm.runInNewContext(script, { window: ctx.window, Object }); ctx.window.GardenCityWays = null; vm.createContext(ctx);
  const files = readdirSync(join(root, 'src/app')).filter(f => /^(94-garden-0(catalog|econ|island|shore)|97-profile-0kit)(-[a-z0-9-]+)?\.js$|^94-garden-(world-1map6|world-1map7under|phys-1rules)\.js$/.test(f)).sort().concat(readdirSync(join(root, 'src/app')).filter(f => /^94-garden-city-(0|1who|4live)/.test(f)).sort());
  vm.runInContext(files.map(f => src('src/app/' + f)).join('\n;\n') + ';\n' + cut(core, 'const GARDEN_CROP_FLOOR', ';') + ';' + cut(core, 'function gardenCropSellEach', '/** What the market pays') + ';function gardenLooseOnMap(k){return !!GARDEN_LOOSE_MAP[k]}' + venueStub(root), ctx); return vm.runInContext('JSON.stringify(_ctyKeepAll())', ctx);
}
/** The kept file as it goes into the page ('null': none that fits). */
export { venueStub };
export function cityWaysJson(root, island, script) {
  let had = null, sha = ''; try { had = readFileSync(join(root, FILE), 'utf8').trim(); } catch (e) { had = null; } try { sha = mark(root); } catch (e) { return had || 'null'; } if (had && had.startsWith('{"sha":"' + sha + '"')) return had;
  try { const t = Date.now(), text = '{"sha":"' + sha + '",' + make(root, island, script).slice(1); try { writeFileSync(join(root, FILE), text + '\n'); } catch (e) { /* a folder nobody may write to: the page still gets it */ } console.log('[build] city ways made again (' + (Date.now() - t) + ' ms)'); return text; } catch (e) { console.warn('[build] city ways could not be made: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' ')); return 'null'; }
}
