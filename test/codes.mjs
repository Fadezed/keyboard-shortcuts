// What the key numbers a VIA keyboard sends mean, in the numbering of today and of before; that reading cannot write; that what a keyboard calls itself stays text.
import { fromKeymap, link, modern } from '../src/hid.js';
import { esc, flow, kbList } from '../src/render.js';
let bad = 0; const check = (name, ok, got = '') => { if (!ok) { bad++; console.log('✗', name, got); } };
// 26 letters, the layer key and Esc below; above them only the key in question, on A.
const cells = Array.from({ length:28 }, (_, i) => [Math.floor(i / 14), i % 14]), below = [...Array.from({ length:26 }, (_, i) => 4 + i), 0x5221, 41];
const says = code => fromKeymap('B', [below, below.map((_, i) => i ? 1 : code)], cells, 'en', false, false).combos.find(c => c.k[0] === 'KeyA')?.tEn;
for (const [code, want] of [[0xA8, 'Mute'], [0xA9, 'Volume up'], [0xAA, 'Volume down'], [0xAB, 'Next track'], [0xAC, 'Previous track'], [0xAE, 'Play / pause'], [0xBD, 'Screen brighter'], [0xBE, 'Screen dimmer'], [0x7820, 'On / off'], [0x7827, 'Brighter'], [0x7828, 'Dimmer'], [0x7793, 'Bluetooth device 1'], [0x7C00, 'Enter bootloader'], [0x7792, 'Clear pairing'], [0x7013, 'Toggle NKRO']]) check('0x' + code.toString(16), says(code) === want, says(code));
for (const [old, now] of [[0x5101, 0x5221], [0x5001, 0x5201], [0x5301, 0x5261], [0x5801, 0x52C1], [0x5CC2, 0x7820], [0x5CBE, 0x7804], [0x5C00, 0x7C00], [0x5F80, 0x7E00]]) check(`0x${old.toString(16)} of before`, modern(old, 9) === now, modern(old, 9).toString(16));
// Key, macro, layout, light and saving: every command that changes something is stopped before it is sent.
const sent = []; class Board extends EventTarget { async sendReport(_, u) { sent.push(u[0]); } }
for (const cmd of [0x05, 0x06, 0x07, 0x09, 0x0A, 0x0B, 0x0E, 0x0F, 0x10, 0x13]) await link(new Board())(cmd, 0, 0, 0).then(() => check('stopped: ' + cmd, false), e => check('stopped: ' + cmd, /blocked/.test(e.message), e.message));
check('nothing was sent', !sent.length, sent);
const evil = `<img src=x onerror="a('b')">&`, safe = '&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;'; check('esc', esc(evil) === safe, esc(evil));
const list = kbList([{ k:['KeyA'], t:evil, tEn:evil, g:'other' }], flow([[['A', 1, 'KeyA']]]), 'en', 'win'); check('a name with markup in it stays text', list.includes(safe) && !list.includes('<img'), list);
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
