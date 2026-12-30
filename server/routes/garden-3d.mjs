// server/routes/garden-3d.mjs - the app's 3D worlds (src/vale3d/*.js drawn with vendor/three), each as one script.
//
//   GET /api/garden-3d.js    -> three.js, then the garden's src/vale3d files in name order inside one function. Loaded by
//                               src/app/94-garden-vale3d.js the first time the garden opens; nothing else on the page waits for it.
//   GET /api/garden-3d-work.js -> three.js and the few garden files that make numbers and pictures out of nothing, for the helpers
//                               beside the page (web workers: src/vale3d/09-work.js).
//   GET /api/garden-3d-cut.js  -> the same with everything that cuts landmarks and street things, for the two helpers that cut them.
//   GET /api/openings-3d.js  -> the day's opening scenes: a much smaller set (its own files, 85*, and the few the garden shares
//                               with it). Everything, three.js included, stays inside Opening3DBoot, so it never meets the garden's copy.
//   GET /api/garden-3d-land -> the baked land (assets/garden/island-v7-fields.bin).
//
// Read-only: it joins files of the app itself, never anything named by the request. Kept in memory until a file changes.
import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { asciiJs } from '../../lib/ascii-js.mjs';
import { gardenModels } from '../../lib/garden-models.mjs';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const THREE_JS = join(ROOT, 'vendor', 'three', 'three-0.188.0.min.js'), DIR = join(ROOT, 'src', 'vale3d');
const OPENING = /^85/, SHARED = /^(00|05|20b?|30b?|50|85|90)-|^85/;   // the openings' own files; and the garden's few they build on
const ONCE = '00-a-three.js';   // what three.js itself learns: once for the page, outside the garden's function (inside, three.js would keep the first garden alive)
const HELPER = /^(00-a-three|00-core|09-work|10-land|10b-water|12-street|20-kit|20b-models|30-nature|30b-crowns|31-flora|32-cliff|32-rock)\.js$/;
const CUTTER = /^(00|05|09|1|20|21|22|3|50|51|52|53|54)/;   // (whatever a landmark or a street thing is made with, and nothing that needs the game)
const DROPPED = new Set(['79-fade.js']);   // files older versions had. An updater before 4.2.6 left them lying here, and one of them stops the whole garden; since then lib/updater.mjs takes them away (PRUNE_DIRS)
const kept = {};

async function script(name, wants, wrap) {
  const files = [THREE_JS, ...(await readdir(DIR)).filter(f => /^[\w.-]+\.js$/.test(f) && !DROPPED.has(f) && wants(f)).sort().map(f => join(DIR, f))];
  const key = (await Promise.all(files.map(async f => { const s = await stat(f); return s.size + ':' + s.mtimeMs; }))).join('|');
  const models = await gardenModels(ROOT, name === 'openings' ? /^crown\./ : null), whole = key + '|' + models.key;   // (the shapes made in Blender: assets/garden/models)
  if (kept[name] && kept[name].key === whole) return kept[name];
  const [three, ...parts] = await Promise.all(files.map(f => readFile(f, 'utf8')));
  const at = files.slice(1).findIndex(f => f.endsWith(ONCE)), once = at < 0 ? '' : parts.splice(at, 1)[0];
  const body = asciiJs(wrap(three, models.line + '\n' + parts.join('\n'), once));
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 24);
  return (kept[name] = { key: whole, body: name === 'garden' ? `${body}window.Vale3DTag='${hash}';\n` : body, tag: `"${hash}"` });   // (the tag: pictures made with this code are kept under it, src/vale3d/57f-found-4build.js)
}
export const garden3dScript = () => script('garden', f => !OPENING.test(f), (three, src, once) => `${three}\n;(function(){'use strict';\n${once}\n})();window.Vale3DBoot=function(){'use strict';\n${src}\nreturn V;};\n`);
export const openings3dScript = () => script('openings', f => SHARED.test(f), (three, src, once) => `window.Opening3DBoot=function(){var THREE,was=window.Vale3D;\n${three}\n;return (function(){'use strict';\n${once}\n${src}\nwindow.Vale3D=was;return V;})();};\n`);

const beside = (three, src, once) => `self.window=self;self.document={createElement:()=>new OffscreenCanvas(1,1)};\n${three}\n;(function(){'use strict';\n${once}\n${src}\nonmessage=(e)=>{const m=e.data;Object.assign(self,m.world||{});V.job(m,(q,t)=>postMessage(q,t||[])).catch(x=>postMessage({failed:m.job,why:String(x&&x.message||x)}));};})();\n`;
export const helpers3dScript = () => script('helpers', f => HELPER.test(f), beside), cutters3dScript = () => script('cutters', f => CUTTER.test(f), beside);

/** The baked land of the vale (heights, shores, paths), as the map maker wrote it: unpacked by V.unpackLand (src/vale3d/10-land.js). */
const LAND = join(ROOT, 'assets', 'garden', 'island-v7-fields.bin'); let land = { key: '', body: null, tag: '' };
async function garden3dLand() { const s = await stat(LAND), key = s.size + ':' + s.mtimeMs; if (land.key === key) return land; const body = await readFile(LAND); land = { key, body, tag: `"${createHash('sha256').update(body).digest('hex').slice(0, 24)}"` }; return land; }

export default function register(app) {
  app.route({
    path: '/api/garden-3d-land', method: 'GET', methodError: 'GET only', quiet: true,
    handler: async (c) => {
      const s = await garden3dLand(), head = { ETag: s.tag, 'Cache-Control': 'private, no-cache' };
      if (String(c.req.headers['if-none-match'] || '') === s.tag) return c.send(304, '', 'application/octet-stream', head);
      c.send(200, s.body, 'application/octet-stream', head); return undefined;
    },
  });
  for (const [path, make] of [['/api/garden-3d.js', garden3dScript], ['/api/openings-3d.js', openings3dScript], ['/api/garden-3d-work.js', helpers3dScript], ['/api/garden-3d-cut.js', cutters3dScript]]) app.route({
    path, method: 'GET', methodError: 'GET only', quiet: true,
    handler: async (c) => {
      const s = await make(), head = { ETag: s.tag, 'Cache-Control': 'private, no-cache' };
      if (String(c.req.headers['if-none-match'] || '') === s.tag) return c.send(304, '', 'text/javascript; charset=utf-8', head);
      c.send(200, s.body, 'text/javascript; charset=utf-8', head); return undefined;
    },
  });
}
