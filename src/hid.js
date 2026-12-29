// Talks to the keyboard over WebHID. Recognising one only reads: a VIA command outside READ_ONLY is not sent. Clicking a light key on the page is the one thing that writes, see lights.js.
export const VIA = { usagePage:0xFF60, usage:0x61 };
const READ_ONLY = new Set([0x01, 0x04, 0x11]);      // protocol version, one key, layer count
export const isVia = d => d.collections.some(c => c.usagePage === VIA.usagePage && c.usage === VIA.usage);

/* A board that has no such thing answers 0xFF: null. */
export function link(d, allowed = READ_ONLY, most = 20000) {
  const end = Date.now() + most;                   // a board that answers, but slowly, must not hold the page
  return (cmd, ...args) => new Promise((ok, bad) => {
    if (!allowed.has(cmd)) return bad(new Error('blocked command ' + cmd));
    if (Date.now() > end) return bad(new Error('timeout'));
    const asked = cmd === 0x08 ? args.slice(0, args[0] < 8 ? 2 : 1) : args;   // the answer is written over the rest of the question
    const out = new Uint8Array(32); out.set([cmd, ...args]);
    const done = f => v => { clearTimeout(t); d.removeEventListener('inputreport', on); f(v); };
    const on = e => { const b = new Uint8Array(e.data.buffer, e.data.byteOffset, e.data.byteLength); if ((b[0] === cmd || b[0] === 0xFF && cmd >= 7) && asked.every((a, i) => b[i + 1] === a)) done(ok)(b[0] === cmd ? b : null); };
    const t = setTimeout(() => done(bad)(new Error('timeout ' + cmd)), 1000);
    d.addEventListener('inputreport', on); d.sendReport(0, out).catch(done(bad));
  });
}
export async function protoOf(d) { if (!d.opened) await d.open(); try { const b = await link(d)(0x01); return b[1] << 8 | b[2]; } finally { await d.close(); } }
export async function readVia(d, lang, isMac) {
  if (!d.opened) await d.open();
  try {
    const send = link(d), v = await send(0x01), proto = v[1] << 8 | v[2], layers = (await send(0x11))[1];
    if (!layers || layers > 32) throw new Error('timeout: layers ' + layers);
    const get = async (l, r, c) => { const b = await send(0x04, l, r, c); return b[4] << 8 | b[5]; };
    const cells = [], first = []; let empty = 0;                // find the size of the matrix on layer 0
    for (let r = 0; r < 24 && empty < 2; r++) { let hit = 0; for (let c = 0; c < 24; c++) { const k = await get(0, r, c); if (k) { cells.push([r, c]); first.push(k); hit = 1; } } empty = hit ? 0 : empty + 1; }
    if (!cells.length) throw new Error('empty');
    const map = [first];
    for (let l = 1; l < layers; l++) { map[l] = []; for (const [r, c] of cells) map[l].push(await get(l, r, c)); }
    const kb = fromKeymap(d.productName || 'VIA', renumber(map, proto), cells, lang, isMac, d.vendorId === 0x3434);
    if (!kb.combos.length || !kb.layout.keys.length) throw new Error('empty');
    kb.proto = proto;
    return kb;
  } finally { await d.close(); }
}
/* Protocol 10 and older number the keycodes differently. Vial says 9 and has used the new numbers since its own version 6; in the old ones nothing is between 0x5220 and 0x52FF. A board whose only layer key is a tap key has none of those: then two or more functions above the first layer (one could be an old tap key), and nothing the old numbers would have put at 0x5000. */
const within = (map, a, b) => map.some(l => l.some(k => k >= a && k < b));
const already = map => within(map, 0x5220, 0x5300) || !within(map, 0x5000, 0x6000) && new Set(map.slice(1).flat().filter(k => k >= 0x7000 && k < 0x8000)).size > 1;
export const renumber = (map, proto) => already(map) ? map : map.map(l => l.map(k => modern(k, proto)));
export function modern(k, proto) {
  if (proto > 10) return k;
  if (k >= 0x5100 && k < 0x5120) return 0x5220 | k & 31;
  if (k >= 0x5000 && k < 0x5020) return 0x5200 | k & 31;
  if (k >= 0x5300 && k < 0x5320) return 0x5260 | k & 31;
  if (k >= 0x5800 && k < 0x5820) return 0x52C0 | k & 31;
  if (k >= 0x6000 && k < 0x8000) return 0x2000 | k & 0x1FFF;   // a modifier when held, a key when tapped
  if (k >= 0x5CC2 && k <= 0x5CCC) return 0x7820 + k - 0x5CC2;
  const bl = { 0x5CBB:0x7800, 0x5CBC:0x7801, 0x5CBD:0x7803, 0x5CBE:0x7804, 0x5CBF:0x7802, 0x5CC0:0x7805, 0x5CC1:0x7806, 0x5C00:0x7C00, 0x5C14:0x7013 };
  if (bl[k]) return bl[k];
  if (k >= 0x5F80 && k < 0x5FA0) return 0x7E00 + k - 0x5F80;
  return k < 0x5000 ? k : k < 0x6000 ? 0xFFFF : k;
}

