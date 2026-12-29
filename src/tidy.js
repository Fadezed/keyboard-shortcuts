// From a data file to what the page shows: Mac and Windows only, twelve "plain F key" rows as one.
const OS = ['mac', 'win'], F = Array.from({ length:12 }, (_, i) => 'F' + (i + 1));
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => 'Digit' + n).concat('Minus', 'Equal');
// The list keeps the full wording; a keycap has room for about four characters a line.
const CAPS = [[/^开启广播功能$/, '蓝牙广播'], [/^开 Magic Fn（无线）$/, '开 Magic Fn'], [/^切换 F1–F12 键值层级$/, 'F 键层级'], [/^2\.4G ?(重新配对|对码)$/, '2.4G'], [/^小键盘区切换标准\/AI 模式$/, 'AI 模式'], [/^切换 Win\/Mac 系统$/, '切系统'], [/^游戏模式（锁 Win）$/, '游戏模式'], [/^按键反应灯效$/, '反应'], [/^(关闭)背光$/, '关灯'], [/^(常亮|呼吸|波浪|星光|涟漪|轮盘)灯效$/, '$1'], [/^光谱循环$/, '光谱'], [/^WASD与方向键互换$/, 'WASD 互换'], [/^清空板载设置$/, '清空设置'], [/^老板键（隐藏并静音）$/, '老板键'], [/^打开 Xbox 游戏栏$/, 'Xbox'],
  [/^Pause\/Break$/, 'Pause'], [/^录制\/保存自定义灯$/, '录制灯光'], [/^换灯效（共\d+种）$/, '换灯效'], [/^插线时按住恢复出厂$/, '恢复出厂'], [/^进出PlayStation模式$/, 'PS 模式'], [/^录自定义区(\d)$/, '录灯区$1'], [/^进入换键位模式$/, '换键位'], [/^开关鼠标模式$/, '鼠标模式'], [/^指示灯调(亮|暗)$/, '指示灯$1'], [/^切到 ?Mac 布局$/, 'Mac'], [/^切到 ?Windows 布局$/, 'Win'], [/^切到 2\.4G 模式$/, '2.4G'],
  [/^蓝牙配对\(清旧\)$/, '配对'], [/^切到有线 ?USB$/, '有线'], [/^停用\/启用樱桃键$/, '停用启用'], [/^打开(樱桃软件|软件或下载页|软件下载页)$/, '樱桃软件'], [/^锁定\/解锁 Fn$/, '锁 Fn'], [/^单键灯色设置$/, '单键灯色'], [/^选灯效颜色$/, '选颜色'], [/^游戏模式锁键$/, '游戏模式'], [/^(上一曲|下一曲)\/(快退|快进)$/, '$1'],
  [/^方向键 上$/, '↑'], [/^方向键 下$/, '↓'], [/^方向键 左$/, '←'], [/^方向键 右$/, '→'], [/^Page Up 键$/, 'PgUp'], [/^Page Down 键$/, 'PgDn'], [/^Scroll Lock 键$/, 'Scroll'], [/^(Esc|Home|End|Insert|Delete|Pause) 键$/, '$1'],
  [/^(?:切到|切换到|切) ?2\.4G$/, '2.4G'], [/^切到蓝牙 ?(\d)$/, '蓝牙 $1'], [/^开关自动休眠$/, '自动休眠'], [/^F5\/F6切为F键$/, 'F5/F6'], [/^上翻页$/, 'PgUp'], [/^下翻页$/, 'PgDn'], [/^(?:进入)?蓝牙配对$/, '配对'], [/^2\.4G ?配对$/, '2.4G'], [/^切到有线(?:模式)?$/, '有线'], [/^切换蓝牙设备(\d)$/, '蓝牙 $1'],
  [/^恢复(出厂|默认)(设置)?$/, '恢复出厂'], [/^(切换|换)(背光)?灯效$/, '换灯效'], [/^(切换|换)(背光|灯光|灯效)颜色.*$/, '换颜色'], [/^循环灯条(..)$/, '灯条$1'], [/^屏幕亮度(..)$/, '屏幕$1'], [/^键盘背光(..)$/, '背光$1'],
  [/^打开(资源|文件)管理器?$/, '文件夹'], [/^打开我的电脑$/, '我的电脑'], [/^切换F键\/媒体键$/, 'F 键锁定'], [/^切到Windows布局$/, 'Win'], [/^切到苹果系统布局$/, 'Mac'], [/^换底部灯条灯效$/, '底灯灯效'], [/^开关底部灯条$/, '底灯开关'], [/^灯[带条](切|改显)电量.*$/, '显示电量'],
  [/^(ScrollLock键|滚动锁定|Scroll Lock)$/, 'Scroll'], [/^(截屏键(PrtSc)?|输出截屏键)$/, '截屏'], [/^(Pause键|暂停键(Pause)?|输出 Pause)$/, 'Pause'], [/^(锁定\/解锁|锁定或解锁|锁定) ?Win ?键?$/, '锁 Win'], [/^播放[/或]?暂停$/, '播放暂停'], [/^(切换|开关)?全键无冲(切换)?$/, '全键无冲'], [/^切换 ?(Win ?\/ ?Mac|Mac ?\/ ?Win)$/, '切系统'], [/^锁定电脑屏幕$/, '锁屏'], [/^切换已配对设备$/, '切设备'], [/^(插入键Insert|Insert键|插入\(Insert\))$/, 'Insert'], [/^向后删除\(Del\)$/, 'Del'], [/^小键盘([加减乘除])号$/, (m, x) => '小键盘 ' + { 加:'+', 减:'−', 乘:'×', 除:'÷' }[x]], [/^小键盘(..)$/, '小键盘 $1']];
