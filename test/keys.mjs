// A keyboard's own shortcut must sit on the same physical key in every mode, and a key that clears a pairing must not say it pairs.
import { readFileSync, readdirSync } from 'node:fs';
import { flow, boardFor, kbCombos, kbMarks, chips } from '../src/render.js';
import { tidy } from '../src/tidy.js';
let bad = 0, n = 0; const check = (name, ok, got = '') => { n++; if (!ok) { bad++; console.log(`✗ ${name} ${got}`); } };
for (const f of readdirSync('data/keyboards')) {
  const kb = tidy(JSON.parse(readFileSync('data/keyboards/' + f, 'utf8'))), layout = flow(kb.rows), at = (l, c) => { const k = l.keys.find(k => k.code === c); return k && `${k.x},${k.y}`; };
  for (const { id } of kb.modes) {
    const shown = boardFor({ ...kb, layout }, id), was = kb.combos.filter(c => !c.modes?.length || c.modes.includes(id)), now = kbCombos(kb, id, shown);
    was.forEach((c, i) => c.k.forEach((k, j) => check(`${kb.id} ${id} ${c.t}: ${k} stays put`, at(layout, k) === at(shown, now[i].k[j]), `${at(layout, k)} -> ${at(shown, now[i].k[j])}`)));
    const marks = kbMarks(now, 'zh', layout.cols);
    now.filter(c => c.hold && /^清除/.test(c.t)).forEach(c => c.k.forEach(k => check(`${kb.id} ${k} does not claim to pair`, !marks.get(k).text.join('').includes('配对') || /清除/.test(marks.get(k).text.join('')), marks.get(k).text)));
    if (kb.id === 'hhkb-hybrid') check(`HHKB ${id}: Alt outside, ◇ inside`, shown.keys.find(k => k.code === 'AltLeft').x < shown.keys.find(k => k.code === 'MetaLeft').x && shown.keys.find(k => k.code === 'AltRight').x > shown.keys.find(k => k.code === 'MetaRight').x);
  }
}
console.log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
