// Checks every data file against data/SCHEMA.md. Exits 1 on an error.
import { readFileSync, readdirSync } from 'node:fs';
import { flow, GROUPS, isMod } from '../src/render.js';
import { untold } from '../src/keys-en.js';
import { actOf, tidy } from '../src/tidy.js';
const err = [], warn = [], load = d => readdirSync(d).filter(f => f.endsWith('.json')).map(f => [f, JSON.parse(readFileSync(`${d}/${f}`, 'utf8'))]);
const ids = new Map(), plain = s => s.toLowerCase().replace(/[\s_·-]+/g, '');
for (const [f, k] of load('data/keyboards')) {
  const e = m => err.push(`${f}: ${m}`), w = m => warn.push(`${f}: ${m}`);
  if (f !== k.id + '.json') e('id is not the file name');
  for (const p of ['name', 'nameEn', 'rows', 'combos', 'sources']) if (!k[p]?.length) e('no ' + p);
  if (!['mechanical', 'magnetic', 'membrane', 'scissor', 'capacitive'].includes(k.type)) e('type ' + k.type); if (!k.brand || !k.brandEn) e('no brand');
  if (!/^[a-z0-9-]+$/.test(k.id)) e('id'); k.sources.forEach(s => s.kind === 'photo' ? s.url && e('photo with a url') : /^https?:\/\//.test(s.url) || e('source url ' + s.url));
  k.sources.forEach(s => { if (!['official-manual', 'official-page', 'scan', 'review', 'third-party', 'photo'].includes(s.kind)) e('source kind ' + s.kind); if (s.gone && !/^20\d\d-\d\d-\d\d$/.test(s.gone)) e('gone is not a day: ' + s.gone); });
  if (/[\u4e00-\u9fff]/.test(k.nameEn)) e('Chinese in the English name');
  const L = flow(k.rows), codes = L.keys.map(x => x.code), dup = codes.filter((c, i) => codes.indexOf(c) !== i && c !== 'Fn'); // some boards have two Fn keys
  if (untold(k).length) e('no English for the key ' + untold(k));
  if (dup.length) e('key twice: ' + dup); if (!codes.includes('Fn') && k.combos.some(c => c.fn !== false)) e('no Fn key');
  const wide = k.rows.map(r => +r.reduce((s, x) => s + x[1], 0).toFixed(2)); if (new Set(wide).size > 1) w('row widths ' + wide.join(' '));
  if (k.keys && Math.abs(k.keys - codes.length) > 0) w(`says ${k.keys} keys, draws ${codes.length}`);
  const seen = new Map();
  k.combos.forEach((c, i) => {
    if (!GROUPS[c.g]) e(`combo ${i} group ${c.g}`); if (!c.t || !c.tEn) e(`combo ${i} no text`); if (!['manual', 'two', 'one'].includes(c.sure)) e(`combo ${i} sure ${c.sure}`);
    c.k.forEach(x => codes.includes(x) || e(`combo ${i} ${c.t}: ${x} is not on the board`)); if (!c.src?.length || c.src.some(s => !k.sources[s])) e(`combo ${i} source`);
    if (c.sure === 'manual' && !c.src.some(s => /^official|^scan/.test(k.sources[s]?.kind))) e(`combo ${i} ${c.t}: "manual" without an official source`);
    if (/出厂|清除(?!键)/.test(c.t) && !c.danger) e(`combo ${i} ${c.t}: not marked danger`);
    for (const m of c.modes?.length ? c.modes : (k.modes || [{ id:'win' }]).map(m => m.id)) { const id = [m, c.fn !== false && (c.via || 'Fn'), !!c.hold, ...(c.each ? ['each'] : []), ...c.k].join(); if (seen.has(id)) e(`combo ${i} ${c.t} same keys as ${seen.get(id)}`); seen.set(id, c.t); }
  });
  // A mode src/tidy.js does not know takes its shortcuts off the page. Phones are left out on purpose.
  const shown = new Set(tidy(k).modes.map(m => m.id)), PHONES = ['ios', 'android', 'and'];
  for (const [i, c] of k.combos.entries()) for (const m of c.modes || []) if (!(k.modes || []).some(x => x.id === m)) e(`combo ${i} ${c.t} belongs to ${m}, which the file does not list under modes`);
  for (const m of k.modes || []) if (!shown.has(m.id) && !PHONES.includes(m.id)) e(`mode ${m.id} is not in src/tidy.js: its shortcuts would not show`);
  (k.usb || []).forEach(u => {
    if ((u.vid && !Number.isInteger(u.vid)) || (u.pid && !Number.isInteger(u.pid))) e('vid or pid is not a number');
    if (u.productName && !u.shared && ![k.name, k.nameEn, ...(k.aliases || [])].filter(Boolean).some(w => plain(u.productName).includes(plain(w.split(/\s+/).at(-1))))) e(`"${u.productName}" does not name the model: mark it shared`);
    const id = u.vid && `${u.vid}:${u.pid}`; if (!id || u.shared) return;
    if (ids.has(id) && ids.get(id) !== k.id) e(`usb id ${id} is also on ${ids.get(id)}: mark both shared`); ids.set(id, k.id);
  });
  if (k.reset && !(k.reset.how && k.reset.howEn && k.reset.src?.length && k.reset.src.every(s => /^official/.test(k.sources[s]?.kind)))) e('reset needs how, howEn and an official source'); if (k.reset && k.combos.some(c => /恢复出厂/.test(c.t))) e('reset and a combination that resets: keep one');
  if (k.lights) { if (!/^https:\/\//.test(k.lights)) e('lights is not a link'); k.combos.filter(c => c.g === 'light' && actOf(c.t) === undefined).forEach(c => e(`light key "${c.t}": tidy.js does not know what it does`)); }
  const n = s => k.combos.filter(c => c.sure === s).length;
  console.log(`${k.id.padEnd(22)} ${String(codes.length).padStart(3)} keys  ${String(k.combos.length).padStart(3)} combos  manual ${n('manual')} two ${n('two')} one ${n('one')}  conflicts ${k.conflicts?.length || 0}  usb ${k.usb?.filter(u => u.vid).length || 0}`);
}
// The number of models whose lights a page can change is in both introductions.
const lit = load('data/keyboards').filter(([, k]) => k.lights).length; for (const [f, says] of [['README.md', `on the pages of ${lit} models`], ['README.zh-CN.md', `的 ${lit} 款在型号页上`]]) if (!readFileSync(f, 'utf8').includes(says)) err.push(`${f}: ${lit} models have lights a page can change, it says another number`);
for (const [f, a] of load('data/apps')) {
  const seen = { mac:new Map(), win:new Map() }; let n = 0;
  a.groups.forEach(g => g.items.forEach(it => { n++; for (const o of ['mac', 'win']) { const s = it[o + 'Seq'] || (it[o] && [it[o]]); if (!s) continue; const id = s.map(x => [...x].sort().join('+')).join(' '); if (seen[o].has(id)) err.push(`${f}: ${o} ${id} is both ${seen[o].get(id)} and ${it.t}`); seen[o].set(id, it.t); s.flat().forEach(c => /^(Key[A-Z]|Digit\d|F\d+|Numpad\w+|Arrow(Up|Down|Left|Right)|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|Space|Enter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|PrintScreen|CapsLock|ContextMenu)$/.test(c) || isMod(c) || err.push(`${f}: ${it.t} code ${c}`)); } if (!it.mac && !it.win && !it.macSeq && !it.winSeq) err.push(`${f}: ${it.t} has no keys`); }));
  console.log(`${f.padEnd(22)} ${n} shortcuts, mac ${seen.mac.size}, win ${seen.win.size}`);
}
warn.forEach(x => console.log('?', x)); err.forEach(x => console.log('✗', x)); if (err.length) process.exit(1);
