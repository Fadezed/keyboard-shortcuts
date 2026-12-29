// A keyboard's own shortcut must sit on the same physical key in every mode, and a key that clears a pairing must not say it pairs.
import { readFileSync, readdirSync } from 'node:fs';
import { flow, boardFor, kbCombos, kbMarks, fnKeys, chips } from '../src/render.js';
import { tidy } from '../src/tidy.js';
let bad = 0, n = 0; const check = (name, ok, got = '') => { n++; if (!ok) { bad++; console.log(`✗ ${name} ${got}`); } };
for (const f of readdirSync('data/keyboards')) {
  const kb = tidy(JSON.parse(readFileSync('data/keyboards/' + f, 'utf8'))), layout = flow(kb.rows), at = (l, c) => { const k = l.keys.find(k => k.code === c); return k && `${k.x},${k.y}`; };
  for (const { id } of kb.modes) {
    const shown = boardFor({ ...kb, layout }, id), was = kb.combos.filter(c => !c.modes?.length || c.modes.includes(id)), now = kbCombos(kb, id, shown);
    was.forEach((c, i) => c.k.forEach((k, j) => check(`${kb.id} ${id} ${c.t}: ${k} stays put`, at(layout, k) === at(shown, now[i].k[j]), `${at(layout, k)} -> ${at(shown, now[i].k[j])}`)));
    const marks = kbMarks(now, 'zh', layout.cols);
    now.filter(c => c.hold && /^清除/.test(c.t)).forEach(c => c.k.filter(k => marks.has(k)).forEach(k => check(`${kb.id} ${k} does not claim to pair`, !marks.get(k).text.join('').includes('配对') || /清除/.test(marks.get(k).text.join('')), marks.get(k).text)));
    if (kb.id === 'hhkb-hybrid') check(`HHKB ${id}: Alt outside, ◇ inside`, shown.keys.find(k => k.code === 'AltLeft').x < shown.keys.find(k => k.code === 'MetaLeft').x && shown.keys.find(k => k.code === 'AltRight').x > shown.keys.find(k => k.code === 'MetaRight').x);
  }
}
{ const a60 = tidy(JSON.parse(readFileSync('data/keyboards/nuphy-air60-v2.json', 'utf8'))), row = kbCombos(a60, 'mac').filter(c => c.via === 'Fn + Shift'); check('Fn + Shift + a whole row is two keys held, not a second Fn', row.length === 1 && [...fnKeys(row)].join() === 'Fn' && /class="fn">Fn<\/kbd><kbd>Shift<\/kbd>/.test(chips(row[0], flow(a60.rows), 'zh', 'mac')) && kbMarks(row, 'zh', 15).get('Digit1').text.join() === 'Shift +,F1' && kbMarks(row, 'zh', 15).get('Digit1').fn, JSON.stringify([...kbMarks(row, 'zh', 15)][0])); }
{ const kb = tidy(JSON.parse(readFileSync('data/keyboards/anne-pro-2.json', 'utf8'))), marks = kbMarks(kbCombos(kb, 'win'), 'zh', 15); check('Fn2 pairing is not shown on Fn + 1', !/配对/.test(marks.get('Digit1').text.join('')), marks.get('Digit1').text);
  const red = tidy(JSON.parse(readFileSync('data/keyboards/redragon-k530.json', 'utf8'))), back = kbMarks(kbCombos(red, 'win'), 'zh', 15).get('Backspace'); check('a key only Fn2 uses says so', back.text[0] === 'Fn2 +' && !back.fn, JSON.stringify(back));
  const link = kbCombos(red, 'win').filter(c => c.g === 'link'), esc = kbMarks(link, 'zh', 15).get('Escape'); check('Bluetooth on the K530 is held with Fn2, and the board shows that one', [...fnKeys(link)].join() === 'Fn2', [...fnKeys(link)]); check('a long press with Fn2 says it is long', /长按/.test(esc.text[0]), esc.text); }
// "Win + ↓, held" must not read as "hold ↓": on many boards that is the factory reset.
for (const [id, os, key, want] of [['ducky-one-3-sf', 'win', 'ArrowDown', 'Win + 长按'], ['epomaker-th96', 'win', 'Escape', 'Ctrl Alt'], ['akko-5087-v5-he', 'win', 'ContextMenu', 'Win + 长按'], ['akko-5087-v5-he', 'mac', 'ContextMenu', 'Opt + 长按'], ['akko-5087-v5-he', 'win', 'Escape', null]]) {
  const kb = tidy(JSON.parse(readFileSync(`data/keyboards/${id}.json`, 'utf8'))), layout = flow(kb.rows), got = kbMarks(kbCombos(kb, os, boardFor({ ...kb, layout }, os)), 'zh', 18, os).get(key)?.text[0] ?? null;
  check(`${id} ${os} ${key} names every key to hold`, got === want, got);
}
// What sits right of the space bar, as printed: one key for Cmd and Alt, and "opt|ctrl" as one word at a time.
for (const [id, mac, win] of [['melgeek-o2', 'Cmd Fn Opt', 'Alt Fn Ctrl'], ['melgeek-o2-mac', 'Cmd Opt', null], ['keychron-q1-max', 'Cmd Fn Ctrl', 'Alt Fn Ctrl'], ['nuphy-air75-v2', 'Cmd Fn Ctrl', 'Alt Fn Ctrl'], ['corsair-k65-plus', 'Cmd Fn Ctrl', 'Alt Fn Ctrl'], ['logitech-mx-keys', 'Cmd Fn Opt', 'Alt Fn Ctrl'], ['logitech-mx-mechanical', 'Cmd Fn Opt Ctrl', 'Alt Fn Win Ctrl'], ['keychron-k6', 'Cmd Fn1 Fn2', 'Ctrl Fn1 Fn2']]) {
  const kb = tidy(JSON.parse(readFileSync(`data/keyboards/${id}.json`, 'utf8')));
  for (const [os, want] of [['mac', mac], ['win', win]]) if (want) { const { keys } = boardFor({ ...kb, layout:flow(kb.rows) }, os), sp = keys.find(k => k.code === 'Space'), got = keys.filter(k => k.y === sp.y && k.x > sp.x && !/Arrow|Numpad/.test(k.code)).map(k => k.l).join(' '); check(`${id} ${os}: right of the space bar`, got === want, got); }
}
{ // Read from the keyboard itself: the codes are what it sends, so nothing is renamed.
  const kb = tidy(JSON.parse(readFileSync('data/keyboards/melgeek-o2.json', 'utf8'))), keys = boardFor({ ...kb, sent:true, layout:flow(kb.rows) }, 'mac').keys; check('codes read from the keyboard stay as they are', keys.some(k => k.code === 'AltRight') && !keys.some(k => k.code === 'MetaRight')); }
for (const f of readdirSync('data/keyboards')) { const kb = tidy(JSON.parse(readFileSync('data/keyboards/' + f, 'utf8'))); for (const { id } of kb.modes) { const c = boardFor({ ...kb, layout:flow(kb.rows) }, id).keys.map(k => k.code).filter(c => /^(Control|Alt|Meta)/.test(c)); check(`${kb.id} ${id}: no key twice`, new Set(c).size === c.length, c.filter((x, i) => c.indexOf(x) !== i)); } }
console.log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
