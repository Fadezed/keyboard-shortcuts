// What a search finds. Needs a build. PART=2/6 does one sixth of the models, for all.sh to run next to each other; the lists above them are in every part.
import { readFileSync } from 'node:fs';
import { search } from '../src/search.js';
const M = JSON.parse(readFileSync('dist' + /data-rest="([^"]+)/.exec(readFileSync('dist/index.html', 'utf8'))[1], 'utf8')).models;
let bad = 0; const check = (name, ok, more) => { if (!ok) { bad++; console.log('✗', name, more); } };
// [typed, the models it has to find in this order, the first one first, models it must not find]. Nothing to find: nothing at all.
const K2 = ['keychron-k2', 'keychron-k2-he', 'keychron-k2-max', 'keychron-k2-pro', 'keychron-k2-v3'], K380 = ['logitech-k380', 'logitech-k380-mac'], F75 = ['aula-f75', 'aula-f75-max'];
for (const [q, want, not = []] of [
  // A word more than the name.
  ['keychron k2 v2', ['keychron-k2'], ['jzao-k2', 'keychron-k2-v3']], ['Keychron K2 ver. 2', ['keychron-k2'], ['keychron-k2-v3']], ['keychron k2 version 2 keyboard', ['keychron-k2'], ['keychron-k2-v3']], ['keychron k10 v2 bluetooth', ['keychron-k10']],
  ['keychron k2 bluetooth', K2, ['jzao-k2', 'machenike-k2']], ['keychron k2 mechanical keyboard', K2], ['京造 k2 键盘', ['jzao-k2'], K2], ['logitech k380 keyboard', K380, ['logitech-k380s']], ['logitech k380 function keys', K380], ['logitech k380 shortcut keys', K380], ['razer huntsman v3 pro tkl', ['razer-huntsman-v3-pro-tkl'], ['razer-huntsman-v3-pro-mini']],
  ['epomaker f75', F75], ['f75 背光', F75], ['罗技 k380 键盘', K380], ['罗技k380键盘', K380], ['罗技k380怎么连蓝牙', K380], ['罗技k380 fn组合键', K380], ['雷蛇黑寡妇蜘蛛v4专业版键盘', ['razer-blackwidow-v4-pro', 'razer-blackwidow-v4-pro-75']], ['狼蛛f75三模机械键盘', F75], ['apple magic keyboard with touch id', ['apple-magic-keyboard-touch-id']],
  ['keychron k2 キーボード', K2], ['k380のペアリング方法', K380], ['keychron k2 키보드', K2], ['k380 블루투스 연결', K380], ['corsair strafe rgb mk2 keyboard', ['corsair-strafe-rgb-mk2']], ['mx mechanical bluetooth', ['logitech-mx-mechanical'], ['logitech-mx-keys']],
  // A word is found whole: a number that goes on is another keyboard.
  ['k2 keyboard', ['keychron-k2', 'cherry-xtrfy-k2'], ['logitech-k270', 'rapoo-k2600']], ['f7 keyboard', []], ['keychron k2 v4', []], ['logitech k381 keyboard', []], ['logitech g999 keyboard', []], ['罗技 f75 键盘', []], ['机械师 f75 键盘', []],
  // A brand that was typed: only that brand's own, under any of its names, or nothing. 84 is how many keys there are.
  ['Keychron K2 84 keyboard', K2, ['jzao-k2']], ['k2 keychron 84键', K2, ['jzao-k2']], ['keychronk2 84-key keyboard', K2, ['jzao-k2']], ['keychron k1 104 keyboard', []], ['京造 keychron k2 键盘', ['jzao-k2'], K2], ['cherry mx rgb keyboard', ['cherry-mx-3-0s-pro'], ['cougar-700k-evo']], ['狼蛛v3x键盘', []],
  ['epomaker ea75 max keyboard', ['aula-ea75-max']], ['aula hi75c pro keyboard', ['leobog-hi75c-pro']], ['asus rog falchion keyboard', ['rog-falchion']], ['雨林狼蛛v3x键盘', ['razer-ornata-v3-x']], ['k2 cherry 87 keyboard', ['machenike-k2']], ['rk 84 keyboard', ['rk-rk84']], ['双飞燕键盘', ['a4tech-fbx72c', 'a4tech-fg3200-air', 'bloody-b760']], ['epomaker ea75 keyboard', ['epomaker-ea75', 'aula-ea75-max']], ...['aula ea75 keyboard', '狼蛛ea75键盘'].map(q => [q, ['epomaker-ea75', 'aula-ea75-max']]), ['洛斐flow键盘', ['lofree-flow', 'lofree-flow2-84']], ['罗技键盘', ['logitech-mx-keys', ...K380], ['keychron-k2']],
  // Chinese in the order it has in the name, each part once. Where the model number stands does not matter.
  ['技罗k380键盘', []], ['罗罗k380键盘', []], ['罗技技k380键盘', []], ['罗技罗技k380键盘', []], ['蛛蜘妇寡黑v4键盘', []], ['雷蛇黑寡妇蜘蛛专业版v4键盘', ['razer-blackwidow-v4-pro', 'razer-blackwidow-v4-pro-75'], ['razer-blackwidow-v4']], ['rog夜魔特别版extreme键盘', ['rog-azoth-extreme-se']], ['asus地狱犬键盘', ['asus-cerberus', 'asus-cerberus-mech-rgb']], ['联想小新键鼠套装k2键盘', ['lenovo-xiaoxin-k2']], ['机械师k600机械键盘', ['machenike-k600'], ['machenike-k600s']], ['联想k31机械键盘', ['lenovo-k31'], ['lenovo-k310-mechanical']], ['航世79键键盘', ['bow-ydxj-79']], ['前行者v87有线版键盘', ['eweadn-v87-wired', 'eweadn-v87-dual-wired', 'eweadn-v87-screen']], ['京造k1(104keys)键盘', ['jzao-k1']],
  // Wired and wireless are two keyboards: the ones that say so first, none whose name says the other. Most names do not say, and those are still found.
  ['apple wireless keyboard manual', ['apple-wireless-keyboard-2011', 'apple-wireless-keyboard-2009', 'apple-magic-keyboard-touch-id'], ['apple-keyboard-numeric-wired']], ['达尔优a87无线键盘', ['dareu-a87-tri-mode'], ['dareu-a87-wired']], ['达尔优a87有线键盘', ['dareu-a87-wired', 'dareu-a87-tri-mode']], ['前行者gx810有线键盘', ['eweadn-gx810-wired', 'eweadn-gx810']],
  ...['wired keyboard', 'wired mechanical keyboard', 'wired version manual', '有线版键盘', '有線 キーボード', '유선 키보드'].map(s => [`corsair k63 ${s}`, ['corsair-k63'], ['corsair-k63-wireless']]), ...['wireless keyboard', 'wireless gaming keyboard', '无线版键盘', 'ワイヤレスキーボード', '무선 키보드'].map(s => [`corsair k63 ${s}`, ['corsair-k63-wireless'], ['corsair-k63']]), ['corsair k63 wired wireless keyboard', ['corsair-k63-wireless', 'corsair-k63']],
  ...['wireless keyboard', '无线键盘', '無線 キーボード', 'ワイヤレス', '무선 키보드'].map(s => [`keychron k2 ${s}`, K2]), ['mx mechanical wireless keyboard', ['logitech-mx-mechanical'], ['logitech-mx-keys']], ['cherry mx 3.0s wired keyboard', ['cherry-mx-3-0s'], ['cherry-mx-3-0s-pro-wireless']], ['前行者v108无线键盘', ['eweadn-v108']], ['corsair k83 wired keyboard', ['corsair-k83-wireless']], ['罗技k620蓝牙键盘', ['logitech-k620']],
  ...['罗技g515 tkl无线键盘', 'g515 tkl 无线', 'logitech g515 tkl wireless keyboard'].map(q => [q, ['logitech-g515-lightspeed-tkl', 'logitech-g515-tkl']]), ['罗技g pro x tkl有线键盘', ['logitech-g-pro-x-tkl-rapid'], ['logitech-g-pro-x-tkl-lightspeed']], ['黑爵alux68无线键盘', ['ajazz-alux68-air', 'ajazz-alux68']], ['前行者v104单色光版无线键盘', ['eweadn-v104-rf', 'eweadn-v104-mono']], ['黑爵ak820无线键盘', ['ajazz-ak820']], ['赛睿 Apex 3蓝牙', ['steelseries-apex-3']], ['logitech g915 tkl wireless keyboard', ['logitech-g915-tkl', 'logitech-g915-x-tkl']], ['樱桃mx 3.0s无线键盘', ['cherry-mx-3-0s', 'cherry-mx-3-0s-pro-wireless']], ['达尔优a87蓝牙键盘', ['dareu-a87-tri-mode', 'dareu-a87-wired']],
  // A number with a point in it is one number, and no other.
  ...['cherry mx 1.0 keyboard', '樱桃mx1.0键盘'].map(q => [q, ['cherry-mx-1-0', 'cherry-mx-1-0-tkl'], ['cherry-mx-10-0', 'cherry-mx-10-0n', 'cherry-mx-10-1']]), ['cherry mx 10.0 keyboard', ['cherry-mx-10-0'], ['cherry-mx-1-0', 'cherry-mx-10-1']], ...['cherry mx 1.1 keyboard', 'cherry 1.1 keyboard', '樱桃1.1键盘'].map(q => [q, ['cherry-mx-1-1'], ['cherry-mx-3-1', 'cherry-mx-1-0', 'cherry-mx-10-1']]), ...['cherry mx 1.3 keyboard', 'cherry mx 1.2 keyboard', 'cherry 2.8 keyboard', 'cherry 3.8 keyboard', 'cherry mx 3.3 keyboard'].map(q => [q, []]), ...['cherry mx3.0 keyboard', '樱桃mx3.0键盘', 'cherry mx 3.0 keyboard'].map(q => [q, ['cherry-mx-board-3-0', 'cherry-mx-3-0s'], ['cherry-mx-3-1']]), ['樱桃3.0键盘', ['cherry-mx-3-0s-tkl', 'cherry-mx-3-0s', 'cherry-mx-board-3-0'], ['cherry-mx-3-1']], ['cherry mx board 1.0 backlight keyboard', ['cherry-mx-board-1-0', 'cherry-mx-1-0-tkl']], ['cherry mx 3 keyboard', ['cherry-mx-3-0s', 'cherry-mx-3-1'], ['cherry-mx-8-3-tkl']],
  ['atk rs6+键盘', ['atk-rs6-plus'], ['atk-rs6-v2']], ['logitech g710+ keyboard', ['logitech-g710-plus']],
  // Most names do not say mechanical, gaming or three modes.
  ['logitech g413 mechanical keyboard', ['logitech-g413', 'logitech-g413-se']], ['logitech g413 mechanical gaming keyboard', ['logitech-g413', 'logitech-g413-se']], ['cougar vantar mechanical keyboard', ['cougar-vantar']], ['前行者x87三模键盘', ['eweadn-x87', 'eweadn-x87v2']], ['黑爵ak980三模键盘', ['ajazz-ak980']], ['黑爵ak820三模键盘', ['ajazz-ak820']], ['达尔优a87三模键盘', ['dareu-a87-tri-mode', 'dareu-a87-wired']], ['logitech mx keyboard', ['logitech-mx-keys', 'logitech-mx-mechanical']],
  // A model number with a space in it, behind a brand.
  ...['nuphy air 75 v2 keyboard', 'nuphy air 75 v2 键盘'].map(q => [q, ['nuphy-air75-v2']]), ['logitech k 380 keyboard', ['logitech-k380']], ['罗技 K 380 键盘', ['logitech-k380']], ['狼蛛 f 75 键盘', ['aula-f75']], ['wooting 60 he keyboard', ['wooting-60he']],
  // What is found without "keyboard" stays in front with it.
  ['黑爵ak680有线键盘', ['ajazz-ak680-usb', 'ajazz-ak680-max']], ['雷蛇黑寡妇蜘蛛终极版键盘', ['razer-blackwidow-ultimate-2016', 'razer-blackwidow-x-chroma']], ['雷蛇黑寡妇蜘蛛幻彩版键盘', ['razer-blackwidow-chroma', 'razer-blackwidow-x-chroma']], ['雷蛇萨诺狼蛛专业版键盘', ['razer-cynosa-pro', 'razer-cynosa-chroma']], ['黑爵 ak820 max 三模键盘', ['ajazz-ak820-max']],
  // "Keyboard" can be half of a name.
  ...['magic keyboard backlight', 'how to pair magic keyboard', '妙控键盘背光'].map(q => [q, ['apple-magic-keyboard-touch-id', 'apple-magic-keyboard-2015'], ['redragon-k655']]), ['surface keyboard manual', ['microsoft-surface-keyboard', 'microsoft-surface-pro-keyboard-copilot']], ['magic wand keyboard', ['redragon-k655']],
  // Full width, as Chinese and Japanese input can type it.
  ['Ｋ３８０', ['logitech-k380', 'logitech-k380s', 'logitech-k380-mac']], ['Keychron　Ｋ２', [...K2, 'jzao-k2']], ['ＭＸ　３．０Ｓ', ['cherry-mx-3-0s']], ['罗技Ｋ３８０键盘', K380, ['logitech-k380s']], ['ｋｅｙｃｈｒｏｎ　ｋ２　ｖ２　キーボード', ['keychron-k2'], ['keychron-k2-v3']],
  // What people ask.
  ...['fn键', ' Fn 键', 'fn键怎么用', '怎么用', '怎么连接', '怎么连接电脑', '如何连接电脑', '使用说明', ' connect', ' connect to computer', ' how to use', ' user guide', ' user manual', ' fnキー', ' 使い方', 'をパソコンに接続', ' ユーザーガイド', ' fn키', ' 사용법', ' 사용 설명서', ' 컴퓨터에 연결'].map(s => [`罗技k380${s}`, K380, ['logitech-k380s']]), ['how to connect logitech k380 to computer', K380], ['罗技k380 fn键盘', K380], ['怎么连接电脑', []], ['how to connect keyboard to computer', []],
  ...['怎么切换设备', ' switch device', ' switch between devices', ' 切换模式', ' 驱动', ' 恢复出厂设置', ' factory reset', ' software'].map(s => [`罗技k380${s}`, K380, ['logitech-k380s']]), ...['turn off light', 'how do i turn off the backlight', 'pairing mode', 'change color'].map(s => [`keychron k2 ${s}`, K2, ['lenovo-xiaoxin-k2-82-tri-mode']]), ...['Win键锁了', ' win键锁定', ' 静音', '驱动下载'].map(s => [`狼蛛F87${s}`, ['aula-f87']]),
  ...['切换mac', '切换系统', ' 锁win键', '解锁win键', '出厂设置', '静音'].map(s => [`狼蛛F87${s}`, ['aula-f87']]), ['怎么锁win键 狼蛛f87', ['aula-f87']], ...['win lock', 'mac mode', 'how to change light color', 'change light mode', 'switch to mac'].map(s => [`keychron k2 ${s}`, K2, ['jzao-k2']]),
  ...['how do i pair my logitech k380', 'logitech k380 connect to ipad', 'logitech k380 fn lock', '罗技k380连接ipad', 'ロジクール k380 切り替え', '로지텍 k380 초기화'].map(q => [q, K380, ['logitech-k380s']]), ['magic keyboard with lock key', ['apple-magic-keyboard-lock-key'], ['apple-magic-keyboard-2015']],
  // "静音" is left out only when no name has it.
  ...['静音', '静音键盘', '无线静音键盘', '静音机械键盘'].map(q => [q, ['eweadn-gx330-v1', 'jzao-j104-knob'], ['aula-f75']]), ['静音静音', []],
  // Brands in Japanese and Korean, and a maker in front of its brand.
  ...['ロジクール k380', 'ロジクールK380 ペアリング', '로지텍 k380', '로지텍 K380 키보드'].map(q => [q, K380, ['logitech-k380s']]), ['키크론 k2 키보드', K2, ['jzao-k2']], ['logicool k380', K380, ['logitech-k380s']], ['チェリー mx 3.0s', ['cherry-mx-3-0s']], ...['애플 매직 키보드', 'アップル マジックキーボード'].map(q => [q, ['apple-magic-keyboard-lock-key', 'apple-magic-keyboard-2015'], ['redragon-k655']]), ...['극도미지 alloy', '极度未知 alloy'].map(q => [q, ['hyperx-alloy-origins']]), ['八位堂键盘', ['8bitdo-retro-87']], ['マイクロソフト surface', ['microsoft-surface-keyboard']], ...['リアルフォース', '리얼포스'].map(q => [q, ['realforce-rgb-tkl']]), ['바밀로', ['varmilo-minilo75-pro']], ['덕키 one 3', ['ducky-one-3']], ['스틸시리즈 apex pro tkl', ['steelseries-apex-pro-tkl']], ['asus rog azoth', ['rog-azoth']], ['华硕rog夜魔键盘', ['rog-azoth']],
  // A version right behind the number.
  ...['v2', 'v 2', 'ver 2', 'ver.2', 'version 2', 'version2'].flatMap(v => [[`迈从X75${v}键盘`, ['mchose-x75-v2'], ['mchose-x75']], [`mchose x75 ${v} keyboard`, ['mchose-x75-v2'], ['mchose-x75']]]),
  // A whole page pasted: nothing, and no error.
  ...['k', '键', 'k380 键盘 ', '罗技', '|'].map(s => [s.repeat(10000 / s.length), []]),
  // Two or three letters start a word of the name; they are in the middle of many more.
  ['lg', []], ['hp', []], ['rk', ['rk-r75', 'rk-rk84'], ['corsair-k65-plus', 'logitech-g910']], ['k2', ['keychron-k2', 'keychron-k2-he'], ['corsair-k70-rgb-mk2', 'a4tech-fk25']], ['he', ['wooting-60he', 'keychron-k2-he'], ['cherry-mx-3-0s']], ['r75', ['rk-r75'], ['nuphy-air75']],
  ['keyboard backlight', []], ['键盘 背光', []], ['?!', []],
  // As it stands in a name: no word is left out and nothing is added.
  ['keychron k2', [...K2, 'jzao-k2']], ['apple keyboard', ['apple-keyboard-numeric-wired'], ['apple-magic-keyboard-2015']], ['magic keyboard', ['apple-magic-keyboard-touch-id'], ['logitech-k380']], ['k27', ['logitech-k270']], ['pro 2', ['anne-pro-2', 'hhkb-pro2'], ['logitech-pro-x2-rapid']],
]) {
  const got = search(q, M), at = want.map(id => got.indexOf(id)); for (const id of [...want, ...not]) if (!M.some(m => m.id === id)) { bad++; console.log('✗', q.slice(0, 60), 'no such model:', id); }
  check(q.slice(0, 60), want.length ? !at[0] && at.every((n, i) => n >= 0 && (!i || n > at[i - 1])) && !not.some(id => got.includes(id)) : !got.length, got.slice(0, 12).join());
}
// Every model is still found with a word behind its full name, the brand in Chinese or in English. What is found has that brand, or a name that starts with it.
const starts = (s, b) => s.toLowerCase().startsWith(b.toLowerCase() + (/[^ -~]/.test(b) ? '' : ' ')), all = new Map(M.map(m => [m.id, m])), asked = new Set();
const [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
for (const [n, { id, brand }] of M.entries()) {
  if (n % parts !== part - 1) continue;
  const { name, nameEn } = JSON.parse(readFileSync(`data/keyboards/${id}.json`, 'utf8')), both = brand.split('|');
  for (const n of [name, nameEn]) for (const b of both) {
    const full = `${b} ${both.reduce((s, x) => starts(s, x) ? s.slice(x.length).trim() : s, n)}`;
    for (const q of [`${full} keyboard`, `${full} bluetooth`, `${full} backlight`, `${full} mechanical gaming keyboard`, `${full}三模键盘`, `${full}键盘`, `${full}键盘`.replace(/ (?=[^ -~])|(?<=[^ -~]) /g, '')]) {
      if (asked.has(id + q)) continue; asked.add(id + q);
      const got = search(q, M); check(q, got.includes(id), 'does not find ' + id);
      const other = got.filter(x => !all.get(x).brand.split('|').includes(b) && !all.get(x).words.some(w => starts(w, b))); check(q, !other.length, 'finds ' + other.join());
    }
  }
}
// A name that says wired or wireless, with a word behind it: first is one that says the same, and none that is named the other.
const LINK = [/\bwireless\b|无线/i, /\bwired\b|有线/i];
for (const [n, w] of [...new Set(M.flatMap(m => m.words))].entries()) {
  if (n % parts !== part - 1) continue;
  const [air, wire] = LINK.map(r => r.test(w)); if (air === wire) continue; const says = (m, i, n) => m.words.slice(0, n).some(x => LINK[i].test(x));
  for (const q of [`${w} manual`, `${w}背光`]) { const got = search(q, M).map(id => all.get(id)), other = got.filter(m => !says(m, +wire) && says(m, +air, 2)); check(q, got.length && says(got[0], +wire) && !other.length, `finds ${got[0]?.id}, ${other.map(m => m.id).join()}`); }
}
check('Safari 15 cannot read these', !/\(\?<[=!]/.test(readFileSync('src/search.js', 'utf8')), 'a pattern that looks behind');
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
