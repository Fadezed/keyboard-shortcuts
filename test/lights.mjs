// Clicking a light key on the page: four kinds of firmware, played as their source reads (qmk quantum/via.c, vial-qmk quantum/via.c and vialrgb.c).
import { lights } from '../src/lights.js';
const VIAL_IDS = [0, 1, 2, 3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 20, 21, 22, 25, 30, 41];   // more than one message holds
const EFFECTS = 6, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
class Board extends EventTarget {
  constructor(kind) { super(); this.kind = kind; this.opened = false; this.sent = []; this.l = { on:1, e:3, s:128, h:0, sat:255, v:200, level:2 }; }
  async open() { this.opened = true; } async close() { this.opened = false; }
  async sendReport(id, u) {
    const r = new Uint8Array(u); this.sent.push([...r]); const l = this.l, set = r[0] === 7;
    if (![7, 8].includes(r[0])) throw new Error('not allowed: ' + r[0]);
    const value = (id, d) => { const at = r.subarray(d);   // brightness, effect, speed, colour
      if (id === 1) { if (set) l.v = at[0]; else at[0] = l.v; }
      if (id === 2) { if (set) { l.on = +!!at[0]; if (at[0]) l.e = clamp(at[0], 1, EFFECTS); } else at[0] = l.on ? l.e : 0; }
      if (id === 3) { if (set) l.s = this.kind === 'old' ? at[0] & 3 : at[0]; else at[0] = l.s; }
      if (id === 4) { if (set) { l.h = at[0]; l.sat = at[1]; } else { at[0] = l.h; at[1] = l.sat; } } };
    const back = d => { if (r[d - 1] !== (this.kind === 'old' ? 9 : 1)) return; if (set) l.level = Math.floor(r[d] * 3 / 255); else r[d] = Math.floor(l.level * 255 / 3); };
    if (this.kind === 'keys') { if (r[1] === 3) value(r[2], 3); else r[0] = 0xFF; }
    if (this.kind === 'back') { if (r[1] === 1) back(3); else r[0] = 0xFF; }
    if (this.kind === 'none') r[0] = 0xFF;
    if (this.kind === 'old') { if (r[1] >= 0x80 && r[1] <= 0x83) value(r[1] - 0x7F, 2); }
    if (this.kind === 'vial') { const ids = VIAL_IDS;
      if (r[1] === 0x40 && !set) { r[2] = 1; r[3] = 0; r[4] = 180; }
      if (r[1] === 0x41) { if (set) { const id = r[2] | r[3] << 8; l.on = +!!id; if (id) l.e = id; l.s = r[4]; l.h = r[5]; l.sat = r[6]; l.v = Math.min(180, r[7]); } else { const id = l.on ? l.e : 0; r[2] = id & 255; r[3] = id >> 8; r[4] = l.s; r[5] = l.h; r[6] = l.sat; r[7] = l.v; } }
      if (r[1] === 0x42 && !set) { const from = r[2] | r[3] << 8; r.fill(255, 2); r[2] = from & 255; r[3] = from >> 8; ids.filter(i => i > from).slice(0, 15).forEach((id, i) => { r[2 + 2 * i] = id & 255; r[3 + 2 * i] = id >> 8; }); }
    }
    setTimeout(() => { const e = new Event('inputreport'); e.data = new DataView(r.buffer); this.dispatchEvent(e); }, 0);
  }
}
let bad = 0; const check = (n, ok, more = '') => { if (!ok) bad++; console.log(ok ? '✓' : '✗', n, ok ? '' : JSON.stringify(more)); };
const K = { toggle:0, next:1, prev:2, hue:3, unhue:4, sat:5, unsat:6, up:7, down:8, fast:9, slow:10 };
async function run(kind, proto) {
  const d = new Board(kind), l = await lights(d, proto); if (!l) return check(kind + ': has lights', false);
  const go = async k => l.press(0x7820 + K[k]), s = d.l;
  if (kind === 'old') s.s = 2; const top = kind === 'vial' ? 180 : 255; if (kind === 'vial') { s.e = 5; s.v = 100; }
  const e0 = s.e;
  check(`${kind}: off`, await go('toggle') && !s.on, s); check(`${kind}: on again, the same effect`, await go('toggle') && s.on && s.e === e0, s);
  check(`${kind}: next effect`, await go('next') && s.e !== e0, s); check(`${kind}: and back`, await go('prev') && s.e === e0, s);
  const seen = new Set(); for (let i = 0; i < 25; i++) { await go('next'); seen.add(s.e); } check(`${kind}: goes round`, seen.size === (kind === 'vial' ? VIAL_IDS.length - 2 : EFFECTS) && !seen.has(0) && (kind !== 'vial' || !seen.has(1)), [...seen]);
  const v = s.v; check(`${kind}: brighter`, await go('up') && s.v === v + 16, s); await go('down'); check(`${kind}: dimmer`, await go('down') && s.v === v - 16, s);
  for (let i = 0; i < 9; i++) await go('up'); check(`${kind}: brightest, still an answer`, s.v === top && await go('up') && s.v === top, s);
  check(`${kind}: colour`, await go('unhue') && s.h === 248 && await go('hue') && s.h === 0 && s.sat === 255, s); check(`${kind}: paler`, await go('unsat') && s.sat === 239, s);
  check(`${kind}: faster, slower`, kind === 'old' ? await go('fast') && s.s === 3 && await go('fast') && s.s === 3 && await go('slow') && s.s === 2 : await go('fast') && s.s === 144 && await go('slow') && s.s === 128, s);
  check(`${kind}: plain`, await l.press(0x782B) && s.e === (kind === 'vial' ? 2 : 1), s); check(`${kind}: breathing is not offered, its keyboard saves it`, !l.can(0x7806));
  await Promise.all([go('down'), go('down'), go('down')]); check(`${kind}: quick clicks one after another`, s.v === top - 48, s);
  check(`${kind}: nothing saved, closed after use`, d.sent.every(r => r[0] !== 9) && !d.opened);
}
await run('keys', 12); await run('vial', 9); await run('old', 9);
for (const kind of ['keys', 'old', 'vial']) { const d = new Board(kind), l = await lights(d, kind === 'keys' ? 12 : 9), v = d.l.v; check(kind + ' by name', l.can('val-') && l.can('colour') && await l.press('val-') && d.l.v < v && await l.press('colour') && d.l.h === 32 && await l.press('toggle') && !d.l.on, d.l); }
{ const l = await lights(new Board('back'), 12); check('backlight by name: only what it has', l.can('val+') && l.can('toggle') && !l.can('next') && !l.can('hue+') && !l.can('speed+')); }
{ const d = new Board('back'), l = await lights(d, 12); check('backlight: can', l.can(0x7804) && !l.can(0x7823) && !l.can(0x7793), 0);
  check('backlight: brighter by a whole step', await l.press(0x7804) && d.l.level === 3, d.l); check('backlight: off', await l.press(0x7802) && d.l.level === 0, d.l); check('backlight: on as it was', await l.press(0x7802) && d.l.level === 3, d.l);
  check('backlight: on when on', await l.press(0x7800) && d.l.level === 3, d.l); check('backlight: off when off', await l.press(0x7801) && await l.press(0x7801) && d.l.level === 0, d.l); }
{ const d = new Board('echo'); check('echoes everything: none claimed, nothing written', await lights(d, 9) === null && d.sent.every(r => r[0] === 8)); }
{ const d = new Board('old'), l = await lights(d, 9); check('old: no backlight, its keys only look up', !l.can(0x7802) && l.can(0x7820)); }
// The module's own memory goes with the page; what stays is the tab's.
{ const kept = new Map(); globalThis.sessionStorage = { getItem:k => kept.get(k) ?? null, setItem:(k, v) => kept.set(k, String(v)) };
  const d = new Board('keys'); d.vendorId = 1; d.productId = 2; d.l.e = 4; await (await lights(d, 12)).press('toggle'); const again = await (await import('../src/lights.js?reloaded')).lights(d, 12); check('off, reloaded, on: the same effect', !d.l.on && await again.press('toggle') && d.l.on && d.l.e === 4, d.l);
  const o = new Board('keys'); o.vendorId = 1; o.productId = 3; o.l.on = 0; o.l.e = 5; check('another keyboard does not get it', await (await lights(o, 12)).press('toggle') && o.l.e === 1, o.l);
  globalThis.sessionStorage = { getItem() { throw new Error('no storage'); }, setItem() { throw new Error('no storage'); } }; const n = new Board('keys'); n.l.e = 3; const l = await lights(n, 12); check('no storage: still the same effect', await l.press('toggle') && await l.press('toggle') && n.l.e === 3, n.l); delete globalThis.sessionStorage; }
check('no lights: none claimed', await lights(new Board('none'), 12) === null);
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