/* ---------- Keycode -> key or function, "中文|English" ---------- */
const CODE = {}; [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].forEach((c, i) => CODE[4 + i] = 'Key' + c);
[1,2,3,4,5,6,7,8,9,0].forEach((n, i) => CODE[30 + i] = 'Digit' + n);
['Enter','Escape','Backspace','Tab','Space','Minus','Equal','BracketLeft','BracketRight','Backslash',,'Semicolon','Quote','Backquote','Comma','Period','Slash','CapsLock'].forEach((c, i) => c && (CODE[40 + i] = c));
for (let i = 0; i < 12; i++) CODE[58 + i] = 'F' + (i + 1);
['PrintScreen','ScrollLock','Pause','Insert','Home','PageUp','Delete','End','PageDown','ArrowRight','ArrowLeft','ArrowDown','ArrowUp','NumLock','NumpadDivide','NumpadMultiply','NumpadSubtract','NumpadAdd','NumpadEnter','Numpad1','Numpad2','Numpad3','Numpad4','Numpad5','Numpad6','Numpad7','Numpad8','Numpad9','Numpad0','NumpadDecimal'].forEach((c, i) => CODE[70 + i] = c);
CODE[101] = 'ContextMenu'; ['ControlLeft','ShiftLeft','AltLeft','MetaLeft','ControlRight','ShiftRight','AltRight','MetaRight'].forEach((c, i) => CODE[0xE0 + i] = c);
const MEDIA = {}, LIGHT = {}, LINK = {}, SYS = { 0x7013:'全键无冲开关|Toggle NKRO', 0x7014:'对调 Alt 和 Win|Swap Alt and Win', 0x7015:'恢复 Alt 和 Win|Unswap Alt and Win', 0x7016:'对调 Alt 和 Win|Swap Alt and Win', 0x7009:'解锁 Win 键|Unlock Win', 0x700A:'锁定 Win 键|Lock Win', 0x700B:'锁定 Win 键|Lock Win', 0x7C01:'重启键盘|Restart keyboard' };
const put = (o, base, list) => list.split(';').forEach((t, i) => o[base + i] = t);
put(MEDIA, 0xA5, '关机|Power;睡眠|Sleep;唤醒|Wake;静音|Mute;音量加|Volume up;音量减|Volume down;下一首|Next track;上一首|Previous track;停止播放|Stop;播放暂停|Play / pause;打开播放器|Media player;弹出|Eject;邮件|Mail;计算器|Calculator;我的电脑|My computer;搜索|Search;浏览器主页|Browser home;网页后退|Back;网页前进|Forward;网页停止|Stop loading;网页刷新|Refresh;收藏夹|Bookmarks;快进|Fast forward;快退|Rewind;屏幕变亮|Screen brighter;屏幕变暗|Screen dimmer;控制面板|Control panel;语音助手|Assistant;多窗口|Mission Control;启动台|Launchpad');
put(LIGHT, 0x7800, '打开|On;关闭|Off;开关|On / off;调暗|Dimmer;调亮|Brighter;换亮度|Change brightness;呼吸灯|Breathing');
put(LIGHT, 0x7810, '打开|On;关闭|Off;开关|On / off;换灯效|Next effect;前一灯效|Previous effect;调亮|Brighter;调暗|Dimmer;灯效加快|Faster;灯效减慢|Slower');
put(LIGHT, 0x7820, '开关|On / off;换灯效|Next effect;前一灯效|Previous effect;换颜色|Next color;反向换颜色|Previous color;颜色变浓|More saturated;颜色变淡|Less saturated;调亮|Brighter;调暗|Dimmer;灯效加快|Faster;灯效减慢|Slower;常亮|Solid;呼吸|Breathing;彩虹|Rainbow;漩涡|Swirl;贪吃蛇|Snake;跑马灯|Knight;圣诞|Christmas;渐变|Gradient;测试|Test;闪烁|Twinkle');
put(LIGHT, 0x7840, '打开|On;关闭|Off;开关|On / off;换灯效|Next effect;前一灯效|Previous effect;换颜色|Next color;反向换颜色|Previous color;颜色变浓|More saturated;颜色变淡|Less saturated;调亮|Brighter;调暗|Dimmer;灯效加快|Faster;灯效减慢|Slower');
Object.assign(LINK, { 0x7780:'自动选连接方式|Pick connection automatically', 0x7781:'下一种连接|Next connection', 0x7782:'上一种连接|Previous connection', 0x7784:'用数据线|Use cable', 0x7785:'用 2.4G|Use 2.4 GHz', 0x7786:'用蓝牙|Use Bluetooth', 0x7790:'下一台蓝牙设备|Next Bluetooth device', 0x7791:'上一台蓝牙设备|Previous Bluetooth device', 0x7792:'清除配对|Clear pairing', 0x7C20:'自动选连接方式|Pick connection automatically', 0x7C21:'用数据线|Use cable', 0x7C22:'用蓝牙|Use Bluetooth' });
for (let i = 0; i < 5; i++) LINK[0x7793 + i] = `蓝牙设备 ${i + 1}|Bluetooth device ${i + 1}`;

