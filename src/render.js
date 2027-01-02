// Shared by the build (static HTML) and the browser (switching views). Returns HTML strings only.
import { PLAIN, capOf, caseVars } from './look.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

/* The page's own words in a language that is neither Chinese nor English, by their English. The browser gets them with its script. */
export const WORDS = {};
export const word = s => WORDS[s] || s.replace(/^(.+?) (\d+)$/, (m, a, n) => WORDS[a] ? `${WORDS[a]} ${n}` : m);

export const GROUPS = {
  light:  { zh:'背光', en:'Backlight', ja:'バックライト', ko:'백라이트' },
  side:   { zh:'灯条和侧灯', en:'Side lights', short:'灯条', ja:'サイドライト', ko:'측면 조명' },
  link:   { zh:'蓝牙和连接', en:'Connection', short:'蓝牙', ja:'接続', ko:'연결' },
  sys:    { zh:'系统', en:'System', ja:'システム', ko:'시스템' },
  screen: { zh:'屏幕', en:'Screen', ja:'画面', ko:'화면' },
  media:  { zh:'声音和播放', en:'Sound', short:'声音', ja:'サウンド', ko:'소리' },
  other:  { zh:'其他', en:'Other', ja:'その他', ko:'기타' },
};
const ICONS = {
  light:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  side:'M2 9h20v6H2zM7 9v6m5-6v6m5-6v6M12 3v2m-7-1 1 1m13-1-1 1M12 19v2', link:'M5 6l13 11-6 5V2l6 5L5 18',
  sys:'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M12 17v4m-4 0h8', screen:'M3 5h18v14H3zM7 12a5 5 0 0 0 10 0z',
  media:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12', other:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  danger:'M12 3 2 20h20zM12 9v4m0 3v.2', down:'m6 9 6 6 6-6', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20', swap:'M3 8h17l-4-4M21 16H4l4 4',
  mail:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M2.5 7l9.5 7 9.5-7', keyboard:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15h8', search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6', arrow:'M5 12h14m-6-6 6 6-6 6', check:'M5 12.5l4.5 4.5L19 7.5', cross:'M7 7l10 10M17 7 7 17',
};
/* The marks of GitHub and X are filled shapes, not lines. */
const SOLID = { github:'M12 .8a11.4 11.4 0 0 0-3.6 22.2c.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.3-5.2-5.6 0-1.3.4-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.1 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.1-1.2 3.1-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.2 5.6.4.4.8 1.1.8 2.2v3.1c0 .3.2.7.8.6A11.4 11.4 0 0 0 12 .8z', x:'M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.8 2.3h7l4.8 6.3zm-1.2 17.9h1.9L6.9 4.2h-2z' };
export const solid = id => `<svg class="solid" viewBox="0 0 24 24" aria-hidden="true"><path d="${SOLID[id]}"/></svg>`;
export const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[id]}"/></svg>`;
export const T = {
  zh: { reset:'恢复出厂设置', fnHint:'按单键，查 Fn 组合', all:'全部', none:'没有快捷功能', hold:'长按', pair:'长按配对', sec:' 秒', space:'空格', check:'待核实', own:'键盘', danger:'' },
  en: { reset:'Factory reset', fnHint:'Press one key to see its Fn combo', all:'All', none:'has no shortcut', hold:'hold', pair:'hold: pair', sec:' s', space:'Space', check:'unconfirmed', own:'Keyboard', danger:'' },
  ja: { reset:'工場出荷時に戻す', fnHint:'キーを押すと Fn の組み合わせを表示', all:'すべて', none:'ショートカットなし', hold:'長押', press:'長押し', pair:'長押 ペア設定', sec:' 秒', space:'スペース', check:'未確認', own:'キーボード', danger:'' },
  ko: { reset:'공장 초기화', fnHint:'키를 누르면 Fn 조합이 표시됩니다', all:'전체', none:'단축키 없음', hold:'길게', pair:'길게 페어링', sec:'초', space:'스페이스', check:'미확인', own:'키보드', danger:'' },
};
/* tEn holds the words of whatever language the page is in, unless that is Chinese. */
export const tx = (o, lang) => lang === 'zh' ? o.t : o.tEn || o.t;
const shortName = (g, lang) => lang === 'zh' && g.short || g[lang];

