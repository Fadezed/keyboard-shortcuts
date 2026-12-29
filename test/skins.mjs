// Every keyboard has a look of its own, and everything printed on it can be read.
import { readFileSync } from 'node:fs';
import { flow } from '../src/render.js';
import { SKINS } from '../src/skins.js';
import { PLAIN, look, capOf, contrast, mix } from '../src/look.js';
const { order } = JSON.parse(readFileSync('data/list.json', 'utf8'));
const css = readFileSync('src/style.css', 'utf8'); let bad = 0; const check = (ok, what) => { if (!ok) { bad++; console.log('✗', what); } };
for (const id of [...order, 'plain']) {
  const skin = id === 'plain' ? PLAIN : SKINS[id]; check(skin, `${id}: no look`); if (!skin) continue;
  const l = look(skin), read = (a, b, what, min = 4.5) => check(contrast(a, b) >= min, `${id}: ${what} ${a} on ${b} is ${contrast(a, b).toFixed(2)}`);
  l.caps.forEach((c, i) => { for (const [k, w] of [['print', 'print'], ['dim', 'print of an idle key'], ['fn', 'function']]) read(c[k], c.cap, `${l.names[i]} ${w}`); });
  read(l.accentPrint, l.accent, 'pressed key'); read(l.link, l.paper, 'link'); read(l.link, mix('#ffffff', l.accent, .1), 'picked row'); read('#525b64', l.paper, 'quiet text');
  for (const words of Object.keys(skin.on)) check(skin.caps[words], `${id}: no cap called ${words}`);
  l.caps.forEach((c, i) => check(css.includes(`.c${i}{`), `${id}: the style sheet has no colour ${i}`));
  if (id === 'plain') continue;
  const { keys, cols, rows } = flow(JSON.parse(readFileSync(`data/keyboards/${id}.json`, 'utf8')).rows), used = new Set(keys.map(k => capOf(skin, k.code)));
  check(used.size === l.names.length && !used.has(-1), `${id}: a cap colour nobody wears`);
  // Fn is what people look for: it must not blend in with the keys next to it.
  const fn = keys.find(k => k.code === 'Fn'); if (fn) { const cap = l.caps[capOf(skin, 'Fn')].cap, d = [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(cap.slice(i, i + 2), 16) - parseInt(l.accent.slice(i, i + 2), 16)), 0); check(d > 60, `${id}: Fn looks like its neighbours (${d})`); }
  for (const [kind, x, y, w, h] of skin.parts || []) { check(x + w <= cols + 1.1 && y + h <= rows, `${id}: ${kind} is off the board`); check(!keys.some(k => k.x < x + w - .01 && k.x + k.w > x + .01 && k.y < y + h - .01 && k.y + k.h > y + .01), `${id}: ${kind} covers a key`); }
}
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
