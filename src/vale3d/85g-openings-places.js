{
/** A recipe in one line: 'layout key=value +model@slot;opt:value'. Values: 3  a,b  x/y/z (a list)  p/q|r/s (lists). */
const val = (v) => (v.includes('|') ? v.split('|').map(q => q.split('/').map(val)) : v.includes('/') ? v.split('/').map(val) : v !== '' && !isNaN(v) ? +v : v === 'true' ? true : v);
const readRecipe = OP.read = (str) => { const r = { put: [] }; for (const t of str.trim().split(/\s+/)) { if (!r.L) { r.L = t; continue; } const plus = t[0] === '+', eq = t.indexOf('='); if (plus || t.startsWith('hero=')) { const [a, ...o] = t.slice(plus ? 1 : 5).split(';'), [m, sl] = a.split('@'), op = {}; for (const q of o) { const i = q.indexOf(':'); op[q.slice(0, i)] = q.slice(i + 1).includes('/') && q.slice(0, i) === 'cs' ? q.slice(i + 1).split('/') : val(q.slice(i + 1)); } r.put.push([m, sl ? (/^-?[\d.]+,/.test(sl) ? sl.split(',').map(Number) : sl) : 'hero', op]); } else { const k = t.slice(0, eq), v = t.slice(eq + 1); if (k.startsWith('cam.')) (r.cam || (r.cam = {}))[k.slice(4)] = val(v); else r[k] = val(v); } } return r; };
OP.recipe = (spec) => { const r = spec.recipe ? readRecipe(spec.recipe) : readRecipe('hill hero=castle'); r.ref = spec.ref; return r; };
}
