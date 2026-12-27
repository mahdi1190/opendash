// server/routes/garden-chess.mjs - Stockfish for the garden's chess tables (vendor/stockfish, GPL-3.0), run by the page as a worker.
//
//   GET /garden-chess.js    -> the engine's loader (the worker's script)
//   GET /garden-chess.wasm  -> the engine itself; the loader asks for it by its own address
//   GET /garden-go.js       -> our own Go player: the rules file itself (src/app/94-garden-zz-tables-0rulesgo.js), which is its own worker
//
// Read-only: three fixed files of the app. Only the worker's own policy allows WebAssembly; the page's stays as strict as it was.
// Used by src/app/94-garden-zz-tables-1fish.js. Kept by the browser and asked about again by its tag.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const CSP = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'";
const kept = {};
async function file(name) { return (kept[name] ||= await readFile(join(DIR, name)).then(body => ({ body, tag: `"${createHash('sha256').update(body).digest('hex').slice(0, 24)}"` }))); }

export default function register(app) {
  for (const [path, name, type] of [['/garden-chess.js', 'vendor/stockfish/stockfish-19-lite-single.js', 'text/javascript; charset=utf-8'], ['/garden-chess.wasm', 'vendor/stockfish/stockfish-19-lite-single.wasm', 'application/wasm'],
    ['/garden-go.js', 'src/app/94-garden-zz-tables-0rulesgo.js', 'text/javascript; charset=utf-8'],
    ['/garden-sound.js', 'src/app/94-garden-zz-sound-0dsp.js', 'text/javascript; charset=utf-8']]) app.route({
    path, method: 'GET', methodError: 'GET only', quiet: true,
    handler: async (c) => {
      const f = await file(name), head = { ETag: f.tag, 'Cache-Control': 'private, no-cache', 'Content-Security-Policy': CSP };
      if (String(c.req.headers['if-none-match'] || '') === f.tag) return c.send(304, '', type, head);
      c.send(200, f.body, type, head); return undefined;
    },
  });
}