/* rows: [label, width, code]; an entry without a code is a gap */
export function flow(rows) {
  const keys = [];
  rows.forEach((r, y) => { let x = 0; r.forEach(([l, w, code]) => { if (code) keys.push({ l, w, h:1, code, x, y }); x += w; }); });
  // The numpad's + and Enter are two rows tall when nothing sits under them.
  keys.forEach(k => { if ((k.code === 'NumpadAdd' || k.code === 'NumpadEnter') && k.y + 1 < rows.length && !keys.some(o => o.y === k.y + 1 && o.x < k.x + k.w - .01 && o.x + o.w > k.x + .01)) k.h = 2; });
  return { keys, cols:Math.max(...keys.map(k => k.x + k.w)), rows:rows.length };
}

/* Windows order is Ctrl Win Alt, a keyboard in Mac mode is Ctrl Opt Cmd. `at` keeps the key's own place, which its colour goes by. */
export function forOs(layout, os, swaps, { sent, rightWin = 'AltRight' } = {}) {
  const moved = {};
  const keys = layout.keys.map(k => ({ ...k }));
  for (const side of ['Left', 'Right']) {
    const alt = keys.find(k => k.code === 'Alt' + side), meta = keys.find(k => k.code === 'Meta' + side);
    if (swaps && alt && meta) {
      const altFirst = side === 'Left' ? os === 'mac' : os !== 'mac';
      if ((alt.x < meta.x) !== altFirst) { alt.at = alt.code; meta.at = meta.code; alt.code = 'Meta' + side; meta.code = 'Alt' + side; moved[alt.code] = meta.code; moved[meta.code] = alt.code; }
    }
  }
  const say = (k, code) => { if (k.code !== code) { moved[k.code] = code; k.at = k.code; k.code = code; } };
  if (swaps && !sent) {
    // Most boards have room for one of the two on the right: Cmd on a Mac, Alt on Windows.
    const alt = keys.find(k => k.code === 'AltRight'), meta = keys.find(k => k.code === 'MetaRight');
    if (!alt !== !meta) say(alt || meta, os === 'mac' ? 'MetaRight' : rightWin);
    // A key printed "opt|ctrl" is Option on a Mac and the other word elsewhere.
    const two = keys.find(k => /(^|\|)opt/i.test(k.l) && !/^(Alt|Meta)/.test(k.code));
    if (two && os === 'mac') { if (!keys.some(k => k.code === 'AltRight')) say(two, 'AltRight'); }
    else if (two && two.l.includes('|')) { const l = two.l.split('|').find(s => !/^opt/i.test(s)); two.l = l[0].toUpperCase() + l.slice(1); }
  }
  if (os !== 'hhk') keys.forEach(k => {
    if (k.at && /^Control/.test(k.code)) k.l = 'Ctrl';
    if (/^Alt/.test(k.code)) k.l = os === 'mac' ? 'Opt' : 'Alt';
    if (/^Meta/.test(k.code)) k.l = os === 'mac' ? 'Cmd' : 'Win';
  });
  return { ...layout, keys, moved };
}
/* fixed: this board never trades Alt and Win/Cmd. rightWin: what its one key right of the space bar is on Windows, when not Alt. */
export const boardFor = (kb, os) => forOs(kb.layout, os, !kb.fixed && kb.modes.some(m => m.id === 'mac'), kb);

