// server/routes/garden-3d.mjs - the garden's 3D world (src/vale3d/*.js drawn with vendor/three), as one script.
//
//   GET /api/garden-3d.js   -> three.js, then every src/vale3d file in name order inside one function. Loaded by
//                              src/app/94-garden-vale3d.js the first time the garden opens; nothing else on the page waits for it.
//   GET /api/garden-3d-land -> the baked land (assets/garden/island-v6-fields.bin).
//
// Read-only: it joins files of the app itself, never anything named by the request. Kept in memory until a file changes.
import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const THREE_JS = join(ROOT, 'vendor', 'three', 'three-0.188.0.min.js'), DIR = join(ROOT, 'src', 'vale3d');
let kept = { key: '', body: '', tag: '' };

export async function garden3dScript() {
  const files = [THREE_JS, ...(await readdir(DIR)).filter(f => /^[\w.-]+\.js$/.test(f)).sort().map(f => join(DIR, f))];
  const key = (await Promise.all(files.map(async f => { const s = await stat(f); return s.size + ':' + s.mtimeMs; }))).join('|');
  if (kept.key === key) return kept;
  const [three, ...parts] = await Promise.all(files.map(f => readFile(f, 'utf8')));
  const body = `${three}\n;window.Vale3DBoot=function(){'use strict';\n${parts.join('\n')}\nreturn V;};\n`;
  kept = { key, body, tag: `"${createHash('sha256').update(body).digest('hex').slice(0, 24)}"` };
  return kept;
}

/** The baked land of the vale (heights, shores, paths), as the map maker wrote it: unpacked by V.unpackLand (src/vale3d/10-land.js). */
const LAND = join(ROOT, 'assets', 'garden', 'island-v6-fields.bin'); let land = { key: '', body: null, tag: '' };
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
  app.route({
    path: '/api/garden-3d.js', method: 'GET', methodError: 'GET only', quiet: true,
    handler: async (c) => {
      const s = await garden3dScript(), head = { ETag: s.tag, 'Cache-Control': 'private, no-cache' };
      if (String(c.req.headers['if-none-match'] || '') === s.tag) return c.send(304, '', 'text/javascript; charset=utf-8', head);
      c.send(200, s.body, 'text/javascript; charset=utf-8', head); return undefined;
    },
  });
}