import { flow, keyName, word } from './render.js';
import { shape } from './shape.js';
const say = s => { const [t, tEn] = s.split('|'); return { t, tEn:word(tEn) }; };
function meaning(k, lang, isMac) {
  if (MEDIA[k]) return { g:k >= 0xBD || k === 0xB4 ? 'screen' : 'media', ...say(MEDIA[k]) };
  if (LIGHT[k]) return { g:'light', act:k, ...say(LIGHT[k]) };
  if (LINK[k]) return { g:'link', ...say(LINK[k]), danger:k === 0x7792 };
  if (SYS[k]) return { g:'sys', ...say(SYS[k]) };
  if (k === 0x7C00) return { g:'sys', t:'进入刷机模式', tEn:word('Enter bootloader'), danger:true };
  if (k === 0x7C03) return { g:'sys', t:'恢复出厂设置', tEn:word('Factory reset'), danger:true };
  const os = isMac ? 'mac' : 'win', name = c => keyName(c, null, lang, os), both = t => ({ g:'other', t, tEn:t });
  if (CODE[k]) return both(name(CODE[k]));
  if (k >= 0x0100 && k < 0x2000 && CODE[k & 0xFF]) return both([...['ControlLeft','ShiftLeft','AltLeft','MetaLeft'].filter((_, i) => (k >> 8) >> i & 1), CODE[k & 0xFF]].map(name).join(' + '));
  if (k >= 0x7700 && k < 0x7780) return { g:'other', t:'宏 ' + (k - 0x7700 + 1), tEn:word('Macro ' + (k - 0x7700 + 1)) };
  if (k >= 0x7E00 && k < 0x8000) return { g:'other', t:'厂商功能 ' + (k & 0xFF), tEn:word('Vendor function ' + (k & 0xFF)) };
  return null;
}
const L = s => [...s].map(c => [c, 1, 'Key' + c]);
const N = (...a) => a.map(([l, c]) => [l, 1, c]);
export const FULL_ROWS = [
  [['Esc',1,'Escape'], ['',1], ...N(['F1','F1'],['F2','F2'],['F3','F3'],['F4','F4']), ['',.5], ...N(['F5','F5'],['F6','F6'],['F7','F7'],['F8','F8']), ['',.5], ...N(['F9','F9'],['F10','F10'],['F11','F11'],['F12','F12']), ['',.25], ...N(['PrtSc','PrintScreen'],['ScrLk','ScrollLock'],['Pause','Pause'])],
  [['`',1,'Backquote'], ...[1,2,3,4,5,6,7,8,9,0].map(n => [String(n),1,'Digit' + n]), ['-',1,'Minus'], ['=',1,'Equal'], ['Backspace',2,'Backspace'], ['',.25], ...N(['Ins','Insert'],['Home','Home'],['PgUp','PageUp']), ['',.25], ...N(['Num','NumLock'],['/','NumpadDivide'],['*','NumpadMultiply'],['-','NumpadSubtract'])],
  [['Tab',1.5,'Tab'], ...L('QWERTYUIOP'), ['[',1,'BracketLeft'], [']',1,'BracketRight'], ['\\',1.5,'Backslash'], ['',.25], ...N(['Del','Delete'],['End','End'],['PgDn','PageDown']), ['',.25], ...N(['7','Numpad7'],['8','Numpad8'],['9','Numpad9'],['+','NumpadAdd'])],
  [['Caps',1.75,'CapsLock'], ...L('ASDFGHJKL'), [';',1,'Semicolon'], ["'",1,'Quote'], ['Enter',2.25,'Enter'], ['',3.5], ...N(['4','Numpad4'],['5','Numpad5'],['6','Numpad6'])],
  [['Shift',2.25,'ShiftLeft'], ...L('ZXCVBNM'), [',',1,'Comma'], ['.',1,'Period'], ['/',1,'Slash'], ['Shift',2.75,'ShiftRight'], ['',1.25], ['↑',1,'ArrowUp'], ['',1.25], ...N(['1','Numpad1'],['2','Numpad2'],['3','Numpad3'],['↵','NumpadEnter'])],
  [['Ctrl',1.25,'ControlLeft'], ['Win',1.25,'MetaLeft'], ['Alt',1.25,'AltLeft'], ['',6.25,'Space'], ['Alt',1.25,'AltRight'], ['Win',1.25,'MetaRight'], ['Menu',1.25,'ContextMenu'], ['Ctrl',1.25,'ControlRight'], ['',.25], ...N(['←','ArrowLeft'],['↓','ArrowDown'],['→','ArrowRight']), ['',.25], ['0',2,'Numpad0'], ['.',1,'NumpadDecimal']],
];
const holdLayer = k => k >= 0x5220 && k < 0x5240 || k >= 0x52C0 && k < 0x52E0 || k >= 0x5260 && k < 0x5280 ? k & 31 : k === 0x7C77 || k === 0x7C78 ? k - 0x7C76 : k >= 0x4000 && k < 0x5000 ? k >> 8 & 15 : null;
const tap = k => k === 0x7C16 ? 'Escape' : CODE[k] || (k >= 0x2000 && k < 0x5000 ? CODE[k & 0xFF] : null);