const HAN = /[\u4e00-\u9fff]/;   // twice as wide as a letter
const NAMES = { ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', Escape:'Esc', Backquote:'`', Minus:'-', Equal:'=', BracketLeft:'[', BracketRight:']', Backslash:'\\', Semicolon:';', Quote:"'", Comma:',', Period:'.', Slash:'/', PageUp:'PgUp', PageDown:'PgDn', Insert:'Ins', PrintScreen:'PrtSc', CapsLock:'Caps', ControlLeft:'Ctrl', ControlRight:'Ctrl', ShiftLeft:'Shift', ShiftRight:'Shift', ContextMenu:'Menu', NumpadAdd:'+', NumpadSubtract:'-', NumpadMultiply:'*', NumpadDivide:'/', NumpadEnter:'Enter', NumpadDecimal:'.' };
/* own: use the words printed on this keyboard, for its own shortcuts */
export function keyName(code, layout, lang = 'zh', os = 'win', own = false) {
  if (code === 'Space') return T[lang].space;
  const cap = layout?.keys.find(k => k.code === code)?.l;
  if (own && cap) return cap;
  if (/^Meta/.test(code)) return os === 'mac' ? 'Cmd' : 'Win';
  if (/^Alt/.test(code)) return os === 'mac' ? 'Opt' : 'Alt';
  if (code === 'Delete') return os === 'mac' ? '⌦' : 'Del';
  if (code === 'Backspace') return os === 'mac' ? '⌫' : 'Backspace';
  return NAMES[code] || cap || code.replace(/^(Key|Digit|Numpad)/, '');
}
export const sideName = (code, lang) => /Right$/.test(code) && !/Arrow|Bracket/.test(code) ? ({ en:'Right ', ko:'오른쪽 ' }[lang] || '右 ') : '';

/* "1–3" for a run of digits or F keys, "A / B" for the rest */
function eachName(codes, ...rest) {
  const n = codes.map(c => +(/^(?:Digit|F)(\d+)$/.exec(c)?.[1] ?? NaN)), pre = codes[0][0] === 'F' ? 'F' : '';
  if (codes.length > 2 && n.every((v, i) => v === (n[0] + i) % (pre ? 99 : 10))) return `${pre}${n[0]}–${pre}${n.at(-1)}`;
  if (codes.length === 12 && codes[0] === 'Digit1' && codes[11] === 'Equal') return '1–=';
  return codes.map(c => keyName(c, ...rest)).join(' / ');
}
export function chips(c, layout, lang, os, code) {
  const out = c.fn === false ? [] : (c.via || 'Fn').split(' + ').map(k => `<kbd${second(c) || /^Fn/.test(k) ? ' class="fn"' : ''}>${esc(k)}</kbd>`);
  if (c.each && c.k.length > 1) out.push(`<kbd>${esc(code ? keyName(code, layout, lang, os, true) : c.n || eachName(c.k, layout, lang, os, true))}</kbd>`);
  else if (c.n) out.push(`<kbd>${esc(c.n)}</kbd>`);
  else c.k.forEach(k => out.push(`<kbd>${esc((c.fn === false ? '' : sideName(k, lang)) + keyName(k, layout, lang, os, true))}</kbd>`));
  return out.join('');
}

/* marks: Map code -> { text, fn }, held: Set of codes drawn as pressed */
/* can: whether a click on the page does what a cap says. */
export function board({ layout, marks = new Map(), held = new Set(['Fn']), mods = false, skin = PLAIN, can = () => false }) {
  const at = (x, y, w, h) => `--x:${+x.toFixed(3)};--y:${y}${w === 1 ? '' : `;--w:${w}`}${h === 1 ? '' : `;--h:${h}`}`;
  const keys = layout.keys.map(k => {
    const m = marks.get(k.code), on = held.has(k.code), slim = k.w < .7; // no room for more than its own symbol
    const cls = `${on ? 'hold' : m ? 'on' : mods && isMod(k.code) ? 'mod' : 'none'} c${capOf(skin, k.at || k.code)}${k.w === 1 && k.h === 1 ? ' one-unit' : ''}${m?.fn ? ' fn' : ''}${m?.act != null && !on && can(m.act) ? ' act' : ''}`;
    const text = m && !on && !slim ? [].concat(m.text) : [], own = text.join('') === k.l;
    return `<div class="key ${cls}" data-k="${esc(k.code)}" style="${at(k.x, k.y, k.w, k.h)}"><i><u><span class="l${k.l.length > k.w * 4 ? ' long' : ''}"${k.l.length > (HAN.test(k.l) ? 2 : 3) ? ` data-s="${esc(k.w < 1.7 ? k.l === 'Ctrl' ? 'Ctl' : k.l.slice(0, HAN.test(k.l) ? 2 : 3) : k.l)}"` : ''}>${esc(k.l)}</span>${text.length && !own ? `<span class="f">${text.map(esc).join('<br>')}</span>` : ''}</u></i></div>`;
  }).join('');
  return `<div class="case ${skin.shape}${layout.cols > 20 ? ' wide' : ''}" style="${caseVars(skin)}"><div class="plate" style="--cols:${layout.cols};--rows:${layout.rows}">${(skin.parts || []).map(([kind, x, y, w, h, color]) => `<div class="part ${kind}" style="${at(x, y, w, h)}${color ? `;--part:${color}` : ''}"></div>`).join('')}${keys}</div></div>`;
}

/* ---------- The keyboard's own shortcuts ---------- */
export const inMode = (c, os) => !c.modes || !c.modes.length || c.modes.includes(os);
// A keyboard's own shortcut stays on its physical key when Alt and Win trade places. sent: the codes are already what this mode sends.
export function kbCombos(kb, os, { moved = {} } = {}) { return kb.combos.filter(c => inMode(c, os)).map(c => kb.sent || !c.k.some(k => moved[k]) ? c : { ...c, k:c.k.map(k => moved[k] || k) }); }
// The Fn keys to draw as pressed: with a second one, whichever the shortcuts on show are held with.
// "Fn + Shift" is the same Fn with one more key, for a whole row that needs both.
const second = c => c.alt && !c.via.includes(' + ');
export const fnKeys = combos => new Set([...(combos.length && combos.every(second) ? [] : ['Fn']), ...(combos.some(second) ? ['Fn2'] : [])]);
export function kbMarks(combos, lang, cols = 0, os = 'win') {
  const marks = new Map(), seen = combos.filter(c => !c.quiet);
  // Fn + Ctrl + 1 goes on the 1, and only when nothing simpler is there. The keys to hold come before the word "hold": the list has that too.
  const modsIn = c => c.k.length > 1 && !c.each ? c.k.filter(isMod) : [];
  const rank = c => (modsIn(c).length || c.alt ? 8 : 0) + (c.danger ? 4 : 0) + (c.hold ? 2 : 0) + (c.k.length > 1 && !c.each ? 1 : 0);
  // Keys that share a line in the list say their own part on the keycap: "Profile 1–5" is 1 on the first, W A S D are ↑ ← ↓ →.
  const own = (t, c, i) => !c.each ? t : (c.s || c.t) === '方向键' && /^(KeyW,KeyA,KeyS,KeyD|KeyI,KeyJ,KeyK,KeyL)$/.test(c.k.join()) ? '↑←↓→'[i] : t.replace(/(\d) ?[-–\/] ?(\d)$/, (m, a, b) => b - a + 1 === c.k.length ? +a + i : m);
  const word = (c, i) => own(full(c, i), c, i), full = (c, i) => c.frow ? `F${i + 1}` : lang !== 'zh' ? (c.num ? `BT ${i + 1}` : c.sEn || tx(c, lang)) : (cols > 20 && (c.hold || c.k.length > 1) && /^恢复出厂/.test(c.s || c.t) ? '重置' : cols > 20 && c.hold && c.s === '清除灯光' ? '清除' : c.s || c.t) + (c.num ? ` ${i + 1}` : '');
  [...seen].sort((a, b) => rank(a) - rank(b)).forEach(c => c.k.forEach((k, i) => {
    const extra = modsIn(c); if (marks.has(k) || extra.includes(k)) return;
    const pair = lang === 'zh' && cols <= 20 && !c.hold && seen.find(o => o.hold && o.k.length === 1 + (o.each ? o.k.length - 1 : 0) && o.k.includes(k) && (o.fn === false) === (c.fn === false) && !o.alt === !c.alt && /配对/.test(o.t));
    const text = c.alt ? [c.via.replace(/^Fn \+ /, '') + (c.hold || pair ? ' + ' : ' +') + (c.hold ? T[lang].hold : ''), word(c, i), ...(pair ? [T[lang].pair] : [])].map(s => s.trim()) : pair ? [word(c, i), /^清除/.test(pair.t) ? '长按清除' : T[lang].pair] : extra.length ? [(cols > 20 && extra.length > 2 ? extra.slice(0, 1) : extra).map(m => m.startsWith('Control') ? 'Ctrl' : m.startsWith('Shift') ? 'Shift' : keyName(m, null, lang, os)).join(' ') + (cols > 20 && extra.length > 2 ? ' …' : (c.hold || cols > 20) && extra.length > 1 ? '' : ' +') + (c.hold && extra.length < 2 && cols <= 20 ? ' ' + T[lang].hold : ''), word(c, i)] : c.hold && !/^(长按|hold|長押|길게)/i.test(word(c, i)) ? [T[lang].hold, word(c, i)] : [word(c, i)];
    // On a full-size board four characters do not fit on a line: break in the middle, not after the third.
    if (cols > 20 && text.length === 1 && /^[\u4e00-\u9fff]{4}$/.test(text[0])) text.splice(0, 1, text[0].slice(0, 2), text[0].slice(2));
    marks.set(k, { text, fn:c.fn !== false && !second(c), act:c.act, g:c.g });
  }));
  return marks;
}
/* What people look for first comes first: on/off, brighter, dimmer, then the looks. */
const order = c => c.g !== 'light' && c.g !== 'side' ? 0 : [/速度|快|慢/, /开关|开\/关|关闭/, /调亮|亮度/, /调暗/, /灯效|模式/, /色/].reduce((r, re, i) => r ?? (re.test(c.t) ? [5, 0, 1, 2, 3, 4][i] : null), null) ?? 6;
export const kbGroups = (combos, reset) => Object.keys(GROUPS).filter(g => g === 'sys' && reset || combos.some(c => c.g === g));
export const kbFilter = (combos, now, lang, reset) => { const gs = kbGroups(combos, reset); return gs.length < 2 ? '' : [`<button type="button" data-g="" aria-pressed="${!now}">${T[lang].all}</button>`, ...gs.map(g => `<button type="button" data-g="${g}" aria-pressed="${g === now}">${icon(g)}${shortName(GROUPS[g], lang)}</button>`)].join(''); };
/* Keys on the left, words on the right; when the keys take more than that, the words go above them. */
const row = (i, keys, words, cls = '') => {
  const width = keys.split('</kbd>').slice(0, -1).reduce((n, k) => n + 20 + [...k.replace(/<[^>]*>/g, '')].reduce((w, c) => w + (/[\u2e80-\uffff]/.test(c) ? 13 : 7.6), 0), 0);
  return `<button type="button" class="row${width > 170 ? ' many' : ''}${cls}" data-i="${i}"><span class="k">${keys}</span><span class="t">${words}</span></button>`;
};
const holdText = (c, lang) => c.hold ? (T[lang].press || T[lang].hold) + (c.hold === true ? '' : ' ' + c.hold + T[lang].sec) : '';
/* reset: how to go back to the factory settings where that is not one combination of keys. Nothing on the picture to point at, so it is no button. */
export function kbList(combos, layout, lang, os, reset) {
  return Object.entries(GROUPS).map(([g, info]) => {
    const rows = combos.map((c, i) => [c, i]).filter(([c]) => c.g === g).sort((a, b) => order(a[0]) - order(b[0]));
    const last = g === 'sys' && reset ? `<p class="reset"><b class="t">${icon('danger')}${T[lang].reset}</b>${esc(reset)}</p>` : '';
    if (!rows.length && !last) return '';
    return `<section class="g" data-g="${g}"><h2>${icon(g)}${info[lang]}</h2>${rows.map(([c, i]) => {
      const em = [holdText(c, lang), c.sure === 'one' ? T[lang].check : ''].filter(Boolean).map(e => ` <em>${esc(e)}</em>`).join('');
      return row(i, chips(c, layout, lang, os), `${c.danger ? icon('danger') : ''}${esc(tx(c, lang))}${em}`, c.danger ? ' danger' : '');
    }).join('')}${last}</section>`;
  }).join('');
}
export function kbSay(c, layout, lang, os, code) {
  const g = GROUPS[c.g], t = tx(c, lang), name = shortName(g, lang);
  const about = ['light', 'side'].includes(c.g) && !(lang === 'en' ? /light/i.test(t) : t.includes(name)) ? name : '';
  return `<span class="one">${icon(c.danger ? 'danger' : c.g)}${about ? `<small>${about}</small>` : ''}${chips(c, layout, lang, os, code)}<span>${esc([holdText(c, lang), t].filter(Boolean).join(lang === 'en' ? ': ' : ' '))}</span></span>`;
}

/* ---------- Shortcuts of an app ---------- */
export const isMod = c => /^(Control|Shift|Alt|Meta)(Left|Right)$/.test(c);
export const modKeys = (items, os) => MOD_ORDER[os].filter(m => items.some(it => it.seq.some(q => q.mods.includes(m))));
export const plainMod = c => isMod(c) ? c.replace('Right', 'Left') : c;
const MOD_ORDER = { mac:['ControlLeft','AltLeft','ShiftLeft','MetaLeft'], win:['MetaLeft','ControlLeft','ShiftLeft','AltLeft'] };
export function appItems(app, os) {
  const out = [];
  app.groups.forEach((g, gi) => g.items.forEach(it => {
    const seq = it[os + 'Seq'] || (it[os] && [it[os]]);
    if (seq) out.push({ ...it, gi, seq:seq.map(s => { const m = s.filter(isMod).sort((a, b) => MOD_ORDER[os].indexOf(a) - MOD_ORDER[os].indexOf(b)); return { mods:m, keys:s.filter(c => !isMod(c)) }; }) });
  }));
  return out;
}
export const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
export function appMarks(items, held, lang) {
  const marks = new Map();
  items.forEach(it => { const s = it.seq[0]; if (it.seq.length === 1 && s.keys.length && same(s.mods, held)) s.keys.forEach(k => marks.has(k) || marks.set(k, { text:lang !== 'zh' && it.sEn || tx(it, lang), fn:true })); });
  return marks;
}
/* Open on the modifiers that light up the most keys. */
export function bestHeld(items) {
  const n = new Map();
  items.forEach(it => { if (it.seq.length === 1) { const id = it.seq[0].mods.join(); n.set(id, (n.get(id) || 0) + 1); } });
  const id = [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
  return id ? id.split(',') : [];
}
export const itemChips = (it, layout, lang, os) => it.seq.map(s => [...s.mods, ...s.keys].map(k => `<kbd>${esc(keyName(k, layout, lang, os))}</kbd>`).join('')).join('<b class="then">→</b>');
export function appList(app, items, layout, lang, os) {
  return app.groups.map((g, gi) => {
    const rows = items.map((it, i) => [it, i]).filter(([it]) => it.gi === gi);
    return rows.length ? `<section class="g"><h2>${esc(tx(g, lang))}</h2>${rows.map(([it, i]) => row(i, itemChips(it, layout, lang, os), esc(tx(it, lang)))).join('')}</section>` : '';
  }).join('');
}
