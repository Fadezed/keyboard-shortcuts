// Writes dist/, the whole of https://fnkeys.app : English at the root, the others under zh/, ja/ and ko/.
import { DIY } from './src/shape.js';
import { FULL_ROWS } from './src/hid.js';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { WORDS, esc, flow, boardFor, board, kbCombos, kbMarks, fnKeys, kbList, kbFilter, icon, solid, T } from './src/render.js';
import { mini } from './src/mini.js';
import { SKINS } from './src/skins.js';
import { PLAIN, look, pageVars } from './src/look.js';
import { tidy } from './src/tidy.js';
import { inEnglish } from './src/keys-en.js';

const SITE = 'https://fnkeys.app', PATH = { en:'/', zh:'/zh/', ja:'/ja/', ko:'/ko/' };
const LANGS = { en:['en', 'English'], zh:['zh-CN', '中文'], ja:['ja', '日本語'], ko:['ko', '한국어'] };
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const load = d => readdirSync(d).filter(f => f.endsWith('.json')).map(f => read(`${d}/${f}`));
const { top, order, index } = read('data/list.json');
// The maker's own word for what the page says: one that a shortcut was taken from and that still opens. Firmware is for programmers.
const officialOf = k => { const used = new Set(k.combos.flatMap(c => c.src || [])), own = k.sources.filter((s, i) => /^official-/.test(s.kind) && used.has(i) && !s.gone && !/github(usercontent)?\.com/.test(s.url)); return own.find(s => s.kind === 'official-manual') || own[0]; };
const all = load('data/keyboards').map(k => ({ ...tidy(k), official:officialOf(k) }));
for (const id of order) if (!SKINS[id]) throw new Error('no look for ' + id);
const inOrder = order.map(id => all.find(k => k.id === id) || (() => { throw new Error('no data for ' + id); })());
// Brands in the order they first appear in the list, each brand's boards together.
const models = [...new Set(inOrder.map(k => k.brandEn))].flatMap(b => inOrder.filter(k => k.brandEn === b));
const SHORT = read('data/keycap-words-en.json');
// The three that are mostly used in China come last in the other languages.
const APP_ORDER = ['macos', 'windows', 'wechat', 'dingtalk', 'feishu', 'vscode', 'photoshop', 'excel'], IN_CHINA = ['wechat', 'dingtalk', 'feishu'];
const appsFor = lang => lang === 'zh' ? apps : [...apps].sort((a, b) => IN_CHINA.includes(a.id) - IN_CHINA.includes(b.id));
const apps = APP_ORDER.map(id => read(`data/apps/${id}.json`)).map(a => ({ id:a.id, name:a.name, nameEn:a.nameEn, groups:a.groups.map(g => ({ ...g, items:g.items.map(({ src, sure, ...it }) => SHORT[it.tEn] ? { ...it, sEn:SHORT[it.tEn] } : it) })) }));

const data = o => JSON.stringify(o).replace(/</g, '\\u003c');

