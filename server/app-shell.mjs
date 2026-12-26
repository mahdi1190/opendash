// Prepare only the app page; APIs and event streams keep their own responses.
import { readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGzip } from 'node:zlib';
import { CONFIG_TAG, cspFor, injectConfig, MIME, send } from './http.mjs';

function encodingFor(header) {
  const weights = new Map();
  for (const entry of String(header || '').split(',')) {
    const [name, ...params] = entry.trim().toLowerCase().split(';');
    if (!name) continue;
    const weight = params.map(p => p.trim()).find(p => p.startsWith('q='));
    const text = weight ? weight.slice(2).trim() : '1';
    const q = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(text) ? Number(text) : 0;
    weights.set(name, weights.has(name) ? Math.min(weights.get(name), q) : q);
  }
  const identity = weights.get('identity') ?? (weights.get('*') === 0 ? 0 : 1);
  const zipped = weights.get('gzip') ?? weights.get('*') ?? 0;
  return zipped > 0 && zipped >= identity ? 'gzip' : identity > 0 ? 'identity' : null;
}

/** Inline script blocks from this size up are delivered as files of their own (see splitScripts). */
const SPLIT_MIN_BYTES = 200 * 1024;
export const APP_SCRIPT_PATH = /^\/app\/([0-9a-f]{20})\.js$/;
/** A page load that asks for the one self-contained page (the offline copy: src/sw.js) sends this header. */
export const WHOLE_PAGE_HEADER = 'x-freeflo-page';
/**
 * index.html stays one self-contained file; the page a browser gets has its big inline scripts swapped for
 * <script src="/app/<sha256>.js">. An inline script is downloaded, hashed for the CSP and compiled again on every load; a file named by
 * its content is kept by the browser with its compiled code. Only blocks of the built page itself are ever served, by their hash.
 * Order and scope are unchanged (classic, parser-blocking scripts). -> { bytes, scripts: Map<hash, {bytes, zipped}> }
 */
export function splitScripts(bytes) {
  const OPEN = Buffer.from('<script>'), CLOSE = Buffer.from('</script>'), parts = [], scripts = new Map();
  let from = 0, at = 0;
  while ((at = bytes.indexOf(OPEN, at)) >= 0) {
    const start = at + OPEN.length, end = bytes.indexOf(CLOSE, start);
    if (end < 0) break;
    if (end - start >= SPLIT_MIN_BYTES) {
      const body = bytes.subarray(start, end), id = createHash('sha256').update(body).digest('hex').slice(0, 20);
      scripts.set(id, { bytes: body, zipped: null });
      parts.push(bytes.subarray(from, at), Buffer.from(`<script src="/app/${id}.js">`));
      from = end;
    }
    at = end + CLOSE.length;   // (past the block: a '<script>' inside its text is not a block)
  }
  parts.push(bytes.subarray(from));
  return { bytes: scripts.size ? Buffer.concat(parts) : bytes, scripts };
}

/** One built page and one injected public-config variant per server instance. */
export function createAppShell(file) {
  let source = null, page = null, whole = null, before = null;   // before: the last build's scripts, for a page still loading as a new build lands
  function current() {
    const stat = statSync(file), key = `${stat.size}:${stat.mtimeMs}:${stat.ctimeMs}`;
    if (!source || source.key !== key) {
      const built = readFileSync(file), split = splitScripts(built);
      if (source) before = source.scripts;
      source = { key, id: createHash('sha256').update(built).digest('hex').slice(0, 12), built, bytes: split.bytes, scripts: split.scripts, configAt: split.bytes.indexOf(CONFIG_TAG), csp: null, wholeCsp: null };
      page = whole = null;
    }
    return source;
  }
  function withConfig(bytes, at, cfg) {
    // Only the small config tag varies between requests for the same build.
    return at < 0 ? bytes : Buffer.concat([bytes.subarray(0, at), Buffer.from(injectConfig(CONFIG_TAG, cfg)), bytes.subarray(at + CONFIG_TAG.length)]);
  }
  function prepared(config) {
    const built = current(), cfg = { ...config, build: built.id }, key = JSON.stringify(cfg);
    if (!page || page.source !== built || page.key !== key) {
      if (!built.csp) built.csp = cspFor(built.bytes.toString('utf8'));
      page = { source: built, key, bytes: withConfig(built.bytes, built.configAt, cfg), csp: built.csp, zipped: null };
    }
    return page;
  }
  /** The self-contained page (asked for once in a while by the offline worker): made on demand, not kept beyond the config it was made for. */
  function preparedWhole(config) {
    const built = current(), cfg = { ...config, build: built.id }, key = JSON.stringify(cfg);
    if (whole && whole.source === built && whole.key === key) return whole;
    if (!built.wholeCsp) built.wholeCsp = cspFor(built.built.toString('utf8'));
    return (whole = { source: built, key, bytes: withConfig(built.built, built.built.indexOf(CONFIG_TAG), cfg), csp: built.wholeCsp, zipped: null });
  }
  /** Send p.bytes, gzipped once and shared (the first request streams it as it is compressed). */
  async function deliver(req, res, p, type, headers) {
    const encoding = encodingFor(req.headers['accept-encoding']);
    if (!encoding) return send(res, 406, 'No acceptable encoding', undefined, { Vary: 'Accept-Encoding' });
    let body = p.bytes;
    if (encoding === 'gzip') {
      headers['Content-Encoding'] = 'gzip';
      if (!p.zipped) {
        const stream = createGzip({ level: 1 }), chunks = [];
        p.zipped = new Promise((resolve, reject) => {
          stream.on('data', chunk => chunks.push(chunk));
          stream.once('end', () => resolve(Buffer.concat(chunks)));
          stream.once('error', error => { p.zipped = null; reject(error); });
        });
        // Start the first browser's parser as chunks arrive. Later requests
        // share the completed encoding, without repeating compression work.
        if (req.method !== 'HEAD') {
          send(res, 200, stream, type, headers);
          stream.end(p.bytes);
          await p.zipped;
          return;
        }
        stream.end(p.bytes);
      }
      body = await p.zipped;
    }
    headers['Content-Length'] = body.length;
    return send(res, 200, req.method === 'HEAD' ? '' : body, type, headers);
  }
  function respond(req, res, config) {
    const p = String(req.headers[WHOLE_PAGE_HEADER] || '') === 'whole' ? preparedWhole(config) : prepared(config);
    return deliver(req, res, p, MIME['.html'], { 'X-Dashboard-App': 'dashboard', Vary: `Accept-Encoding, ${WHOLE_PAGE_HEADER}`, 'Content-Security-Policy': p.csp });
  }
  /** One of the page's own big scripts by its hash; false when it is none of them. The name is the content, so it may be kept for good. */
  async function respondScript(req, res, id) {
    const s = current().scripts.get(id) || (before && before.get(id));
    if (!s) return false;
    await deliver(req, res, s, 'text/javascript; charset=utf-8', { Vary: 'Accept-Encoding', 'Cache-Control': 'private, max-age=31536000, immutable', 'Cross-Origin-Resource-Policy': 'same-origin' });
    return true;
  }
  return { buildId: () => current().id, respond, respondScript };
}
