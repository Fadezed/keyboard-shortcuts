// What every page that was built has to say. Needs a build, no browser.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
let bad = 0, seen = 0; const check = (name, ok, more = '') => { if (!ok && ++bad < 20) console.log('✗', name, more); };
const SITE = 'https://fnkeys.app', LANGS = { en:'/', zh:'/zh/', ja:'/ja/', ko:'/ko/' }, { index, order } = JSON.parse(readFileSync('data/list.json')), models = readdirSync('data/keyboards').map(f => f.slice(0, -5));
const read = f => readFileSync('dist' + f, 'utf8'), one = (re, s) => re.exec(s)?.[1] || '', open = [];
check('list.json has every model once', [...order].sort().join() === [...models].sort().join(), models.filter(id => !order.includes(id)).concat(order.filter((id, i) => !models.includes(id) || order.indexOf(id) !== i)).join());
// Either it may be found, and says at which address, or it may not. Which ones may is up to list.json alone.
function found(at, s) {
  const canon = one(/<link rel="canonical" href="([^"]*)"/, s), no = /<meta name="robots" content="noindex/.test(s);
  check(at + ' has an address or stays out of search, one of the two', !!canon !== no); if (!canon) return;
  open.push(canon); check(at + ' its own address', canon === SITE + at, canon);
}
for (const [lang, [name, none, gone]] of Object.entries({ en:['en', 'This page does not exist', 'Report a mistake'], zh:['zh-CN', '没有这个页面', '报错'], ja:['ja', 'このページはありません', '間違いを報告'], ko:['ko', '없는 페이지입니다', '오류 신고'] })) {
  const base = LANGS[lang], lost = read(base + '404.html'), home = read(base + 'index.html'); check(base + ' an address that leads nowhere, in its own language', lost.includes(`<html lang="${name}">`) && lost.includes(`<h1>${none}</h1>`) && lost.includes(`class="txt" href="${base}"`) && /noindex/.test(lost));
  found(base, home); for (const [, file] of home.matchAll(/(?:src|href)="(\/_a\/[^"]+)"/g)) check(`${base} loads ${file}`, existsSync('dist' + file));
  for (const id of models) {
    const at = `${base}${id}/`; if (!existsSync(`dist${at}index.html`)) { check(at + ' was built', false); continue; }
    const s = read(at + 'index.html'), title = one(/<title>([^<]*)/, s), about = one(/<meta name="description" content="([^"]*)/, s); seen++; found(at, s);
    check(at + ' title', title && !/[:：]\s*$/.test(title), title); check(at + ' description', about && !/[:：]\s*[.。]|[:：]\s*$/.test(about), about); check(at + ' one h1', s.match(/<h1/g)?.length === 1);
    for (const [to, dir] of Object.entries(LANGS)) check(`${at} leads to the same model in ${to}`, one(new RegExp(`<a href="([^"]*)"[^>]* data-lang="${to}"`), s) === `${dir}${id}/`);
    const source = one(/<p id="source">(.*?)<\/p>/, s); check(at + ' a letter about it', source.includes(`>${gone}</a>`) && source.includes(encodeURIComponent(SITE + at)), source); check(at + ' no firmware as the manual', !/github/.test(source), source);
  }
}
// Whatever else was built, too: a page nobody listed here is found by search as well.
const pages = readdirSync('dist', { recursive:true }).filter(f => f.endsWith('.html') && !f.startsWith('_a')), free = pages.filter(f => !/<meta name="robots" content="noindex/.test(read('/' + f))).map(f => `${SITE}/${f.replace(/index\.html$/, '')}`);
const want = [SITE + '/', SITE + '/zh/', ...index.map(id => `${SITE}/zh/${id}/`)].sort().join(' '), map = [...read('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
check('open to search: the two start pages and the list', open.sort().join(' ') === want, `${open.length} pages, ${index.length + 2} expected`); check('the sitemap has the same ones', map.sort().join(' ') === want, `${map.length} in it`);
check('nothing else is open to search', free.sort().join(' ') === want, free.filter(u => !want.split(' ').includes(u)).join());
for (const base of ['/', '/zh/']) check(base + ' says which languages there are', [...read(base + 'index.html').matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)">/g)].map(m => m[1] + ' ' + m[2]).sort().join() === `en ${SITE}/,x-default ${SITE}/,zh-CN ${SITE}/zh/`);
check('robots.txt lets search in', read('/robots.txt') === `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`, read('/robots.txt'));
check('every model in every language', seen === 4 * models.length, seen);
console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
