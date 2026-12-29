// The boards people build themselves, as they answer over VIA: is the picture the case they are in?
import { fromKeymap, renumber } from '../src/hid.js';
const A = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], K = Object.fromEntries([...A.map((c, i) => [c, 4 + i]), ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => [n, 30 + i]), ...['Ent', 'Esc', 'Bsp', 'Tab', 'Spc', '-', '=', '[', ']', '\\', '#', ';', "'", '`', ',', '.', '/', 'Cap'].map((c, i) => [c, 40 + i]), ...Array.from({ length:12 }, (_, i) => ['F' + (i + 1), 58 + i]), ...['Prt', 'Scr', 'Pau', 'Ins', 'Hom', 'PgU', 'Del', 'End', 'PgD', '>', '<', 'v', '^', 'Num', 'n/', 'n*', 'n-', 'n+', 'nE', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n0', 'n.'].map((c, i) => [c, 70 + i]), ['Mnu', 101], ...['LC', 'LS', 'LA', 'LG', 'RC', 'RS', 'RA', 'RG'].map((c, i) => [c, 224 + i]), ['Mute', 168], ['_', 0]]);
const N = '1 2 3 4 5 6 7 8 9 0 - = Bsp', Q = 'Tab Q W E R T Y U I O P [ ] \\', S = "Cap A S D F G H J K L ; ' Ent", Z = 'LS Z X C V B N M , . / RS', F = 'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12';
const NEW = 0x5220, OLD = 0x5100;
function read(rows, { mo = NEW, proto = 12, mix } = {}) {
  let cells = [], base = [];
  rows.forEach((r, y) => r.split(' ').forEach((c, x) => { const m = /^M(\d)$/.exec(c); if (c !== '_') { cells.push([y, x]); base.push(m ? mo | +m[1] : c === 'Cap/M1' ? 0x4100 | K.Cap : c === 'Ge' ? 0x7C16 : K[c]); } }));
  if (mix) { const o = cells.map((_, i) => (i * 37) % cells.length); cells = o.map((_, i) => [Math.floor(i / 9), i % 9]); base = o.map(i => base[i]); }   // wired in no order
  const fn = base.map(k => k === K.Q ? (mo === OLD ? 0x5CC2 : 0x7820) : k === K['1'] ? (mo === OLD ? 0xA8 : 0x7793) : 1), map = [base, fn, fn, fn];
  return fromKeymap('Board', renumber(map, proto), cells, 'en', false, false);
}
let bad = 0; const check = (n, ok, more = '') => { if (!ok) bad++; console.log(ok ? '✓' : '✗', n, ok ? '' : more); };
const draw = l => Array.from({ length:l.rows }, (_, y) => l.keys.filter(k => k.y === y).sort((a, b) => a.x - b.x).map(k => `${k.code}@${k.x}`).join(' ')).join('\n');
const CASES = [
  ['60', [`Esc ${N}`, Q, S, Z, 'LC LG LA _ _ Spc _ _ RA RG Mnu M1'], {}, 5, 15, { Fn:[13.75, 4], Escape:[0, 0], ShiftRight:[12.25, 3] }],
  ['65', [`Esc ${N} \``, `${Q} Del`, `${S.replace('Ent', '_ Ent')} PgU`, `${Z} _ ^ PgD`, 'LC LG LA _ _ _ Spc _ _ RA M1 RC < v >'], {}, 5, 16, { Backquote:[15, 0], Delete:[15, 1], PageUp:[15, 2], ArrowUp:[14, 3], PageDown:[15, 3], AltRight:[10, 4], Fn:[11, 4], ControlRight:[12, 4], ArrowRight:[15, 4] }],
  ['67', [`Esc ${N} Hom`, `${Q} PgU`, `${S.replace('Ent', '_ Ent')} PgD`, `${Z} _ ^ End`, 'LC LG LA _ _ _ Spc _ _ RA M1 _ < v >'], {}, 5, 16, { Home:[15, 0], End:[15, 3], AltRight:[10, 4], Fn:[11.25, 4], ArrowLeft:[13, 4] }],
  ['67 on Vial, says protocol 9', [`Esc ${N} Hom`, `${Q} PgU`, `${S.replace('Ent', '_ Ent')} PgD`, `${Z} _ ^ End`, 'LC LG LA _ _ _ Spc _ _ RA M1 _ < v >'], { proto:9 }, 5, 16, { Fn:[11.25, 4] }],
  ['65 on old VIA', [`Esc ${N} Del`, `${Q} Hom`, `${S.replace('Ent', '_ Ent')} PgU`, `${Z} _ ^ PgD`, 'LC LG LA _ _ _ Spc _ _ RA M1 RC < v >'], { proto:9, mo:OLD }, 5, 16, { Fn:[11, 4], Delete:[15, 0] }],
  ['65, layer key on Caps', [`Ge ${N} Del`, `${Q} Hom`, `${S.replace('Cap', 'M1').replace('Ent', '_ Ent')} PgU`, `${Z} _ ^ PgD`, 'LC LG LA _ _ _ Spc _ _ RA M2 RC < v >'], {}, 5, 16, { Escape:[0, 0], Fn:[0, 2], Fn2:[11, 4] }],
  ['75', [`Esc ${F} Prt Mute`, `\` ${N} Del`, `${Q} PgU`, `${S.replace('Ent', '_ Ent')} PgD`, `${Z} _ ^ End`, 'LC LG LA _ _ _ Spc _ _ RA M1 RC < v >'], {}, 6, 16, { PrintScreen:[15, 0], Delete:[15, 1], ArrowUp:[14, 4], Fn:[11, 5], Backquote:[0, 1] }],
  ['87', [`Esc ${F} Prt Scr Pau`, `\` ${N} Ins Hom PgU`, `${Q} Del End PgD`, S, `${Z} ^`, 'LC LG LA _ _ _ Spc _ _ RA RG M1 RC < v >'], {}, 6, 18.25, { Fn:[12.5, 5], ArrowUp:[16.25, 4], PageDown:[17.25, 2], Escape:[0, 0] }],
  ['104', [`Esc ${F} Prt Scr Pau`, `\` ${N} Ins Hom PgU Num n/ n* n-`, `${Q} Del End PgD n7 n8 n9 n+`, `${S} n4 n5 n6`, `${Z} ^ n1 n2 n3 nE`, 'LC LG LA _ _ _ Spc _ _ RA RG M1 RC < v > n0 n.'], {}, 6, 22.5, { NumpadDecimal:[20.5, 5], Fn:[12.5, 5] }],
  ['67 wired in no order', [`Esc ${N} Hom`, `${Q} PgU`, `${S} PgD`, `${Z} ^ End`, 'LC LG LA Spc RA M1 < v >'], { mix:1 }, 5, 16, { Home:[15, 0], ArrowUp:[14, 3], Fn:[11.25, 4] }],
  ['65 on Vial, Caps is the only layer key and types Caps when tapped', [`Esc ${N} Del`, `${Q} Hom`, `${S.replace('Cap', 'Cap/M1').replace('Ent', '_ Ent')} PgU`, `${Z} _ ^ PgD`, 'LC LG LA _ _ _ Spc _ _ RA RG RC < v >'], { proto:9 }, 5, 16, { CapsLock:[0, 2] }],
  ['60, short right Shift and the layer key', [`Esc ${N}`, Q, S, `${Z} M1`, 'LC LG LA _ _ Spc _ _ RA RG Mnu RC'], {}, 5, 15, { ShiftRight:[12.25, 3], Fn:[14, 3], ControlRight:[13.75, 4] }],
  ['65, layer key down the right side', [`Esc ${N} Del`, `${Q} Hom`, `${S.replace('Ent', '_ Ent')} End`, `${Z} _ ^ M1`, 'LC LG LA _ _ _ Spc _ _ RA RG RC < v >'], {}, 5, 16, { Fn:[15, 3], MetaRight:[11, 4] }],
  ['65, layer key wired on a row of its own', [`Esc ${N} Del`, `${Q} Hom`, `${S.replace('Ent', '_ Ent')} PgU`, `${Z} _ ^ PgD`, 'LC LG LA _ _ _ Spc _ _ RA _ RC < v >', 'M1'], {}, 5, 16, { Fn:[12, 4] }],
  ['87, layer key on Caps', [`Esc ${F} Prt Scr Pau`, `\` ${N} Ins Hom PgU`, `${Q} Del End PgD`, S.replace('Cap', 'M1'), `${Z} ^`, 'LC LG LA _ _ _ Spc _ _ RA RG Mnu RC < v >'], {}, 6, 18.25, { Fn:[0, 3], ContextMenu:[12.5, 5] }],
  ['104, two of the same layer key', [`Esc ${F} Prt Scr Pau`, `\` ${N} Ins Hom PgU Num n/ n* n-`, `${Q} Del End PgD n7 n8 n9 n+`, `${S.replace('Cap', 'M1')} n4 n5 n6`, `${Z} ^ n1 n2 n3 nE`, 'LC LG LA _ _ _ Spc _ _ RA RG M1 RC < v > n0 n.'], {}, 6, 22.5, {}],
  ['65, two of the same layer key', [`Esc ${N} Del`, `${Q} Hom`, `${S.replace('Cap', 'M1').replace('Ent', '_ Ent')} PgU`, `${Z} _ ^ PgD`, 'LC LG LA _ _ _ Spc _ _ RA M1 RC < v >'], {}, 5, 16, {}],
];
for (const [name, rows, o, h, w, want] of CASES) {
  const kb = read(rows, o), l = kb.layout, at = Object.fromEntries(l.keys.map(k => [k.code, [k.x, k.y]])), sent = new Set(rows.join(' ').split(' ').filter(c => c !== '_' && c !== 'Mute' && !/^M\d$/.test(c)));
  check(`${name}: ${w} by ${h}`, l.rows === h && Math.abs(l.cols - w) < .01, `${l.cols} by ${l.rows}\n${draw(l)}`);
  for (const [c, p] of Object.entries(want)) check(`${name}: ${c} in its place`, at[c]?.join() === p.join(), `${at[c]} not ${p}\n${draw(l)}`);
  check(`${name}: every key once`, l.keys.filter(k => !/^Fn/.test(k.code)).length === sent.size && l.keys.filter(k => /^Fn/.test(k.code)).length === rows.join(' ').split(' ').filter(c => /^M\d$/.test(c)).length && l.keys.every(k => k.l || k.code === 'Space'), `${l.keys.length} for ${sent.size}\n${draw(l)}`);
  check(`${name}: none on top of another`, l.keys.every((a, i) => l.keys.every((b, j) => i >= j || a.x + a.w <= b.x + .01 || b.x + b.w <= a.x + .01 || a.y + a.h <= b.y || b.y + b.h <= a.y)), draw(l));
  check(`${name}: its shortcuts are read`, kb.combos.some(c => c.k[0] === 'KeyQ' && c.g === 'light') && kb.combos.some(c => c.k[0] === 'Digit1' && /link|media/.test(c.g)), JSON.stringify(kb.combos));
}
// Old numbers stay old: a right-Win tap key on the second layer is not a light switch.
check('old VIA with tap keys only', renumber([[0x4139, 0x14], [1, 0x7820]], 9)[1][1] === (0x2000 | 0x1820));
check('Vial with tap keys only', renumber([[0x4139, 0x14], [0x7820, 0x7013]], 9)[1][0] === 0x7820);
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
