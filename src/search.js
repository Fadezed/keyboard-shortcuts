// Which models a search finds. What was typed, as it stands, comes first. Only when no name has it: word by word, and a word has to be right, since one letter off is another keyboard.
import { text } from './match.js';
// What people add that is true of any keyboard. A few names have such words in them, so they are left out on both sides.
const EXTRA = /\b(?:(?:switch|chang|pair)(?:e|ing)? (?:between |to )?(?:the )?(?:(?:(?:back)?lights?|rgb|led) )?(?:devices?|modes?|colou?rs?|(?:mac|win(?:dows)?)(?: mode)?)|(?:mac|win(?:dows)?) mode|(?:win(?:dows)?|fn)(?: keys?)? lock|turn (?:on|off)(?: the)?|(?:factory )?reset|drivers?|software|how (?:do i|can i))\b|(?:切换|更?换)(?:到|成)? ?(?:设备|模式|颜色|灯效|灯光|系统|蓝牙|mac|win(?:dows)?)|(?:恢复)?出厂(?:设置)?|重置|驱动(?:程序|下载)?|win ?键?(?:被?锁(?:定|住|了)*)|[解被]?锁(?:定|住|上|了)* ?win(?:dows)? ?键?|\bfn (?:键(?!盘)|キー(?!ボ)|키(?!보))|\b(?:bluetooth|wire(?:less|d)(?: version)?|(?:back)?lights?|backlit|(?:user )?(?:manual|guide)|(?:shortcuts?|fn|function)(?: keys?)?|pair(?:ing)?|connect(?: to)?(?: (?:my |an? |the )?(?:ipad|iphone|phone|tablet|pc|laptop|mac|tv))?|how to(?: use)?|(?:to )?computer|my)\b|蓝牙|[无無有][线線]版?|背光|灯光?|(?:快捷|组合|功能)键|(?:使用)?说明书?|(?:怎么|如何)(?:使?用)?|连接? ?(?:ipad|手机|平板|笔记本)?|电脑|配对|[调开关的]|ブルートゥース|ワイヤレス|(?:バック)?ライト|ショートカット(?:キー)?|(?:取扱)?説明書|(?:ユーザー)?(?:マニュアル|ガイド)|ペアリング|接続|切り?替え?|初期化|リセット|使い方|パソコン[にと]?|方法|[のを]|블루투스|무선|유선|백라이트|조명|단축키|설명서|매뉴얼|가이드|페어링|연결|전환|초기화|사용(?:법|자)?|컴퓨터에?|방법/g;
// Brands as Japanese and Korean write them, and ROG with the name of its maker in front.
const ALSO = [[/\blogicool\b|ロジクール|ロジテック|로지텍/gi, ' logitech '], [/キークロン|키크론/g, ' keychron '], [/レイザー|레이저/g, ' razer '], [/コルセア|커세어/g, ' corsair '], [/チェリー|체리/g, ' cherry '], [/アップル|애플/g, ' apple '], [/マジック|매직/g, ' magic '], [/マイクロソフト|마이크로소프트/g, ' microsoft '], [/リアルフォース|리얼포스/g, ' realforce '], [/アコ(?!ー)|아코/g, ' akko '], [/ヌフィー|누피/g, ' nuphy '], [/バーミロ|바밀로/g, ' varmilo '], [/ダッキー|덕키/g, ' ducky '], [/スティールシリーズ|스틸시리즈/g, ' steelseries '], [/ハイパーエックス|하이퍼엑스|극도미지|极度未知/g, ' hyperx '], [/八位堂/g, ' 8bitdo '], [/(?:\basus|华硕) *(?=rog\b)/gi, '']];
// Nor does this, but it can be half of a name, and then it says whose: a Magic Keyboard is Apple's, a Magic-Wand is not.
const BOARD = /\bkeyboards?\b|键盘|キーボード|키보드/g;
// These can tell two models apart (MX Mechanical, MX Keys), so they stay in, but most names leave them out: the G413 is a mechanical keyboard too.
const KIND = /\b(?:mechanical|gaming|(?:tri|triple|dual) mode)\b|机械(?!师)|游戏|[单双三]模|メカニカル|ゲーミング|기계식|게이밍/g;
// Wireless and wired are left out above, but they are two keyboards. LIGHTSPEED is what Logitech calls its wireless, and one with two or three modes is wireless too.
const MODES = /[双三]模|\b(?:tri|triple|dual)[ -]mode\b/i, LINK = [/\b(?:wireless|bluetooth|lightspeed|2\.4g)\b|[无無][线線]|蓝牙|ワイヤレス|ブルートゥース|무선|블루투스/i, /\bwired\b|有[线線]|유선/i];
// A version is one word however it is written, and so is a number with a point in it, next to letters too: an MX 1.1 is not an MX 3.1. Chinese stands apart from the letters and numbers next to it, a + behind a name is its "Plus", and "84 keys" is the number.
const plain = s => s.toLowerCase().replace(/([a-z0-9])\+(?![a-z0-9+])/g, '$1 plus ').replace(/(\d\.(?=\d))|[^\p{L}\p{N}|]+/gu, (_, point) => point || ' ').replace(/(^|[^a-z])(?:version|ver|v) *(?=\d)/g, '$1v').replace(/[a-z](?=\d+\.)|[a-z0-9](?=[^a-z0-9. |])|[^a-z0-9. |](?=[a-z0-9])/g, '$& ').replace(/(\d)fn\b/g, '$1 fn').replace(/(\d) ?(?:键(?![盘鼠])|キー(?!ボ)|키(?!보)|keys?\b)/g, '$1 ');
// The same word spaced another way, "mk2" for "MK.2", but never inside a number. Chinese keeps its order; a model number may stand in between, "黑寡妇蜘蛛专业版" for "黑寡妇蜘蛛 V4 专业版".
const loose = (w, gap = '[a-z0-9. ]*') => /[a-z0-9]/.test(w) ? w.replace(/[a-z](?=.)|\d(?=[a-z])/g, '$& *').replace(/\./g, '\\.') : [...w].join(gap);
// Three times the longest name. A pattern made of a whole pasted page is more than a browser can take.
const LONGEST = 200;
// What is the same for every search in a list, worked out once.
const READY = new WeakMap();
function ready(models) {
  const pairs = models.map(m => (m.brand || '').split('|').map(b => plain(b).trim())), english = new Map(pairs.filter(([b]) => /[^ -~]/.test(b)));
  // A brand goes by its English name, whichever of the two was typed.
  const chinese = new RegExp(`(${[...english.keys()].join('|') || '(?!)'})(?!\\1)`, 'g'), line = s => plain(s).replace(chinese, b => ` ${english.get(b)} `);
  const names = models.map(m => line([m.brand, ...m.words, ...m.words.filter(w => / board /i.test(w)).map(w => w.replace(/ board /i, ' ')), m.keys].join('|')));
  // Cherry's MX Board 3.0 is an MX 3.0 to most. Every name has its brand in front here, so that a name without one is found like the others. The last is how many keys it has.
  let left = names.map((n, i) => n.replace(/\|(?!\d*$)/g, `| ${pairs[i][1] || ''} `)); const cut = [EXTRA, BOARD, KIND].map(drop => left = left.map(n => n.replace(drop, ' ')));
  // Wireless and wired: 2 when the name itself says it, in Chinese or in English, 1 when only something else it goes by does.
  const says = new Map(models.map(m => [m, LINK.map((r, i) => m.words.slice(0, 2).some(w => r.test(w)) ? 2 : +m.words.some(w => r.test(w) || !i && MODES.test(w)))]));
  READY.set(models, { line, names, cut, says, made:pairs.map(([, b]) => b), brands:[...new Set(pairs.flat())].filter(Boolean).map(b => loose(b.replace(/ /g, ''))) }); return READY.get(models);
}
// Wired or wireless has to be right, when it is typed. Bluetooth alone is also asked of a keyboard that turns out to have none.
const SURE = /\bwire(?:less|d)\b|[无無有][线線]|ワイヤレス|무선|유선/i;
export function search(typed, models, strict = SURE.test(typed)) {
  // Full width, as Chinese and Japanese input can type it.
  typed = typed.replace(/[－-９＿Ａ-Ｚａ-ｚ]/g, c => c.normalize('NFKC')); for (const [as, is] of ALSO) typed = typed.replace(as, is);
  // Two or three letters turn up in the middle of many names (the "hp" in Graphite): those have to start a word, or stand behind a number (60HE).
  const q = text(typed), short = /^[a-z][a-z0-9]{0,2}$/.test(q) && new RegExp(`(?:^|[^a-z])${[...q].join('[^a-z0-9]*')}`, 'i'), whole = models.filter(m => m.words.some(w => short ? short.test(w) : text(w).includes(q)));
  if (whole.length) return whole.map(m => m.id);
  const { line, names, cut, says, made, brands } = READY.get(models) || ready(models); let said = line(typed.replace(/\|/g, ' ')); if (said.length > LONGEST) return [];
  // A brand that was typed means that brand's own: a name has to start with it, as "Epomaker x Aula F75" does and "京造 Keychron K2" does not. With the same word before it, it is part of a name: "雨林狼蛛" is a Razer.
  const named = brands.flatMap(b => { const at = said.match(`(?:([a-z0-9]+|[^a-z0-9 ]) +|^ *)${b}(?![a-z]+(?![a-z0-9]))`); return at ? [new RegExp(`(?:(?:^|\\|) *${at[1] ? `|(?:^|[^a-z0-9])${at[1]} +` : ''})${b}(?![a-z0-9])`)] : []; });
  // Wired or wireless was typed: not a model whose name itself says the other, unless there is nothing else. Most do not say, and one that only goes by the other somewhere may be sold as both.
  const [air, wire] = [LINK[0].test(said) || MODES.test(said), LINK[1].test(said)], one = air !== wire, yes = m => one && says.get(m)[+wire], no = m => one && says.get(m)[+air], asked = ` ${said} `;
  let may = models.map((m, n) => (!named.length || named.some(b => b.test(names[n]))) && (!strict || yes(m) || no(m) < 2));
  // What is left of it without the words of EXTRA, then without BOARD's, then without KIND's.
  const left = [EXTRA, BOARD, KIND].map(drop => said = said.replace(drop, ' ')), look = i => {
    const typed = left[i].match(/[a-z0-9.]+|[^a-z0-9. ]+/g); if (!typed) return;
    // Chinese behind a word may come later in that name, as in "ASUS Cerberus 地狱犬"; behind a number it belongs to that number.
    const words = typed.map(w => loose(w)), name = (within, behind) => typed.map((w, n) => (/\d$/.test(typed[n - 1]) && /^\d/.test(w) ? ' +' : /^[a-z0-9]/.test(w) || /\d/.test(typed[n - 1]) ? ' *' : behind) + loose(w, within)).join('');
    // A letter more is another keyboard, except behind a point: people say 3.0 for a 3.0S.
    const has = (parts, end) => { const all = parts.map(w => new RegExp(`(?:^|[^a-z0-9.])${w}${end || (/\.\d+$/.test(w) ? '(?!\\d)' : '(?![a-z0-9])')}`)); return new Set(models.filter((m, n) => may[n] && all.every(r => r.test(cut[i][n])))); };
    // All of it as one name, or the words anywhere. Without a brand not both: "pro 2" is not every Pro with a 2 to it.
    const near = has([name(undefined, '(?![a-z0-9])[^|]*')]), far = [...has(words)], hits = new Set([...near, ...near.size && !named.length ? far.filter(yes) : far]);
    return hits.size && { hits, near, just:has([name(' *', ' *')], ' *\\|') };
  };
  // Nothing typed that says whose it is, no brand and no number: the brands that have it with "keyboard" in the name.
  const mine = !named.length && !/\d/.test(left[0]) && look(0); if (mine) { const whose = new Set([...mine.hits].map(m => m.brand)); may = may.map((ok, n) => ok && whose.has(models[n].brand)); }
  const all = look(1), bare = (!all || left[1] !== left[2]) && look(2), found = all || bare;
  if (found) {
    // Last the ones that only go by wired when it was wireless; the other way round a cable will do. First a name that is just this, then one that is once KIND's words are left out, then what is found as it stands without "keyboard", then one that has it all in a row, then the ones that say wired or wireless, as it was typed, then the brand's own before one it is only named in.
    const rest = text(typed.toLowerCase().replace(BOARD, ' ')), stands = m => rest !== q && m.words.some(w => text(w).includes(rest));
    const own = new Set(models.filter((m, n) => made[n] && asked.includes(` ${made[n]} `))), rank = m => (air && no(m) > yes(m) ? -128 : 0) + found.just.has(m) * 64 + (bare && bare.just.has(m)) * 32 + stands(m) * 16 + found.near.has(m) * 8 + yes(m) * 2 + own.has(m);
    return models.filter(m => found.hits.has(m) || bare && bare.just.has(m)).sort((a, b) => rank(b) - rank(a)).map(m => m.id);
  }
  // "静音" is in a few names, and with any other it is only what somebody would like.
  const rest = typed.replace(/静音/g, ' '); if (rest !== typed && text(rest)) return search(rest, models, strict);
  return one && strict ? search(typed, models, false) : [];
}
