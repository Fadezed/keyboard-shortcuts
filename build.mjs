// Writes dist/, the whole of https://fnkeys.app : English at the root, Chinese under zh/.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { esc, flow, boardFor, board, kbCombos, kbMarks, fnKeys, kbList, kbFilter, icon, T } from './src/render.js';
import { mini } from './src/mini.js';
import { SKINS } from './src/skins.js';
import { PLAIN, look, pageVars } from './src/look.js';
import { tidy } from './src/tidy.js';
import { inEnglish } from './src/keys-en.js';

const SITE = 'https://fnkeys.app', PATH = { en:'/', zh:'/zh/' };
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const load = d => readdirSync(d).filter(f => f.endsWith('.json')).map(f => read(`${d}/${f}`));
const { order, index } = read('data/list.json');
const all = load('data/keyboards').map(tidy);
for (const id of order) if (!SKINS[id]) throw new Error('no look for ' + id);
const inOrder = order.map(id => all.find(k => k.id === id) || (() => { throw new Error('no data for ' + id); })());
// Brands in the order they first appear in the list, each brand's boards together.
const models = [...new Set(inOrder.map(k => k.brandEn))].flatMap(b => inOrder.filter(k => k.brandEn === b));
const SHORT = read('data/keycap-words-en.json');
const APP_ORDER = ['macos', 'windows', 'wechat', 'dingtalk', 'feishu', 'vscode', 'photoshop', 'excel'];
const apps = APP_ORDER.map(id => read(`data/apps/${id}.json`)).map(a => ({ id:a.id, name:a.name, nameEn:a.nameEn, groups:a.groups.map(g => ({ ...g, items:g.items.map(({ src, sure, ...it }) => SHORT[it.tEn] ? { ...it, sEn:SHORT[it.tEn] } : it) })) }));

rmSync('dist', { recursive:true, force:true });
const out = (path, body) => { const f = 'dist' + path; mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive:true }); writeFileSync(f, body); };
const hashed = (name, ext, body) => { const p = `${PATH.en}_a/${name}.${createHash('sha256').update(body).digest('hex').slice(0, 10)}.${ext}`; out(p, body); return p; };

const js = await build({ entryPoints:['src/main.js'], bundle:true, minify:true, write:false, format:'iife', target:['chrome100','safari15','firefox100'], charset:'utf8',
  plugins:[{ name:'apps', setup(b) { b.onResolve({ filter:/^virtual:apps$/ }, () => ({ path:'apps', namespace:'v' })); b.onLoad({ filter:/.*/, namespace:'v' }, () => ({ contents:JSON.stringify(apps), loader:'json' })); } }] });
const FONT = hashed('manrope', 'woff2', readFileSync('src/manrope-latin.woff2'));
const css = await build({ entryPoints:['src/style.css'], minify:true, write:false });
const JS = hashed('app', 'js', js.outputFiles[0].text), CSS = hashed('app', 'css', css.outputFiles[0].text.replace('./manrope-latin.woff2', FONT));

const data = o => JSON.stringify(o).replace(/</g, '\\u003c');
const nameOf = (k, lang) => lang === 'en' ? k.nameEn : k.name;
// Devices often leave the maker out: "MX Mechanical Mini". A bare word like "Edge" would be too little to go by.
const words = k => { const w = [k.name, k.nameEn, ...(k.aliases || [])], bare = (k.usb || []).some(u => u.maybe) ? '' : k.nameEn.replace(k.brandEn + ' ', ''); return [...new Set([...w, ...(bare.length > 3 && /\d| /.test(bare) && !w.some(x => x.toLowerCase() === bare.toLowerCase()) ? [bare] : [])])]; };

