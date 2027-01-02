// Does on the keyboard what one of its own light keys does, when that key is clicked on the page. SAVE (0x09) is never sent. Whether the old light comes back after a power cycle has not been tried on a real keyboard.
import { link } from './hid.js';

const SET = 0x07, GET = 0x08, ALLOWED = new Set([SET, GET]), clamp = v => Math.max(0, Math.min(255, v));
// What the keycodes ask for, in the order they are numbered. lamps: whose key it is, the first that answers. 0x7806, breathing, is left out: the firmware saves that one by itself.
const HUES = 'next prev hue+ hue- sat+ sat- val+ val- speed+ speed-'.split(' '), RGB = { v:1, e:2, s:3, c:4 };
const RANGES = [[0x7800, ['on', 'off', 'toggle', 'val-', 'val+', 'step'], ['back', 'white']], [0x7810, 'on off toggle next prev val+ val- speed+ speed-'.split(' '), ['white']], [0x7820, ['toggle', ...HUES, 'plain'], ['vial', 'strip', 'keys']], [0x7840, ['on', 'off', 'toggle', ...HUES], ['vial', 'keys']]];
// On the page of a known model a key says what it does, not which keycode it has. Before protocol 11 the light under the keys answers where a strip would.
const ANY = ['vial', 'keys', 'white', 'strip', 'back'];
export const lightAct = k => { if (typeof k === 'string') return { act:k, lamps:ANY }; for (const [from, acts, lamps] of RANGES) if (acts[k - from]) return { act:acts[k - from], lamps }; return null; };

const VALUE = { hue:'c', sat:'c', col:'c', val:'v', spe:'s', ste:'v', nex:'e', pre:'e', pla:'e' }, HAS = { back:'v', white:'ves' };

/* One kind of light: read a value, write a value. ids: which number each value has. */
const lamp = (send, ids, ...channel) => ({
  has:n => ids[n] != null,
  // Older firmware sends back a question it does not know. So ask with two different fillings: a real answer writes over both.
  there:async () => { for (const fill of [0xA5, 0x5A]) { const b = await send(GET, ...channel, ids.v, fill); if (!b) return false; if (b[2 + channel.length] !== fill) return true; } return false; },
  get:async n => { const b = await send(GET, ...channel, ids[n]); return b && [...b.slice(2 + channel.length, n === 'c' ? 4 + channel.length : 3 + channel.length)]; },
  set:(n, v) => send(SET, ...channel, ids[n], ...v),
});
/* Vial keeps effect, speed and colour in one message, and numbers its effects with gaps. */
function vialLamp(send) {
  const all = async () => { const b = await send(GET, 0x41); return b && { e:[b[2] | b[3] << 8], s:[b[4]], c:[b[5], b[6]], v:[b[7]] }; };
  return { has:() => true, there:async () => true, get:async n => (await all())?.[n], set:async (n, v) => { const a = { ...await all(), [n]:v }; return send(SET, 0x41, a.e[0] & 255, a.e[0] >> 8, a.s[0], ...a.c, a.v[0]); },
    effects:async () => { const ids = []; for (let from = 0; ids.length < 200;) { const b = await send(GET, 0x42, from & 255, from >> 8); if (!b) break; let end = false; for (let i = 2; i + 1 < b.length; i += 2) { const id = b[i] | b[i + 1] << 8; if (id === 0xFFFF || id <= from) { end = true; break; } ids.push(id); from = id; } if (end) break; } return ids.filter(i => i > 1); } };   // 1: lit by a program, dark without one
}

// What a light was before it was turned off: the keyboard only answers that it is off. Kept for the tab, so a reload does not lose it.
const was = {}, recall = k => { try { return +sessionStorage.getItem(k) || was[k]; } catch { return was[k]; } }, keep = (k, v) => { was[k] = v; try { sessionStorage.setItem(k, v); } catch {} };