const capWord = t => { for (const [re, to] of CAPS) if (re.test(t)) return t.replace(re, to); };
// Same for English: a line on a keycap holds about eight letters.
const CAPS_EN = [[/^(Area|Full) screenshot$/, '$1 shot'], [/^Magic Fn \(wireless\)$/, 'Magic Fn'], [/^Lights on \/ off \(saves power\)$/, 'Lights on / off'], [/^Clear recording$/, 'Clear rec'], [/^Lock\/unlock keyboard$/, 'Key lock'], [/^Spotlight search$/, 'Search'], [/^Hold while plugging in: factory reset$/, 'Reset'], [/^Pause ?\/ ?Break$/, 'Pause'], [/^Swap modifiers$/, 'Swap mods'], [/^Actuation point \/ save$/, 'Set trigger'], [/^Mute microphone$/, 'Mute mic'], [/^Open web\/desktop driver$/, 'Driver'], [/^Numpad standard\/AI mode$/, 'AI mode'], [/^Switch Windows\/Mac$/, 'OS'], [/^Swap WASD\/arrows$/, 'Swap WASD'], [/^Swap primary\/secondary keys$/, 'Swap layers'],
  [/^Breathing effect$/, 'Breathe'], [/^Spectrum cycling$/, 'Rainbow'], [/^Reactive effect$/, 'React'], [/^Starlight effect$/, 'Stars'], [/^(?:Switch )?performance mode$/i, 'Boost'], [/^Game screenshot$/, 'Game shot'], [/^Start\/stop recording$/, 'Record'], [/^Mic recording on ?\/ ?off$/, 'Mic rec'], [/^Pair a new device$|^2\.4G pairing$|^Pair 2\.4G$/, m => /2\.4G/.test(m) ? '2.4G' : 'Pair'], [/^Factory reset$/, 'Reset'], [/^Switch (Mac ?\/ ?Win|Win ?\/ ?Mac)$/, 'OS'], [/^Windows (mode|layout)$/, 'Win'], [/^Mac mode$|^Mac \/ iOS layout$/, 'Mac'], [/^Switch windows$|^App switcher$/, 'Switch apps'],
  [/^(?:Lock|Gaming mode).*Win.*$/i, 'Win lock'], [/^(?:Open )?File explorer$|^My Computer$/i, 'Files'], [/^Open web browser$/, 'Web'], [/^Launch CHERRY software$|^CHERRY software.*|^Open software download page$/, 'App'], [/^CHERRY key on\/off$/, 'Key off'], [/^Per-key lighting setup$/, 'Key light'], [/^Power \(cannot boot\)$/, 'Power'], [/^Keypad (.) .*$/, 'Pad $1'],
  [/^Select previous word$/, 'Select word ←'], [/^Select next word$/, 'Select word →'], [/^Toggle auto sleep$/, 'Sleep'], [/^F5 & F6 as F-keys$/, 'F5/F6'], [/^Toggle F-keys\/media$/, 'F-keys'], [/^Toggle (NKRO|N-key|6KRO).*$/, 'NKRO'], [/^Tri-mode: /, ''], [/^Switch to (USB|Bluetooth|2\.4 ?G).*$/, '$1'], [/^Cycle wired.*$/, 'Next link'], [/^Switch profile(?: (\d ?[-–] ?\d))?.*$/, (m, n) => n ? 'Profile ' + n : 'Profile'], [/^Start\/stop macro record$/, 'Macro'], [/^Multi-screen view$/, 'Screens'],
  [/^(Strip|Light bar).*(battery|power).*$|^Show battery level$/, 'Battery'], [/^(Ultra-low|Low) latency.*$/, 'Low lag'], [/^Battery-save.*$/, 'Eco'], [/^Record backlight$/, 'Record light'], [/^Cycle seven colors$/, '7 colors'], [/^Change color \(RGB\)$/, 'Next color'], [/^Previous \/ rewind$/, 'Prev track'], [/^Next \/ fast forward$/, 'Next track']];
