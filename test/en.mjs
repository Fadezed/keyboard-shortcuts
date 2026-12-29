// Finds words on keycaps that would break in the middle. SIZE=1180x820 and LANG_DIR='' (English) by default; ja/ and ko/ for the others.
import { readdirSync } from 'node:fs';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
const DIR = process.env.LANG_DIR || '', PORT = 4199 + ['', 'ja/', 'ko/'].indexOf(DIR) + (+(process.env.BASE_PORT || 4180) - 4180);
if (!['', 'ja/', 'ko/'].includes(DIR)) { console.log('✗ LANG_DIR is ja/ or ko/, not', DIR); process.exit(1); }
const s = await serve(PORT), b = await launch(false), found = new Map(), [w, h] = (process.env.SIZE || '1180x820').split('x').map(Number);
const ids = readdirSync('data/keyboards').map(f => f.slice(0, -5));
await Promise.all([0, 1, 2, 3].map(async () => { const p = await b.page(); await p.size(w, h); while (ids.length) { const id = ids.shift(); await p.go(`http://localhost:${PORT}/${DIR}${id}/`);
  for (const x of JSON.parse(await p.ev(`(()=>{const out=new Set();document.querySelectorAll('#seg button').forEach((_,i)=>{document.querySelectorAll('#seg button')[i].click();document.querySelectorAll('.key .f').forEach(f=>{f.style.wordBreak='keep-all';f.style.overflowWrap='normal';if(f.scrollWidth>f.clientWidth+1||f.scrollHeight>f.clientHeight+2)out.add(f.innerText.replace(/\\n/g,' '))})});return JSON.stringify([...out])})()`))) found.set(x, [...(found.get(x) || []), id]); } }));
console.log(found.size ? [...found].map(([t, i]) => `✗ ${t}  (${i.join(', ')})`).join('\n') : '✓ no word is broken'); await b.close(); s.close(); process.exit(found.size ? 1 : 0);