/* Returns the same shape as data/keyboards/*.json, one mode per base layer. */
// keychron: their boards keep Mac on the first layer, Windows on the third, and Fn next to the right modifiers. Others follow no rule, so nothing is claimed.
export function fromKeymap(name, map, cells, lang, isMac, keychron) {
  const bases = map.map((m, i) => i).filter(i => map[i].filter(k => k >= 4 && k <= 29).length >= 20);
  if (!bases.length) bases.push(0);
  const two = keychron && bases.length === 2, ids = bases.map((_, i) => two ? ['mac', 'win'][i] : 'l' + i), used = new Set(), combos = [];
  bases.forEach((b, bi) => {
    const seen = new Set(), holds = [];
    map[b].forEach((k, i) => { const l = holdLayer(k); if (l != null && map[l] && l !== b && !holds.some(h => h.l === l)) holds.push({ l, i }); if (tap(k)) used.add(tap(k)); });
    holds.forEach((h, n) => map[h.l].forEach((k, i) => {
      const at = tap(map[b][i]), m = k > 1 && meaning(k, lang, isMac); if (!m) return;
      const via = holds.length > 1 ? 'Fn' + (n + 1) : 'Fn', code = at || 'matrix' + i, id = via + code; if (seen.has(id)) return; seen.add(id);
      if (at) combos.push({ ...m, k:[code], via, modes:[ids[bi]] });
      else { const own = meaning(map[b][i], lang, isMac); if (own && own.g !== 'other') combos.push({ ...m, k:[code], n:lang === 'zh' ? own.t + '键' : own.tEn + (lang === 'en' ? ' key' : ''), via, modes:[ids[bi]] }); }
    }));
  });
  const layers = [...new Set(map[bases[0]].map(holdLayer).filter(l => l != null && map[l] && l !== bases[0]))], placed = new Set();
  const at = map[bases[0]].map((k, i) => ({ row:cells[i][0], col:cells[i][1], code:tap(k) || (l => l < 0 ? '' : l ? 'Fn' + (l + 1) : 'Fn')(layers.indexOf(holdLayer(k))) })).filter(k => k.code && (/^Fn/.test(k.code) || !placed.has(k.code)) && placed.add(k.code));
  const layout = shape(FULL_ROWS, used, at), spot = keychron && !layout.keys.some(k => k.code === 'Fn') && ['ContextMenu', 'MetaRight', 'AltRight', 'ControlRight'].find(c => !used.has(c));
  if (spot && layout.cols > 16) layout.keys.push({ ...flow(FULL_ROWS).keys.find(k => k.code === spot), l:'Fn', code:'Fn' });
  return { name, nameEn:name, sent:true, combos, layout,
    modes:bases.map((_, i) => ({ id:ids[i], label:two ? ['Mac', 'Windows'][i] : lang === 'zh' ? '布局 ' + (i + 1) : word('Layout ' + (i + 1)) })) };
}