function shell({ lang, path, other, title, description, body, page, indexed = true, ld, id }) {
  const skin = SKINS[id] || PLAIN, url = SITE + path, en = lang === 'en' ? path : other, zh = lang === 'zh' ? path : other;
  return `<!doctype html>
<html lang="${lang === 'en' ? 'en' : 'zh-CN'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${indexed ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex,follow">'}
${indexed === 'both' ? `<link rel="alternate" hreflang="en" href="${SITE}${en}"><link rel="alternate" hreflang="zh-CN" href="${SITE}${zh}"><link rel="alternate" hreflang="x-default" href="${SITE}${en}">` : ''}
<meta name="theme-color" content="${look(skin).paper}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE}${PATH.en}og-${lang}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${FONT}" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${CSS}">
${ld ? `<script type="application/ld+json">${data(ld)}</script>` : ''}
</head>
<body data-lang="${lang}" data-page="${page}" data-base="${PATH[lang]}"${id ? ` data-id="${id}"` : ''} style="${pageVars(skin)}">
<header class="top"><a href="${PATH[lang]}">fnkeys</a><a href="${other}" hreflang="${lang === 'en' ? 'zh-CN' : 'en'}" lang="${lang === 'en' ? 'zh-CN' : 'en'}">${icon('globe')}${lang === 'en' ? '中文' : 'English'}</a></header>
${body}
${page === 'none' ? '' : `<script src="${JS}" defer></script>
`}</body>
</html>
`;
}
const view = ({ lang, h, boardHtml = '', filter = '', list = '', source = '', hidden, ratio }) => `<section id="view"${hidden ? ' hidden' : ''}>
<div class="bar">${h ? `<h1 id="name">${esc(h)}</h1>` : '<h2 id="name" role="heading" aria-level="1"></h2>'}<div class="say idle" id="say" aria-live="polite">${boardHtml ? esc(T[lang].fnHint) : ''}</div><div class="seg" id="seg" hidden></div><a class="txt" id="swap" href="${PATH[lang]}#pick">${icon('swap')}${lang === 'en' ? 'Change keyboard' : '换键盘'}</a></div>
<div class="tabs" id="tabs"></div>
<div class="filter" id="filter">${filter}</div>
<div class="kb" id="board" aria-hidden="true"${ratio ? ` style="--ratio:${ratio.toFixed(2)}"` : ''}>${boardHtml}</div>
<div class="groups" id="groups">${list}</div>
${source}</section>`;

// What people shop by: a scissor board is sold as a membrane one.
const TYPES = [['mechanical', '机械', 'Mechanical'], ['magnetic', '磁轴', 'Magnetic'], ['membrane', '薄膜', 'Membrane'], ['capacitive', '静电容', 'Capacitive']], typeOf = k => k.type === 'scissor' ? 'membrane' : k.type;
// What each name in the browser's own device window most likely is. The page cannot see that window.
const DRAWN = {
  dongle:'<svg viewBox="0 0 74 52" aria-hidden="true"><rect x="43" y="14" width="25" height="24" rx="2" fill="#c3cacf"/><path d="M43 14h25v7H43z" fill="#e6eaec"/><path d="M57 19h6v4h-6zM57 29h6v4h-6z" fill="#5a636a"/><rect x="5" y="9" width="40" height="34" rx="7" fill="#2b3035"/><path d="M12 9h26q7 0 7 7v3H5v-3q0-7 7-7" fill="#454c53"/><circle cx="15" cy="30" r="2.6" fill="#f5c62c"/></svg>',
  laptop:'<svg viewBox="0 0 96 60" aria-hidden="true"><rect x="14" y="3" width="68" height="44" rx="4" fill="#5c656c"/><rect x="17" y="6" width="62" height="38" rx="2" fill="#dfe4e7"/><path d="M3 48h90l-3 6q-1 2-4 2H10q-3 0-4-2z" fill="#a9b2b8"/><path d="M39 48h18l-1 3H40z" fill="#838d94"/></svg>',
  mouse:'<svg viewBox="0 0 44 64" aria-hidden="true"><rect x="4" y="3" width="36" height="58" rx="18" fill="#59626a"/><path d="M22 3a18 18 0 0 1 18 18v5H4v-5A18 18 0 0 1 22 3" fill="#737d85"/><path d="M22 3v23" stroke="#3d454b" stroke-width="1.4"/><rect x="19" y="11" width="6" height="11" rx="3" fill="#2b3035"/></svg>',
};
const PICKS = [['keyboard', '键盘', 'Keyboard', 'Gaming Keyboard'], ['dongle', '多半是它的接收器', 'Often its receiver', '2.4G Receiver'], ['laptop', '笔记本自带的', "The laptop's own", 'Apple Internal Keyboard', 'mac'], ['mouse', '鼠标', 'Mouse', 'Gaming Mouse']];
const picks = lang => { const one = ([what, zh, en, name, only], yes) => `<li${only ? ` data-only="${only}"` : ''}><span>${DRAWN[what] || mini('nuphy-air75-v2', flow(models.find(k => k.id === 'nuphy-air75-v2').rows)).replaceAll('nuphy-air75-v2', 'pick')}</span><b>${icon(yes ? 'check' : 'cross')}${lang === 'en' ? en : zh}</b><i lang="en">${name}</i></li>`;
  return `<div id="picks" hidden><h2>${lang === 'en' ? 'Which one to pick' : '弹窗里选哪个'}</h2><div class="kinds"><ul class="yes">${PICKS.slice(0, 2).map(p => one(p, true)).join('')}</ul><ul>${PICKS.slice(2).map(p => one(p)).join('')}</ul></div><p><svg class="plug" viewBox="0 0 84 28" aria-hidden="true"><rect x="58" y="3" width="24" height="22" rx="5" fill="#8a949b"/><rect x="58" y="8" width="8" height="12" rx="1.5" fill="#2b3035"/><g><path d="M0 14h22" stroke="#2b3035" stroke-width="4"/><rect x="18" y="5" width="22" height="18" rx="5" fill="#2b3035"/><rect x="40" y="9" width="17" height="10" rx="1.5" fill="#c3cacf"/></g></svg>${lang === 'en' ? 'Not sure? Unplug it and plug it back in. The name that goes and comes back is yours.' : '分不清？拔下再插上，消失又出现的就是它'}</p></div>`; };