// Japanese and Korean go by the English: ui.json for the page's own words, one file each for what the keys do, as [in the list, on the keycap].
const UI = read('data/i18n/ui.json'), DICT = { ja:read('data/i18n/ja.json'), ko:read('data/i18n/ko.json') }, COMMA = { zh:'、', en:', ', ja:'、', ko:', ' }, missing = new Set();
const lost = (lang, en) => { missing.add(`${lang}: ${en}`); return en; };
const say = (lang, zh, en) => lang === 'zh' ? zh : lang === 'en' ? en : UI[en]?.[lang === 'ja' ? 0 : 1] || lost(lang, en);
const own = (lang, o, en = o.tEn) => { if (!DICT[lang] || !en) return o; const [t, s] = DICT[lang][en]?.[0] ? DICT[lang][en] : [lost(lang, en)], { sEn, ...rest } = o; return { ...rest, tEn:t, ...(s && s !== t && { sEn:s }) }; };
// The language chosen by hand is kept in a cookie: the edge sends a page in the browser's language unless this names another.
// What the script says by itself, or reads off a keyboard.
const spoken = [...readFileSync('src/main.js', 'utf8').matchAll(/\bL\('(?:[^'\\]|\\.)*', '((?:[^'\\]|\\.)*)'/g)].map(m => m[1]);
const hid = readFileSync('src/hid.js', 'utf8'), cut = s => s.replace(/ \$\{.*/, '').trim();
spoken.push(...[...hid.matchAll(/'([^'\n]*\|[^'\n]*)'|`([^`\n]*\|[^`\n]*)`/g)].flatMap(m => (m[1] || m[2]).split(';')).filter(t => t.includes('|')).map(t => cut(t.split('|')[1])), ...[...hid.matchAll(/\bword\('([^']+)'/g)].map(m => cut(m[1])));
const OWN = Object.fromEntries(['ja', 'ko'].map(lang => [lang, Object.fromEntries([...new Set(spoken)].filter(Boolean).map(en => [en, DICT[lang][en]?.[0] || UI[en]?.[lang === 'ja' ? 0 : 1] || UI[en.trim()]?.[lang === 'ja' ? 0 : 1] || lost(lang, en)]))]));
const only = (lang, o) => { if (lang === 'en') { const { t, ...x } = o; return x; } if (lang === 'zh') { const { tEn, sEn, ...x } = o; return x; } const { t, ...x } = own(lang, o); return x; };

rmSync('dist', { recursive:true, force:true });
const out = (path, body) => { const f = 'dist' + path; mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive:true }); writeFileSync(f, body); };
const hashed = (name, ext, body) => { const p = `${PATH.en}_a/${name}.${createHash('sha256').update(body).digest('hex').slice(0, 10)}.${ext}`; out(p, body); return p; };

// Each language has its own script with only its own words in it.
const js = Object.fromEntries(await Promise.all(Object.keys(PATH).map(async lang => [lang, (await build({ entryPoints:['src/main.js'], bundle:true, minify:true, write:false, format:'iife', target:['chrome100','safari15','firefox100'], charset:'utf8',
  plugins:[{ name:'words', setup(b) {
    b.onResolve({ filter:/^virtual:/ }, a => ({ path:a.path, namespace:'v' }));
    b.onLoad({ filter:/apps$/, namespace:'v' }, () => ({ contents:data(appsFor(lang).map(a => ({ ...a, groups:a.groups.map(g => ({ ...only(lang, g), items:g.items.map(it => only(lang, it)) })) }))), loader:'json' }));
    b.onLoad({ filter:/words$/, namespace:'v' }, () => ({ contents:data(OWN[lang] || {}), loader:'json' }));
  } }] })).outputFiles[0].text])));
const FONT = hashed('manrope', 'woff2', readFileSync('src/manrope-latin.woff2'));
const css = await build({ entryPoints:['src/style.css'], minify:true, write:false });
// The first look at the home page fits the window: the width sets how many keyboards stand in a row, the height how many rows there are. The rest is one press away.
// [narrowest window, in a row, height the page needs with one row, height of each further row, the same two in a low window]: test/fit.mjs measures them.
const FIT = [[0, 2, 645, 141], [390, 2, 611, 132], [561, 3, 571, 141], [761, 3, 788, 181, 694, 153], [1001, 4, 755, 181, 661, 153], [1101, 4, 760, 181, 662, 153], [1400, 4, 723, 181, 617, 153], ...[5, 6, 7, 8, 9, 10, 11].map(n => [n * 256 + 360, n, 723, 181, 617, 153])];
// A window lower than this is a low one. Chosen so that a taller window never shows fewer.
const LOW = w => w < 761 ? 0 : w < 1001 ? 969 : w < 1400 ? 941 : 904;
const fit = FIT.map(([w, n, one, more, lowOne, lowMore], i) => {
  const rows = (media, r) => `@media${media}{.few>:nth-child(-n+${n * r}){display:flex}}`, tall = r => one + more * (r - 1), low = r => lowOne + lowMore * (r - 1);
  return `@media(min-width:${w}px)${FIT[i + 1] ? ` and (max-width:${FIT[i + 1][0] - .02}px)` : ''}{.models{grid-template-columns:repeat(${n},minmax(0,1fr))}${n > 4 ? `main,.top{max-width:${n * 256 + 320}px}` : ''}${w > 760 ? `.models{width:min(84%,${n * 252}px)}` : ''}.few>:nth-child(n+${n + 1}){display:none}`
    + [2, 3, 4, 5, 6].map(r => rows(`(min-height:${Math.max(LOW(w), tall(r))}px)`, r) + (low(r) < LOW(w) ? rows(`(min-height:${low(r)}px) and (max-height:${LOW(w) - .02}px)`, r) : '')).join('') + '}';
}).join('');
const JS = Object.fromEntries(Object.entries(js).map(([l, text]) => [l, hashed('app-' + l, 'js', text)])), cssText = css.outputFiles[0].text.replace('./manrope-latin.woff2', FONT), CSS = hashed('app', 'css', cssText);

const nameOf = (k, lang) => lang === 'zh' ? k.name : k.nameEn;
// Devices often leave the maker out: "MX Mechanical Mini". A bare word like "Edge" would be too little to go by.
const words = k => { const w = [k.name, k.nameEn, ...(k.aliases || [])], bare = (k.usb || []).some(u => u.maybe) ? '' : k.nameEn.replace(k.brandEn + ' ', ''); return [...new Set([...w, ...(bare.length > 3 && /\d| /.test(bare) && !w.some(x => x.toLowerCase() === bare.toLowerCase()) ? [bare] : [])])]; };

// Who makes this and where to write. The comments keep Cloudflare from putting its own script around the address.
const ME = [['GitHub', 'https://github.com/Fadezed/keyboard-shortcuts', solid('github')], ['X', 'https://x.com/FadeZed', solid('x')], ['Email', 'mailto:contact@fnkeys.app', icon('mail')]];
// A letter with the model in it already. The comments do the same here.
const write = (label, subject, body, id) => `<!--email_off--><a class="txt"${id ? ` id="${id}"` : ''} href="mailto:contact@fnkeys.app?subject=${encodeURIComponent('fnkeys: ' + subject)}${body ? '&amp;body=' + encodeURIComponent(body + '\n\n') : ''}">${label}</a><!--/email_off-->`;

// Ads by Google. The account number is public; running a copy of this site, put your own here or empty it. A place without a unit number is left out of the page.
// ADS_PREVIEW=1 draws the empty places, to see where they stand.
const ADS = { account:'ca-pub-9427610171318822', units:{ board:'', list:'' } }, PREVIEW = process.env.ADS_PREVIEW === '1';
const ad = (lang, at) => ADS.units[at] || PREVIEW ? `<aside class="ad ad-${at}" aria-label="${say(lang, '广告', 'Ads')}">${PREVIEW ? '' : `<ins class="adsbygoogle" data-ad-client="${ADS.account}" data-ad-slot="${ADS.units[at]}"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({})</script>`}</aside>` : '';
const adScript = Object.values(ADS.units).some(Boolean) ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS.account}" crossorigin="anonymous"></script>` : '';
const PRIVACY = read('data/privacy.json');
const logo = lang => `<a href="${PATH[lang]}" aria-label="fnkeys"><i>fn</i>keys</a>`;
const foot = lang => `<footer class="top foot"><span><a href="${PATH[lang]}privacy/">${PRIVACY[lang].title}</a></span><nav aria-label="${say(lang, '联系方式', 'Contact')}"><!--email_off-->${ME.map(([name, url, mark]) => `<a href="${url}"${url.startsWith('http') ? ' target="_blank"' : ''} rel="${name === 'GitHub' ? '' : 'me '}noopener"${(n => ` aria-label="${n}" title="${n}"`)(name === 'Email' ? say(lang, '邮箱', name) : name)}>${mark}</a>`).join('')}<!--/email_off--></nav></footer>`;

function shell({ lang, at = '', title, description, body, page, indexed = true, ld, id }) {
  const skin = SKINS[id] || PLAIN, url = SITE + PATH[lang] + at;
  return `<!doctype html>
<html lang="${LANGS[lang][0]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${indexed ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex,follow">'}
${indexed === 'both' ? `<link rel="alternate" hreflang="en" href="${SITE}${PATH.en}${at}"><link rel="alternate" hreflang="zh-CN" href="${SITE}${PATH.zh}${at}"><link rel="alternate" hreflang="x-default" href="${SITE}${PATH.en}${at}">` : ''}
${ADS.account ? `<meta name="google-adsense-account" content="${ADS.account}">` : ''}${page === 'model' ? adScript : ''}
<meta name="theme-color" content="${look(skin).paper}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE}${PATH.en}og-${lang === 'zh' ? 'zh' : 'en'}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin>${page === 'hub' ? `<style>${cssText}${fit}</style><link rel="prefetch" href="${CSS}" as="style">` : `<link rel="stylesheet" href="${CSS}">`}
${ld ? `<script type="application/ld+json">${data(ld)}</script>` : ''}
</head>
<body data-lang="${lang}" data-page="${page}" data-base="${PATH[lang]}"${id ? ` data-id="${id}"` : ''} style="${pageVars(skin)}">
${/* An entry under the device's own key is from when any click on the list counted as "mine" (until 2026-12-29): dropped. */''}<header class="top">${logo(lang)}<a id="mine" href="${PATH[lang]}#mine" aria-label="${say(lang, '我的键盘', 'My keyboard')}" hidden>${icon('keyboard')}<span>${say(lang, '我的键盘', 'My keyboard')}</span></a><script>try{const s=localStorage,m=JSON.parse(s.getItem('kb:last')),a=document.getElementById('mine');if(m&&s.getItem(m.key)){s.removeItem(m.key);s.removeItem('kb:last')}else if(m){a.hidden=false;if(m.id)a.href='${PATH[lang]}'+m.id+'/';if(a.pathname===location.pathname&&m.id)a.setAttribute('aria-current','page')}}catch{}</script><details class="lang"><summary>${icon('globe')}${LANGS[lang][1]}</summary><div>${Object.entries(LANGS).map(([l, [code, name]]) => `<a href="${PATH[l]}${at}" hreflang="${code}" lang="${code}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${name}</a>`).join('')}</div></details><script>document.querySelector('.lang').onclick = e => { const l = e.target.dataset.lang; if (l) { document.cookie = 'fnlang=' + l + ';path=/;max-age=31536000;samesite=lax;secure'; if (location.hash) e.target.hash = location.hash; } }</script></header>
${body}
${foot(lang)}
${page === 'none' ? '' : `<script src="${JS[lang]}" defer></script>
`}</body>
</html>
`;
}
const view = ({ lang, h, ads, boardHtml = '', filter = '', list = '', source = '', hidden, ratio, lit }) => `<section id="view"${hidden ? ' hidden' : ''}>
<div class="bar">${h ? `<h1 id="name">${esc(h)}</h1>` : '<h2 id="name" role="heading" aria-level="1"></h2>'}<div class="say idle" id="say" aria-live="polite">${boardHtml ? esc(T[lang].fnHint) : ''}</div><div class="seg" id="seg" hidden></div><a class="txt" id="swap" href="${PATH[lang]}#pick">${icon('swap')}${say(lang, '换键盘', 'Change keyboard')}</a></div>
<div class="tabs" id="tabs"></div>
<div class="tools"><div class="filter" id="filter">${filter}</div><div class="reach" id="reach" aria-live="polite">${hidden ? '' : lit ? say(lang, '在电脑的 Chrome 或 Edge 里能控制灯光', 'Its lights can be controlled in Chrome or Edge on a computer') : say(lang, '只能查看，要在键盘上按', 'For looking up only. Press them on the keyboard')}</div></div>
<div class="kb" id="board" aria-hidden="true"${ratio ? ` style="--ratio:${ratio.toFixed(2)}"` : ''}>${boardHtml}</div>
${ads ? ad(lang, 'board') : ''}<div class="groups" id="groups">${list}</div>
${ads ? ad(lang, 'list') : ''}${source}</section>`;

// What people shop by: a scissor board is sold as a membrane one.
const TYPES = [['mechanical', '机械', 'Mechanical'], ['magnetic', '磁轴', 'Magnetic'], ['membrane', '薄膜', 'Membrane'], ['capacitive', '静电容', 'Capacitive']], typeOf = k => k.type === 'scissor' ? 'membrane' : k.type;
// What each name in the browser's own device window most likely is. The page cannot see that window.
const DRAWN = {
  dongle:'<svg viewBox="0 0 74 52" aria-hidden="true"><rect x="43" y="14" width="25" height="24" rx="2" fill="#c3cacf"/><path d="M43 14h25v7H43z" fill="#e6eaec"/><path d="M57 19h6v4h-6zM57 29h6v4h-6z" fill="#5a636a"/><rect x="5" y="9" width="40" height="34" rx="7" fill="#2b3035"/><path d="M12 9h26q7 0 7 7v3H5v-3q0-7 7-7" fill="#454c53"/><circle cx="15" cy="30" r="2.6" fill="#f5c62c"/></svg>',
  laptop:'<svg viewBox="0 0 96 60" aria-hidden="true"><rect x="14" y="3" width="68" height="44" rx="4" fill="#5c656c"/><rect x="17" y="6" width="62" height="38" rx="2" fill="#dfe4e7"/><path d="M3 48h90l-3 6q-1 2-4 2H10q-3 0-4-2z" fill="#a9b2b8"/><path d="M39 48h18l-1 3H40z" fill="#838d94"/></svg>',
  mouse:'<svg viewBox="0 0 44 64" aria-hidden="true"><rect x="4" y="3" width="36" height="58" rx="18" fill="#59626a"/><path d="M22 3a18 18 0 0 1 18 18v5H4v-5A18 18 0 0 1 22 3" fill="#737d85"/><path d="M22 3v23" stroke="#3d454b" stroke-width="1.4"/><rect x="19" y="11" width="6" height="11" rx="3" fill="#2b3035"/></svg>',
};
const PICKS = [['keyboard', '键盘', 'Keyboard', 'Gaming Keyboard'], ['dongle', '多半是它的接收器', 'Often its receiver', '2.4G Receiver'], ['laptop', '笔记本自带的', "The laptop's own", 'Apple Internal Keyboard', 'mac'], ['mouse', '鼠标', 'Mouse', 'Gaming Mouse']];
const picks = lang => { const one = ([what, zh, en, name, only], yes) => `<li${only ? ` data-only="${only}"` : ''}><span>${DRAWN[what] || mini('nuphy-air75-v2', flow(models.find(k => k.id === 'nuphy-air75-v2').rows)).replaceAll('nuphy-air75-v2', 'pick')}</span><b>${icon(yes ? 'check' : 'cross')}${say(lang, zh, en)}</b><i lang="en">${name}</i></li>`;
  return `<div id="picks" hidden><h2>${say(lang, '弹窗里选哪个', 'Which one to pick')}</h2><div class="kinds"><ul class="yes">${PICKS.slice(0, 2).map(p => one(p, true)).join('')}</ul><ul>${PICKS.slice(2).map(p => one(p)).join('')}</ul></div><p><svg class="plug" viewBox="0 0 84 28" aria-hidden="true"><rect x="58" y="3" width="24" height="22" rx="5" fill="#8a949b"/><rect x="58" y="8" width="8" height="12" rx="1.5" fill="#2b3035"/><g><path d="M0 14h22" stroke="#2b3035" stroke-width="4"/><rect x="18" y="5" width="22" height="18" rx="5" fill="#2b3035"/><rect x="40" y="9" width="17" height="10" rx="1.5" fill="#c3cacf"/></g></svg>${say(lang, '分不清？拔下再插上，消失又出现的就是它', 'Not sure? Unplug it and plug it back in. The name that goes and comes back is yours.')}</p></div>`; };
const TOPICS = { light:['背光', 'backlight'], side:['灯条', 'side lights'], link:['蓝牙', 'Bluetooth'], os:['Mac/Win 切换', 'Mac/Win switch'], reset:['恢复出厂', 'reset'], media:['音量', 'media keys'] };
const urls = [];
for (const lang of ['zh', 'en', 'ja', 'ko']) {
  Object.assign(WORDS, OWN[lang]);
  const n = models.length;
  // The first ones are part of the page, the rest are fetched as they scroll into sight.
  const small = (k, i) => { const svg = mini(k.id, flow(k.rows)); return i < 11 ? svg : `<img src="${hashed('m/' + k.id, 'svg', svg)}" ${/width="\d+" height="\d+"/.exec(svg)[0]} alt="" loading="lazy">`; };
  // The page itself carries the popular models and the ones with a page in the index. The rest, and the names to search and match, follow in one file, so the page weighs the same however many models there are.
  const carried = [...new Set([...top, ...index])], shown = [...carried.map(id => models.find(k => k.id === id)), ...models.filter(k => !carried.includes(k.id))], cardList = shown.map((k, i) => `<a class="model" href="${PATH[lang]}${k.id}/" data-model="${k.id}" data-brand="${esc(k.brandEn)}" data-type="${typeOf(k)}"${k.lights ? ' data-lit="1"' : ''}><span>${small(k, i)}</span><b>${esc(nameOf(k, lang)).replace(/\S+-\S+/g, '<span>$&</span>')}</b></a>`);
  // Boards people put together themselves: nothing to look up, the page reads them.
  const tip = `<button class="tip" id="diy" type="button" hidden>${mini('diy', DIY(FULL_ROWS))}<span><b>${say(lang, '自己组装的键盘？', 'Built your own?')}</b> ${say(lang, '支持 VIA / Vial 就能识别', 'We can read it if it runs VIA or Vial')}</span></button><script>if(navigator.hid)document.getElementById('diy').hidden=false</script>`;
  const chip = (by, id, text, rest) => `<button type="button"${rest ? ' class="rest"' : ''} data-by="${by}" data-id="${esc(id)}" aria-pressed="false">${esc(text)}</button>`;
  // The brands of the popular models first, then by how many models there are.
  const count = b => models.filter(k => k.brandEn === b).length, first = [...new Set(top.map(id => models.find(k => k.id === id).brandEn))], known = k => first.indexOf(k.brandEn) + 1 || 99, brands = [...new Map(models.map(k => [k.brandEn, k])).values()].sort((a, b) => known(a) - known(b) || count(b.brandEn) - count(a.brandEn));
  const sift = `<div class="sift" id="sift"><div class="filter" role="group" aria-label="${say(lang, '类型', 'Type')}"><button type="button" id="hot" aria-pressed="true">${say(lang, '热门', 'Popular')}</button>${chip('', '', `${T[lang].all} ${n}`)}${TYPES.filter(([t]) => models.some(k => typeOf(k) === t)).map(([t, zh, en]) => chip('type', t, say(lang, zh, en))).join('')}${chip('lit', '1', say(lang, '能控制灯光', 'Lights you can control')).replace('<button', '<button id="lit" hidden')}<script>navigator.hid&&(document.getElementById('lit').hidden=false)</script></div><div class="filter" role="group" aria-label="${say(lang, '品牌', 'Brand')}" id="brands">${brands.map((k, i) => chip('brand', k.brandEn, lang === 'zh' ? k.brand : k.brandEn, i > 11)).join('')}<button type="button" id="more">${say(lang, '更多', 'More')}${icon('down')}</button></div>${tip}</div>`;
  // In the order of the cards, so that what a search finds comes in that order too.
  const idx = shown.map(k => ({ id:k.id, brand:`${k.brand}|${k.brandEn}`, words:words(k), keys:k.keys, names:(k.usb || []).filter(u => u.productName && !u.shared && !u.maybe).map(u => u.productName), maybe:(k.usb || []).filter(u => u.maybe).map(u => u.productName), usb:(k.usb || []).filter(u => u.vid && u.pid).map(({ vid, pid, shared, mode }) => ({ vid, pid, shared, mode })) }));
  const h1 = say(lang, '看看你的键盘有哪些快捷键', 'See every shortcut your keyboard has');
  const title = say(lang, '键盘快捷键查询：识别外接键盘，查背光、蓝牙和 Fn 组合键', 'Keyboard Shortcut Finder: Fn Keys for Your Exact Keyboard');
  const description = say(lang, '点一下，认出接在电脑上的键盘，在键盘图上看它的 Fn 组合键：背光、灯条、蓝牙配对、Mac 和 Windows 切换。收录 {n} 款键盘，也能查微信、钉钉、飞书、VS Code、Excel 的快捷键。', 'Click once to identify the keyboard you have plugged in and see its Fn shortcuts on a picture of it: backlight, Bluetooth pairing, Mac and Windows. {n} models.').replace('{n}', n);
  const body = `<main>
<section id="start"><h1 id="ask" aria-live="polite">${h1}</h1>
<div class="acts"><div class="deck"><button class="cap go" id="go" type="button" hidden><span>${icon('keyboard')}<b>${say(lang, '识别键盘', 'Identify my keyboard')}</b></span></button><p id="elsewhere" hidden>${say(lang, '识别键盘请用 Chrome 或 Edge 打开', 'Open this page in Chrome or Edge to identify your keyboard')}</p><label class="find">${icon('search')}<input id="find" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="${say(lang, '搜型号', 'Search for a model')}" aria-label="${say(lang, '搜型号', 'Search for a model')}"></label><button class="cap" id="generic" type="button"><span>${say(lang, '软件快捷键', 'App shortcuts')}</span></button><button class="cap" id="all" type="button" hidden><span>${say(lang, '没看到我的键盘，列出全部设备', 'Not in the list? Show every device')}</span></button></div><script>document.getElementById(navigator.hid?'go':'elsewhere').hidden=!navigator.hid&&!matchMedia('(hover:hover) and (pointer:fine)').matches</script></div>
${picks(lang)}
<p class="unseen" id="count" role="status"></p>
<div id="nobody" hidden><p>${say(lang, '还没有这个型号', 'We do not have this model yet')}</p>${write(say(lang, '写信告诉我', 'Tell me about it'), 'missing model', '', 'ask-for')}</div>
${sift}
<nav class="models few" id="models-list" data-rest="${hashed('models-' + lang, 'json', JSON.stringify({ cards:cardList.slice(carried.length).join(''), models:idx }))}" aria-label="${say(lang, '键盘型号', 'Keyboards')}">${cardList.slice(0, carried.length).join('\n')}</nav></section>
${view({ lang, h:'', hidden:true })}
</main>`;
  const ld = { '@context':'https://schema.org', '@type':'WebApplication', name:say(lang, '键盘快捷键查询', 'Keyboard Shortcut Finder'), url:SITE + PATH[lang], description, applicationCategory:'UtilitiesApplication', operatingSystem:'Any', inLanguage:LANGS[lang][0], offers:{ '@type':'Offer', price:'0', priceCurrency:'USD' }, author:{ '@type':'Person', name:'zed', url:'https://www.fadezed.com/' } };
  out(PATH[lang] + 'index.html', shell({ lang, title, description, body, page:'hub', indexed:lang === 'zh' || lang === 'en' ? 'both' : false, ld }));
  if (lang === 'zh' || lang === 'en') urls.push(PATH[lang]);

  for (const k of lang === 'zh' ? models : models.map(inEnglish).map(k => ({ ...k, combos:k.combos.map(c => own(lang, c)), modes:k.modes.map(m => m.labelEn ? { ...m, labelEn:say(lang, m.label, m.labelEn) } : m) }))) {
    const name = nameOf(k, lang), { modes } = k, os = (modes.find(m => m.id === 'win' && modes[0].id !== 'hhk') || modes[0]).id;
    const layout = flow(k.rows), shown = boardFor({ ...k, layout }, os), combos = kbCombos(k, os, shown);
    const reset = k.reset && (lang === 'zh' ? k.reset.how : own(lang, { tEn:k.reset.howEn }).tEn);
    const topics = Object.entries(TOPICS).filter(([g]) => g === 'reset' && reset || k.combos.some(c => g === 'os' ? /^切.*(Mac|Win)/.test(c.t) : g === 'reset' ? c.g !== 'light' && /^恢复/.test(c.t) : c.g === g)).map(([, t]) => say(lang, ...t));
    const path = `${PATH[lang]}${k.id}/`, { official } = k;
    const source = `<p id="source">${official ? `<a class="txt" href="${esc(official.url)}" rel="noopener" target="_blank">${official.kind === 'official-manual' ? say(lang, '官方说明书', 'Official manual') : say(lang, '官方说明', 'Official guide')}</a>` : ''}${write(say(lang, '报错', 'Report a mistake'), k.nameEn, SITE + path)}</p>`;
    const indexed = lang === 'zh' && index.includes(k.id);
    const page = { name:k.name, nameEn:k.nameEn, layout, modes, combos:k.combos, reset, fixed:k.fixed, rightWin:k.rightWin, skin:SKINS[k.id], ...(k.lights && { lights:true, usb:(k.usb || []).filter(u => u.vid).map(u => u.vid + ':' + u.pid) }) };
    out(path + 'index.html', shell({ lang, at:`${k.id}/`, page:'model', id:k.id, indexed,
      // A few boards have none of the usual subjects: nothing to list then.
      title:(topics.length ? say(lang, '{name} 快捷键：{list}', '{name} Shortcuts: {list}') : say(lang, '{name} 快捷键', '{name} Shortcuts')).replace('{name}', name).replace('{list}', topics.slice(0, 3).join(COMMA[lang])),
      description:(topics.length ? say(lang, '{name} 的快捷键，标在键盘图上：{list}。按一下键就能看到它的功能。', 'Shortcuts of the {name}, on a picture of the keyboard: {list}.') : say(lang, '{name} 的快捷键，标在键盘图上。按一下键就能看到它的功能。', 'Shortcuts of the {name}, on a picture of the keyboard.')).replace('{name}', name).replace('{list}', topics.join(COMMA[lang])),
      body:`<main>${view({ lang, ads:true, lit:!!k.lights, h:name + say(lang, ' 快捷键', ' shortcuts'), ratio:layout.cols / layout.rows, boardHtml:board({ skin:SKINS[k.id], layout:shown, held:fnKeys(combos), marks:kbMarks(combos, lang, layout.cols, os) }), filter:kbFilter(combos, '', lang, reset), list:kbList(combos, shown, lang, os, reset), source })}</main><script type="application/json" id="kb">${data(page)}</script>` }));
    if (indexed) urls.push(path);
  }
}
const MAIL = '<!--email_off--><a href="mailto:contact@fnkeys.app">contact@fnkeys.app</a><!--/email_off-->', LINK = { ads:'https://adssettings.google.com', choices:'https://www.aboutads.info/choices/', partner:'https://policies.google.com/technologies/partner-sites' };
for (const lang of Object.keys(PATH)) {
  const p = PRIVACY[lang], fill = s => esc(s).replace('{mail}', MAIL).replace(/\{(\w+)\}/g, (_, k) => `<a href="${LINK[k]}" target="_blank" rel="noopener">${esc(p.links[Object.keys(LINK).indexOf(k)])}</a>`);
  out(`${PATH[lang]}privacy/index.html`, shell({ lang, at:'privacy/', title:`${p.title} | fnkeys`, description:p.description, page:'none', indexed:false, body:`<main><article class="prose"><h1>${esc(p.title)}</h1>${p.parts.map(([h, s]) => `<h2>${esc(h)}</h2><p>${fill(s)}</p>`).join('')}<p>${esc(p.updated)}</p></article></main>` }));
}
if (ADS.account) out('/ads.txt', `google.com, ${ADS.account.slice(3)}, DIRECT, f08c47fec0942fa0\n`);
for (const f of readdirSync('assets')) copyFileSync('assets/' + f, 'dist' + PATH.en + f);
for (const lang of Object.keys(PATH)) { const none = say(lang, '没有这个页面', 'This page does not exist'); out(PATH[lang] + '404.html', shell({ lang, title:none, description:none, page:'none', indexed:false, body:`<main><section id="start"><h1>${none}</h1><p style="text-align:center"><a class="txt" href="${PATH[lang]}">${say(lang, '全部键盘', 'All keyboards')}</a></p></section></main>` })); }
out('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
out('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
if (missing.size) { console.error([...missing].join('\n')); throw new Error(`${missing.size} phrases without a translation in data/i18n`); }
console.log(`${models.length} keyboards, ${apps.length} apps, ${urls.length} indexed pages, js ${(js.en.length / 1024).toFixed(0)} KB, css ${(css.outputFiles[0].text.length / 1024).toFixed(0)} KB`);
