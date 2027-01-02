// How tall the home page is with one row of keyboards and with two, at each width where its layout changes. These are the numbers of FIT in build.mjs.
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
const PORT = +(process.env.BASE_PORT || 4180) + 40; await serve(PORT); const b = await launch(false);
const widths = process.argv.slice(2).map(Number), all = widths.length ? widths : [320, 360, 390, 430, 560, 561, 760, 761, 880, 881, 1000, 1001, 1100, 1101, 1240, 1440, 1640, 1896, 2152, 2408, 3176];
const rows = {}; await Promise.all(['', 'zh/', 'ja/', 'ko/'].map(async l => { const p = await b.page(); await p.s('Page.addScriptToEvaluateOnNewDocument', { source:`if(navigator.maxTouchPoints)Object.defineProperty(Navigator.prototype,'hid',{value:undefined})` });
  for (const w of all) for (const H of w > 760 ? [1100, 800] : [800]) { await p.size(w, H, w < 761); await p.s('Emulation.setTouchEmulationEnabled', { enabled:w < 761 }); await p.go(`http://localhost:${PORT}/${l}`); await p.ev('document.fonts.ready.then(()=>1)');
    const at = r => p.ev(`(()=>{const m=document.getElementById('models-list'),n=getComputedStyle(m).gridTemplateColumns.split(' ').length;[...m.children].filter(e=>!e.hidden).forEach((e,i)=>e.style.display=i<n*${r}?'flex':'none');document.body.style.minHeight=0;return Math.ceil(document.querySelector('.foot').getBoundingClientRect().bottom+scrollY)})()`);
    const h = [await at(1), await at(2), await at(3), await at(4)]; (rows[w + (H > 900 || w < 761 ? '' : ' low')] ||= []).push([h[0], Math.max(...[1, 2, 3].map(r => Math.ceil((h[r] - h[0]) / r)))]); } }));
for (const w in rows) console.log(w, 'one row', Math.max(...rows[w].map(x => x[0])), 'each more', Math.max(...rows[w].map(x => x[1])));
process.exit(0);
