// A minimal WebM (Matroska) writer: one VP8 / VP9 / AV1 video track from encoded chunks. Pure, Node >= 20, no dependencies.
//   webmFile({ width, height, codec: 'V_VP9', fps, chunks: [{ data: Buffer, ms, key }] }) -> Buffer
const num = (n) => { const b = []; do { b.unshift(n % 256); n = Math.floor(n / 256); } while (n > 0); return Buffer.from(b); };
const size = (n) => { for (let l = 1; l <= 8; l++) if (n < 2 ** (7 * l) - 1) { const b = Buffer.alloc(l); let v = n; for (let i = l - 1; i >= 0; i--) { b[i] = v % 256; v = Math.floor(v / 256); } b[0] |= 0x80 >> (l - 1); return b; } throw new Error('too big'); };
const el = (id, body) => { const d = Array.isArray(body) ? Buffer.concat(body) : typeof body === 'number' ? num(body) : typeof body === 'string' ? Buffer.from(body, 'utf8') : body; return Buffer.concat([Buffer.from(id, 'hex'), size(d.length), d]); };
const f64 = (v) => { const b = Buffer.alloc(8); b.writeDoubleBE(v); return b; };
export function webmFile({ width, height, codec, fps, chunks }) {
  const total = chunks.length * 1000 / fps, clusters = [], cues = [];
  const head = el('1a45dfa3', [el('4286', 1), el('42f7', 1), el('42f2', 4), el('42f3', 8), el('4282', 'webm'), el('4287', 4), el('4285', 2)]);
  const info = el('1549a966', [el('2ad7b1', 1000000), el('4489', f64(total)), el('4d80', 'Freeflo'), el('5741', 'Freeflo')]);
  const track = el('1654ae6b', el('ae', [el('d7', 1), el('73c5', 1), el('83', 1), el('86', codec), el('23e383', Math.round(1e9 / fps)), el('e0', [el('b0', width), el('ba', height)])]));
  // a cluster starts at each key frame, and before a block's 16-bit time would run out
  let cur = null;
  for (const c of chunks) {
    if (!cur || c.key || c.ms - cur.ms > 30000) { cur = { ms: Math.round(c.ms), blocks: [], key: c.key }; clusters.push(cur); }
    const h = Buffer.alloc(4); h[0] = 0x81; h.writeInt16BE(Math.round(c.ms) - cur.ms, 1); h[3] = c.key ? 0x80 : 0;
    cur.blocks.push(el('a3', Buffer.concat([h, c.data])));
  }
  const bodies = clusters.map(c => el('1f43b675', [el('e7', c.ms), ...c.blocks]));
  let at = info.length + track.length;
  clusters.forEach((c, i) => { if (c.key) cues.push(el('bb', [el('b3', c.ms), el('b7', [el('f7', 1), el('f1', at)])])); at += bodies[i].length; });
  return Buffer.concat([head, el('18538067', [info, track, ...bodies, el('1c53bb6b', cues)])]);
}
