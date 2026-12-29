// Draws assets/og-zh.png and og-en.png, the link previews. Run by hand after the look changes: node build.mjs && node test/og.mjs
import { readFileSync } from 'node:fs';
import { flow, board, boardFor, kbCombos, kbMarks } from '../src/render.js';
import { SKINS } from '../src/skins.js';
import { pageVars } from '../src/look.js';
import { tidy } from '../src/tidy.js';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
const kb = tidy(JSON.parse(readFileSync('data/keyboards/melgeek-o2.json', 'utf8'))), layout = boardFor({ ...kb, layout:flow(kb.rows) }, 'win');
const s = await serve(4181), b = await launch(false), p = await b.page(); await p.size(1200, 630);
for (const [lang, h] of [['zh', '看看你的键盘有哪些快捷键'], ['en', 'See every shortcut your keyboard has']]) {
  await p.go(`http://localhost:4181/${lang === 'zh' ? 'zh/' : ''}keyboard-shortcuts/`);
  const html = `<div style="${pageVars(SKINS['melgeek-o2'])};background:var(--paper);height:630px;overflow:hidden;padding:56px 60px 0"><h1 style="font-size:62px">${h}</h1><div class="kb" style="width:1080px;margin-top:44px">${board({ skin:SKINS['melgeek-o2'], layout, marks:kbMarks(kbCombos(kb, 'win'), lang, layout.cols) })}</div></div>`;
  await p.ev(`document.body.innerHTML=${JSON.stringify(html)}`); await new Promise(r => setTimeout(r, 300)); await p.shot(`assets/og-${lang}.png`);
}
await b.close(); s.close(); process.exit(0);
