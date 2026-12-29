// What your hands can do on the map: every kind with a deed of its own in the game (src/app/94-garden-zz-7act-5play.js, -6under.js), every thing the game knows by name, and the true bodies of the landmarks.
import { readFileSync, readdirSync } from 'node:fs'; const src = f => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
export const ACTS = new Set(['5play', '6under'].flatMap(f => [...src('src/app/94-garden-zz-7act-' + f + '.js').matchAll(/^([a-z0-9-]+)\|[A-Z]/gm)].map(m => m[1])).concat(JSON.parse(src('assets/garden/island-v5.json')).static.map(s => s.id), ['maypole']));
export const SOLIDS = JSON.parse(src('tools/island-v7/mark-solids.json'));
export const WALLS = JSON.parse(src('assets/garden/walls-v7.json'));
/** Where one stands to use a thing, before it was turned: kind -> [across, before it], as the game has it (V.USE in src/vale3d/53-play*.js). */
export const STANDS = new Map(readdirSync(new URL('../../src/vale3d/', import.meta.url)).filter(f => /^53-play.*[.]js$/.test(f)).flatMap(f => [...src('src/vale3d/' + f).matchAll(/USE(?:[.]([a-z]+)|\['([a-z-]+)'\]) = \{[^}]*?stand: \[(-?[\d.]+), (-?[\d.]+)\]/g)].map(m => [m[1] || m[2], [+m[3], +m[4]]])));