const TOPICS = { light:['背光', 'backlight'], side:['灯条', 'side lights'], link:['蓝牙', 'Bluetooth'], os:['Mac/Win 切换', 'Mac/Win switch'], reset:['恢复出厂', 'reset'], media:['音量', 'media keys'] };
const urls = [];
for (const lang of ['zh', 'en']) {
  const other = lang === 'en' ? 'zh' : 'en', n = models.length;
  // The first ones are part of the page, the rest are fetched as they scroll into sight.
  const small = (k, i) => { const svg = mini(k.id, flow(k.rows)); return i < 12 ? svg : `<img src="${hashed('m/' + k.id, 'svg', svg)}" ${/width="\d+" height="\d+"/.exec(svg)[0]} alt="" loading="lazy">`; };
  const cards = models.map((k, i) => `<a class="model" href="${PATH[lang]}${k.id}/" data-model="${k.id}" data-brand="${esc(k.brandEn)}" data-type="${typeOf(k)}"><span>${small(k, i)}</span><b>${esc(nameOf(k, lang)).replace(/\S+-\S+/g, '<span>$&</span>')}</b></a>`).join('\n');
  const chip = (by, id, text, rest) => `<button type="button"${rest ? ' class="rest"' : ''} data-by="${by}" data-id="${esc(id)}" aria-pressed="${!id}">${esc(text)}</button>`;
  const count = b => models.filter(k => k.brandEn === b).length, brands = [...new Map(models.map(k => [k.brandEn, k])).values()].sort((a, b) => count(b.brandEn) - count(a.brandEn));
  const sift = `<div class="sift" id="sift"><div class="filter" role="group" aria-label="${lang === 'en' ? 'Type' : '类型'}">${chip('', '', T[lang].all)}${TYPES.filter(([t]) => models.some(k => typeOf(k) === t)).map(([t, zh, en]) => chip('type', t, lang === 'en' ? en : zh)).join('')}</div><div class="filter" role="group" aria-label="${lang === 'en' ? 'Brand' : '品牌'}" id="brands">${brands.map((k, i) => chip('brand', k.brandEn, lang === 'en' ? k.brandEn : k.brand, i > 14)).join('')}<button type="button" id="more">${lang === 'en' ? 'More' : '更多'}${icon('down')}</button></div></div>`;
  const idx = models.map(k => ({ id:k.id, words:words(k), names:(k.usb || []).filter(u => u.productName && !u.shared && !u.maybe).map(u => u.productName), maybe:(k.usb || []).filter(u => u.maybe).map(u => u.productName), usb:(k.usb || []).filter(u => u.vid).map(({ vid, pid, brand, shared, mode }) => ({ vid, pid, brand, shared, mode })) }));
  const h1 = lang === 'en' ? 'See every shortcut your keyboard has' : '看看你的键盘有哪些快捷键';
  const title = lang === 'en' ? 'Keyboard Shortcut Finder: Fn Keys for Your Exact Keyboard' : '键盘快捷键查询：识别外接键盘，查背光、蓝牙和 Fn 组合键';
  const description = lang === 'en' ? `Click once to identify the keyboard you have plugged in and see its Fn shortcuts on a picture of it: backlight, Bluetooth pairing, Mac and Windows. ${n} models.` : `点一下，认出接在电脑上的键盘，在键盘图上看它的 Fn 组合键：背光、灯条、蓝牙配对、Mac 和 Windows 切换。收录 ${n} 款键盘，也能查微信、钉钉、飞书、VS Code、Excel 的快捷键。`;
  const body = `<main>
<section id="start"><h1 id="ask" aria-live="polite">${h1}</h1>
<div class="acts"><div class="deck"><button class="cap go" id="go" type="button" hidden><span>${icon('keyboard')}<b>${lang === 'en' ? 'Identify my keyboard' : '识别键盘'}</b></span></button><label class="find">${icon('search')}<input id="find" type="search" autocomplete="off" spellcheck="false" placeholder="${lang === 'en' ? 'Search for a model' : '搜型号'}" aria-label="${lang === 'en' ? 'Search for a model' : '搜型号'}"></label><button class="cap" id="generic" type="button"><span>${lang === 'en' ? 'App shortcuts' : '软件快捷键'}</span></button><button class="cap" id="all" type="button" hidden><span>${lang === 'en' ? 'Not in the list? Show every device' : '没看到我的键盘，列出全部设备'}</span></button></div></div>
${picks(lang)}
<p id="nobody" hidden>${lang === 'en' ? 'We do not have this model yet' : '还没有这个型号'}</p>
${sift}
<nav class="models" id="models-list" aria-label="${lang === 'en' ? 'Keyboards' : '键盘型号'}">${cards}</nav></section>
${view({ lang, h:'', hidden:true })}
</main><script type="application/json" id="models">${data(idx)}</script>`;
  const ld = { '@context':'https://schema.org', '@type':'WebApplication', name:lang === 'en' ? 'Keyboard Shortcut Finder' : '键盘快捷键查询', url:SITE + PATH[lang], description, applicationCategory:'UtilitiesApplication', operatingSystem:'Any', inLanguage:lang === 'en' ? 'en' : 'zh-CN', offers:{ '@type':'Offer', price:'0', priceCurrency:'USD' }, author:{ '@type':'Person', name:'zed', url:'https://www.fadezed.com/' } };
  out(PATH[lang] + 'index.html', shell({ lang, path:PATH[lang], other:PATH[other], title, description, body, page:'hub', indexed:'both', ld }));
  urls.push(PATH[lang]);

  for (const k of lang === 'en' ? models.map(inEnglish) : models) {
    const name = nameOf(k, lang), { modes } = k, os = (modes.find(m => m.id === 'win' && modes[0].id !== 'hhk') || modes[0]).id;
    const layout = flow(k.rows), shown = boardFor({ ...k, layout }, os), combos = kbCombos(k, os, shown);
    const topics = Object.entries(TOPICS).filter(([g]) => k.combos.some(c => g === 'os' ? /^切.*(Mac|Win)/.test(c.t) : g === 'reset' ? /^恢复/.test(c.t) : c.g === g)).map(([, t]) => t[lang === 'en' ? 1 : 0]);
    const official = k.sources.find(s => s.kind === 'official-manual') || k.sources.find(s => s.kind === 'official-page');
    const source = official ? `<p id="source"><a class="txt" href="${esc(official.url)}" rel="noopener">${lang === 'en' ? official.kind === 'official-manual' ? 'Official manual' : 'Official guide' : official.kind === 'official-manual' ? '官方说明书' : '官方说明'}</a></p>` : '';
    const path = `${PATH[lang]}${k.id}/`, indexed = lang === 'zh' && index.includes(k.id);
    const page = { name:k.name, nameEn:k.nameEn, layout, modes, combos:k.combos, fixed:k.fixed, rightWin:k.rightWin, skin:SKINS[k.id] };
    out(path + 'index.html', shell({ lang, path, other:`${PATH[other]}${k.id}/`, page:'model', id:k.id, indexed,
      title:lang === 'en' ? `${name} Shortcuts: ${topics.slice(0, 3).join(', ')}` : `${name} 快捷键：${topics.slice(0, 3).join('、')}`,
      description:lang === 'en' ? `Shortcuts of the ${name}, on a picture of the keyboard: ${topics.join(', ')}.` : `${name} 的快捷键，标在键盘图上：${topics.join('、')}。按一下键就能看到它的功能。`,
      body:`<main>${view({ lang, h:name + (lang === 'en' ? ' shortcuts' : ' 快捷键'), ratio:layout.cols / layout.rows, boardHtml:board({ skin:SKINS[k.id], layout:shown, held:fnKeys(combos), marks:kbMarks(combos, lang, layout.cols, os) }), filter:kbFilter(combos, '', lang), list:kbList(combos, shown, lang, os), source })}</main><script type="application/json" id="kb">${data(page)}</script>` }));
    if (indexed) urls.push(path);
  }
}
for (const f of readdirSync('assets')) copyFileSync('assets/' + f, 'dist' + PATH.en + f);
out('/404.html', shell({ lang:'en', path:'/404.html', other:PATH.zh, title:'Page not found', description:'This page does not exist.', page:'none', indexed:false, body:`<main><section id="start"><h1>This page does not exist</h1><p style="text-align:center"><a class="txt" href="/">All keyboards</a></p></section></main>` }));
out('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
out('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${models.length} keyboards, ${apps.length} apps, ${urls.length} indexed pages, js ${(js.outputFiles[0].text.length / 1024).toFixed(0)} KB, css ${(css.outputFiles[0].text.length / 1024).toFixed(0)} KB`);
