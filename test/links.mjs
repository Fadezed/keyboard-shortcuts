// Opens every link to a maker that the pages show, and prints the ones that do not open. Needs a build and the network; not part of `npm test`, since another site being down says nothing about this one.
import { readFileSync, readdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
const links = new Map();
for (const d of readdirSync('dist/zh', { withFileTypes:true })) if (d.isDirectory()) { const m = /<p id="source"><a class="txt" href="(https?:[^"]+)"/.exec(readFileSync(`dist/zh/${d.name}/index.html`, 'utf8')); if (m) { const u = m[1].replaceAll('&#39;', "'").replaceAll('&amp;', '&'); links.set(u, [...links.get(u) || [], d.name]); } }
const hosts = new Map(); for (const u of links.keys()) { const h = new URL(u).host; hosts.set(h, [...hosts.get(h) || [], u]); }
// With curl, which reads the certificates of some makers the way a browser does and node does not. The first bytes are enough. A second try for what may have been a hiccup.
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';
const open = (u, again = 1) => new Promise(done => execFile('curl', ['-sL', '-m', '25', '-A', UA, '-r', '0-200', '-o', '/dev/null', '-w', '%{http_code} %{errormsg}', u], (_, out) => { const [code, ...why] = out.trim().split(' '); if (/^(2|416)/.test(code)) done(200); else if (again && code !== '404') open(u, 0).then(done); else done(code === '000' ? 'no answer: ' + why.join(' ') : code); }));
const bad = []; let done = 0;
// Two at a time from one maker, every maker at once.
await Promise.all([...hosts.values()].flatMap(list => [0, 1].map(async () => { while (list.length) { const u = list.shift(), s = await open(u); done++; if (s !== 200) bad.push([s, u]); } })));
// 403 and 429 can also mean that the site does not like scripts: look at those in a browser.
for (const [s, u] of bad.sort((a, b) => String(a[0]).localeCompare(b[0]) || a[1].localeCompare(b[1]))) console.log(s, u, links.get(u).join());
console.log(`${done} links, ${bad.length} did not open`); process.exit(bad.length ? 1 : 0);
