// After a deploy: a Chinese browser clicks through the languages on the live site, also from a page that does not store the choice.
import { launch } from './browser.mjs';
const b = await launch(false), wait = ms => new Promise(r => setTimeout(r, ms)), U = process.env.SITE || 'https://fnkeys.app', DIR = { en:'', zh:'/zh', ja:'/ja', ko:'/ko' }; let bad = 0;
const at = async p => { for (let i = 0; i < 40; i++) { await wait(150); if (await p.ev(`document.readyState === 'complete'`).catch(() => 0)) break; } await wait(300); return p.ev('location.pathname'); };
const check = (n, got, want) => { if (got !== want) bad++; console.log(got === want ? '✓' : '✗', n, got === want ? '' : `${got}, not ${want}`); };
await Promise.all(['/', '/melgeek-o2/'].flatMap(path => [0, 1].map(async old => { const p = await b.page(), n = `${path}${old ? ' (choice not stored)' : ''}`;
  const { browserContextId } = await b.raw('Target.createBrowserContext'); void browserContextId;
  await p.s('Network.enable'); await p.s('Network.setExtraHTTPHeaders', { headers:{ 'accept-language':'zh-CN,zh;q=0.9' } }); await p.go(U + path); check(n + ' opens in Chinese', await p.ev('location.pathname'), '/zh' + path);
  for (const l of ['en', 'zh', 'en', 'ja', 'ko', 'en']) { if (old) await p.ev(`document.querySelector('.lang').onclick = null`); await p.ev(`document.querySelector('.lang [data-lang=${l}]').click()`, true); check(`${n} to ${l}`, await at(p), DIR[l] + path); } })));
await b.close(); console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
