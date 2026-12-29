// The picture of a keyboard nobody has drawn: the usual case for what it sends. Built from which keys there are and, where the wiring follows the rows, from their order.
import { flow } from './render.js';

const LETTERS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map(r => [...r].map(c => 'Key' + c)), DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => 'Digit' + n), FROW = Array.from({ length:12 }, (_, i) => 'F' + (i + 1));
const NAV = ['Insert', 'Delete', 'Home', 'End', 'PageUp', 'PageDown', 'PrintScreen', 'ScrollLock', 'Pause'], USUAL = ['Insert', 'PrintScreen', 'Pause', 'ScrollLock', 'Delete', 'Home', 'End', 'PageUp', 'PageDown'], ARROWS = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
const isFn = c => /^Fn/.test(c), RIGHT = ['AltRight', 'MetaRight', 'ContextMenu', 'ControlRight'];

/* A 67-key board, the size most people build: the picture on the start page. */
export const DIY = full => shape(full, new Set([...LETTERS.flat(), ...DIGITS, ...ARROWS, 'Escape', 'Minus', 'Equal', 'Backspace', 'Tab', 'BracketLeft', 'BracketRight', 'Backslash', 'CapsLock', 'Semicolon', 'Quote', 'Enter', 'ShiftLeft', 'Comma', 'Period', 'Slash', 'ShiftRight', 'ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'ControlRight', 'Delete', 'Home', 'PageUp', 'PageDown']), []);

/* full: every key there is, as a row list. used: the codes the keyboard sends. at: [{ row, col, code }] in the wiring, a layer key as Fn, Fn2 … */
export function shape(full, used, at) {
  const whole = flow(full), has = c => used.has(c), count = l => l.filter(has).length;
  const numpad = [...used].some(c => /^Numpad\d/.test(c)), nav = NAV.filter(has), frow = count(FROW) >= 10, arrows = count(ARROWS) === 4;
  // Full size and tenkeyless are the whole board less what is missing; so is anything without the usual 40-odd keys in the middle.
  if (numpad || count(LETTERS.flat()) < 26 || count(DIGITS) < 10 || frow && nav.length > 6) {
    const keys = whole.keys.filter(k => has(k.code)), spots = whole.keys.filter(k => RIGHT.includes(k.code)), sp = at.find(k => k.code === 'Space'), name = c => isFn(c) ? c : whole.keys.find(k => k.code === c).l;
    // The four places right of the space bar, in the order they are wired: one of them may be the layer key.
    const four = sp ? at.filter(k => k.row === sp.row && k.col > sp.col && (RIGHT.includes(k.code) || isFn(k.code))).sort((a, b) => a.col - b.col) : [], done = new Set();
    if (four.length === 4 && RIGHT.filter(has).every(c => four.some(k => k.code === c))) { for (let i = keys.length; i--;) if (RIGHT.includes(keys[i].code)) keys.splice(i, 1); four.forEach((k, i) => { keys.push({ ...spots[i], code:k.code, l:name(k.code) }); done.add(k); }); }
    // Any other layer key: in the empty place beside the key it is wired next to, else in the first place that is usual for one.
    const empty = p => p && !keys.some(k => k.x === p.x && k.y === p.y), beside = (c, d) => { const k = whole.keys.find(o => o.code === c); return k && whole.keys.find(o => o.y === k.y && Math.abs(d < 0 ? o.x + o.w - k.x : k.x + k.w - o.x) < .3); };
    for (const f of at.filter(k => isFn(k.code) && !done.has(k))) {
      const line = at.filter(k => k.row === f.row).sort((a, b) => a.col - b.col), n = line.indexOf(f);
      const p = [beside(line[n + 1]?.code, -1), beside(line[n - 1]?.code, 1), ...['CapsLock', 'ContextMenu', 'MetaRight', 'ControlRight', 'AltRight'].map(c => whole.keys.find(k => k.code === c))].find(empty);
      if (p) keys.push({ ...p, code:f.code, l:f.code });
    }
    const top = Math.min(...keys.map(k => k.y)), low = Math.max(...keys.map(k => k.y + k.h)), left = Math.min(...keys.map(k => k.x));
    return { keys:keys.map(k => ({ ...k, x:k.x - left, y:k.y - top })), cols:Math.max(...keys.map(k => k.x + k.w)) - left, rows:low - top };
  }
  const cell = c => at.find(k => k.code === c), label = c => isFn(c) ? c : whole.keys.find(k => k.code === c).l;
  // Wired row by row? Then a key's place in the wiring is its place on the board.
  const lines = [DIGITS, ...LETTERS].map(r => { const cells = r.map(cell); return cells.every((c, i) => c && c.row === cells[0].row && (!i || c.col > cells[i - 1].col)) ? cells[0].row : null; }), space = cell('Space');
  const wired = lines.every(l => l != null) && new Set(lines).size === 4, inRow = r => wired && r != null ? at.filter(k => k.row === r).sort((a, b) => a.col - b.col) : [];
  const bottomRow = space && !lines.includes(space.row) ? space.row : null, topRow = cell('F6')?.row;
  const free = new Set(nav), put = new Set();
  if (!frow && has('Escape') && has('Backquote')) free.add('Backquote');
  const key = (c, w = 1, from) => { put.add(from || c); free.delete(c); return [label(c), w, c]; };
  // A place that sends nothing of its own may be where the layer key is.
  const slot = (c, w, row, before) => { if (has(c)) return key(c, w); const line = inRow(row), end = line.findIndex(k => k.code === before), fn = line.slice(0, Math.max(0, end)).find(k => isFn(k.code) && !put.has(k)); return fn ? key(fn.code, w, fn) : ['', w]; };
  const plain = (l, row, before) => l.map(c => has(c) ? key(c) : ['', 1]);

  // Wired in no order, the layer key could be anywhere: Caps Lock's place if that is free, else right of the space bar.
  const caps = () => { const k = slot('CapsLock', 1.75, r3, 'KeyA'), f = !k[0] && !wired && at.find(o => isFn(o.code)); return f ? key(f.code, 1.75, f) : k; };
  const wide = arrows || free.size > 2 ? 16 : 15, [r1, r2, r3, r4] = lines;
  // A short right Shift with the layer key after it.
  const r4s = inRow(r4), after = !arrows && r4s.slice(r4s.findIndex(k => k.code === 'ShiftRight') + 1 || 99).find(k => isFn(k.code));
  const rows = [
    [frow || !has('Escape') ? slot('Backquote', 1) : key('Escape'), ...plain([...DIGITS, 'Minus', 'Equal']), slot('Backspace', 2)],
    [slot('Tab', 1.5, r2, 'KeyQ'), ...plain([...LETTERS[0], 'BracketLeft', 'BracketRight']), slot('Backslash', 1.5)],
    [caps(), ...plain([...LETTERS[1], 'Semicolon', 'Quote']), slot('Enter', 2.25)],
    [slot('ShiftLeft', 2.25, r4, 'KeyZ'), ...plain([...LETTERS[2], 'Comma', 'Period', 'Slash']), slot('ShiftRight', arrows || after ? 1.75 : 2.75), ...(arrows ? [key('ArrowUp')] : after ? [key(after.code, 1, after)] : [])],
  ];
  const line = inRow(bottomRow), order = c => { const i = typeof c === 'string' ? line.findIndex(k => k.code === c) : line.indexOf(c); return i >= 0 ? i : typeof c === 'string' ? 99 + RIGHT.indexOf(c) : 199; };
  const left = ['ControlLeft', 'MetaLeft', 'AltLeft'].map(c => slot(c, 1.25, bottomRow, 'Space'));
  const aside = new Set(wide === 16 ? lines.map(r => inRow(r).find(k => isFn(k.code) && !put.has(k))) : []);   // a layer key down the right side
  const fns = at.filter(k => isFn(k.code) && !put.has(k) && !aside.has(k));
  const right = [...RIGHT.filter(has), ...fns].sort((a, b) => order(a) - order(b)), room = wide - 10 - (arrows ? 3 : 0), w = Math.min(right.length > 2 && arrows ? 1 : 1.25, room / (right.length || 1));
  rows.push([...left, key('Space', 6.25), ...right.map(c => typeof c === 'string' ? key(c, w) : key(c.code, w, c)), ['', Math.max(0, room - w * right.length)], ...(arrows ? ['ArrowLeft', 'ArrowDown', 'ArrowRight'].map(c => key(c)) : [])]);
  if (!has('Space')) rows[4][3] = ['', 6.25];

  // What is left goes down the right side: beside the keys it is wired with, else in the usual order.
  const side = [null, null, null, null], tops = [];
  if (frow) for (const k of inRow(topRow)) if (free.has(k.code) && k.code !== 'Backquote' && tops.length < 3) tops.push(key(k.code));
  for (const [i, r] of lines.entries()) for (const k of inRow(r).sort((a, b) => aside.has(b) - aside.has(a) || a.col - b.col)) if ((free.has(k.code) || aside.has(k)) && !side[i]) side[i] = key(k.code, 1, k);
  for (const c of USUAL.concat('Backquote')) if (free.has(c)) { const i = side.indexOf(null); if (i >= 0) side[i] = key(c); else if (frow && tops.length < 3) tops.push(key(c)); }
  if (wide === 16) side.forEach((k, i) => { if (k) rows[i].push(k); });
  if (frow) rows.unshift([slot('Escape', 1), ...plain(FROW), ...(tops.length ? [['', wide - 13 - tops.length], ...tops] : [])]);
  return flow(rows);
}
