/* ============================================================
   ANYWHERE ELSE. A place with no line of its own (85g, 85h) is worked out here: what its name and tags say, which part of the world it lies in,
   and a seed from its name choose a kind of place (cathedral city, mill town, harbour, chalk downs, fen, moor, lake, seaside ...), the houses
   people build there, its trees, its hills and its light. The same place always looks the same; its neighbour looks different.
   ============================================================ */
{
const KIND = {
  cathedral: (q) => `vale town=1 hero=cathedral;top:${q.one('spire', 'square', 'square')};cross:${q.n(7, 11)};s:${q.n(9, 11) / 10}${q.stone} +bridge@left;l:9;n:2;h:1 nt=30 vz=${-q.n(32, 38)}`,
  minster: (q) => `river w=${q.n(6, 9)} bend=${q.n(2, 6)} up=${q.n(5, 12)} +cathedral@hill;s:.9;dx:-6;top:${q.one('square', 'spire')}${q.stone} +bridge@hero;l:22;n:${q.n(3, 5)} boats=rowboat*1,swan*3 ty=6`,
  mill: (q) => `canal +hump@hero;tx:1;c:#8f5a44 +chimney@left;h:${q.n(12, 17)} +chimney@far;h:${q.n(13, 18)} moor=narrowboat*3 boats=duck*4 sty=mill,${q.sty} nt=10`,
  harbour: (q) => `quay up=${q.n(7, 16)} hero=${q.one('church', 'lighthouse;h:7', 'church;tower:spire')} moor=${q.boat}*${q.n(4, 7)},rowboat*2 boats=dinghy*1 nt=12`,
  downs: (q) => `coast top=${q.n(9, 13)} rock=#f4f0e4 rock2=#ddd8c8 run=.5 hero=${q.one('lighthouse;h:6', 'windmill', 'cottagepair')} bg=downs trees=none beasts=sheep*7 flowers=60 boats=dinghy*2`,
  fen: (q) => `plain bg=flat hero=${q.one('windmill;kind:smock', 'windpump;h:8', 'church;tower:square')} reeds=20 trees=alder,willow nt=12 beasts=cow*6 birds=goose fog=1.4 crop=wheat/2/-18/-24/-6/1.4`,
  moor: (q) => `edge land=heath trees=birch nt=5 stones=12 hero=boulder;s:1.6 beasts=sheep*6 bfx=-14 bfz=-12 bg=moor folk=4 top=${q.n(8, 14)}`,
  lake: (q) => `lake bg=${q.hills} hero=${q.one('house;sty:' + q.sty0, 'boathouse', 'church')} trees=${q.trees} nt=28 boats=rowboat*2,swan*2 +jettywood@jetty`,
  seaside: (q) => `bay prom=1 beach=${q.n(8, 13)} +pier@pier;l:${q.n(26, 38)} head=${q.n(8, 18)} boats=dinghy*3 folk=15${q.r() < .4 ? ' +wheel@-20,-50;r:6' : ''}`,
  bay: (q) => `bay norows=${q.r() < .5 ? 1 : 0} beach=${q.n(9, 14)} head=${q.n(10, 20)} boats=dinghy*2,${q.boat}*1 trees=${q.trees} nt=20 folk=6`,
  village: (q) => `vale town=1 gap=${q.n(6, 14) / 10} hero=church;tower:${q.one('square', 'spire', 'shingle', 'round')}${q.stone} nt=34 beasts=${q.one('sheep*8', 'cow*6', 'horse*3')} vz=${-q.n(30, 38)}`,
  green: (q) => `pond town=1 trees=${q.trees} nt=30 boats=duck*6 +bench@fore hero=${q.one('tree', 'church', 'bandstand')} reeds=12 flowers=50`,
  market: (q) => `square hero=${q.one('townhall;tower:7;w:10', 'clocktower;h:9', 'church;tower:square')} +stall@left +stall@right +stall@fore;dx:-1 folk=20 nt=6 traffic=${q.one('bike*2', 'taxi*1,bus*1')} hw=8`,
  street: (q) => `street w=${q.n(19, 30) / 10} bend=${q.n(2, 7)} rise=${q.n(0, 5)} hero=${q.one('church;tower:spire', 'clocktower;h:8', 'church;tower:square')} storeys=${q.n(2, 4)} folk=14`,
  city: (q) => `bank farz=-24 norows=1 hero=skyline;n:${q.n(20, 32)};w:${q.n(54, 78)};h:${q.n(18, 30)};pal:${q.one('glass,stone', 'glass,white', 'stone,brick,glass')} +bridge@${q.one(-28, 26)},-9;l:42;n:5;h:3;ry:1.1 boats=ferry*1,dinghy*2 trees=${q.trees} nt=12 lit=1.4 ty=8`,
  cityhill: (q) => `hill up=5 r=40 hero=${q.one('needle;kind:pod;h:26', 'domed;r:3;s:1.2', 'needle;kind:lattice;h:22')} +skyline@-8,-66;n:28;w:96;h:${q.n(12, 22)} trees=${q.trees} nt=36 fields=0 lit=1.4`,
  castle: (q) => `hill up=${q.n(12, 20)} r=${q.n(24, 32)} crag=${q.n(4, 9) / 10} hero=castle;r:${q.n(6, 8)};keep:${q.n(5, 8)}${q.stone} town=${q.r() < .6 ? 1 : 0} nt=26`,
  hilltown: (q) => `hill up=${q.n(13, 20)} r=${q.n(26, 34)} town=1 hero=church;tower:bell nt=26 trees=${q.trees}`,
  suburb: (q) => `street w=3.4 bend=${q.n(4, 8)} gap=.5 storeys=2 sty=semi,${q.sty0} hero=church;tower:spire traffic=taxi*1,bike*1 trees=lime,apple nt=20 folk=7`,
  canyon: () => 'canyon dry=1 land=red rock=#c8693f rock2=#8f3f2a sand=#d8976a up=26 +hoodoo@hero;h:9 trees=none scrub=sage nscrub=16 folk=3 bg=mesa',
  desert: (q) => `plain land=desert bg=${q.one('dunes', 'mesa')} hero=${q.one('house;sty:mud', 'castle;c:#c89a68;tx:2')} trees=palm nt=12 riders=camel/3 folk=2 track=1`,
  temple: (q) => `hill up=${q.n(8, 15)} r=26 hero=${q.shrine} trees=${q.trees} nt=46 fields=0 fog=1.6 folk=6`,
  savanna: (q) => `plain land=prairie bg=${q.one('hills', 'mesa')} trees=acacia nt=18 hero=boulder;s:2 beasts=${q.one('giraffe*4,cow*4', 'elephant*5', 'cow*9')} folk=1 birds=kite fog=1.2`,
  jungle: (q) => `river soft=1 w=6 bend=5 norows=1 land=tropic trees=jungle,palm nt=70 hero=house;sty:stilt;dx:-11 boats=canoe*2 bg=${q.hills} fog=1.8 fields=0 birds=parrot`,
  fjord: (q) => `lake bg=fells bgs=1.9 lw=44 farz=-90 hero=house;sty:cabin trees=pine,birch nt=40 boats=ferry*1,rowboat*1 snowline=${q.n(34, 52)} land=alp`,
  alpine: (q) => `vale bg=${q.one('alps', 'peaks')} land=alp town=1 hero=church;tower:onion trees=pine nt=36 beasts=cow*7 flowers=100 snowline=${q.n(26, 40)}`,
  vineyard: (q) => `vale hero=${q.one('house', 'castle;cone:1;r:5', 'church;tower:bell')} crop=vines/8/-24/-22/-4/2.1 trees=${q.trees} nt=20 fields=1 bg=downs`,
  square: (q) => `square hero=${q.one('domed;r:2.4;w:12', 'townhall;tower:8;w:12', 'palace;w:18')} +fountain@mid;r:2 folk=18 nt=8 hw=11 traffic=${q.one('tram*1', 'taxi*2', 'bike*2')} paving=1`
};
/* where in the world: [test(lat, lon), houses, trees, hills, kinds of place, extras] ; the first that fits is used */
const box = (a, b, c, d) => (la, lo) => la >= a && la <= b && lo >= c && lo <= d;
const WORLD = [
  [box(49.8, 61, -11, 2), 'brick,cots,white', 'oak,lime,birch,hawthorn', 'hills', 'village,market,street,green,harbour,cathedral,suburb', ''],
  [box(55, 72, 4, 32), 'clap,cabin,haus', 'pine,birch', 'fells', 'fjord,harbour,village,square,lake', ''],
  [box(63, 67, -25, -13), 'clap,cabin', 'none', 'volcano', 'harbour,plain,lake', 'land=tundra'], [box(45.5, 48, 6, 16), 'chalet,haus', 'pine', 'alps', 'alpine,lake,hilltown', 'land=alp'],
  [box(47, 55, 2, 25), 'haus,timber,paris', 'lime,oak,birch', 'downs', 'square,minster,village,castle,vineyard,street', ''], [box(42, 51, -5, 8), 'paris,med,white', 'lime,cypress,oak', 'downs', 'vineyard,square,minster,village,street,castle', ''],
  [box(34, 46, -10, 30), 'med,spain,white', 'cypress,olive,umbrella', 'hills', 'hilltown,harbour,square,vineyard,bay,street', 'land=dry'], [box(44, 72, 25, 180), 'haus,soviet,stucco', 'birch,pine', 'hills', 'square,city,village,lake', ''],
  [box(30, 46, 126, 147), 'machiya,hanok,tube', 'apple,pine', 'peaks', 'temple,city,street,harbour,lake', ''], [box(18, 45, 97, 126), 'asia,tube', 'bamboo,willow,pine', 'karst', 'city,temple,lake,street', ''],
  [box(-11, 24, 92, 142), 'stilt,shophouse,tube', 'palm,jungle,banana', 'hills', 'temple,city,jungle,bay,harbour', 'land=tropic'], [box(5, 36, 66, 92), 'tube,pastel,mud', 'jungle,palm', 'hills', 'temple,market,city,lake,village', 'land=tropic'],
  [box(12, 42, 26, 66), 'mud,cube,bath', 'palm,cypress', 'mesa', 'desert,hilltown,city,square,canyon', 'land=desert'], [box(18, 36, -18, 35), 'mud,cube', 'palm', 'dunes', 'desert,hilltown,harbour,square', 'land=desert'],
  [box(-35, 18, -18, 52), 'hut,block,pastel', 'acacia,baobab', 'hills', 'savanna,city,bay,market,jungle', 'land=prairie'], [box(-48, -10, 112, 180), 'clap,bungalow,main', 'umbrella,oak', 'hills', 'bay,city,harbour,lake,village', 'land=dry'],
  [box(-25, 180, -180, -120), 'clap,lady,main', 'pine,redwood', 'peaks', 'city,lake,bay,harbour,village', ''], [box(24, 72, -120, -100), 'west,adobe,main', 'pine,sage', 'mesa', 'canyon,lake,city,alpine', 'land=dry'],
  [box(24, 72, -100, -50), 'clap,main,brown', 'oak,lime,pine', 'hills', 'city,village,lake,harbour,street', ''], [box(7, 28, -118, -58), 'pastel,spain,cube', 'palm,jungle', 'hills', 'square,bay,jungle,hilltown,city', 'land=tropic'],
  [box(-24, 13, -82, -34), 'pastel,spain,tube', 'jungle,palm', 'peaks', 'jungle,square,city,bay,hilltown', 'land=tropic'], [box(-56, -20, -76, -48), 'spain,stucco,main', 'pine,lime', 'alps', 'lake,square,city,village', 'land=steppe']
];
const UKISH = { north: ['grit,redbrick', 'moor'], peak: ['grit', 'moor'], south: ['flint,brick,timber', 'downs'], west: ['cots,white,thatch', 'downs'], wales: ['grit,white', 'fells'], scot: ['grit,white', 'fells'], ire: ['white,pastel,thatch', 'hills'], east: ['flint,pastel,brick', 'flat'], mid: ['timber,redbrick', 'hills'], lon: ['georg,brick,stucco', 'flat'] };
const REG = [[/scot|highland|glasgow|edinburgh|fife|argyll|orkney|shetland/, 'scot'], [/wales|gwent|powys|gwynedd|dyfed|glamorgan|clwyd|anglesey/, 'wales'], [/ireland|antrim|armagh|tyrone|kerry|cork|galway|dublin|donegal/, 'ire'], [/derbyshire|sheffield|peak/, 'peak'], [/york|lancashire|manchester|cumbria|durham|northumb|tyne|mersey|cheshire|humber|cleveland|leeds/, 'north'], [/norfolk|suffolk|cambridge|lincoln|essex|fens/, 'east'], [/devon|cornwall|somerset|dorset|gloucester|wiltshire|bristol|bath/, 'west'], [/london|middlesex/, 'lon'], [/warwick|worcester|hereford|shropshire|stafford|leicester|nottingham|northampton|rutland|midlands/, 'mid']];
const WORDS = [[/cathedral|minster|abbey/, 'cathedral,minster'], [/castle|fort|citadel/, 'castle'], [/canal|mill|cotton|textile|industrial/, 'mill'], [/pier|promenade|seaside|resort/, 'seaside'], [/harbour|harbor|port|quay|fishing|marina/, 'harbour'], [/chalk|cliff|seven sisters/, 'downs'], [/fen|broads|marsh|levels|polder/, 'fen'], [/moor|edge|tor\b|fell|crag/, 'moor'], [/lake|loch|lough|mere|tarn|reservoir|llyn/, 'lake'], [/beach|bay|cove|coast|island|isle/, 'bay'], [/market/, 'market'], [/skyline|downtown|city|metropol/, 'city,cityhill'], [/village|hamlet/, 'village,green'], [/suburb|estate/, 'suburb'], [/canyon|gorge|badland/, 'canyon'], [/desert|dune|oasis/, 'desert'], [/temple|shrine|pagoda|monastery|stupa/, 'temple'], [/vineyard|wine/, 'vineyard'], [/fjord/, 'fjord'], [/alps|alpine|mountain|ski/, 'alpine'], [/safari|savann|serengeti/, 'savanna'], [/rainforest|jungle|amazon/, 'jungle'], [/square|plaza|piazza/, 'square']];
/** What an unlisted place looks like: { ref, label, name, county, country, tags, lat, lon } -> a recipe in one line. */
OP.guess = (spec) => {
  const text = [spec.ref, spec.label, spec.name, spec.county, spec.country, [].concat(spec.tags || []).join(' ')].filter(Boolean).join(' ').toLowerCase(); if (!text && spec.lat == null) return null; const R = rng('any' + (spec.name || spec.label || spec.ref || '') + (spec.county || '') + (spec.lat == null ? '' : Math.round(spec.lat * 20) + ',' + Math.round((spec.lon || 0) * 20))), q = { r: R, one: (...a) => a[Math.floor(R() * a.length)], n: (a, b) => Math.round(lerp(a, b, R())) };
  /* a county we already know a view of: a place in it borrows that county's truth before inventing one */
  let W = null; const la = spec.lat, lo = spec.lon || 0, uk = /\buk\b|england|scotland|wales|\bgb\b|britain/.test(text) || spec.county || la != null && WORLD[0][0](la, lo); if (la != null) W = WORLD.find(w => w[0](la, lo)); if (!W) W = WORLD[0]; let [, sty, trees, hills, kinds, more] = W; if (uk) { const g = (REG.find(x => x[0].test(text)) || [0, 'south'])[1]; [sty, hills] = UKISH[g]; trees = g === 'scot' ? 'pine,birch' : 'oak,lime,hawthorn,birch'; kinds = { scot: 'lake,harbour,castle,street,moor', wales: 'lake,castle,village,harbour,moor', ire: 'lake,village,harbour,castle,street', peak: 'moor,village,mill,market', north: 'mill,moor,market,village,minster,street', east: 'fen,village,harbour,market,minster', west: 'village,harbour,cathedral,bay,castle', lon: 'city,street,square,suburb,market', mid: 'market,village,castle,mill,minster', south: 'village,downs,green,market,cathedral,suburb,seaside' }[g]; more = ''; }
  const w = WORDS.find(x => x[0].test(text)); if (w) kinds = w[1]; const kl = kinds.split(',').filter(k => KIND[k]), kind = kl[Math.floor(R() * kl.length)] || 'village'; Object.assign(q, { sty, sty0: sty.split(',')[0], trees, hills, boat: /tropic/.test(more) ? 'dhow' : 'fishing', stone: uk ? ';c:' + q.one('#cbb890', '#b8a888', '#c4b08a', '#a89a80') : ';c:' + q.one('#e8d8b4', '#d8c49c', '#f0e6cc'), shrine: /machiya/.test(sty) ? 'pagoda;n:5' : /asia/.test(sty) ? 'pagoda;n:7' : /stilt/.test(sty) ? 'wat' : 'stupa' });
  let s = KIND[kind](q); const add = (k, v) => { if (v && !new RegExp('(^| )' + k + '=').test(s)) s += ` ${k}=${v}`; }; add('sty', sty); add('trees', trees); if (kind !== 'city') add('bg', hills); for (const e of more.split(' ')) if (e) add(...e.split('=')); add('seed', (R() * 99).toFixed(2)); return s;
};
}
