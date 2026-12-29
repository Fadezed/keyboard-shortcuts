// Key names our data files write in Chinese (keys that wear a symbol, mostly), for the English pages.
const EN = { 上一曲:'Prev', 下一曲:'Next', 播放:'Play', 静音:'Mute', '音量+':'Vol +', '音量-':'Vol -', '音量−':'Vol -', '音/灯':'Vol/Lgt', 亮度:'Bright', 灯效:'Light', 游戏:'Game', 模式:'Mode', 蓝牙:'BT', 电量:'Batt', 搜索:'Search', 语音:'Mic', 听写:'Dictate', 麦克风:'Mic', 摄像头:'Cam',
  截图:'Shot', 锁屏:'Lock', 锁:'Lock', 计算器:'Calc', 菜单:'Menu', 语言:'Lang', 动作:'Action', 助手:'AI', 指纹:'Touch ID', 樱桃:'CHERRY', 表情:'Emoji', 图标:'Icon', F锁:'F lock', 旋钮:'Knob', 左键:'Left', 中键:'Middle', 右键:'Right', 変換:'変換', 無変換:'無変換' };
const word = l => EN[l] ?? l.replace(/^(\D+?) ?(\d)$/, (m, a, b) => EN[a] ? `${EN[a]} ${b}` : m);
const both = s => s && s.split(' + ').map(word).join(' + ');
export const untold = k => [...k.rows.flat().map(x => x[0]), ...k.combos.flatMap(c => [c.via, c.n])].filter(l => /[\u4e00-\u9fff]/.test(both(l) || '') && !/変換/.test(l));
export const inEnglish = k => ({ ...k, rows:k.rows.map(r => r.map(([l, ...x]) => [word(l), ...x])), combos:k.combos.map(c => ({ ...c, ...(c.via && { via:both(c.via) }), ...(c.n && { n:both(c.n) }) })) });
