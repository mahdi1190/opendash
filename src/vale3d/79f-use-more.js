/* ============================================================
   USING THE COMMON THINGS (94-garden-zz-7act-7more.js): where the feet go and which pose, as in 79-use.js. Hands find what they hold by themselves (feel()).
   ============================================================ */
{
const PI = Math.PI, HP = PI / 2, USE = V.USE = V.USE || {}, M = (k, pose, z, o, pair) => { if (!USE[k]) USE[k] = Object.assign({ pose, stand: [0, z], face: PI, alt: [0, -z] }, o, pair ? { pair: Object.assign({ face: 0 }, pair) } : null); };
M('gas-lamp', 'lean', 0, { stand: [.3, .06], face: HP * .55, alt: null }, { stand: [-.3, -.06], face: HP * .55 + PI, pose: 'lean' }); M('promenade-lamp', 'lean', 0, { stand: [.33, .06], face: HP * .55, alt: null });
M('litter-bin', 'peer', .46); M('planter-tub', 'peer', .66); M('urn', 'peer', .52); M('street-clock', 'readup', .95); M('finger-post', 'readup', .95); M('lifebuoy-post', 'pull', .55); M('poster-column', 'readup', 1.05);
M('quay-bollard', 'sit', 0, { stand: [0, 0], face: 0, up: .5, alt: null });
M('tavern-table', 'sit', 0, { stand: [-.35, .52], up: .32, alt: null }, { stand: [-.2, -.52], face: 0, pose: 'sit', up: .32 });
M('cafe-set', 'sit', 0, { stand: [.297, .544], face: .5 + PI + .5, up: .34, alt: null }, { stand: [.86, -.12], face: -HP, pose: 'standsip' });
M('horse-trough', 'scoop', .62, {}, { stand: [.35, -.62], face: -.25, pose: 'toss' }); M('wind-chimes', 'reach', .56, { stand: [.2, .56] }, { stand: [.2, -.56], face: 0, pose: 'reach' });
M('beach-hut', 'pull', 1.28, { alt: null }); M('haystack', 'push', .98, {}, { stand: [.55, 1.75], face: PI + .3, pose: 'toss' });
for (const k of ['parcels', 'fruit', 'cheese', 'fish', 'vegetables', 'flowers', 'toys']) M('crates-' + k, k === 'flowers' ? 'peer' : 'reach', .68); M('crates-books', 'read', .7);
M('baskets', 'peer', .68); M('yard-sacks', 'heave', .7); M('log-pile', 'pull', .78); M('chopping-block', 'strike', .68, {}, { stand: [-.95, .1], face: HP, pose: 'scoop' });
M('beehive', 'listen', .72); M('bee-skep', 'listen', .66); M('bug-hotel', 'peer', .52); M('maypole', 'dance', 1.15, {}, { stand: [0, -1.15], face: 0, pose: 'dance' });
M('grave', 'hatoff', .7); M('standing-stone', 'reach', .6, {}, { stand: [0, -.6], face: 0, pose: 'reach' }); M('cairn-small', 'reach', .68); M('sundial', 'peer', .66);
M('old-anchor', 'heave', .62, { stand: [.4, .62] }, { stand: [-.45, .62], face: PI, pose: 'heave' }); M('net-poles', 'reach', .66); M('lobster-pots', 'peer', .78); M('rope-coil', 'pull', .68);
M('mushroom-ring', 'wish', 0, { stand: [.24, 0], face: 0, alt: null }, { stand: [-.24, 0], face: 0, pose: 'wish' }); M('shell-heap', 'pick', .6);
}