const WORDS_EN = [[/^(Change|Switch|Cycle|Toggle) (?=\S+ )/, ''], [/lighting/gi, 'light'], [/Backlight/g, 'Light'], [/backlight/g, 'light'], [/^(Light|Screen|Volume|Brightness|Side light brightness|Saturation) (?:brighter|up)$/, '$1 +'], [/^(Light|Screen|Volume|Brightness|Saturation) (?:dimmer|darker|down)$/, '$1 −'], [/^Volume/, 'Vol'], [/^Brightness/, 'Light'], [/brightness/g, 'level'], [/saturation/gi, 'Vivid'], [/Previous/g, 'Prev'], [/Bluetooth/g, 'BT'], [/ambient/i, 'Side'], [/^Side light bar/, 'Side bar'], [/^Bottom light/, 'Base'], [/^Badge light/, 'Badge'], [/^(Next|Prev) (?:back)?light effect$/, '$1 effect'], [/^Side light (?!bar)/, 'Side '], [/^Light (?:strip|bar) /, 'Strip '],
  [/ ?on ?\/ ?off$/, ' on / off'], [/direction/, 'way'], [/Calculator/, 'Calc'], [/Launchpad/, 'Apps'], [/Screenshot/, 'Screen shot'], [/Dictation/, 'Voice'], [/Backspace/, 'Bksp'], [/^Play ?\/ ?pause$/i, 'Play / pause']];
const capWordEn = t => { for (const [re, to] of CAPS_EN) if (re.test(t)) { t = t.replace(re, to); break; } for (const [re, to] of WORDS_EN) t = t.replace(re, to); return t && t[0].toUpperCase() + t.slice(1); };
const EDITIONS = { wired:['有线版', 'Wired'], wireless:['无线版', 'Wireless'], hhk:['HHK', 'HHK'] };
export function tidy(k) {
  // Cherry sells one name in two editions with different keys, HHKB leaves the factory in a mode of its own: those get their own place in the switch.
  const own = (k.modes || []).filter(m => EDITIONS[m.id]).map(m => m.id), twoWay = k.modes?.length ? null : k.combos.some(c => /^切.*Mac.*Win|^切.*Win.*Mac/.test(c.t)), has = OS.filter(o => twoWay ?? k.modes?.some(m => m.id === o)), ids = own.length || has.length ? [...own, ...has] : ['win'];
  let combos = k.combos.map(({ src, ...c }) => ({ ...c, modes:c.modes?.length ? ids.filter(o => c.modes.includes(o)) : ids })).filter(c => c.modes.length);
  // A second Fn key: its shortcuts belong to it, not to the Fn drawn as pressed.
  const main = k.rows.flat().find(x => x[2] === 'Fn')?.[0];
  combos = combos.map(c => /^Fn/.test(c.via || '') && main && c.via !== main ? { ...c, alt:true } : c);
  // Shorter words for the keycaps, and one wording for the lists.
  combos = combos.map(c => {
    const m = /^切(?:到|换到)?\s*(Windows|Win|Mac|iOS|安卓)\s*(?:模式|系统)?$/i.exec(c.t);
    if (m) return { ...c, t:`切到${m[1] === '安卓' ? '安卓' : ' ' + m[1].replace(/^Win$/, 'Windows')}`, s:/^win/i.test(m[1]) ? 'Win' : m[1], sEn:{ w:'Win', m:'Mac', i:'iOS' }[m[1][0].toLowerCase()] || 'Android' };
    if (c.each && /蓝牙设备/.test(c.t) && !/配对/.test(c.t)) return { ...c, t:'切换蓝牙设备', s:'蓝牙', num:true };
    if (c.each && c.k.length === 12 && /F1\s*[-–到至]\s*F12/.test(c.t)) return { ...c, g:'other', ...(c.k[0] === 'F1' ? { t:'普通 F 键', tEn:'Plain F keys' } : { t:'F1–F12', tEn:'F1–F12' }), quiet:c.k[0] === 'F1', frow:c.k[0] === 'Digit1' };
    const s = !c.s && capWord(c.t), en = !c.sEn && c.tEn && capWordEn(c.tEn), sEn = en !== c.tEn && en;
    return s || sEn ? { ...c, ...(s && { s }), ...(sEn && { sEn }) } : c;
  });
  for (const os of ids) for (const fn of [true, false]) for (const row of [F, DIGITS]) {
    const plain = combos.filter(c => c.modes.includes(os) && (c.fn !== false) === fn && c.k.length === 1 && row.includes(c.k[0]) && !c.hold && new RegExp(`^(输出|普通|标准)?\\s*F${row.indexOf(c.k[0]) + 1}\\s*(键)?$`).test(c.t));
    if (plain.length !== 12) continue;
    combos = combos.map(c => plain.includes(c) ? { ...c, modes:c.modes.filter(m => m !== os) } : c).filter(c => c.modes.length);
    const keys = row.filter(f => plain.some(c => c.k[0] === f));
    combos.push({ quiet:row === F, frow:row === DIGITS, k:keys, each:true, fn, g:'other', t:row === F ? '普通 F 键' : 'F1–F12', tEn:row === F ? 'Plain F keys' : 'F1–F12', modes:[os], sure:['one', 'two', 'manual'].find(x => plain.some(c => c.sure === x)) });
  }
  return { ...k, modes:ids.map(id => ({ id, ...(EDITIONS[id] ? { label:EDITIONS[id][0], labelEn:EDITIONS[id][1] } : { label:id === 'mac' ? 'Mac' : 'Windows' }) })), combos };
}
