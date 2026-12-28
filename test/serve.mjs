// Serves dist/ the way nginx does, with the site's favicon left out. PORT=4173 by default, this Mac only.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const type = { '.html':'text/html; charset=utf-8', '.js':'application/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.xml':'application/xml', '.svg':'image/svg+xml' };
export const serve = port => new Promise(ok => { const s = createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join('dist', p)); r.writeHead(200, { 'content-type':type[extname(p)] || 'application/octet-stream', 'cache-control':'no-store', 'content-security-policy':"base-uri 'self'; object-src 'none'; form-action 'self'; frame-ancestors 'self'" }); r.end(b); }
  catch { r.writeHead(404); r.end('404'); }
}).listen(port, '127.0.0.1', () => ok(s)); });
if (import.meta.url === `file://${process.argv[1]}`) { const port = +process.env.PORT || 4173; await serve(port); console.log(`http://localhost:${port}/zh/keyboard-shortcuts/`); }