/* Which lights the keyboard answers for. null: none that a page can reach. */
export async function lights(d, proto) {
  const found = {}, note = `light:${d.vendorId}:${d.productId}:`; let top = 255, queue = Promise.resolve();
  const talk = f => queue = queue.catch(() => {}).then(async () => { if (!d.opened) await d.open(); try { return await f(link(d, ALLOWED, 3000)); } finally { await d.close(); } });
  const lampsOf = send => proto > 10 ? { keys:lamp(send, RGB, 3), strip:lamp(send, RGB, 2), white:lamp(send, { v:1, e:2, s:3 }, 5), back:lamp(send, { v:1 }, 1) } : { strip:lamp(send, { v:0x80, e:0x81, s:0x82, c:0x83 }), back:lamp(send, { v:0x09 }), vial:vialLamp(send) };
  await talk(async send => { const all = lampsOf(send); if (all.vial) { const b = await send(GET, 0x40); if (!b || b[2] !== 1 || b[3] || !b[4]) delete all.vial; else top = b[4]; } for (const [n, l] of Object.entries(all)) if (await l.there()) found[n] = 1; });

  async function one(l, name, act) {
    const now = async n => await l.get(n), dark = name === 'back' ? 'v' : 'e';
    // A board that does not know a value sends the question back, so what counts is whether the value moved.
    const move = async (n, to) => { const from = await now(n); if (!from) return false; if (from.join() === to(from).join()) return false; await l.set(n, to(from)); return (await now(n))?.join() !== from.join(); };
    const on = async () => { const to = recall(note + name) || (dark === 'v' ? 255 : l.effects ? (await l.effects())[0] : 1); return !!to && move(dark, () => [to]); };
    if (act === 'toggle' || act === 'on' || act === 'off') {
      const cur = (await now(dark))?.[0]; if (cur == null) return false;
      if (cur && act !== 'on') { keep(note + name, cur); return move(dark, () => [0]); }
      return !cur && act !== 'off' ? on() : !!cur === (act === 'on');
    }
    if (act === 'next' || act === 'prev') {
      if (!l.has('e')) return false;
      const cur = (await now('e'))?.[0]; if (cur == null) return false;
      if (l.effects) { const ids = await l.effects(), i = ids.indexOf(cur); return ids.length > 1 && move('e', () => [ids.at(act === 'next' ? (i + 1) % ids.length : i < 0 ? -1 : i - 1)]); }
      // Past the last one the keyboard stays where it is: then round to the first.
      return act === 'next' ? await move('e', () => [clamp(cur + 1)]) || move('e', () => [1]) : cur > 1 ? move('e', () => [cur - 1]) : move('e', () => [255]);
    }
    if (act === 'plain') { const to = l.effects ? (await l.effects()).find(i => i === 2) : 1; return !!to && ((await now('e'))?.[0] === to || move('e', () => [to])); }
    if (act === 'colour') return l.has('c') && move('c', ([h, s]) => [h + 32 & 255, s || 255]);
    const n = VALUE[act.slice(0, 3)], up = act.at(-1) === '-' ? -1 : 1;
    if (!l.has(n)) return false;
    if (n === 'c') return move('c', ([h, s]) => act.startsWith('hue') ? [h + 8 * up & 255, s] : [h, clamp(s + 16 * up)]);
    const [at] = await now(n) || []; if (at == null) return false;
    // The speed of a strip goes from 0 to 3, everything else to 255.
    const slow = name === 'strip' && n === 's', by = slow ? 1 : 16, full = slow ? 3 : name === 'vial' && n === 'v' ? top : 255;
    if (act === 'step' && at > 239) return move('v', () => [0]);
    // Some have only three or four steps of brightness: go on until it takes one.
    for (let v = at; v !== (up > 0 ? full : 0);) { v = Math.min(full, clamp(v + by * up)); if (await move(n, () => [v])) return true; }
    return up > 0 ? at > full - by : at < by;   // already there, give or take the rounding
  }
  if (!Object.keys(found).length) return null;
  const lampFor = a => a.lamps.find(n => found[n] && !(a.lamps === ANY && n === 'strip' && proto > 10) && (HAS[n] || 'vesc').includes(VALUE[a.act.slice(0, 3)] || 'v'));
  return { of:x => x === d, can:k => { const a = lightAct(k); return !!a && !!lampFor(a); },
    press:k => talk(async send => { const a = lightAct(k), all = lampsOf(send), n = lampFor(a); return one(all[n], n, a.act); }) };
}
