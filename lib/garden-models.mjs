// lib/garden-models.mjs - the garden's Blender models (assets/garden/models/*.vm, made by tools/blender/vale.py) as one line of script.
//
//   const { line, key } = await gardenModels(root)   line: `const VALE_MODELS={head:[...],data:'<base64>'};`
//
// Every script that builds the 3D garden (page and helpers, server/routes/garden-3d.mjs) begins with it, so a model is there at once
// wherever it is asked for: src/vale3d/20b-models.js reads it. One file a model keeps changes apart; they are joined here.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const kept = new Map();
export async function gardenModels(root, only = null) {   // only: those whose name matches (the opening scenes need the trees' crowns, nothing else)
  const dir = join(root, 'assets', 'garden', 'models'); let names = [];
  try { names = (await readdir(dir)).filter(f => /^[\w.~-]+\.vm$/.test(f) && (!only || only.test(f))).sort(); } catch { /* none yet */ }
  const key = (await Promise.all(names.map(async f => { const s = await stat(join(dir, f)); return f + ':' + s.size + ':' + s.mtimeMs; }))).join('|'), at0 = dir + (only || ''), was = kept.get(at0);
  if (was && was.key === key) return was;
  const head = [], blobs = []; let at = 0;
  for (const f of names) {
    const b = await readFile(join(dir, f)), n = b.readUInt32LE(0), h = JSON.parse(b.toString('utf8', 4, 4 + n)), body = b.subarray(4 + n);
    for (const p of h.parts) p.at += at;
    head.push(h); blobs.push(body); at += body.length;
  }
  const made = { key, line: `const VALE_MODELS={head:${JSON.stringify(head)},data:'${Buffer.concat(blobs).toString('base64')}'};` };
  kept.set(at0, made); return made;
}
